import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ONBOARDING_STEPS,
  INITIAL_ONBOARDING_DATA,
  validateStep,
} from '../src/modules/onboarding/onboardingSchema.js';

test('Onboarding Schema - Steps Defined', () => {
  assert.equal(ONBOARDING_STEPS.length, 4);
  assert.ok(INITIAL_ONBOARDING_DATA.goal);
});

test('Onboarding Schema - Step 0 Metrics Validation', () => {
  const invalid = validateStep(0, {
    age: '',
    heightCm: '',
    currentWeightKg: '',
    targetWeightKg: '',
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.age);
  assert.ok(invalid.errors.heightCm);

  const valid = validateStep(0, {
    age: '26',
    heightCm: '175',
    currentWeightKg: '78',
    targetWeightKg: '72',
  });
  assert.equal(valid.isValid, true);
});

test('Onboarding Schema - Step 1 Goal Validation', () => {
  const valid = validateStep(1, { goal: 'weight_loss' });
  assert.equal(valid.isValid, true);
});
