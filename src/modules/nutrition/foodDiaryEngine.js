/**
 * Fityra Food Diary Engine
 *
 * Implements deterministic food logging, portion adjustments, duplicate prevention,
 * and unified daily totals aggregation.
 */

import { MEAL_TYPES } from './sampleMeals.js';
import { calculatePortionNutrition } from './nutritionEngine.js';

/**
 * Returns formatted ISO date string for today (YYYY-MM-DD).
 */
export function getTodayDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validates food entry parameters.
 */
export function validateDiaryInput({ food, grams, mealType }) {
  const errors = [];

  if (!food || typeof food !== 'object' || !food.id) {
    errors.push('A valid food item must be selected from the database.');
  }

  const numericGrams = Number(grams);
  if (isNaN(numericGrams) || numericGrams <= 0) {
    errors.push('Portion quantity must be greater than 0 grams.');
  } else if (numericGrams > 2500) {
    errors.push('Portion quantity cannot exceed 2500 grams in a single entry.');
  }

  const validMeals = Object.values(MEAL_TYPES);
  if (!mealType || !validMeals.includes(mealType)) {
    errors.push(`Meal category must be one of: ${validMeals.join(', ')}.`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Creates a standardized food diary entry record.
 */
export function createDiaryEntry({
  food,
  grams,
  mealType = MEAL_TYPES.BREAKFAST,
  date = getTodayDateString(),
  source = 'manual',
}) {
  const validation = validateDiaryInput({ food, grams, mealType });
  if (!validation.isValid) {
    throw new Error(validation.errors.join(' '));
  }

  const portionGrams = Math.round(Number(grams));
  const nutrition = calculatePortionNutrition(food, portionGrams);
  const now = Date.now();

  return {
    id: `entry_${now}_${Math.random().toString(36).substring(2, 8)}`,
    date,
    mealType,
    foodId: food.id,
    foodName: food.name,
    category: food.category || 'other',
    dietPreference: food.dietPreference,
    grams: portionGrams,
    servingDescription: `${portionGrams}g`,
    calories: nutrition.calories,
    protein: nutrition.proteinGrams,
    proteinGrams: nutrition.proteinGrams,
    carbsGrams: nutrition.carbsGrams,
    fatGrams: nutrition.fatGrams,
    source, // 'manual' | 'photo'
    loggedAt: new Date(now).toISOString(),
    timestampMs: now,
  };
}

/**
 * Convenience alias for creating food log entry
 */
export function createFoodLogEntry(food, grams, mealType = MEAL_TYPES.BREAKFAST, date = getTodayDateString()) {
  return createDiaryEntry({ food, grams, mealType, date });
}

/**
 * Checks if a food entry is a duplicate logged within a debounce window.
 */
export function isDuplicateLog(existingEntries = [], foodId, mealType, date = getTodayDateString(), debounceWindowMs = 2500) {
  const now = Date.now();
  return existingEntries.some((entry) => {
    const isSameFood = entry.foodId === foodId;
    const isSameMeal = entry.mealType === mealType;
    const isSameDate = entry.date === date;
    const entryTime = entry.timestampMs || entry.loggedAtMs || now;
    const timeDelta = Math.abs(now - entryTime);

    return isSameFood && isSameMeal && isSameDate && timeDelta < debounceWindowMs;
  });
}

/**
 * Adds an entry to the diary while preventing duplicate logging caused by repeated taps.
 */
export function addDiaryEntry(existingEntries = [], newEntry, debounceWindowMs = 2500) {
  if (!newEntry || !newEntry.foodId) {
    return existingEntries;
  }

  const isDuplicate = existingEntries.some((entry) => {
    const isSameFood = entry.foodId === newEntry.foodId;
    const isSameMeal = entry.mealType === newEntry.mealType;
    const isSameDate = entry.date === newEntry.date;
    const isSamePortion = Math.abs(entry.grams - newEntry.grams) < 0.1;
    const timeDelta = Math.abs((entry.timestampMs || 0) - (newEntry.timestampMs || 0));

    return isSameFood && isSameMeal && isSameDate && isSamePortion && timeDelta < debounceWindowMs;
  });

  if (isDuplicate) {
    return existingEntries;
  }

  return [newEntry, ...existingEntries];
}

/**
 * Controlled food logging with debounce check
 */
export function addFoodLogWithDebounce(existingEntries = [], food, grams, mealType, date = getTodayDateString(), debounceWindowMs = 5000) {
  if (isDuplicateLog(existingEntries, food.id, mealType, date, debounceWindowMs)) {
    return {
      added: false,
      reason: 'This item was already logged recently to prevent accidental double taps.',
      entries: existingEntries,
    };
  }
  const newEntry = createDiaryEntry({ food, grams, mealType, date });
  return {
    added: true,
    entry: newEntry,
    entries: [newEntry, ...existingEntries],
  };
}

/**
 * Updates portion or meal type of an existing entry and recalculates nutrition.
 */
export function updateDiaryEntry(existingEntries = [], entryId, updates = {}) {
  return existingEntries.map((entry) => {
    if (entry.id !== entryId) {
      return entry;
    }

    const updatedGrams = updates.grams !== undefined ? Math.round(Number(updates.grams)) : entry.grams;
    const updatedMealType = updates.mealType || entry.mealType;

    // Recalculate nutrition from ratio
    const ratio = updatedGrams / (entry.grams || 100);
    const updatedCalories = Math.round(entry.calories * ratio);
    const updatedProtein = Math.round((entry.proteinGrams || entry.protein || 0) * ratio * 10) / 10;
    const updatedCarbs = Math.round((entry.carbsGrams || 0) * ratio * 10) / 10;
    const updatedFat = Math.round((entry.fatGrams || 0) * ratio * 10) / 10;

    return {
      ...entry,
      ...updates,
      grams: updatedGrams,
      servingDescription: `${updatedGrams}g`,
      mealType: updatedMealType,
      calories: updatedCalories,
      protein: updatedProtein,
      proteinGrams: updatedProtein,
      carbsGrams: updatedCarbs,
      fatGrams: updatedFat,
      updatedAt: new Date().toISOString(),
    };
  });
}

export function updateFoodLogEntryPortion(existingEntries = [], entryId, newGrams) {
  return updateDiaryEntry(existingEntries, entryId, { grams: newGrams });
}

/**
 * Deletes an entry from the diary.
 */
export function deleteDiaryEntry(existingEntries = [], entryId) {
  return existingEntries.filter((entry) => entry.id !== entryId);
}

export const removeFoodLogEntry = deleteDiaryEntry;

/**
 * Computes unified daily consumed nutrition totals and groupings for any given date.
 */
export function getDailyDiarySummary(entries = [], targetDate = getTodayDateString()) {
  const dayEntries = entries.filter((e) => e.date === targetDate);

  const byMeal = {
    [MEAL_TYPES.BREAKFAST]: { mealType: MEAL_TYPES.BREAKFAST, title: 'Breakfast', items: [], calories: 0, protein: 0, proteinGrams: 0 },
    [MEAL_TYPES.LUNCH]: { mealType: MEAL_TYPES.LUNCH, title: 'Lunch', items: [], calories: 0, protein: 0, proteinGrams: 0 },
    [MEAL_TYPES.SNACKS]: { mealType: MEAL_TYPES.SNACKS, title: 'Snacks', items: [], calories: 0, protein: 0, proteinGrams: 0 },
    [MEAL_TYPES.DINNER]: { mealType: MEAL_TYPES.DINNER, title: 'Dinner', items: [], calories: 0, protein: 0, proteinGrams: 0 },
  };

  let totalCalories = 0;
  let totalProteinGrams = 0;
  let totalCarbsGrams = 0;
  let totalFatGrams = 0;

  dayEntries.forEach((entry) => {
    const entryCalories = entry.calories || 0;
    const entryProtein = entry.proteinGrams !== undefined ? entry.proteinGrams : (entry.protein || 0);

    totalCalories += entryCalories;
    totalProteinGrams += entryProtein;
    totalCarbsGrams += entry.carbsGrams || 0;
    totalFatGrams += entry.fatGrams || 0;

    const mealGroup = byMeal[entry.mealType] || byMeal[MEAL_TYPES.SNACKS];
    mealGroup.items.push(entry);
    mealGroup.calories += entryCalories;
    mealGroup.protein += entryProtein;
    mealGroup.proteinGrams += entryProtein;
  });

  return {
    date: targetDate,
    totalCalories: Math.round(totalCalories),
    totalProtein: Math.round(totalProteinGrams * 10) / 10,
    totalProteinGrams: Math.round(totalProteinGrams * 10) / 10,
    totalCarbsGrams: Math.round(totalCarbsGrams * 10) / 10,
    totalFatGrams: Math.round(totalFatGrams * 10) / 10,
    entriesCount: dayEntries.length,
    entries: dayEntries,
    byMeal,
  };
}
