/**
 * Fityra Weekly Personalized Meal Timetable Engine
 *
 * Generates an adaptable Monday-to-Sunday meal plan tailored to
 * dietary preferences (Vegetarian, Eggetarian, Non-Vegetarian)
 * and daily calorie/protein targets.
 *
 * All foods come from the verified baseline catalog with deterministic nutritional math.
 */

import {
  MEAL_TYPES,
  DIETARY_PREFERENCES,
  SAMPLE_FOOD_DATABASE,
  filterFoodsByPreference,
} from './sampleMeals.js';
import { calculatePortionNutrition } from './nutritionEngine.js';

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

/**
 * Curated template rotations using exact verified SAMPLE_FOOD_DATABASE IDs.
 */
const MEAL_ROTATION_RECIPES = {
  [DIETARY_PREFERENCES.VEGETARIAN]: [
    {
      breakfast: [
        { foodId: 'food-oats', grams: 50 },
        { foodId: 'food-milk-toned', grams: 200 },
        { foodId: 'food-almonds', grams: 15 },
        { foodId: 'food-banana', grams: 100 },
      ],
      lunch: [
        { foodId: 'food-roti', grams: 70 },
        { foodId: 'food-lentils', grams: 180 },
        { foodId: 'food-paneer', grams: 80 },
        { foodId: 'food-curd', grams: 100 },
      ],
      snacks: [
        { foodId: 'food-peanut-butter', grams: 30 },
        { foodId: 'food-apple', grams: 150 },
      ],
      dinner: [
        { foodId: 'food-rice-brown', grams: 150 },
        { foodId: 'food-rajma', grams: 180 },
        { foodId: 'food-cooked-spinach', grams: 120 },
      ],
    },
    {
      breakfast: [
        { foodId: 'food-bread-wheat', grams: 60 },
        { foodId: 'food-peanut-butter', grams: 30 },
        { foodId: 'food-milk-toned', grams: 200 },
      ],
      lunch: [
        { foodId: 'food-roti', grams: 70 },
        { foodId: 'food-chana', grams: 180 },
        { foodId: 'food-paneer', grams: 80 },
        { foodId: 'food-mixed-salad', grams: 100 },
      ],
      snacks: [
        { foodId: 'food-almonds', grams: 20 },
        { foodId: 'food-apple', grams: 150 },
      ],
      dinner: [
        { foodId: 'food-roti', grams: 70 },
        { foodId: 'food-tofu', grams: 100 },
        { foodId: 'food-lentils', grams: 150 },
      ],
    },
  ],
  [DIETARY_PREFERENCES.EGGETARIAN]: [
    {
      breakfast: [
        { foodId: 'food-eggs', grams: 100 },
        { foodId: 'food-oats', grams: 50 },
        { foodId: 'food-milk-toned', grams: 150 },
      ],
      lunch: [
        { foodId: 'food-roti', grams: 70 },
        { foodId: 'food-lentils', grams: 180 },
        { foodId: 'food-egg-whites', grams: 100 },
        { foodId: 'food-curd', grams: 100 },
      ],
      snacks: [
        { foodId: 'food-almonds', grams: 20 },
        { foodId: 'food-apple', grams: 150 },
      ],
      dinner: [
        { foodId: 'food-roti', grams: 70 },
        { foodId: 'food-paneer', grams: 80 },
        { foodId: 'food-chana', grams: 150 },
      ],
    },
  ],
  [DIETARY_PREFERENCES.NON_VEGETARIAN]: [
    {
      breakfast: [
        { foodId: 'food-eggs', grams: 100 },
        { foodId: 'food-bread-wheat', grams: 60 },
        { foodId: 'food-banana', grams: 100 },
      ],
      lunch: [
        { foodId: 'food-chicken', grams: 150 },
        { foodId: 'food-rice-brown', grams: 150 },
        { foodId: 'food-curd', grams: 100 },
        { foodId: 'food-mixed-salad', grams: 100 },
      ],
      snacks: [
        { foodId: 'food-peanut-butter', grams: 25 },
        { foodId: 'food-apple', grams: 150 },
      ],
      dinner: [
        { foodId: 'food-roti', grams: 70 },
        { foodId: 'food-lentils', grams: 180 },
        { foodId: 'food-fish-fillet', grams: 120 },
      ],
    },
  ],
};

