import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateWorkoutProfile,
  filterSuitableExercises,
  getRecommendedRoutine,
  calculateWorkoutCalories,
  FITNESS_LEVELS,
} from '../src/modules/workouts/workoutEngine.js';
import { SAMPLE_EXERCISES } from '../src/modules/workouts/sampleExercises.js';

test('Workout Engine - Input Validation and Coupling Prevention', () => {
  const valid = validateWorkoutProfile({ age: 25, availableMinutes: 30 });
  assert.equal(valid.isValid, true);

  const invalidAge = validateWorkoutProfile({ age: 10 });
  assert.equal(invalidAge.isValid, false);

  // Architectural rule: Food intake must not crash or dictate workout recommendation validity
  const withFood = validateWorkoutProfile({ age: 25, caloriesConsumed: 500 });
  assert.equal(withFood.isValid, true, 'Food intake must not invalidate workout suitability');
});

test('Workout Engine - Exercise Filtering by Limitations', () => {
  // Knee limitation: filters out lunges to protect patellofemoral joint
  const withKneeLimit = filterSuitableExercises(SAMPLE_EXERCISES, {
    limitations: ['knee'],
  });
  assert.ok(withKneeLimit.length > 0);
  assert.equal(withKneeLimit.some((e) => e.id === 'ex-reverse-lunge'), false, 'Lunges should be filtered for knee pain');

  // Wrist limitation: filters out push-ups to protect wrist joint
  const withWristLimit = filterSuitableExercises(SAMPLE_EXERCISES, {
    limitations: ['wrist'],
  });
  assert.equal(withWristLimit.some((e) => e.id === 'ex-pushup'), false, 'Push-ups should be filtered when wrist pain is present');

  // Back limitation: filters out static plank in favor of bird-dog/glute bridge
  const withBackLimit = filterSuitableExercises(SAMPLE_EXERCISES, {
    limitations: ['lower back'],
  });
  assert.equal(withBackLimit.some((e) => e.id === 'ex-plank'), false, 'Planks should be filtered when back pain is present');
});

test('Workout Engine - Conservative MET Calorie Calculation & Anti-Double-Counting Policy', () => {
  // 30 mins (1800s), 70kg, MET 5.0 -> 0.5 hr * 5.0 * 70 = 175 kcal
  const burn = calculateWorkoutCalories(1800, 70, 5.0);
  assert.equal(burn.estimatedCalories, 175);
  assert.equal(burn.durationMinutes, 30);
  assert.ok(burn.policy.includes('Exercise calories must NOT be automatically added back into your daily food intake allowance'));
});

test('Workout Engine - Recommended Routine Generation', () => {
  const routine = getRecommendedRoutine({
    fitnessLevel: FITNESS_LEVELS.BEGINNER,
  });

  assert.ok(routine.exercises.length > 0);
  assert.equal(routine.title, 'Full Body Foundation');
});
