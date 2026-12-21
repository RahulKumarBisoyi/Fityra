/**
 * Fityra Nutrition Database — Verified Food Catalog & Serving Reference
 * Provides deterministic nutrient data based on standard IFCT (Indian Food Composition Tables)
 * and USDA FoodData Central databases. Zero invented AI figures.
 */

export const DIETARY_PREFERENCES = {
  VEGETARIAN: 'vegetarian',
  EGGETARIAN: 'eggetarian',
  NON_VEGETARIAN: 'non_vegetarian',
};

export const MEAL_TYPES = {
  BREAKFAST: 'breakfast',
  LUNCH: 'lunch',
  SNACKS: 'snacks',
  DINNER: 'dinner',
};

export const SAMPLE_FOOD_DATABASE = [
  // --- GRAINS & BREADS ---
  {
    id: 'food-roti',
    name: 'Whole Wheat Roti / Chapati',
    category: 'grains',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 medium roti (35g)',
    defaultGrams: 35,
    caloriesPer100g: 297,
    proteinPer100g: 10.4,
    carbsPer100g: 58.0,
    fatPer100g: 2.5,
    fiberPer100g: 9.0,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER],
    visualKeywords: ['roti', 'chapati', 'flatbread', 'bread'],
  },
  {
    id: 'food-oats',
    name: 'Rolled Oats (Dry)',
    category: 'grains',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 standard bowl (50g)',
    defaultGrams: 50,
    caloriesPer100g: 389,
    proteinPer100g: 13.2,
    carbsPer100g: 66.3,
    fatPer100g: 6.9,
    fiberPer100g: 10.6,
    commonMeals: [MEAL_TYPES.BREAKFAST, MEAL_TYPES.SNACKS],
    visualKeywords: ['oats', 'oatmeal', 'porridge', 'cereal'],
  },
  {
    id: 'food-rice-brown',
    name: 'Cooked Brown Rice',
    category: 'grains',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 katori / cup (150g)',
    defaultGrams: 150,
    caloriesPer100g: 112,
    proteinPer100g: 2.6,
    carbsPer100g: 23.5,
    fatPer100g: 0.9,
    fiberPer100g: 1.8,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER],
    visualKeywords: ['brown rice', 'grain'],
  },
  {
    id: 'food-rice-white',
    name: 'Cooked White Basmati Rice',
    category: 'grains',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 katori / cup (150g)',
    defaultGrams: 150,
    caloriesPer100g: 130,
    proteinPer100g: 2.7,
    carbsPer100g: 28.2,
    fatPer100g: 0.3,
    fiberPer100g: 0.4,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER],
    visualKeywords: ['rice', 'white rice', 'basmati'],
  },
  {
    id: 'food-bread-wheat',
    name: 'Whole Wheat Bread',
    category: 'grains',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '2 standard slices (60g)',
    defaultGrams: 60,
    caloriesPer100g: 247,
    proteinPer100g: 12.0,
    carbsPer100g: 41.0,
    fatPer100g: 3.4,
    fiberPer100g: 6.0,
    commonMeals: [MEAL_TYPES.BREAKFAST, MEAL_TYPES.SNACKS],
    visualKeywords: ['bread', 'toast', 'sandwich'],
  },

  // --- DAIRY & SOY ---
  {
    id: 'food-paneer',
    name: 'Low-Fat Paneer / Cottage Cheese',
    category: 'dairy',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 cup cubes (100g)',
    defaultGrams: 100,
    caloriesPer100g: 180,
    proteinPer100g: 18.0,
    carbsPer100g: 4.0,
    fatPer100g: 10.0,
    fiberPer100g: 0.0,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER, MEAL_TYPES.SNACKS],
    visualKeywords: ['paneer', 'cottage cheese', 'curd cheese', 'white cubes'],
  },
  {
    id: 'food-curd',
    name: 'Plain Greek Yogurt / Curd (Dahi)',
    category: 'dairy',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 medium katori (150g)',
    defaultGrams: 150,
    caloriesPer100g: 61,
    proteinPer100g: 4.5,
    carbsPer100g: 4.7,
    fatPer100g: 3.2,
    fiberPer100g: 0.0,
    commonMeals: [MEAL_TYPES.BREAKFAST, MEAL_TYPES.LUNCH, MEAL_TYPES.SNACKS],
    visualKeywords: ['curd', 'yogurt', 'dahi', 'bowl'],
  },
  {
    id: 'food-milk-toned',
    name: 'Toned Cow Milk (Low Fat)',
    category: 'dairy',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 standard glass (200ml)',
    defaultGrams: 200,
    caloriesPer100g: 58,
    proteinPer100g: 3.2,
    carbsPer100g: 4.8,
    fatPer100g: 3.0,
    fiberPer100g: 0.0,
    commonMeals: [MEAL_TYPES.BREAKFAST, MEAL_TYPES.SNACKS],
    visualKeywords: ['milk', 'glass', 'beverage'],
  },
  {
    id: 'food-tofu',
    name: 'Firm Organic Tofu',
    category: 'dairy',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 serving (100g)',
    defaultGrams: 100,
    caloriesPer100g: 144,
    proteinPer100g: 17.3,
    carbsPer100g: 2.8,
    fatPer100g: 8.7,
    fiberPer100g: 2.3,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER],
    visualKeywords: ['tofu', 'soy', 'bean curd'],
  },
  {
    id: 'food-soya-chunks',
    name: 'Soya Chunks (Mealmaker, Boiled)',
    category: 'legumes',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 portion cooked (100g)',
    defaultGrams: 100,
    caloriesPer100g: 152,
    proteinPer100g: 26.0,
    carbsPer100g: 16.0,
    fatPer100g: 0.5,
    fiberPer100g: 6.5,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER],
    visualKeywords: ['soya', 'chunks', 'curry'],
  },

  // --- LEGUMES & PULSES ---
  {
    id: 'food-lentils',
    name: 'Cooked Yellow Moong Dal (Lentil Soup)',
    category: 'legumes',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 medium bowl (200g)',
    defaultGrams: 200,
    caloriesPer100g: 116,
    proteinPer100g: 8.2,
    carbsPer100g: 19.5,
    fatPer100g: 0.6,
    fiberPer100g: 5.2,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER],
    visualKeywords: ['dal', 'lentil', 'soup', 'yellow dal', 'sambar'],
  },
  {
    id: 'food-rajma',
    name: 'Cooked Kidney Beans (Rajma Curry)',
    category: 'legumes',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 medium bowl (200g)',
    defaultGrams: 200,
    caloriesPer100g: 127,
    proteinPer100g: 8.7,
    carbsPer100g: 22.8,
    fatPer100g: 0.5,
    fiberPer100g: 6.4,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER],
    visualKeywords: ['rajma', 'beans', 'kidney beans', 'curry'],
  },
  {
    id: 'food-chana',
    name: 'Cooked Chickpeas (Chole / Chana)',
    category: 'legumes',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 bowl (180g)',
    defaultGrams: 180,
    caloriesPer100g: 164,
    proteinPer100g: 8.9,
    carbsPer100g: 27.4,
    fatPer100g: 2.6,
    fiberPer100g: 7.6,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER],
    visualKeywords: ['chana', 'chickpeas', 'chole'],
  },

  // --- EGGS ---
  {
    id: 'food-eggs',
    name: 'Whole Boiled Egg',
    category: 'eggs',
    dietPreference: DIETARY_PREFERENCES.EGGETARIAN,
    servingUnit: '1 large egg (50g)',
    defaultGrams: 50,
    caloriesPer100g: 155,
    proteinPer100g: 13.0,
    carbsPer100g: 1.1,
    fatPer100g: 11.0,
    fiberPer100g: 0.0,
    commonMeals: [MEAL_TYPES.BREAKFAST, MEAL_TYPES.SNACKS],
    visualKeywords: ['egg', 'boiled egg', 'hard boiled'],
  },
  {
    id: 'food-egg-whites',
    name: 'Boiled Egg Whites (2 whites)',
    category: 'eggs',
    dietPreference: DIETARY_PREFERENCES.EGGETARIAN,
    servingUnit: '2 egg whites (66g)',
    defaultGrams: 66,
    caloriesPer100g: 52,
    proteinPer100g: 11.0,
    carbsPer100g: 0.7,
    fatPer100g: 0.2,
    fiberPer100g: 0.0,
    commonMeals: [MEAL_TYPES.BREAKFAST, MEAL_TYPES.SNACKS],
    visualKeywords: ['egg white', 'white'],
  },
  {
    id: 'food-egg-omelette',
    name: '2-Egg Veggie Omelette (Minimal Oil)',
    category: 'eggs',
    dietPreference: DIETARY_PREFERENCES.EGGETARIAN,
    servingUnit: '1 whole omelette (120g)',
    defaultGrams: 120,
    caloriesPer100g: 154,
    proteinPer100g: 11.0,
    carbsPer100g: 2.5,
    fatPer100g: 11.2,
    fiberPer100g: 0.6,
    commonMeals: [MEAL_TYPES.BREAKFAST, MEAL_TYPES.DINNER],
    visualKeywords: ['omelette', 'eggs', 'frittata'],
  },

  // --- POULTRY & SEAFOOD ---
  {
    id: 'food-chicken',
    name: 'Grilled Skinless Chicken Breast',
    category: 'poultry',
    dietPreference: DIETARY_PREFERENCES.NON_VEGETARIAN,
    servingUnit: '1 palm-sized piece (150g)',
    defaultGrams: 150,
    caloriesPer100g: 165,
    proteinPer100g: 31.0,
    carbsPer100g: 0.0,
    fatPer100g: 3.6,
    fiberPer100g: 0.0,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER],
    visualKeywords: ['chicken', 'chicken breast', 'grilled chicken', 'meat', 'poultry'],
  },
  {
    id: 'food-fish-fillet',
    name: 'Steamed / Pan-Seared Fish Fillet',
    category: 'seafood',
    dietPreference: DIETARY_PREFERENCES.NON_VEGETARIAN,
    servingUnit: '1 medium fillet (150g)',
    defaultGrams: 150,
    caloriesPer100g: 124,
    proteinPer100g: 24.0,
    carbsPer100g: 0.0,
    fatPer100g: 2.8,
    fiberPer100g: 0.0,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER],
    visualKeywords: ['fish', 'salmon', 'fillet', 'seafood'],
  },

  // --- FRUITS & NUTS ---
  {
    id: 'food-banana',
    name: 'Fresh Banana',
    category: 'fruits',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 medium banana (118g)',
    defaultGrams: 118,
    caloriesPer100g: 89,
    proteinPer100g: 1.1,
    carbsPer100g: 22.8,
    fatPer100g: 0.3,
    fiberPer100g: 2.6,
    commonMeals: [MEAL_TYPES.BREAKFAST, MEAL_TYPES.SNACKS],
    visualKeywords: ['banana', 'fruit', 'yellow fruit'],
  },
  {
    id: 'food-apple',
    name: 'Fresh Crisp Apple',
    category: 'fruits',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 medium apple (150g)',
    defaultGrams: 150,
    caloriesPer100g: 52,
    proteinPer100g: 0.3,
    carbsPer100g: 13.8,
    fatPer100g: 0.2,
    fiberPer100g: 2.4,
    commonMeals: [MEAL_TYPES.BREAKFAST, MEAL_TYPES.SNACKS],
    visualKeywords: ['apple', 'red apple', 'fruit'],
  },
  {
    id: 'food-almonds',
    name: 'Raw California Almonds',
    category: 'nuts_seeds',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 small handful (15 nuts / 18g)',
    defaultGrams: 18,
    caloriesPer100g: 579,
    proteinPer100g: 21.2,
    carbsPer100g: 21.6,
    fatPer100g: 49.9,
    fiberPer100g: 12.5,
    commonMeals: [MEAL_TYPES.SNACKS, MEAL_TYPES.BREAKFAST],
    visualKeywords: ['almonds', 'nuts', 'dry fruits'],
  },
  {
    id: 'food-peanut-butter',
    name: 'All-Natural Unsweetened Peanut Butter',
    category: 'nuts_seeds',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 level tablespoon (16g)',
    defaultGrams: 16,
    caloriesPer100g: 588,
    proteinPer100g: 25.0,
    carbsPer100g: 20.0,
    fatPer100g: 50.0,
    fiberPer100g: 6.0,
    commonMeals: [MEAL_TYPES.BREAKFAST, MEAL_TYPES.SNACKS],
    visualKeywords: ['peanut butter', 'spread', 'paste'],
  },

  // --- VEGETABLES & SALADS ---
  {
    id: 'food-mixed-salad',
    name: 'Fresh Garden Salad (Cucumber, Tomato, Lemon)',
    category: 'vegetables',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 large bowl (150g)',
    defaultGrams: 150,
    caloriesPer100g: 20,
    proteinPer100g: 1.0,
    carbsPer100g: 3.8,
    fatPer100g: 0.2,
    fiberPer100g: 1.8,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER],
    visualKeywords: ['salad', 'cucumber', 'tomato', 'lettuce', 'green salad'],
  },
  {
    id: 'food-cooked-spinach',
    name: 'Steamed / Lightly Sautéed Spinach (Palak)',
    category: 'vegetables',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 cup cooked (120g)',
    defaultGrams: 120,
    caloriesPer100g: 32,
    proteinPer100g: 3.0,
    carbsPer100g: 4.5,
    fatPer100g: 0.6,
    fiberPer100g: 2.8,
    commonMeals: [MEAL_TYPES.LUNCH, MEAL_TYPES.DINNER],
    visualKeywords: ['spinach', 'greens', 'palak', 'vegetable'],
  },

  // --- SUPPLEMENTARY STAPLES ---
  {
    id: 'food-whey-protein',
    name: 'Whey Protein Isolate / Concentrate (1 Scoop)',
    category: 'dairy',
    dietPreference: DIETARY_PREFERENCES.VEGETARIAN,
    servingUnit: '1 level scoop (30g)',
    defaultGrams: 30,
    caloriesPer100g: 393,
    proteinPer100g: 80.0,
    carbsPer100g: 6.0,
    fatPer100g: 4.0,
    fiberPer100g: 0.0,
    commonMeals: [MEAL_TYPES.SNACKS, MEAL_TYPES.BREAKFAST],
    visualKeywords: ['protein powder', 'shake', 'whey'],
  },
];

