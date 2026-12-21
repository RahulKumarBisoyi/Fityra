/**
 * Fityra Nutrition Engine Architecture
 *
 * Requirements:
 * - Deterministic, verified math for calories and protein (no AI inventions).
 * - Safe limits: sustainable deficits, never promise rapid weight loss, safety calorie floor.
 * - Under-18 safety pathway: avoids caloric restriction during adolescent growth phases.
 * - Clear distinction between planned food and consumed food.
 * - Protein targets scaled responsibly based on personal and goal context.
 * - Vegetarian, eggetarian, non-vegetarian dietary preference filtering.
 * - BMI calculation with appropriate medical caveats and context.
 */

import { DIETARY_PREFERENCES, MEAL_TYPES, SAMPLE_FOOD_DATABASE } from './sampleMeals.js';

export const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
};

// Clinical minimum intake floors to prevent metabolic downregulation and nutrient deficiencies
export const MIN_CALORIE_FLOORS = {
  male: 1500,
  female: 1200,
  neutral: 1350,
};

export const MIN_CALORIE_FLOOR = 1200; // Baseline absolute floor

/**
 * Calculates Body Mass Index (BMI) and provides an evidence-based clinical context.
 *
 * @param {number} weightKg
 * @param {number} heightCm
 * @returns {object} BMI value, classification category, and health disclaimer
 */
export function calculateBMI(weightKg, heightCm) {
  const weight = Number(weightKg);
  const height = Number(heightCm);

  if (!weight || !height || weight <= 0 || height <= 0) {
    return {
      bmi: null,
      category: 'Unknown',
      summary: 'Please provide valid height and weight to calculate BMI.',
      disclaimer: '',
    };
  }

  const heightM = height / 100;
  const bmiRaw = weight / (heightM * heightM);
  const bmi = Math.round(bmiRaw * 10) / 10;

  let category = 'Normal weight';
  let summary = 'Within the standard epidemiological population range.';

  if (bmi < 18.5) {
    category = 'Underweight';
    summary = 'Below the standard population reference range.';
  } else if (bmi >= 18.5 && bmi < 25.0) {
    category = 'Normal weight';
    summary = 'Within the standard reference range.';
  } else if (bmi >= 25.0 && bmi < 30.0) {
    category = 'Overweight';
    summary = 'Above the standard reference range.';
  } else {
    category = 'Obesity';
    summary = 'Significantly elevated relative to standard population height benchmarks.';
  }

  const disclaimer =
    'BMI is an epidemiological population screening metric, not a complete measure of individual body composition or health. It does not measure body fat percentage, skeletal muscle mass, visceral fat, or metabolic health. Athletes and active individuals may have a high BMI due to healthy muscle mass. Use it as one contextual marker alongside physical stamina, mobility, and diet quality.';

  return {
    bmi,
    category,
    summary,
    disclaimer,
    epidemiologicalDisclaimer: disclaimer,
  };
}

/**
 * Calculates sustainable daily calorie and protein targets with under-18 safety pathways.
 *
 * @param {object} profile
 * @param {number} profile.weightKg
 * @param {number} profile.heightCm
 * @param {number} profile.age
 * @param {string} [profile.gender] - 'male', 'female', or neutral
 * @param {string} [profile.activityLevel] - 'sedentary', 'lightly_active', etc.
 * @param {string} [profile.goal] - 'weight_loss', 'weight_maintenance', 'general_fitness'
 * @returns {object} Calculated daily targets, safety notices, and estimates explanation
 */
export function calculateEnergyAndProteinTargets(profile = {}) {
  const weightKg = Math.min(300, Math.max(30, Number(profile.weightKg) || 70));
  const heightCm = Math.min(250, Math.max(100, Number(profile.heightCm) || 170));
  const age = Math.min(100, Math.max(10, Number(profile.age) || 28));
  const gender = profile.gender || 'neutral';
  const activityLevel = profile.activityLevel || 'lightly_active';
  const goal = profile.goal || 'general_fitness';

  // Mifflin - St Jeor Equation for Basal Metabolic Rate
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
  } else if (gender === 'female') {
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  } else {
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 78;
  }

  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || 1.375;
  const tdee = Math.round(bmr * multiplier);

  let targetCalories = tdee;
  let safetyNotice = null;
  const isUnder18 = age < 18;
  let appliedDeficitKcal = 0;

  const floorForGender = MIN_CALORIE_FLOORS[gender] || MIN_CALORIE_FLOOR;

  if (isUnder18) {
    // Under-18 safety pathway: Caloric restriction is clinically contraindicated for developing adolescents
    targetCalories = tdee;
    appliedDeficitKcal = 0;
    safetyNotice =
      'Pediatric Growth Notice: Adolescent Growth Pathway Active. Caloric restriction is clinically contraindicated during growth phases. Targets are set to full maintenance (TDEE) to safeguard bone density, organ maturation, and hormonal development.';
  } else if (goal === 'weight_loss') {
    // Sustainable deficit: 350-500 kcal, respecting gender safety floors
    const rawDeficit = tdee - 400;
    targetCalories = Math.max(floorForGender, rawDeficit);
    appliedDeficitKcal = tdee - targetCalories;

    if (rawDeficit < floorForGender) {
      safetyNotice = `Calorie target maintained at clinical safety floor (${floorForGender} kcal). More aggressive deficits are unsafe for lean mass preservation and metabolic health.`;
    }
  } else if (goal === 'weight_maintenance') {
    targetCalories = tdee;
    appliedDeficitKcal = 0;
  } else if (goal === 'general_fitness') {
    targetCalories = tdee;
    appliedDeficitKcal = 0;
  }

  // Goal-contextual protein targets (g/kg of body weight)
  let proteinFactor = 1.4;
  if (goal === 'weight_loss') {
    // Higher protein preserves lean muscle tissue during a caloric deficit
    proteinFactor = 1.8;
  } else if (goal === 'general_fitness' || goal === 'weight_maintenance') {
    proteinFactor = 1.5;
  }

  if (activityLevel === 'very_active') {
    proteinFactor = Math.min(2.2, proteinFactor + 0.2);
  }

  const targetProteinGrams = Math.round(weightKg * proteinFactor);

  const explanation =
    'All calorie and protein targets are predictive estimates based on the Mifflin-St Jeor equation and physical activity factors. Individual metabolic rates vary with lean muscle mass, ambient temperature, sleep, and non-exercise thermogenesis. Use these numbers as a reliable baseline and adjust based on actual progress over 3-4 weeks.';

  return {
    bmr: Math.round(bmr),
    tdee,
    targetCalories,
    targetProteinGrams,
    proteinGramsPerKg: proteinFactor,
    appliedDeficitKcal,
    safetyNotice,
    isUnder18,
    isSustainable: true,
    explanation,
    explanations: {
      deficit: safetyNotice || (isUnder18 ? 'Pediatric Growth Notice' : 'Sustainable 400 kcal deficit applied'),
      protein: `${proteinFactor} g/kg chosen for ${goal}`,
      general: explanation,
    },
  };
}

