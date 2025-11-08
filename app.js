// ===== ReciMe PWA - Main Application =====

// Global application state
let currentPage = 'home-page';
let recipes = [];
let shoppingList = [];
let currentRecipe = null;
let currentStep = 0;
let cookingTimer = null;
let db = null;

// ===== Database Management =====
class RecipeDatabase {
    constructor() {
        this.dbName = 'ReciMeDB';
        this.version = 1;
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                db = request.result;
                resolve(db);
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Create recipes store
                if (!db.objectStoreNames.contains('recipes')) {
                    const recipeStore = db.createObjectStore('recipes', { keyPath: 'id' });
                    recipeStore.createIndex('name', 'name', { unique: false });
                    recipeStore.createIndex('createdAt', 'createdAt', { unique: false });
                }
                
                // Create shopping list store
                if (!db.objectStoreNames.contains('shoppingList')) {
                    const shoppingStore = db.createObjectStore('shoppingList', { keyPath: 'id' });
                    shoppingStore.createIndex('category', 'category', { unique: false });
                    shoppingStore.createIndex('checked', 'checked', { unique: false });
                }
            };
        });
    }

    async addRecipe(recipe) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['recipes'], 'readwrite');
            const store = transaction.objectStore('recipes');
            
            recipe.id = Date.now();
            recipe.createdAt = new Date().toISOString();
            
            const request = store.add(recipe);
            request.onsuccess = () => resolve(recipe);
            request.onerror = () => reject(request.error);
        });
    }

    async getRecipes() {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['recipes'], 'readonly');
            const store = transaction.objectStore('recipes');
            const request = store.getAll();
            
            request.onsuccess = () => {
                const recipes = request.result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                resolve(recipes);
            };
            request.onerror = () => reject(request.error);
        });
    }

    async getRecipe(id) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['recipes'], 'readonly');
            const store = transaction.objectStore('recipes');
            const request = store.get(id);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async updateRecipe(recipe) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['recipes'], 'readwrite');
            const store = transaction.objectStore('recipes');
            const request = store.put(recipe);
            
            request.onsuccess = () => resolve(recipe);
            request.onerror = () => reject(request.error);
        });
    }

    async deleteRecipe(id) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['recipes'], 'readwrite');
            const store = transaction.objectStore('recipes');
            const request = store.delete(id);
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async addToShoppingList(item) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['shoppingList'], 'readwrite');
            const store = transaction.objectStore('shoppingList');
            
            item.id = Date.now();
            item.checked = false;
            item.category = this.categorizeIngredient(item.name);
            
            const request = store.add(item);
            request.onsuccess = () => resolve(item);
            request.onerror = () => reject(request.error);
        });
    }

    async getShoppingList() {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['shoppingList'], 'readonly');
            const store = transaction.objectStore('shoppingList');
            const request = store.getAll();
            
            request.onsuccess = () => {
                const items = request.result.sort((a, b) => a.category.localeCompare(b.category));
                resolve(items);
            };
            request.onerror = () => reject(request.error);
        });
    }

    async updateShoppingListItem(item) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['shoppingList'], 'readwrite');
            const store = transaction.objectStore('shoppingList');
            const request = store.put(item);
            
            request.onsuccess = () => resolve(item);
            request.onerror = () => reject(request.error);
        });
    }

    async deleteShoppingListItem(id) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['shoppingList'], 'readwrite');
            const store = transaction.objectStore('shoppingList');
            const request = store.delete(id);
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    categorizeIngredient(name) {
        const categories = {
            'viandes': ['poulet', 'boeuf', 'porc', 'agneau', 'veau', 'dinde', 'canard'],
            'poissons': ['poisson', 'saumon', 'thon', 'cabillaud', 'sole', 'truite', 'crevette', 'crabe', 'homard'],
            'légumes': ['carotte', 'oignon', 'ail', 'poivron', 'courgette', 'tomate', 'laitue', 'chou', 'pomme de terre'],
            'fruits': ['pomme', 'poire', 'orange', 'banane', 'fraise', 'raisin', 'citron', 'avocat'],
            'produits laitiers': ['lait', 'fromage', 'yaourt', 'beurre', 'crème', 'parmesan', 'emmental'],
            'épices': ['sel', 'poivre', 'cumin', 'paprika', 'curry', 'thym', 'laurier', 'basilic', 'persil'],
            'céréales': ['riz', 'pâtes', 'blé', 'avoine', 'quinoa', 'orge', 'seigle'],
            'autres': []
        };

        const lowerName = name.toLowerCase();
        for (const [category, ingredients] of Object.entries(categories)) {
            if (ingredients.some(ingredient => lowerName.includes(ingredient))) {
                return category;
            }
        }
        return 'autres';
    }
}