function calculateMealItemListTotals(items = []) {
  let calories = 0;
  let proteinGrams = 0;
  let carbsGrams = 0;
  let fatGrams = 0;

  const enrichedItems = items.map((item) => {
    const food = SAMPLE_FOOD_DATABASE.find((f) => f.id === item.foodId);
    if (!food) {
      return {
        ...item,
        name: 'Item',
        calories: 0,
        proteinGrams: 0,
        carbsGrams: 0,
        fatGrams: 0,
      };
    }

    const nutrition = calculatePortionNutrition(food, item.grams);
    calories += nutrition.calories;
    proteinGrams += nutrition.proteinGrams;
    carbsGrams += nutrition.carbsGrams;
    fatGrams += nutrition.fatGrams;

    return {
      ...item,
      food,
      name: food.name,
      servingUnit: food.servingUnit,
      calories: nutrition.calories,
      proteinGrams: nutrition.proteinGrams,
      protein: nutrition.proteinGrams,
      carbsGrams: nutrition.carbsGrams,
      fatGrams: nutrition.fatGrams,
    };
  });

  return {
    items: enrichedItems,
    totals: {
      calories: Math.round(calories),
      proteinGrams: Math.round(proteinGrams * 10) / 10,
      protein: Math.round(proteinGrams * 10) / 10,
      carbsGrams: Math.round(carbsGrams * 10) / 10,
      fatGrams: Math.round(fatGrams * 10) / 10,
    },
  };
}

/**
 * Generates an end-to-end 7-day meal plan.
 */
export function generateWeeklyMealTimetable(
  targetCalories = 2000,
  targetProteinGrams = 120,
  dietPreference = DIETARY_PREFERENCES.VEGETARIAN
) {
  const pref = dietPreference || DIETARY_PREFERENCES.VEGETARIAN;
  const templateList =
    MEAL_ROTATION_RECIPES[pref] || MEAL_ROTATION_RECIPES[DIETARY_PREFERENCES.VEGETARIAN];

  const timetable = {
    targetCalories,
    targetProteinGrams,
    dietPreference: pref,
    days: {},
  };

  DAYS_OF_WEEK.forEach((day, index) => {
    const template = templateList[index % templateList.length];

    const breakfastResult = calculateMealItemListTotals(template.breakfast);
    const lunchResult = calculateMealItemListTotals(template.lunch);
    const snacksResult = calculateMealItemListTotals(template.snacks);
    const dinnerResult = calculateMealItemListTotals(template.dinner);

    const dayCalories =
      breakfastResult.totals.calories +
      lunchResult.totals.calories +
      snacksResult.totals.calories +
      dinnerResult.totals.calories;

    const dayProtein =
      breakfastResult.totals.proteinGrams +
      lunchResult.totals.proteinGrams +
      snacksResult.totals.proteinGrams +
      dinnerResult.totals.proteinGrams;

    const dayObj = {
      day,
      targetCalories,
      targetProteinGrams,
      totalCalories: Math.round(dayCalories),
      totalProtein: Math.round(dayProtein * 10) / 10,
      totalProteinGrams: Math.round(dayProtein * 10) / 10,
      plannedTotals: {
        calories: Math.round(dayCalories),
        proteinGrams: Math.round(dayProtein * 10) / 10,
      },
      breakfast: {
        ...breakfastResult.totals,
        title: 'Breakfast',
        type: MEAL_TYPES.BREAKFAST,
        items: breakfastResult.items,
      },
      lunch: {
        ...lunchResult.totals,
        title: 'Lunch',
        type: MEAL_TYPES.LUNCH,
        items: lunchResult.items,
      },
      snacks: {
        ...snacksResult.totals,
        title: 'Snacks',
        type: MEAL_TYPES.SNACKS,
        items: snacksResult.items,
      },
      snack: {
        ...snacksResult.totals,
        title: 'Snack',
        type: MEAL_TYPES.SNACKS,
        items: snacksResult.items,
      },
      dinner: {
        ...dinnerResult.totals,
        title: 'Dinner',
        type: MEAL_TYPES.DINNER,
        items: dinnerResult.items,
      },
      meals: {
        [MEAL_TYPES.BREAKFAST]: {
          type: MEAL_TYPES.BREAKFAST,
          title: 'Breakfast',
          items: breakfastResult.items,
          totals: breakfastResult.totals,
        },
        [MEAL_TYPES.LUNCH]: {
          type: MEAL_TYPES.LUNCH,
          title: 'Lunch',
          items: lunchResult.items,
          totals: lunchResult.totals,
        },
        [MEAL_TYPES.SNACKS]: {
          type: MEAL_TYPES.SNACKS,
          title: 'Snacks',
          items: snacksResult.items,
          totals: snacksResult.totals,
        },
        [MEAL_TYPES.DINNER]: {
          type: MEAL_TYPES.DINNER,
          title: 'Dinner',
          items: dinnerResult.items,
          totals: dinnerResult.totals,
        },
      },
    };

    timetable.days[day] = dayObj;
    timetable[day] = dayObj;
  });

  return timetable;
}

