import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEnergyAndProteinTargets,
  calculatePortionNutrition,
  calculateDailyNutritionTotals,
  filterFoodsByPreference,
  MIN_CALORIE_FLOOR,
} from '../src/modules/nutrition/nutritionEngine.js';
import { DIETARY_PREFERENCES, MEAL_TYPES, SAMPLE_FOOD_DATABASE } from '../src/modules/nutrition/sampleMeals.js';

test('Nutrition Engine - BMR and TDEE Target Calculations', () => {
  const targets = calculateEnergyAndProteinTargets({
    weightKg: 70,
    heightCm: 175,
    age: 25,
    gender: 'male',
    activityLevel: 'moderately_active',
    goal: 'weight_loss',
  });

  assert.ok(targets.bmr > 1500, 'BMR calculation should be realistic');
  assert.ok(targets.tdee > targets.bmr, 'TDEE should incorporate activity multiplier');
  assert.ok(targets.targetCalories >= MIN_CALORIE_FLOOR, 'Target calories must not drop below safety floor');
  assert.ok(targets.targetProteinGrams >= 70, 'Protein target should scale responsibly (>= 1.0g/kg)');
});

test('Nutrition Engine - Safety Calorie Floor Enforced', () => {
  const lowWeightProfile = {
    weightKg: 40,
    heightCm: 145,
    age: 65,
    gender: 'female',
    activityLevel: 'sedentary',
    goal: 'weight_loss',
  };

  const targets = calculateEnergyAndProteinTargets(lowWeightProfile);
  assert.equal(targets.targetCalories, MIN_CALORIE_FLOOR, 'Calorie targets must adhere to the 1200 kcal floor');
  assert.ok(targets.safetyNotice !== null, 'Safety notice must be provided when floor is hit');
});

test('Nutrition Engine - Deterministic Portion Math', () => {
  const oats = SAMPLE_FOOD_DATABASE.find((f) => f.id === 'food-oats');
  const portion = calculatePortionNutrition(oats, 100);

  assert.equal(portion.calories, oats.caloriesPer100g);
  assert.equal(portion.proteinGrams, oats.proteinPer100g);

  const halfPortion = calculatePortionNutrition(oats, 50);
  assert.equal(halfPortion.calories, Math.round(oats.caloriesPer100g * 0.5));
});

test('Nutrition Engine - Planned vs Consumed Tracking', () => {
  const oats = SAMPLE_FOOD_DATABASE.find((f) => f.id === 'food-oats');
  const eggs = SAMPLE_FOOD_DATABASE.find((f) => f.id === 'food-eggs');

  const entries = [
    { food: oats, grams: 50, isConsumed: true, mealType: MEAL_TYPES.BREAKFAST },
    { food: eggs, grams: 100, isConsumed: false, mealType: MEAL_TYPES.BREAKFAST },
  ];

  const totals = calculateDailyNutritionTotals(entries);
  assert.ok(totals.planned.calories > totals.consumed.calories, 'Planned calories should include unconsumed items');
  assert.equal(totals.consumed.calories, calculatePortionNutrition(oats, 50).calories);
});

test('Nutrition Engine - Dietary Preference Filtering', () => {
  const vegFoods = filterFoodsByPreference(SAMPLE_FOOD_DATABASE, DIETARY_PREFERENCES.VEGETARIAN);
  assert.ok(vegFoods.every((f) => f.dietPreference === DIETARY_PREFERENCES.VEGETARIAN));

  const eggFoods = filterFoodsByPreference(SAMPLE_FOOD_DATABASE, DIETARY_PREFERENCES.EGGETARIAN);
  assert.ok(eggFoods.every((f) => f.dietPreference !== DIETARY_PREFERENCES.NON_VEGETARIAN));
});
