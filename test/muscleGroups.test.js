import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MUSCLE_GROUPS,
  MUSCLE_METADATA,
  getMuscleHighlightMap,
} from '../src/modules/muscleMap/muscleGroups.js';
import colors from '../src/theme/colors.js';

test('2D Muscle Map - Canonical Groups and Views', () => {
  assert.equal(MUSCLE_GROUPS.CHEST, 'chest');
  assert.equal(MUSCLE_GROUPS.QUADS, 'quads');
  assert.equal(MUSCLE_GROUPS.GLUTES, 'glutes');

  assert.equal(MUSCLE_METADATA[MUSCLE_GROUPS.CHEST].view, 'front');
  assert.equal(MUSCLE_METADATA[MUSCLE_GROUPS.UPPER_BACK].view, 'back');
});

test('2D Muscle Map - Highlight Map Resolver', () => {
  const map = getMuscleHighlightMap([MUSCLE_GROUPS.CHEST], [MUSCLE_GROUPS.TRICEPS]);

  assert.equal(map[MUSCLE_GROUPS.CHEST].fill, colors.muscleHighlight);
  assert.equal(map[MUSCLE_GROUPS.CHEST].isHighlighted, true);
  assert.equal(map[MUSCLE_GROUPS.CHEST].isSecondary, false);

  assert.equal(map[MUSCLE_GROUPS.TRICEPS].fill, colors.muscleHighlightMuted);
  assert.equal(map[MUSCLE_GROUPS.TRICEPS].isHighlighted, true);
  assert.equal(map[MUSCLE_GROUPS.TRICEPS].isSecondary, true);

  assert.equal(map[MUSCLE_GROUPS.QUADS].fill, colors.muscleInactive);
  assert.equal(map[MUSCLE_GROUPS.QUADS].isHighlighted, false);
});

test('2D Muscle Map - Library Exercises All Have Valid Target Muscles', async () => {
  const { SAMPLE_EXERCISES } = await import('../src/modules/workouts/sampleExercises.js');

  assert.ok(SAMPLE_EXERCISES.length >= 7, 'Must have at least 7 verified foundation exercises');

  for (const ex of SAMPLE_EXERCISES) {
    assert.ok(ex.id, `Exercise must have ID: ${ex.name}`);
    assert.ok(ex.targetMuscles, `Exercise must have targetMuscles: ${ex.id}`);
    assert.ok(Array.isArray(ex.targetMuscles.primary), `Exercise primary muscles must be array: ${ex.id}`);
    assert.ok(ex.targetMuscles.primary.length > 0, `Exercise must target at least one primary muscle: ${ex.id}`);

    // Verify highlight map resolution for each exercise
    const map = getMuscleHighlightMap(ex.targetMuscles.primary, ex.targetMuscles.secondary || []);
    for (const p of ex.targetMuscles.primary) {
      assert.equal(map[p].isHighlighted, true, `Primary muscle ${p} must be highlighted for ${ex.id}`);
      assert.equal(map[p].fill, colors.muscleHighlight);
    }
  }
});

test('2D Muscle Map - Safe Fallback When Target Data Missing', () => {
  // Empty or invalid inputs must never crash and must return clean untrained defaults
  const mapNull = getMuscleHighlightMap(null, null);
  assert.ok(mapNull[MUSCLE_GROUPS.CHEST]);
  assert.equal(mapNull[MUSCLE_GROUPS.CHEST].fill, colors.muscleInactive);

  const mapEmpty = getMuscleHighlightMap([], []);
  assert.ok(mapEmpty[MUSCLE_GROUPS.QUADS]);
  assert.equal(mapEmpty[MUSCLE_GROUPS.QUADS].fill, colors.muscleInactive);
});