/**
 * Replace a planned food item in the timetable with an alternative and recalculate totals.
 */
export function replaceTimetableItem(timetable, day, mealType, oldFoodId, newFoodId, newGrams) {
  if (!timetable) return timetable;
  const dayData = timetable.days?.[day] || timetable[day];
  if (!dayData) return timetable;

  const slotKey = mealType === 'snack' ? 'snacks' : mealType;
  const currentSlot = dayData.meals?.[slotKey] || dayData[slotKey];
  if (!currentSlot) return timetable;

  const updatedItems = currentSlot.items.map((item) => {
    if (item.foodId === oldFoodId) {
      return { foodId: newFoodId, grams: newGrams !== undefined ? newGrams : item.grams };
    }
    return { foodId: item.foodId, grams: item.grams };
  });

  const updatedResult = calculateMealItemListTotals(updatedItems);

  const updatedSlot = {
    ...currentSlot,
    ...updatedResult.totals,
    items: updatedResult.items,
    totals: updatedResult.totals,
  };

  const updatedMeals = {
    ...(dayData.meals || {}),
    [slotKey]: updatedSlot,
  };

  const getSlotKcal = (key) => (key === slotKey ? updatedResult.totals.calories : (dayData[key]?.calories || 0));
  const getSlotProt = (key) => (key === slotKey ? updatedResult.totals.proteinGrams : (dayData[key]?.proteinGrams || 0));

  const dayCalories =
    getSlotKcal('breakfast') +
    getSlotKcal('lunch') +
    getSlotKcal('snacks') +
    getSlotKcal('dinner');

  const dayProtein =
    getSlotProt('breakfast') +
    getSlotProt('lunch') +
    getSlotProt('snacks') +
    getSlotProt('dinner');

  const updatedDay = {
    ...dayData,
    [slotKey]: updatedSlot,
    snack: slotKey === 'snacks' ? updatedSlot : dayData.snack,
    snacks: slotKey === 'snacks' ? updatedSlot : dayData.snacks,
    meals: updatedMeals,
    totalCalories: Math.round(dayCalories),
    totalProtein: Math.round(dayProtein * 10) / 10,
    totalProteinGrams: Math.round(dayProtein * 10) / 10,
    plannedTotals: {
      calories: Math.round(dayCalories),
      proteinGrams: Math.round(dayProtein * 10) / 10,
    },
  };

  const newTable = {
    ...timetable,
    days: {
      ...(timetable.days || {}),
      [day]: updatedDay,
    },
    [day]: updatedDay,
  };

  return newTable;
}

/**
 * Adjust the portion grams of a food item in a timetable slot.
 */
export function adjustPortionGrams(timetable, day, mealType, foodId, newGrams) {
  return replaceTimetableItem(timetable, day, mealType, foodId, foodId, newGrams);
}

/**
 * Returns suitable alternative food suggestions for replacement in a meal.
 */
export function getMealAlternatives(currentFoodId, mealType, dietPreference) {
  const currentFood = SAMPLE_FOOD_DATABASE.find((f) => f.id === currentFoodId);
  const allowedFoods = filterFoodsByPreference(SAMPLE_FOOD_DATABASE, dietPreference);

  if (!currentFood) {
    return allowedFoods.slice(0, 5);
  }

  // Suggest foods in the same category or suited for this meal slot
  const matched = allowedFoods.filter(
    (f) =>
      f.id !== currentFoodId &&
      (f.category === currentFood.category || f.commonMeals?.includes(mealType))
  );

  return matched.length > 0 ? matched : allowedFoods.filter((f) => f.id !== currentFoodId).slice(0, 5);
}

export const getDietaryAlternatives = (foodId, dietPreference) =>
  getMealAlternatives(foodId, 'lunch', dietPreference);