/**
 * Search helper for the verified food database
 */
export function searchFoods(query = '', dietPreference = null) {
  const cleanQuery = query.trim().toLowerCase();
  let results = SAMPLE_FOOD_DATABASE;

  if (dietPreference) {
    if (dietPreference === DIETARY_PREFERENCES.VEGETARIAN) {
      results = results.filter((f) => f.dietPreference === DIETARY_PREFERENCES.VEGETARIAN);
    } else if (dietPreference === DIETARY_PREFERENCES.EGGETARIAN) {
      results = results.filter((f) => f.dietPreference !== DIETARY_PREFERENCES.NON_VEGETARIAN);
    }
  }

  if (!cleanQuery) {
    return results;
  }

  const queryWords = cleanQuery.split(/\s+/).filter(Boolean);

  return results.filter((f) => {
    const nameLower = f.name.toLowerCase();
    const catLower = f.category.toLowerCase();
    const keywords = f.visualKeywords || [];

    // Exact phrase match
    if (nameLower.includes(cleanQuery) || catLower.includes(cleanQuery)) {
      return true;
    }

    // Token-based keyword match
    return queryWords.some(
      (word) =>
        nameLower.includes(word) ||
        catLower.includes(word) ||
        keywords.some((k) => k.toLowerCase().includes(word))
    );
  });
}

/**
 * Filters foods by dietary preference tag
 */
export function filterFoodsByPreference(foods = SAMPLE_FOOD_DATABASE, preference = DIETARY_PREFERENCES.VEGETARIAN) {
  if (!preference || preference === 'all') return foods;
  if (preference === DIETARY_PREFERENCES.VEGETARIAN) {
    return foods.filter((f) => f.dietPreference === DIETARY_PREFERENCES.VEGETARIAN);
  }
  if (preference === DIETARY_PREFERENCES.EGGETARIAN) {
    return foods.filter((f) => f.dietPreference !== DIETARY_PREFERENCES.NON_VEGETARIAN);
  }
  return foods;
}
