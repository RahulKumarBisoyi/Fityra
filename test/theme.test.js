import test from 'node:test';
import assert from 'node:assert/strict';
import { colors, typography, spacing, borderRadius, shadows } from '../src/theme/index.js';

test('Theme Tokens - Colors and Required Highlights', () => {
  assert.ok(colors.primary, 'Primary brand color must be defined');
  assert.ok(colors.background, 'Background color must be defined');

  // Verify prompt requirement: "Use red or coral as the muscle-highlight color in the future anatomy feature."
  assert.equal(colors.muscleHighlight, '#FF5353', 'Muscle highlight color must be coral-red (#FF5353)');
  assert.ok(colors.muscleInactive, 'Inactive muscle color must be defined');
});

test('Theme Tokens - Typography and Spacing Scales', () => {
  assert.ok(typography.sizes.body >= 14, 'Body text size should be readable');
  assert.ok(typography.sizes.title >= 20, 'Title text size should have prominence');
  assert.ok(spacing.md >= 8, 'Medium spacing should follow 8pt grid');
  assert.ok(borderRadius.md >= 8, 'Card border radius should be rounded');
  assert.ok(shadows.sm.elevation >= 1, 'Android elevation should be defined on shadows');
});
