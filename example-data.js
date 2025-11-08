// Exemple de données pour ReciMe PWA
// Ces données peuvent être utilisées pour pré-remplir l'application

const exampleRecipes = [
    {
        name: "Poulet aux Légumes Rôtis",
        prepTime: "45 min",
        servings: 4,
        difficulty: "Facile",
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=300&fit=crop",
        ingredients: [
            "4 filets de poulet",
            "2 carottes coupées en rondelles",
            "1 courgette en dés",
            "1 oignon rouge en quartiers",
            "3 pommes de terre coupées en cubes",
            "3 cs d'huile d'olive",
            "1 cs d'herbes de Provence",
            "Sel et poivre",
            "2 gousses d'ail hachées"
        ],
        instructions: [
            "Préchauffer le four à 200°C.",
            "Dans un grandbol, mélanger l'huile d'olive, les herbes de Provence, l'ail, le sel et le poivre.",
            "Ajouter les légumes et mélanger pour bien les enrober.",
            "Disposer les légumes sur une plaque de cuisson.",
            "Assaisonner le poulet et l'ajouter à la plaque.",
            "Faire rôtir 35-40 minutes en retournant à mi-cuisson.",
            "Servir chaud avec une salade verte."
        ]
    },
    {
        name: "Salade de Quinoa Méditerranéenne",
        prepTime: "20 min",
        servings: 2,
        difficulty: "Facile",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
        ingredients: [
            "150g de quinoa",
            "1 concombre coupé en dés",
            "200g de tomates cerises coupées en deux",
            "100g de feta émiettée",
            "50g d'olives noires",
            "2 cs d'huile d'olive",
            "1 cs de jus de citron",
            "1 gousse d’ail hachée",
            "Menthe fraîche",
            "Sel et poivre"
        ],
        instructions: [
            "Rincer la quinoa et la faire cuir 15 minutes dans de l'eau bouillante.",
            "Égoutter et laisser refroidir.",
            "Dans un grand bol, mélanger l'huile d'olive, le jus de citron, l'ail, le sel et le poivre.",
            "Ajouter la quinoa refroidie, le concombre, les tomates, les olives et la feta.",
            "Mélanger délicatement.",
            "Parsemer de menthe fraîche et servir."
        ]
    },
    {
        name: "Pâtes Carbonara",
        prepTime: "15 min",
        servings: 2,
        difficulty: "Moyen",
        image: "https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=400&h=300&fit=crop",
        ingredients: [
            "200g de spaghetti",
            "150g de pancetta ou bacon en dés",
            "3 jaunes d'œufs",
            "1 œuf entier",
            "50g de parmesan râpé",
            "Poivre noir",
            "Sel",
            "1 cs d'huile d'olive"
        ],
        instructions: [
            "Faire cuir les pâtes al dente selon les instructions du paquet.",
            "Dans une poêle, faire dorer la pancetta dans l'huile d'olive.",
            "Battre les jaunes d'œufs avec l'œuf entier, le parmesan et le poivre.",
            "Égoutter les pâtes en conservant un peu d'eau de cuisson.",
            "Ajouter les pâtes chaudes à la pancetta.",
            "Retirer du feu et ajouter le mélange d'œufs en remuant rapidement.",
            "Ajouter de l'eau de cuisson si nécessaire pour crémer la sauce.",
            "Servir immédiatement avec du parmesan supplémentaire."
        ]
    },
    {
        name: "Smoothie Vert Détox",
        prepTime: "5 min",
        servings: 1,
        difficulty: "Facile",
        image: "https://images.unsplash.com/photo-1556139943-4bdca53adf1e?w=400&h=300&fit=crop",
        ingredients: [
            "1 banane",
            "1 poignée d'épinards frais",
            "1/2 avocat",
            "1 pomme verte",
            "200ml de lait d'amande",
            "1 cs de miel",
            "Quelques feuilles de menthe",
            "Glaçons"
        ],
        instructions: [
            "Éplucher et couper tous les fruits.",
            "Verser le lait d'amande dans le blender.",
            "Ajouter les épinards, les fruits, le miel et la menthe.",
            "Mixer jusqu'à obtenir une consistance lisse.",
            "Ajouter des glaçons et mixer à nouveau.",
            "Verser dans un grand verre et servir immédiatement."
        ]
    },
    {
        name: "Tarte aux Pommes",
        prepTime: "1h 30 min",
        servings: 8,
        difficulty: "Difficile",
        image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&h=300&fit=crop",
        ingredients: [
            "1 pâte sablée",
            "6 pommes Golden",
            "50g de sucre",
            "2 cs de farine",
            "1 cs de cannelle",
            "1 jaune d'œuf",
            "20g de beurre",
            "1 cs de sucre vanillé"
        ],
        instructions: [
            "Préchauffer le four à 180°C.",
            "Éplucher et couper les pommes en fines lamelles.",
            "Mélanger le sucre, la farine et la cannelle.",
            "Disposer la pâte dans un molde à tarte beurré.",
            "Répartir la moitié du mélange sucre-farine.",
            "Disposer les lamelles de pommes en rosace.",
            "Saupoudrer du mélange restant.",
            "Badigeonner les bords de jaune d'œuf.",
            "Enfourner 45-50 minutes.",
            "Saupoudrer de sucre vanillé à la sortie du four."
        ]
    },
    {
        name: "Soupe de Potimarron",
        prepTime: "30 min",
        servings: 4,
        difficulty: "Facile",
        image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=300&fit=crop",
        ingredients: [
            "1 potimarron moyen",
            "1 oignon",
            "2 gousses d'ail",
            "1L de bouillon de légumes",
            "150ml de crème fraîche",
            "2 cs d'huile d'olive",
            "Sel et poivre",
            "Noisettes concassées (garniture)"
        ],
        instructions: [
            "Éplucher et épépiner le potimarron, le couper en cubes.",
            "Émincer l'oignon et hacher l'ail.",
            "Faire chauffer l'huile d'olive dans une grande casserole.",
            "Faire revenir l'oignon et l'ail 5 minutes.",
            "Ajouter les cubes de potimarron et faire revenir 5 minutes.",
            "Verser le bouillon et porter à ébullition.",
            "Faire cuir 20 minutes jusqu'à ce que les légumes soient tendres.",
            "Mixer la soupe jusqu'à obtenir une consistance lisse.",
            "Ajouter la crème, saler et poivrer.",
            "Servir chaud avec des noisettes concassées."
        ]
    }
];