// Initialize database
const recipeDB = new RecipeDatabase();

// ===== Navigation Functions =====
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show target page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
        currentPage = pageId;
        
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const navButton = document.querySelector(`[onclick="showPage('${pageId}')"]`);
        if (navButton && navButton.classList.contains('nav-item')) {
            navButton.classList.add('active');
        }
    }
}

function showAddRecipe() {
    showPage('add-recipe-page');
}

// ===== Recipe Management =====
async function loadRecipes() {
    try {
        recipes = await recipeDB.getRecipes();
        renderRecipeGrid();
        renderEmptyState();
    } catch (error) {
        console.error('Error loading recipes:', error);
        showNotification('Erreur lors du chargement des recettes', 'error');
    }
}

function renderRecipeGrid() {
    const grid = document.getElementById('recipe-grid');
    const searchTerm = document.getElementById('recipe-search').value.toLowerCase();
    
    if (!recipes || recipes.length === 0) {
        grid.innerHTML = '';
        return;
    }
    
    // Filter recipes based on search
    const filteredRecipes = searchTerm 
        ? recipes.filter(recipe => recipe.name.toLowerCase().includes(searchTerm))
        : recipes;
    
    grid.innerHTML = filteredRecipes.map(recipe => `
        <div class="recipe-card" onclick="viewRecipe(${recipe.id})">
            ${recipe.image ? 
                `<img src="${recipe.image}" alt="${recipe.name}" class="recipe-image" 
                 onerror="this.style.display='none'">` : 
                `<div class="recipe-image" style="background: var(--page-bg); display: flex; align-items: center; justify-content: center;">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                        <path d="M9 9l3 3-3 3"/>
                        <path d="M15 9l-3 3 3 3"/>
                    </svg>
                </div>`
            }
            <div class="recipe-info">
                <h3 class="recipe-name">${escapeHtml(recipe.name)}</h3>
                <div class="recipe-meta">
                    <span class="recipe-time">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"/>
                            <polyline points="12,6 12,12 16,14"/>
                        </svg>
                        ${recipe.prepTime || 'N/A'}
                    </span>
                    <span class="recipe-difficulty">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
                        </svg>
                        ${recipe.difficulty || 'Facile'}
                    </span>
                </div>
            </div>
        </div>
    `).join('');
}

function renderEmptyState() {
    const emptyState = document.getElementById('empty-state');
    const hasRecipes = recipes && recipes.length > 0;
    const searchTerm = document.getElementById('recipe-search').value;
    
    if (!hasRecipes && !searchTerm) {
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';
    }
}

async function viewRecipe(recipeId) {
    try {
        currentRecipe = await recipeDB.getRecipe(recipeId);
        if (currentRecipe) {
            showRecipeDetail();
        }
    } catch (error) {
        console.error('Error loading recipe:', error);
        showNotification('Erreur lors du chargement de la recette', 'error');
    }
}

