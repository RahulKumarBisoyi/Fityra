/**
 * Fityra Muscle Map Architecture
 * 2D Anatomical Layer Data and Highlights.
 *
 * Targeted muscles are highlighted in coral-red (#FF5353)
 * while untargeted muscles remain neutral slate (#263449).
 */

import colors from '../../theme/colors.js';

export const MUSCLE_GROUPS = {
  CHEST: 'chest',
  UPPER_BACK: 'upperBack',
  LATS: 'lats',
  SHOULDERS: 'shoulders',
  BICEPS: 'biceps',
  TRICEPS: 'triceps',
  ABS: 'abs',
  OBLIQUES: 'obliques',
  QUADS: 'quads',
  HAMSTRINGS: 'hamstrings',
  GLUTES: 'glutes',
  CALVES: 'calves',
};

export const MUSCLE_METADATA = {
  [MUSCLE_GROUPS.CHEST]: { name: 'Pectorals (Chest)', view: 'front' },
  [MUSCLE_GROUPS.UPPER_BACK]: { name: 'Upper Back / Traps', view: 'back' },
  [MUSCLE_GROUPS.LATS]: { name: 'Latissimus Dorsi (Lats)', view: 'back' },
  [MUSCLE_GROUPS.SHOULDERS]: { name: 'Deltoids (Shoulders)', view: 'front' },
  [MUSCLE_GROUPS.BICEPS]: { name: 'Biceps', view: 'front' },
  [MUSCLE_GROUPS.TRICEPS]: { name: 'Triceps', view: 'back' },
  [MUSCLE_GROUPS.ABS]: { name: 'Abdominals (Core)', view: 'front' },
  [MUSCLE_GROUPS.OBLIQUES]: { name: 'Obliques', view: 'front' },
  [MUSCLE_GROUPS.QUADS]: { name: 'Quadriceps (Front Thighs)', view: 'front' },
  [MUSCLE_GROUPS.HAMSTRINGS]: { name: 'Hamstrings (Back Thighs)', view: 'back' },
  [MUSCLE_GROUPS.GLUTES]: { name: 'Gluteals (Glutes)', view: 'back' },
  [MUSCLE_GROUPS.CALVES]: { name: 'Calves (Gastrocnemius)', view: 'back' },
};

/**
 * Returns color mapping for each muscle group based on exercise targets.
 *
 * @param {Array<string>} primaryMuscles - List of primary targeted muscle IDs
 * @param {Array<string>} secondaryMuscles - List of secondary targeted muscle IDs
 * @returns {Record<string, { fill: string, isHighlighted: boolean, isSecondary: boolean }>}
 */
export function getMuscleHighlightMap(primaryMuscles = [], secondaryMuscles = []) {
  const map = {};
  const primarySet = new Set(primaryMuscles);
  const secondarySet = new Set(secondaryMuscles);

  Object.values(MUSCLE_GROUPS).forEach((muscleId) => {
    if (primarySet.has(muscleId)) {
      map[muscleId] = {
        fill: colors.muscleHighlight, // Trained muscles red (#FF5353)
        textColor: '#FFFFFF',
        borderColor: '#DC2626',
        isHighlighted: true,
        isSecondary: false,
        name: MUSCLE_METADATA[muscleId]?.name || muscleId,
      };
    } else if (secondarySet.has(muscleId)) {
      map[muscleId] = {
        fill: colors.muscleHighlightMuted, // Secondary trained muscles soft red
        textColor: '#B91C1C',
        borderColor: '#F87171',
        isHighlighted: true,
        isSecondary: true,
        name: MUSCLE_METADATA[muscleId]?.name || muscleId,
      };
    } else {
      map[muscleId] = {
        fill: colors.muscleInactive, // Untrained muscles pure white (#FFFFFF)
        textColor: '#64748B',
        borderColor: colors.muscleInactiveBorder,
        isHighlighted: false,
        isSecondary: false,
        name: MUSCLE_METADATA[muscleId]?.name || muscleId,
      };
    }
  });

  return map;
}
