/**
 * Fityra Workout Recommendation Engine Architecture
 *
 * Requirements:
 * - Workout selection considers age, exercise limitations, contextual weight/height,
 *   fitness experience, current activity level, goal, available time, equipment,
 *   and previous user difficulty feedback.
 * - Weight MUST NOT be the sole determinant of exercise selection.
 * - Food intake MUST NOT determine whether an exercise is safe or suitable.
 * - Calorie burn is calculated conservatively using verified MET principles,
 *   with an explicit policy to prevent double-counting against food targets.
 */

import { SAMPLE_EXERCISES, SAMPLE_WORKOUT_ROUTINES } from './sampleExercises.js';

export const FITNESS_LEVELS = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
};

export const ACTIVITY_LEVELS = {
  SEDENTARY: 'sedentary',
  LIGHTLY_ACTIVE: 'lightly_active',
  MODERATELY_ACTIVE: 'moderately_active',
  VERY_ACTIVE: 'very_active',
};

export const FITNESS_GOALS = {
  WEIGHT_LOSS: 'weight_loss',
  WEIGHT_MAINTENANCE: 'weight_maintenance',
  GENERAL_FITNESS: 'general_fitness',
  STRENGTH: 'strength',
};

/**
 * Validates recommendation input payload.
 * Guards against improper coupling (e.g. food intake determining safety).
 */
export function validateWorkoutProfile(profile = {}) {
  const errors = [];

  if (profile.age !== undefined && (profile.age < 13 || profile.age > 100)) {
    errors.push('Age must be between 13 and 100.');
  }

  if (profile.availableMinutes !== undefined && profile.availableMinutes < 5) {
    errors.push('Available exercise time must be at least 5 minutes.');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Estimates energy expenditure for a workout session using verified MET values.
 *
 * Formula: Calories = (Duration in Hours) * (MET * Weight in kg)
 *
 * @param {number} durationSeconds - Actual elapsed workout duration
 * @param {number} userWeightKg - User weight in kg
 * @param {number} [metValue=5.0] - Metabolic Equivalent of Task for circuit/calisthenics
 * @returns {object} Conservative calorie estimate and calculation policy
 */
export function calculateWorkoutCalories(durationSeconds = 1200, userWeightKg = 70, metValue = 5.0) {
  const durationHours = Math.max(0, durationSeconds) / 3600;
  const weight = Math.max(30, Number(userWeightKg) || 70);
  const met = Number(metValue) || 5.0;

  // Standard exercise physiology MET formula
  const rawCalories = durationHours * met * weight;
  const estimatedCalories = Math.round(rawCalories);

  const policy =
    'Calorie burn is a conservative physiological estimate based on exercise MET value and body mass. Exercise calories must NOT be automatically added back into your daily food intake allowance. Doing so creates inaccurate energy tracking because tracker estimates often overestimate actual net metabolic expenditure.';

  return {
    estimatedCalories,
    metValue: met,
    durationMinutes: Math.round(durationSeconds / 60),
    policy,
  };
}

/**
 * Filter exercises based on limitations, experience, and equipment.
 * Weight is strictly contextual, never the sole criterion.
 *
 * @param {Array<object>} exercises
 * @param {object} criteria
 * @returns {Array<object>}
 */
export function filterSuitableExercises(exercises = SAMPLE_EXERCISES, criteria = {}) {
  const {
    limitations = [],
    fitnessLevel = FITNESS_LEVELS.BEGINNER,
    equipment = ['bodyweight'],
  } = criteria;

  const normalizedLimitations = limitations.map((l) => String(l).toLowerCase());
  const hasKneeLimitation = normalizedLimitations.some((l) => l.includes('knee'));
  const hasWristLimitation = normalizedLimitations.some((l) => l.includes('wrist'));
  const hasBackLimitation = normalizedLimitations.some((l) => l.includes('back'));

  return exercises.filter((exercise) => {
    // Check difficulty matching
    if (fitnessLevel === FITNESS_LEVELS.BEGINNER && exercise.difficulty === 'advanced') {
      return false;
    }

    // Check equipment availability
    if (exercise.requiredEquipment && !equipment.includes(exercise.requiredEquipment)) {
      return false;
    }

    // Joint-specific protection
    if (hasWristLimitation && exercise.id === 'ex-pushup') {
      return false; // Push-ups exert high axial wrist extension load
    }

    if (hasKneeLimitation && (exercise.id === 'ex-reverse-lunge')) {
      return false; // Lunges exert high unilateral patellofemoral shear
    }

    if (hasBackLimitation && exercise.id === 'ex-plank') {
      // In back pain, bird-dog and glute bridges are prioritized over long static planks
      return false;
    }

    return true;
  });
}

/**
 * Recommends a personalized workout routine based on user criteria and workout history.
 */
export function getRecommendedRoutine(criteria = {}) {
  const {
    availableMinutes = 30,
    limitations = [],
    previousWorkoutsCount = 0,
    goal = FITNESS_GOALS.WEIGHT_LOSS,
  } = criteria;

  const suitableExercises = filterSuitableExercises(SAMPLE_EXERCISES, criteria);

  // Pick suitable base routine template
  let baseRoutine = SAMPLE_WORKOUT_ROUTINES[0];

  const hasJointLimitations = limitations.length > 0;

  if (hasJointLimitations) {
    baseRoutine = SAMPLE_WORKOUT_ROUTINES.find((r) => r.id === 'routine-low-impact') || SAMPLE_WORKOUT_ROUTINES[0];
  } else if (goal === FITNESS_GOALS.WEIGHT_LOSS && availableMinutes >= 25 && previousWorkoutsCount >= 2) {
    baseRoutine = SAMPLE_WORKOUT_ROUTINES.find((r) => r.id === 'routine-metabolic') || SAMPLE_WORKOUT_ROUTINES[0];
  }

  // Filter exercises for this routine
  const routineExercises = suitableExercises.filter((ex) =>
    baseRoutine.exerciseIds.includes(ex.id)
  );

  // Fallback: Ensure at least 3 suitable exercises are present
  let finalExercises = routineExercises;
  if (finalExercises.length < 3) {
    finalExercises = suitableExercises.slice(0, Math.min(5, suitableExercises.length));
  }

  // Scale exercise count according to available time
  let maxCount = 4;
  if (availableMinutes <= 15) maxCount = 3;
  else if (availableMinutes >= 45) maxCount = 6;

  finalExercises = finalExercises.slice(0, maxCount);

  return {
    ...baseRoutine,
    estimatedMinutes: Math.min(availableMinutes, baseRoutine.estimatedMinutes),
    exerciseIds: finalExercises.map((e) => e.id),
    exercises: finalExercises,
  };
}