function showRecipeDetail() {
    if (!currentRecipe) return;
    
    const header = document.getElementById('recipe-detail-header');
    header.innerHTML = `
        ${currentRecipe.image ? 
            `<img src="${currentRecipe.image}" alt="${escapeHtml(currentRecipe.name)}" class="recipe-detail-image">` : 
            `<div class="recipe-detail-image" style="background: var(--page-bg); display: flex; align-items: center; justify-content: center;">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                    <path d="M9 9l3 3-3 3"/>
                    <path d="M15 9l-3 3 3 3"/>
                </svg>
            </div>`
        }
        <h1 class="recipe-detail-title">${escapeHtml(currentRecipe.name)}</h1>
        <div class="recipe-detail-meta">
            <div class="detail-meta-item">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12,6 12,12 16,14"/>
                </svg>
                <span>${currentRecipe.prepTime || 'Temps non défini'}</span>
            </div>
            <div class="detail-meta-item">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 2v20M2 12h20"/>
                </svg>
                <span>${currentRecipe.servings || 4} portion(s)</span>
            </div>
            <div class="detail-meta-item">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
                </svg>
                <span>${currentRecipe.difficulty || 'Facile'}</span>
            </div>
        </div>
        ${currentRecipe.ingredients ? `
            <div class="recipe-ingredients">
                <h3>Ingrédients</h3>
                <ul>
                    ${currentRecipe.ingredients.map(ing => `<li>${escapeHtml(ing)}</li>`).join('')}
                </ul>
            </div>
        ` : ''}
        ${currentRecipe.instructions ? `
            <div class="recipe-instructions">
                <h3>Instructions</h3>
                <ol>
                    ${currentRecipe.instructions.map(step => `<li>${escapeHtml(step)}</li>`).join('')}
                </ol>
            </div>
        ` : ''}
    `;
    
    showPage('recipe-detail-page');
}

// ===== Recipe Form =====
function addIngredient() {
    const container = document.getElementById('ingredients-list');
    const item = document.createElement('div');
    item.className = 'dynamic-item';
    item.innerHTML = `
        <input type="text" placeholder="Ex: 200g de poulet" class="ingredient-input">
        <button type="button" class="remove-item-btn" onclick="removeDynamicItem(this)">×</button>
    `;
    container.appendChild(item);
    item.querySelector('input').focus();
}

function addInstruction() {
    const container = document.getElementById('instructions-list');
    const item = document.createElement('div');
    item.className = 'dynamic-item';
    item.innerHTML = `
        <input type="text" placeholder="Ex: Faire mijoter 30 minutes" class="instruction-input">
        <button type="button" class="remove-item-btn" onclick="removeDynamicItem(this)">×</button>
    `;
    container.appendChild(item);
    item.querySelector('input').focus();
}

function removeDynamicItem(button) {
    const item = button.closest('.dynamic-item');
    item.remove();
}

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const preview = document.getElementById('preview-image');
            preview.src = e.target.result;
            preview.style.display = 'block';
            preview.parentElement.querySelector('.upload-placeholder').style.display = 'none';
        };
        reader.readAsDataURL(file);
    }
}

async function saveRecipe(event) {
    event.preventDefault();
    
    try {
        const formData = new FormData(event.target);
        const recipe = {
            name: document.getElementById('recipe-name').value,
            prepTime: document.getElementById('prep-time').value,
            servings: parseInt(document.getElementById('servings').value) || 4,
            difficulty: 'Facile',
            ingredients: Array.from(document.querySelectorAll('.ingredient-input'))
                .map(input => input.value.trim())
                .filter(value => value.length > 0),
            instructions: Array.from(document.querySelectorAll('.instruction-input'))
                .map(input => input.value.trim())
                .filter(value => value.length > 0)
        };
        
        // Add image if present
        const imageFile = document.getElementById('recipe-image').files[0];
        if (imageFile) {
            const reader = new FileReader();
            reader.onload = async (e) => {
                recipe.image = e.target.result;
                await recipeDB.addRecipe(recipe);
                await loadRecipes();
                showPage('home-page');
                showNotification('Recette sauvegardée avec succès !', 'success');
                resetRecipeForm();
            };
            reader.readAsDataURL(imageFile);
        } else {
            await recipeDB.addRecipe(recipe);
            await loadRecipes();
            showPage('home-page');
            showNotification('Recette sauvegardée avec succès !', 'success');
            resetRecipeForm();
        }
    } catch (error) {
        console.error('Error saving recipe:', error);
        showNotification('Erreur lors de la sauvegarde', 'error');
    }
}

