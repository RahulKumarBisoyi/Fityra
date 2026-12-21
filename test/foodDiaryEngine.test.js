/**
 * Unit Tests: Food Diary Engine & Duplicate Prevention
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createFoodLogEntry,
  isDuplicateLog,
  addFoodLogWithDebounce,
  removeFoodLogEntry,
  updateFoodLogEntryPortion,
  getDailyDiarySummary,
} from '../src/modules/nutrition/foodDiaryEngine.js';

test('Food Diary - Create Entry with Accurate Portion Math', () => {
  const mockFood = {
    id: 'food-paneer',
    name: 'Paneer (Raw)',
    servingGrams: 100,
    calories: 265,
    protein: 18.3,
    carbs: 3.4,
    fat: 20.8,
  };

  const entry = createFoodLogEntry(mockFood, 150, 'lunch');
  assert.ok(entry);
  assert.equal(entry.foodId, 'food-paneer');
  assert.equal(entry.grams, 150);
  assert.equal(entry.mealType, 'lunch');
  // 150g = 1.5 * 265 = 397.5 -> 398 kcal
  assert.equal(entry.calories, 398);
  // 150g = 1.5 * 18.3 = 27.45 -> 27.5 g
  assert.equal(entry.protein, 27.5);
});

test('Food Diary - Duplicate Debounce Protection', () => {
  const mockFood = {
    id: 'food-oats',
    name: 'Rolled Oats',
    servingGrams: 50,
    calories: 190,
    protein: 6.5,
  };

  const existingLogs = [
    {
      id: 'log_1',
      foodId: 'food-oats',
      mealType: 'breakfast',
      date: '2026-10-22',
      loggedAtMs: Date.now() - 2000, // 2 seconds ago
    },
  ];

  // Attempting to log the same food in the same meal 2 seconds later
  const isDup = isDuplicateLog(existingLogs, 'food-oats', 'breakfast', '2026-10-22', 5000);
  assert.equal(isDup, true);

  // Different meal slot should NOT be flagged as duplicate
  const notDupMeal = isDuplicateLog(existingLogs, 'food-oats', 'snack', '2026-10-22', 5000);
  assert.equal(notDupMeal, false);

  // addFoodLogWithDebounce should reject duplicate
  const result = addFoodLogWithDebounce(existingLogs, mockFood, 50, 'breakfast', '2026-10-22');
  assert.equal(result.added, false);
  assert.ok(result.reason.includes('already logged'));
});

test('Food Diary - Update Portion and Delete Entry', () => {
  const initialEntry = {
    id: 'entry_1',
    foodId: 'food-eggs',
    name: 'Boiled Eggs',
    servingGrams: 100,
    grams: 100,
    calories: 155,
    protein: 13.0,
    mealType: 'breakfast',
  };

  const logs = [initialEntry];

  // Update portion from 100g to 200g
  const updatedLogs = updateFoodLogEntryPortion(logs, 'entry_1', 200);
  assert.equal(updatedLogs[0].grams, 200);
  assert.equal(updatedLogs[0].calories, 310);
  assert.equal(updatedLogs[0].protein, 26);

  // Delete entry
  const afterDelete = removeFoodLogEntry(updatedLogs, 'entry_1');
  assert.equal(afterDelete.length, 0);
});

test('Food Diary - Daily Aggregation Summary', () => {
  const testLogs = [
    {
      id: '1',
      date: '2026-10-22',
      mealType: 'breakfast',
      calories: 350,
      protein: 20,
    },
    {
      id: '2',
      date: '2026-10-22',
      mealType: 'lunch',
      calories: 550,
      protein: 35,
    },
    {
      id: '3',
      date: '2026-10-21', // Different day
      mealType: 'dinner',
      calories: 600,
      protein: 40,
    },
  ];

  const summary = getDailyDiarySummary(testLogs, '2026-10-22');
  assert.equal(summary.totalCalories, 900);
  assert.equal(summary.totalProtein, 55);
  assert.equal(summary.entries.length, 2);
  assert.equal(summary.byMeal.breakfast.calories, 350);
  assert.equal(summary.byMeal.lunch.calories, 550);
});