// Fonction pour insérer les données d'exemple
function insertExampleData() {
    console.log('Données d\'exemple disponibles :');
    console.log(exampleRecipes);
    
    // Pour utiliser ces données, vous pouvez les ajouter à la base de données :
    // exampleRecipes.forEach(recipe => recipeDB.addRecipe(recipe));
}

// Convertisseur d'unités - Table de conversion
const unitConversions = {
    // Poids (vers gramme)
    'g': { base: 'g', factor: 1 },
    'kg': { base: 'g', factor: 1000 },
    'oz': { base: 'g', factor: 28.35 },
    'lb': { base: 'g', factor: 453.59 },
    
    // Volume (vers millilitre)
    'ml': { base: 'ml', factor: 1 },
    'l': { base: 'ml', factor: 1000 },
    'tsp': { base: 'ml', factor: 5 },
    'tbsp': { base: 'ml', factor: 15 },
    'cup': { base: 'ml', factor: 240 },
    'fl_oz': { base: 'ml', factor: 29.57 },
    
    // Température
    'c': { type: 'temperature', toCelsius: (v) => v, fromCelsius: (v) => v },
    'f': { type: 'temperature', toCelsius: (v) => (v - 32) * 5/9, fromCelsius: (v) => (v * 9/5) + 32 }
};

// Exporter pour utilisation globale
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { exampleRecipes, unitConversions };
}