/**
 * Calculates exact nutrition numbers for a portion of food.
 */
export function calculatePortionNutrition(foodItem, grams) {
  if (!foodItem) {
    return { grams: 0, calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 };
  }
  const portionGrams = Math.max(1, Number(grams) || foodItem.defaultGrams || foodItem.servingGrams || 100);
  const ratio = portionGrams / 100;

  const calPer100 = foodItem.caloriesPer100g !== undefined
    ? foodItem.caloriesPer100g
    : (foodItem.calories !== undefined
        ? (foodItem.servingGrams ? (foodItem.calories / foodItem.servingGrams) * 100 : foodItem.calories)
        : 0);

  const protPer100 = foodItem.proteinPer100g !== undefined
    ? foodItem.proteinPer100g
    : (foodItem.protein !== undefined
        ? (foodItem.servingGrams ? (foodItem.protein / foodItem.servingGrams) * 100 : foodItem.protein)
        : 0);

  const carbsPer100 = foodItem.carbsPer100g !== undefined
    ? foodItem.carbsPer100g
    : (foodItem.carbs !== undefined
        ? (foodItem.servingGrams ? (foodItem.carbs / foodItem.servingGrams) * 100 : foodItem.carbs)
        : 0);

  const fatPer100 = foodItem.fatPer100g !== undefined
    ? foodItem.fatPer100g
    : (foodItem.fat !== undefined
        ? (foodItem.servingGrams ? (foodItem.fat / foodItem.servingGrams) * 100 : foodItem.fat)
        : 0);

  return {
    grams: portionGrams,
    calories: Math.round(calPer100 * ratio),
    proteinGrams: Math.round(protPer100 * ratio * 10) / 10,
    carbsGrams: Math.round(carbsPer100 * ratio * 10) / 10,
    fatGrams: Math.round(fatPer100 * ratio * 10) / 10,
  };
}

/**
 * Distinguishes between planned food and actually consumed food.
 *
 * @param {Array<object>} mealEntries - List of entries with { food, grams, isConsumed, mealType }
 * @returns {object} Aggregated planned and consumed totals
 */
export function calculateDailyNutritionTotals(mealEntries = []) {
  let plannedCalories = 0;
  let plannedProtein = 0;
  let consumedCalories = 0;
  let consumedProtein = 0;

  const byMealType = {
    [MEAL_TYPES.BREAKFAST]: { plannedCalories: 0, consumedCalories: 0, items: [] },
    [MEAL_TYPES.LUNCH]: { plannedCalories: 0, consumedCalories: 0, items: [] },
    [MEAL_TYPES.SNACKS]: { plannedCalories: 0, consumedCalories: 0, items: [] },
    [MEAL_TYPES.DINNER]: { plannedCalories: 0, consumedCalories: 0, items: [] },
  };

  mealEntries.forEach((entry) => {
    const nutrition = calculatePortionNutrition(entry.food, entry.grams);
    plannedCalories += nutrition.calories;
    plannedProtein += nutrition.proteinGrams;

    if (entry.isConsumed) {
      consumedCalories += nutrition.calories;
      consumedProtein += nutrition.proteinGrams;
    }

    const meal = byMealType[entry.mealType] || byMealType[MEAL_TYPES.SNACKS];
    meal.plannedCalories += nutrition.calories;
    if (entry.isConsumed) meal.consumedCalories += nutrition.calories;
    meal.items.push({ ...entry, nutrition });
  });

  return {
    planned: {
      calories: Math.round(plannedCalories),
      proteinGrams: Math.round(plannedProtein * 10) / 10,
    },
    consumed: {
      calories: Math.round(consumedCalories),
      proteinGrams: Math.round(consumedProtein * 10) / 10,
    },
    byMealType,
  };
}

/**
 * Filters food items suitable for user dietary preference.
 */
export function filterFoodsByPreference(foods = SAMPLE_FOOD_DATABASE, preference = DIETARY_PREFERENCES.VEGETARIAN) {
  if (preference === DIETARY_PREFERENCES.NON_VEGETARIAN) {
    return foods; // All foods acceptable
  }
  if (preference === DIETARY_PREFERENCES.EGGETARIAN) {
    return foods.filter((f) => f.dietPreference !== DIETARY_PREFERENCES.NON_VEGETARIAN);
  }
  return foods.filter((f) => f.dietPreference === DIETARY_PREFERENCES.VEGETARIAN);
}
