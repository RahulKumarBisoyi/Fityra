/**
 * Unit Tests: Meal Timetable Engine
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateWeeklyMealTimetable,
  adjustPortionGrams,
  replaceTimetableItem,
  getDietaryAlternatives,
} from '../src/modules/nutrition/mealTimetableEngine.js';

test('Meal Timetable - Generates Complete 7-Day Plan', () => {
  const timetable = generateWeeklyMealTimetable(1800, 120, 'vegetarian');
  assert.ok(timetable);
  assert.equal(timetable.targetCalories, 1800);
  assert.equal(timetable.targetProteinGrams, 120);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  days.forEach((day) => {
    const dayPlan = timetable.days[day];
    assert.ok(dayPlan, `Missing day: ${day}`);
    assert.ok(dayPlan.breakfast.items.length > 0);
    assert.ok(dayPlan.lunch.items.length > 0);
    assert.ok(dayPlan.dinner.items.length > 0);
    assert.ok(dayPlan.snack.items.length > 0);
    assert.ok(dayPlan.totalCalories > 1400);
  });
});

test('Meal Timetable - Dietary Preference Compliance', () => {
  // Vegetarian plan should NOT contain chicken or fish
  const vegTable = generateWeeklyMealTimetable(2000, 130, 'vegetarian');
  const allVegFoods = Object.values(vegTable.days).flatMap((d) => [
    ...d.breakfast.items,
    ...d.lunch.items,
    ...d.dinner.items,
    ...d.snack.items,
  ]);
  const containsMeat = allVegFoods.some((f) => f.name.toLowerCase().includes('chicken') || f.name.toLowerCase().includes('fish'));
  assert.equal(containsMeat, false);

  // Non-vegetarian plan CAN contain chicken
  const nonVegTable = generateWeeklyMealTimetable(2000, 130, 'non_vegetarian');
  const allNonVegFoods = Object.values(nonVegTable.days).flatMap((d) => [
    ...d.breakfast.items,
    ...d.lunch.items,
    ...d.dinner.items,
    ...d.snack.items,
  ]);
  const hasChickenOrEggs = allNonVegFoods.some((f) => f.name.toLowerCase().includes('chicken') || f.name.toLowerCase().includes('egg'));
  assert.equal(hasChickenOrEggs, true);
});

test('Meal Timetable - Portion Recalculation', () => {
  const baseTable = generateWeeklyMealTimetable(1800, 120, 'vegetarian');
  const mondayBreakfast = baseTable.days.Monday.breakfast;
  const firstFood = mondayBreakfast.items[0];

  const updatedTable = adjustPortionGrams(
    baseTable,
    'Monday',
    'breakfast',
    firstFood.foodId,
    firstFood.grams * 2
  );

  const updatedItem = updatedTable.days.Monday.breakfast.items.find(
    (i) => i.foodId === firstFood.foodId
  );
  assert.equal(updatedItem.grams, firstFood.grams * 2);
  assert.ok(Math.abs(updatedItem.calories - firstFood.calories * 2) <= 1);
});

test('Meal Timetable - Food Replacement & Alternatives', () => {
  const baseTable = generateWeeklyMealTimetable(1800, 120, 'vegetarian');
  const targetFood = baseTable.days.Monday.lunch.items[0];
  const alts = getDietaryAlternatives(targetFood.foodId, 'vegetarian');
  assert.ok(alts.length > 0);
  assert.ok(alts.every((a) => a.id !== targetFood.foodId));

  const replacement = alts[0];

  const updatedTable = replaceTimetableItem(
    baseTable,
    'Monday',
    'lunch',
    targetFood.foodId,
    replacement.id,
    150
  );

  const newItems = updatedTable.days.Monday.lunch.items;
  assert.ok(newItems.some((i) => i.foodId === replacement.id));
  assert.ok(!newItems.some((i) => i.foodId === targetFood.foodId));
});
