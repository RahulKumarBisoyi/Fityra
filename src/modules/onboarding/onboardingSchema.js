/**
 * Fityra Onboarding Flow Schema and Validation
 * Defines structured steps for user profile collection without inventing or persisting fake records.
 */

export const ONBOARDING_STEPS = [
  {
    id: 'step_metrics',
    title: 'Your Body Metrics',
    subtitle: 'Helps compute baseline caloric needs and safe exercise intensities.',
  },
  {
    id: 'step_goal',
    title: 'Your Fitness Goal',
    subtitle: 'We personalize nutrition and training for your primary focus.',
  },
  {
    id: 'step_lifestyle',
    title: 'Activity & Nutrition',
    subtitle: 'Tailors meal suggestions and weekly training volume.',
  },
  {
    id: 'step_routine',
    title: 'Time, Equipment & Safety',
    subtitle: 'Ensures exercise selections fit your schedule and joint safety.',
  },
];

export const INITIAL_ONBOARDING_DATA = {
  age: '',
  heightCm: '',
  currentWeightKg: '',
  targetWeightKg: '',
  goal: 'weight_loss', // 'weight_loss' | 'weight_maintenance' | 'general_fitness'
  activityLevel: 'lightly_active', // 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active'
  fitnessExperience: 'beginner', // 'beginner' | 'intermediate' | 'advanced'
  foodPreference: 'vegetarian', // 'vegetarian' | 'eggetarian' | 'non_vegetarian'
  availableMinutes: 30, // 15, 30, 45, 60
  equipment: ['bodyweight'], // ['bodyweight', 'dumbbells', 'resistance_bands']
  limitations: [], // ['knee_pain', 'wrist_pain', 'lower_back_pain']
};

export function validateStep(stepIndex, data) {
  const errors = {};

  if (stepIndex === 0) {
    if (!data.age || Number(data.age) < 13 || Number(data.age) > 100) {
      errors.age = 'Enter an age between 13 and 100.';
    }
    if (!data.heightCm || Number(data.heightCm) < 100 || Number(data.heightCm) > 250) {
      errors.heightCm = 'Enter height in cm (100–250).';
    }
    if (!data.currentWeightKg || Number(data.currentWeightKg) < 30 || Number(data.currentWeightKg) > 300) {
      errors.currentWeightKg = 'Enter current weight in kg (30–300).';
    }
    if (!data.targetWeightKg || Number(data.targetWeightKg) < 30 || Number(data.targetWeightKg) > 300) {
      errors.targetWeightKg = 'Enter target weight in kg (30–300).';
    }
  }

  if (stepIndex === 1) {
    if (!data.goal) {
      errors.goal = 'Select your primary goal.';
    }
  }

  if (stepIndex === 2) {
    if (!data.activityLevel) {
      errors.activityLevel = 'Select your typical daily activity level.';
    }
    if (!data.foodPreference) {
      errors.foodPreference = 'Select your dietary preference.';
    }
  }

  if (stepIndex === 3) {
    if (!data.availableMinutes || Number(data.availableMinutes) < 10) {
      errors.availableMinutes = 'Select at least 10 minutes.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
