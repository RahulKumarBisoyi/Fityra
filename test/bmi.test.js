/**
 * Unit Tests: BMI Calculations & Safety Pathways
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBMI, calculateEnergyAndProteinTargets } from '../src/modules/nutrition/nutritionEngine.js';

test('BMI Calculation - Standard Metric Accuracy', () => {
  // 70 kg, 175 cm -> 70 / (1.75^2) = 22.86 -> 22.9
  const res = calculateBMI(70, 175, 25);
  assert.equal(res.bmi, 22.9);
  assert.equal(res.category, 'Normal weight');
  assert.ok(res.epidemiologicalDisclaimer.includes('epidemiological population screening metric'));
});

test('BMI Calculation - Classification Thresholds', () => {
  // Underweight (< 18.5)
  const under = calculateBMI(45, 170, 25);
  assert.equal(under.category, 'Underweight');

  // Normal weight (18.5 - 24.9)
  const normal = calculateBMI(65, 170, 25);
  assert.equal(normal.category, 'Normal weight');

  // Overweight (25 - 29.9)
  const over = calculateBMI(80, 170, 25);
  assert.equal(over.category, 'Overweight');

  // Obesity (>= 30)
  const obese = calculateBMI(105, 170, 25);
  assert.equal(obese.category, 'Obesity');
});

test('BMI & Nutrition Safety - Under-18 Pediatric Safeguard Pathway', () => {
  // User is 16 years old asking for weight loss
  const pediatricTargets = calculateEnergyAndProteinTargets({
    weightKg: 70,
    heightCm: 170,
    age: 16,
    gender: 'male',
    goal: 'weight_loss',
    activityLevel: 'lightly_active',
  });

  // Must not apply adult 500 kcal deficit!
  assert.equal(pediatricTargets.isUnder18, true);
  assert.equal(pediatricTargets.appliedDeficitKcal, 0);
  assert.equal(pediatricTargets.targetCalories, pediatricTargets.tdee);
  assert.ok(pediatricTargets.explanations.deficit.includes('Pediatric Growth Notice'));
});

test('BMI Calculation - Boundary and Invalid Input Handling', () => {
  const invalidZero = calculateBMI(0, 0, 25);
  assert.equal(invalidZero.bmi, null);
  assert.equal(invalidZero.category, 'Unknown');

  const invalidNegative = calculateBMI(-50, 170, 25);
  assert.equal(invalidNegative.bmi, null);
});
