// ReciMe PWA Service Worker
// Provides offline functionality and caching

const CACHE_NAME = 'reci-me-v1.0.0';
const STATIC_CACHE_NAME = 'reci-me-static-v1.0.0';
const DYNAMIC_CACHE_NAME = 'reci-me-dynamic-v1.0.0';

// Files to cache for offline functionality
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/styles.css',
    '/app.js',
    '/manifest.json',
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
];

// Dynamic cache patterns
const CACHE_PATTERNS = {
    images: /\.(jpg|jpeg|png|gif|webp|svg)$/i,
    fonts: /fonts\.googleapis\.com|fonts\.gstatic\.com/i
};

// Install event - cache static assets
self.addEventListener('install', event => {
    console.log('[SW] Installing service worker...');
    
    event.waitUntil(
        Promise.all([
            // Cache static assets
            caches.open(STATIC_CACHE_NAME).then(cache => {
                console.log('[SW] Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            }),
            // Skip waiting to activate immediately
            self.skipWaiting()
        ])
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('[SW] Activating service worker...');
    
    event.waitUntil(
        Promise.all([
            // Clean up old caches
            caches.keys().then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (cacheName !== STATIC_CACHE_NAME && 
                            cacheName !== DYNAMIC_CACHE_NAME &&
                            cacheName !== CACHE_NAME) {
                            console.log('[SW] Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            }),
            // Take control immediately
            self.clients.claim()
        ])
    );
});

// Fetch event - handle requests with caching strategy
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Skip chrome-extension and other non-http(s) requests
    if (!url.protocol.startsWith('http')) {
        return;
    }
    
    event.respondWith(
        handleFetchRequest(request)
    );
});

// Main fetch handler with different strategies
async function handleFetchRequest(request) {
    const url = new URL(request.url);
    
    try {
        // Strategy 1: Cache first for static assets
        if (isStaticAsset(request.url)) {
            return await cacheFirst(request);
        }
        
        // Strategy 2: Network first for API calls
        if (isApiRequest(request.url)) {
            return await networkFirst(request);
        }
        
        // Strategy 3: Stale while revalidate for images
        if (CACHE_PATTERNS.images.test(request.url)) {
            return await staleWhileRevalidate(request);
        }
        
        // Strategy 4: Network first for everything else
        return await networkFirst(request);
        
    } catch (error) {
        console.error('[SW] Fetch failed:', error);
        
        // Return offline fallback
        return await getOfflineFallback(request);
    }
}

// Cache first strategy - good for static assets
async function cacheFirst(request) {
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
        return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
        const cache = await caches.open(STATIC_CACHE_NAME);
        cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
}

// Network first strategy - good for dynamic content
async function networkFirst(request) {
    try {
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE_NAME);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        throw error;
    }
}

// Stale while revalidate - good for images
async function staleWhileRevalidate(request) {
    const cachedResponse = await caches.match(request);
    
    const fetchPromise = fetch(request).then(networkResponse => {
        if (networkResponse.ok) {
            const cache = caches.open(DYNAMIC_CACHE_NAME);
            cache.then(c => c.put(request, networkResponse.clone()));
        }
        return networkResponse;
    });
    
    return cachedResponse || fetchPromise;
}

// Helper functions
function isStaticAsset(url) {
    const staticExtensions = ['.css', '.js', '.woff', '.woff2', '.ttf'];
    return staticExtensions.some(ext => url.endsWith(ext)) || 
           url.includes('fonts.googleapis.com') ||
           url.includes('fonts.gstatic.com');
}

function isApiRequest(url) {
    return url.includes('/api/') || 
           url.includes('api.') ||
           url.includes('/search') ||
           url.includes('/recipes');
}

// Offline fallback
async function getOfflineFallback(request) {
    const url = new URL(request.url);
    
    // Return cached index.html for navigation requests
    if (request.mode === 'navigate') {
        const cachedResponse = await caches.match('/index.html');
        if (cachedResponse) {
            return cachedResponse;
        }
    }
    
    // Return cached images
    if (CACHE_PATTERNS.images.test(request.url)) {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        // Return a placeholder image
        return createPlaceholderImage();
    }
    
    // Return a generic offline response
    return new Response(
        JSON.stringify({
            error: 'Offline',
            message: 'Vous êtes hors ligne. Certaines fonctionnalités peuvent ne pas être disponibles.'
        }),
        {
            status: 503,
            statusText: 'Service Unavailable',
            headers: {
                'Content-Type': 'application/json'
            }
        }
    );
}

// Create a placeholder image for offline state
function createPlaceholderImage() {
    const canvas = new OffscreenCanvas(200, 200);
    const ctx = canvas.getContext('2d');
    
    // Fill background
    ctx.fillStyle = '#F8F9FA';
    ctx.fillRect(0, 0, 200, 200);
    
    // Add border
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 198, 198);
    
    // Add icon (simple cook hat)
    ctx.fillStyle = '#6B7280';
    ctx.beginPath();
    ctx.arc(100, 90, 30, 0, 2 * Math.PI);
    ctx.fill();
    
    ctx.fillRect(70, 110, 60, 8);
    ctx.fillRect(85, 118, 30, 8);
    ctx.fillRect(75, 118, 10, 20);
    ctx.fillRect(95, 118, 10, 20);
    ctx.fillRect(115, 118, 10, 20);
    
    // Add text
    ctx.fillStyle = '#6B7280';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Hors ligne', 100, 160);
    ctx.fillText('Image non disponible', 100, 180);
    
    return new Response(canvas.convertToBlob(), {
        headers: {
            'Content-Type': 'image/png'
        }
    });
}

// Background sync for offline actions
self.addEventListener('sync', event => {
    console.log('[SW] Background sync:', event.tag);
    
    if (event.tag === 'recipe-sync') {
        event.waitUntil(syncRecipes());
    }
    
    if (event.tag === 'shopping-list-sync') {
        event.waitUntil(syncShoppingList());
    }
});

// Sync recipes when back online
async function syncRecipes() {
    try {
        // Get pending recipes from IndexedDB
        // This would require additional implementation to track pending sync
        console.log('[SW] Syncing recipes...');
        
        // For now, just log the sync attempt
        const clients = await self.clients.matchAll();
        clients.forEach(client => {
            client.postMessage({
                type: 'SYNC_COMPLETE',
                data: 'recipes'
            });
        });
    } catch (error) {
        console.error('[SW] Recipe sync failed:', error);
    }
}

// Sync shopping list when back online
async function syncShoppingList() {
    try {
        console.log('[SW] Syncing shopping list...');
        
        const clients = await self.clients.matchAll();
        clients.forEach(client => {
            client.postMessage({
                type: 'SYNC_COMPLETE',
                data: 'shoppingList'
            });
        });
    } catch (error) {
        console.error('[SW] Shopping list sync failed:', error);
    }
}

// Push notifications (for future features)
self.addEventListener('push', event => {
    console.log('[SW] Push received:', event);
    
    const options = {
        body: 'Vous avez des notifications !',
        icon: '/assets/icon-192.png',
        badge: '/assets/icon-72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: '1'
        },
        actions: [
            {
                action: 'explore',
                title: 'Voir les détails',
                icon: '/assets/icon-72.png'
            },
            {
                action: 'close',
                title: 'Fermer',
                icon: '/assets/icon-72.png'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('ReciMe', options)
    );
});

// Handle notification clicks
self.addEventListener('notificationclick', event => {
    console.log('[SW] Notification clicked:', event);
    
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/')
        );
    } else if (event.action === 'close') {
        // Just close the notification
        return;
    } else {
        // Default action
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Handle messages from the main thread
self.addEventListener('message', event => {
    console.log('[SW] Message received:', event.data);
    
    const { type, data } = event.data;
    
    switch (type) {
        case 'SKIP_WAITING':
            self.skipWaiting();
            break;
            
        case 'GET_VERSION':
            event.ports[0].postMessage({ version: CACHE_NAME });
            break;
            
        case 'CACHE_URLS':
            event.waitUntil(
                cacheUrls(data.urls)
            );
            break;
            
        case 'CLEAR_CACHE':
            event.waitUntil(
                clearCaches()
            );
            break;
    }
});

// Cache specific URLs
async function cacheUrls(urls) {
    try {
        const cache = await caches.open(DYNAMIC_CACHE_NAME);
        await cache.addAll(urls);
        console.log('[SW] URLs cached successfully');
    } catch (error) {
        console.error('[SW] Error caching URLs:', error);
    }
}

// Clear all caches
async function clearCaches() {
    try {
        const cacheNames = await caches.keys();
        await Promise.all(
            cacheNames.map(cacheName => caches.delete(cacheName))
        );
        console.log('[SW] All caches cleared');
    } catch (error) {
        console.error('[SW] Error clearing caches:', error);
    }
}

// Error handling
self.addEventListener('error', event => {
    console.error('[SW] Global error:', event.error);
});

self.addEventListener('unhandledrejection', event => {
    console.error('[SW] Unhandled promise rejection:', event.reason);
});

console.log('[SW] Service Worker loaded successfully');