function resetRecipeForm() {
    document.getElementById('recipe-form').reset();
    document.getElementById('ingredients-list').innerHTML = '';
    document.getElementById('instructions-list').innerHTML = '';
    document.getElementById('preview-image').style.display = 'none';
    document.querySelector('.upload-placeholder').style.display = 'flex';
}

// ===== Unit Converter =====
function convertUnits() {
    const value = parseFloat(document.getElementById('unit-value').value);
    const fromUnit = document.getElementById('from-unit').value;
    const toUnit = document.getElementById('to-unit').value;
    
    if (isNaN(value) || value <= 0) {
        showNotification('Veuillez entrer une valeur valide', 'error');
        return;
    }
    
    if (fromUnit === toUnit) {
        document.getElementById('conversion-result').textContent = `${value} ${getUnitName(fromUnit)}`;
        return;
    }
    
    const result = performConversion(value, fromUnit, toUnit);
    document.getElementById('conversion-result').textContent = `${result.toFixed(2)} ${getUnitName(toUnit)}`;
}

function performConversion(value, from, to) {
    // Conversion factors to base units (grams for weight, ml for volume)
    const conversions = {
        'g': { base: 'g', factor: 1 },
        'kg': { base: 'g', factor: 1000 },
        'ml': { base: 'ml', factor: 1 },
        'l': { base: 'ml', factor: 1000 },
        'tsp': { base: 'ml', factor: 5 },
        'tbsp': { base: 'ml', factor: 15 },
        'cup': { base: 'ml', factor: 240 }
    };
    
    const fromConversion = conversions[from];
    const toConversion = conversions[to];
    
    // Can't convert between weight and volume
    if (fromConversion.base !== toConversion.base) {
        showNotification('Impossible de convertir entre poids et volume', 'error');
        return value;
    }
    
    const baseValue = value * fromConversion.factor;
    return baseValue / toConversion.factor;
}

function getUnitName(unit) {
    const names = {
        'g': 'grammes',
        'kg': 'kilogrammes',
        'ml': 'millilitres',
        'l': 'litres',
        'tsp': 'cuillères à café',
        'tbsp': 'cuillères à soupe',
        'cup': 'tasses'
    };
    return names[unit] || unit;
}

// ===== Shopping List =====
async function addToShoppingList() {
    if (!currentRecipe || !currentRecipe.ingredients) {
        showNotification('Aucun ingrédient à ajouter', 'error');
        return;
    }
    
    try {
        for (const ingredient of currentRecipe.ingredients) {
            await recipeDB.addToShoppingList({ name: ingredient });
        }
        await loadShoppingList();
        showNotification(`${currentRecipe.ingredients.length} ingrédient(s) ajouté(s) à la liste`, 'success');
    } catch (error) {
        console.error('Error adding to shopping list:', error);
        showNotification('Erreur lors de l\'ajout à la liste', 'error');
    }
}

async function loadShoppingList() {
    try {
        shoppingList = await recipeDB.getShoppingList();
        renderShoppingList();
    } catch (error) {
        console.error('Error loading shopping list:', error);
        showNotification('Erreur lors du chargement de la liste', 'error');
    }
}

