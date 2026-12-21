/**
 * Unit Tests: On-Device Free Photo Nutrition Service
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyFoodImageLocally,
  getServingSizeCueGrams,
  PORTION_VISUAL_CUES,
  COOKING_DISCLAIMER,
} from '../src/modules/nutrition/photoNutritionService.js';

test('Photo Nutrition Service - Keyword Classification to Verified Database', async () => {
  // Mock image with file name or text hint containing 'paneer'
  const mockImageUri = 'file:///storage/emulated/0/DCIM/Camera/grilled_paneer_lunch.jpg';
  const result = await classifyFoodImageLocally(mockImageUri, 'grilled paneer bowl');

  assert.ok(result);
  assert.equal(result.zeroPaidApiGuarantee, true);
  assert.ok(result.candidates.length > 0);

  const topMatch = result.candidates[0];
  assert.ok(topMatch.food.name.toLowerCase().includes('paneer'));
  assert.ok(topMatch.confidence >= 0.7);
  assert.ok(result.disclaimer.includes('Oil & Preparation Variance'));
});

test('Photo Nutrition Service - Portion Visual Cues (Free On-Device Reference)', () => {
  assert.ok(PORTION_VISUAL_CUES.FIST);
  assert.ok(PORTION_VISUAL_CUES.PALM);
  assert.ok(PORTION_VISUAL_CUES.CUP);

  const fistGrams = getServingSizeCueGrams('FIST');
  assert.equal(fistGrams, 180);

  const palmGrams = getServingSizeCueGrams('PALM');
  assert.equal(palmGrams, 140);

  const cupGrams = getServingSizeCueGrams('CUP');
  assert.equal(cupGrams, 100);
});

test('Photo Nutrition Service - Hidden Oil Disclaimer Integrity', () => {
  assert.ok(COOKING_DISCLAIMER.includes('Cooking Oil & Ghee Variance'));
  assert.ok(COOKING_DISCLAIMER.includes('invisible oil'));
});