function renderShoppingList() {
    const container = document.getElementById('shopping-list-content');
    
    if (shoppingList.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17M17 13v8a2 2 0 01-2 2H9a2 2 0 01-2-2v-8"/>
                    </svg>
                </div>
                <h3>Liste de courses vide</h3>
                <p>Ajoutez des ingrédients depuis vos recettes !</p>
            </div>
        `;
        return;
    }
    
    // Group by category
    const categories = {};
    shoppingList.forEach(item => {
        if (!categories[item.category]) {
            categories[item.category] = [];
        }
        categories[item.category].push(item);
    });
    
    container.innerHTML = Object.entries(categories).map(([category, items]) => `
        <div class="shopping-category">
            <h3 class="category-title">${capitalizeFirst(category)}</h3>
            ${items.map(item => `
                <div class="shopping-item ${item.checked ? 'checked' : ''}">
                    <input type="checkbox" class="shopping-checkbox" 
                           ${item.checked ? 'checked' : ''} 
                           onchange="toggleShoppingItem(${item.id})">
                    <span class="shopping-item-text">${escapeHtml(item.name)}</span>
                    <button class="remove-item-btn" onclick="removeShoppingItem(${item.id})">×</button>
                </div>
            `).join('')}
        </div>
    `).join('');
}

async function toggleShoppingItem(id) {
    try {
        const item = shoppingList.find(item => item.id === id);
        if (item) {
            item.checked = !item.checked;
            await recipeDB.updateShoppingListItem(item);
            await loadShoppingList();
        }
    } catch (error) {
        console.error('Error toggling shopping item:', error);
        showNotification('Erreur lors de la mise à jour', 'error');
    }
}

async function removeShoppingItem(id) {
    try {
        await recipeDB.deleteShoppingListItem(id);
        await loadShoppingList();
        showNotification('Article supprimé', 'success');
    } catch (error) {
        console.error('Error removing shopping item:', error);
        showNotification('Erreur lors de la suppression', 'error');
    }
}

// ===== Cooking Mode =====
function startCookingMode() {
    if (!currentRecipe || !currentRecipe.instructions) {
        showNotification('Aucune instruction disponible', 'error');
        return;
    }
    
    // Prevent screen from sleeping (experimental, may not work on all devices)
    if ('wakeLock' in navigator) {
        navigator.wakeLock.request('screen').catch(() => {
            console.log('Wake lock not supported');
        });
    }
    
    const recipeName = document.getElementById('cooking-recipe-name');
    const instructionElement = document.getElementById('cooking-instruction');
    const currentStepElement = document.getElementById('current-step');
    const totalStepsElement = document.getElementById('total-steps');
    
    recipeName.textContent = currentRecipe.name;
    instructionElement.textContent = currentRecipe.instructions[0];
    currentStepElement.textContent = '1';
    totalStepsElement.textContent = currentRecipe.instructions.length;
    
    currentStep = 0;
    updateCookingControls();
    showPage('cooking-mode-page');
    
    // Prevent screen from going to sleep
    document.body.style.userSelect = 'none';
    document.body.style.webkitUserSelect = 'none';
}

function exitCookingMode() {
    showPage('recipe-detail-page');
    
    // Release wake lock
    if ('wakeLock' in navigator && navigator.wakeLock) {
        navigator.wakeLock.release().catch(() => {
            console.log('Error releasing wake lock');
        });
    }
    
    // Re-enable text selection
    document.body.style.userSelect = '';
    document.body.style.webkitUserSelect = '';
    
    // Clear timer
    if (cookingTimer) {
        clearInterval(cookingTimer);
        cookingTimer = null;
    }
}

function nextStep() {
    if (!currentRecipe || !currentRecipe.instructions) return;
    
    if (currentStep < currentRecipe.instructions.length - 1) {
        currentStep++;
        updateCookingDisplay();
    } else {
        showNotification('Recette terminée ! Félicitations !', 'success');
        exitCookingMode();
    }
}

function previousStep() {
    if (currentStep > 0) {
        currentStep--;
        updateCookingDisplay();
    }
}

function updateCookingDisplay() {
    const instructionElement = document.getElementById('cooking-instruction');
    const currentStepElement = document.getElementById('current-step');
    
    instructionElement.textContent = currentRecipe.instructions[currentStep];
    currentStepElement.textContent = currentStep + 1;
    
    updateCookingControls();
}

function updateCookingControls() {
    const prevBtn = document.getElementById('prev-step');
    const nextBtn = document.getElementById('next-step');
    
    prevBtn.disabled = currentStep === 0;
    nextBtn.textContent = currentStep === currentRecipe.instructions.length - 1 ? 'Terminer' : 'Suivant →';
}

// ===== Utility Functions =====
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--error)' : 'var(--primary-500)'};
        color: white;
        padding: 16px 20px;
        border-radius: 12px;
        font-weight: 500;
        z-index: 10000;
        box-shadow: var(--shadow-lg);
        transform: translateX(100%);
        transition: transform 300ms ease-out;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// ===== Event Listeners =====
document.addEventListener('DOMContentLoaded', async function() {
    try {
        // Initialize database
        await recipeDB.init();
        
        // Load initial data
        await loadRecipes();
        await loadShoppingList();
        
        // Setup form event listeners
        const recipeForm = document.getElementById('recipe-form');
        if (recipeForm) {
            recipeForm.addEventListener('submit', saveRecipe);
        }
        
        // Setup image upload
        const imageInput = document.getElementById('recipe-image');
        if (imageInput) {
            imageInput.addEventListener('change', handleImageUpload);
        }
        
        // Setup search
        const searchInput = document.getElementById('recipe-search');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                renderRecipeGrid();
                renderEmptyState();
            });
        }
        
        // Hide loading screen and show app
        setTimeout(() => {
            const loadingScreen = document.getElementById('loading-screen');
            const app = document.getElementById('app');
            
            if (loadingScreen && app) {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                    app.style.display = 'flex';
                }, 500);
            }
        }, 2000);
        
        // Register service worker for PWA functionality
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js')
                .then(registration => console.log('Service Worker registered:', registration))
                .catch(error => console.log('Service Worker registration failed:', error));
        }
        
    } catch (error) {
        console.error('Error initializing app:', error);
        showNotification('Erreur lors de l\'initialisation', 'error');
    }
});

// Handle page visibility change (for cooking mode)
document.addEventListener('visibilitychange', function() {
    if (document.hidden && currentPage === 'cooking-mode-page') {
        showNotification('L\'écran était en veille - la recette a été interrompue', 'warning');
    }
});

// Handle beforeunload (warn if in cooking mode)
window.addEventListener('beforeunload', function(e) {
    if (currentPage === 'cooking-mode-page') {
        e.preventDefault();
        e.returnValue = 'Êtes-vous sûr de vouloir quitter ? La cuisine sera interrompue.';
        return e.returnValue;
    }
});

// Handle orientation change
window.addEventListener('orientationchange', function() {
    setTimeout(() => {
        if (currentPage === 'cooking-mode-page') {
            // Adjust layout for portrait/landscape
            console.log('Orientation changed');
        }
    }, 100);
});

// Keyboard navigation support
document.addEventListener('keydown', function(e) {
    if (currentPage === 'cooking-mode-page') {
        switch(e.key) {
            case 'ArrowLeft':
            case 'ArrowUp':
                e.preventDefault();
                previousStep();
                break;
            case 'ArrowRight':
            case 'ArrowDown':
            case ' ':
                e.preventDefault();
                nextStep();
                break;
            case 'Escape':
                e.preventDefault();
                exitCookingMode();
                break;
        }
    }
});

// Touch gestures for cooking mode
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', function(e) {
    if (currentPage === 'cooking-mode-page') {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }
});

document.addEventListener('touchend', function(e) {
    if (currentPage === 'cooking-mode-page') {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        const diffX = touchStartX - touchEndX;
        const diffY = touchStartY - touchEndY;
        
        // Horizontal swipe detection
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
            if (diffX > 0) {
                // Swipe left - next step
                nextStep();
            } else {
                // Swipe right - previous step
                previousStep();
            }
        }
    }
});

// Export functions for global access
window.showPage = showPage;
window.showAddRecipe = showAddRecipe;
window.viewRecipe = viewRecipe;
window.addIngredient = addIngredient;
window.addInstruction = addInstruction;
window.removeDynamicItem = removeDynamicItem;
window.saveRecipe = saveRecipe;
window.convertUnits = convertUnits;
window.addToShoppingList = addToShoppingList;
window.toggleShoppingItem = toggleShoppingItem;
window.removeShoppingItem = removeShoppingItem;
window.startCookingMode = startCookingMode;
window.exitCookingMode = exitCookingMode;
window.nextStep = nextStep;
window.previousStep = previousStep;