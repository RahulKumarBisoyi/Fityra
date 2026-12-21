/**
 * Fityra Exercise Library — Comprehensive verified foundation exercises
 * Structured for the 2D anatomical muscle map, guided workout engine,
 * and adaptive limitation modifications.
 */

import { MUSCLE_GROUPS } from '../muscleMap/muscleGroups.js';

export const SAMPLE_EXERCISES = [
  {
    id: 'ex-squat',
    name: 'Bodyweight Squats',
    difficulty: 'beginner',
    category: 'lower_body',
    requiredEquipment: 'bodyweight',
    defaultDurationSeconds: 45,
    defaultReps: 12,
    targetMuscles: {
      primary: [MUSCLE_GROUPS.QUADS, MUSCLE_GROUPS.GLUTES],
      secondary: [MUSCLE_GROUPS.HAMSTRINGS, MUSCLE_GROUPS.CALVES],
    },
    instructions: [
      'Stand with feet shoulder-width apart, toes pointing slightly outward.',
      'Engage your core, hinge your hips back, and bend your knees as if sitting down.',
      'Lower until thighs are parallel to the floor while keeping your chest upright.',
      'Drive evenly through your midfoot and heels to return to standing.',
    ],
    commonMistakes: [
      'Allowing knees to cave inward during descent or ascent.',
      'Rounding the lower back instead of maintaining neutral spine.',
      'Lifting heels off the floor.',
    ],
    easierVariations: [
      'Box Squats (sitting onto a sturdy chair or bench)',
      'Assisted Squats (holding a secure doorframe or strap)',
    ],
    harderVariations: [
      'Tempo Squats (3 seconds down, 1 second pause)',
      'Jump Squats (explosive drive)',
    ],
    safetyNotes: 'Keep knees tracking over the second toe. Avoid bouncing at the bottom of the movement.',
    demoVideoNote: 'Form verified against standard biomechanical kinematics.',
  },
  {
    id: 'ex-pushup',
    name: 'Incline / Standard Push-Ups',
    difficulty: 'beginner',
    category: 'upper_body',
    requiredEquipment: 'bodyweight',
    defaultDurationSeconds: 40,
    defaultReps: 10,
    targetMuscles: {
      primary: [MUSCLE_GROUPS.CHEST, MUSCLE_GROUPS.TRICEPS],
      secondary: [MUSCLE_GROUPS.SHOULDERS, MUSCLE_GROUPS.ABS],
    },
    instructions: [
      'Place hands slightly wider than shoulder-width on an elevated surface or the floor.',
      'Keep your body in a rigid straight line from heels to crown.',
      'Lower your chest until elbows are bent at roughly 45 to 60 degrees from torso.',
      'Push firmly through your entire palm to return to the plank position.',
    ],
    commonMistakes: [
      'Flaring elbows outward at 90 degrees, stressing anterior shoulder capsules.',
      'Sagging hips or arching the lumbar spine.',
      'Dropping the head forward instead of maintaining a neutral cervical spine.',
    ],
    easierVariations: [
      'Wall Push-Ups (minimal joint loading)',
      'Incline Push-Ups on elevated bench or counter',
      'Knee-Supported Push-Ups',
    ],
    harderVariations: [
      'Decline Push-Ups (feet on bench)',
      'Diamond Push-Ups (narrow triceps focus)',
    ],
    safetyNotes: 'Terminate the set if anterior shoulder pinching occurs. Elevate hands to reduce load.',
    demoVideoNote: 'Form verified against standard biomechanical kinematics.',
  },
  {
    id: 'ex-glute-bridge',
    name: 'Glute Bridges',
    difficulty: 'beginner',
    category: 'lower_body',
    requiredEquipment: 'bodyweight',
    defaultDurationSeconds: 40,
    defaultReps: 15,
    targetMuscles: {
      primary: [MUSCLE_GROUPS.GLUTES],
      secondary: [MUSCLE_GROUPS.HAMSTRINGS, MUSCLE_GROUPS.ABS],
    },
    instructions: [
      'Lie face up with knees bent, feet flat on the floor hip-width apart.',
      'Gently flatten your lower back to engage deep core stabilizers.',
      'Drive through your heels to lift hips toward ceiling until thighs and torso align.',
      'Squeeze your glutes firmly at the top for 1-2 seconds, then lower under control.',
    ],
    commonMistakes: [
      'Overextending the lumbar spine instead of driving through the hips.',
      'Pushing through the toes instead of distributing force through the heels.',
    ],
    easierVariations: [
      'Isometric Glute Bridge Hold (static 20-second hold)',
    ],
    harderVariations: [
      'Single-Leg Glute Bridge',
      'Elevated Feet Glute Bridge',
    ],
    safetyNotes: 'Focus on posterior pelvic tilt and glute squeeze, not height of the spine.',
    demoVideoNote: 'Form verified against standard biomechanical kinematics.',
  },
  {
    id: 'ex-plank',
    name: 'Forearm Plank',
    difficulty: 'beginner',
    category: 'core',
    requiredEquipment: 'bodyweight',
    defaultDurationSeconds: 30,
    defaultReps: null,
    targetMuscles: {
      primary: [MUSCLE_GROUPS.ABS],
      secondary: [MUSCLE_GROUPS.SHOULDERS, MUSCLE_GROUPS.GLUTES, MUSCLE_GROUPS.OBLIQUES],
    },
    instructions: [
      'Rest on forearms with elbows directly under shoulders, forearms parallel.',
      'Extend legs behind you, balls of feet grounded hip-width apart.',
      'Draw navel toward your spine, squeeze glutes, and maintain neutral neck.',
      'Breathe rhythmically while maintaining total body tension without hip drop.',
    ],
    commonMistakes: [
      'Holding breath during the static hold.',
      'Sagging hips or hiking hips into a triangle.',
    ],
    easierVariations: [
      'Incline Forearm Plank (on sturdy bench)',
      'Kneeling Forearm Plank',
    ],
    harderVariations: [
      'Plank with Shoulder Taps',
      'Plank with Alternating Leg Lifts',
    ],
    safetyNotes: 'Quality over duration. Stop as soon as lower back arches or aches.',
    demoVideoNote: 'Form verified against standard biomechanical kinematics.',
  },
  {
    id: 'ex-reverse-lunge',
    name: 'Alternating Reverse Lunges',
    difficulty: 'intermediate',
    category: 'lower_body',
    requiredEquipment: 'bodyweight',
    defaultDurationSeconds: 45,
    defaultReps: 12,
    targetMuscles: {
      primary: [MUSCLE_GROUPS.QUADS, MUSCLE_GROUPS.GLUTES],
      secondary: [MUSCLE_GROUPS.HAMSTRINGS, MUSCLE_GROUPS.CALVES],
    },
    instructions: [
      'Stand upright with hands on hips or clasped at chest.',
      'Step backward with right foot, lowering until both knees form roughly 90-degree angles.',
      'Keep front knee directly above front ankle without excessive forward travel.',
      'Push through front heel to step back to starting position, then alternate legs.',
    ],
    commonMistakes: [
      'Banging the back knee forcefully against the hard floor.',
      'Leaning the torso excessively forward or twisting the hips.',
    ],
    easierVariations: [
      'Static Split Squat (no stepping back and forth)',
      'Chair-Assisted Reverse Lunge',
    ],
    harderVariations: [
      'Deficit Reverse Lunges',
      'Dumbbell-Loaded Lunges',
    ],
    safetyNotes: 'Reverse lunges place less shear stress on patellar tendons than forward lunges.',
    demoVideoNote: 'Form verified against standard biomechanical kinematics.',
  },
  {
    id: 'ex-bird-dog',
    name: 'Quadruped Bird-Dog',
    difficulty: 'beginner',
    category: 'core',
    requiredEquipment: 'bodyweight',
    defaultDurationSeconds: 40,
    defaultReps: 10,
    targetMuscles: {
      primary: [MUSCLE_GROUPS.UPPER_BACK, MUSCLE_GROUPS.GLUTES],
      secondary: [MUSCLE_GROUPS.ABS, MUSCLE_GROUPS.HAMSTRINGS],
    },
    instructions: [
      'Start on hands and knees with wrists under shoulders and knees under hips.',
      'Simultaneously reach right arm forward and left leg straight back.',
      'Keep hips parallel to the floor without rotating or sagging.',
      'Hold for 1 second at the top, return with control, and alternate sides.',
    ],
    commonMistakes: [
      'Arching lower back aggressively to kick the leg high.',
      'Rushing through reps without stabilizing the torso.',
    ],
    easierVariations: [
      'Leg-Only Quadruped Extension',
    ],
    harderVariations: [
      'Bird-Dog with Isometric 3-Second Hold',
    ],
    safetyNotes: 'Excellent spinal-sparing core exercise for individuals with lower back stiffness.',
    demoVideoNote: 'Form verified against standard biomechanical kinematics.',
  },
  {
    id: 'ex-calf-raise',
    name: 'Standing Calf Raises',
    difficulty: 'beginner',
    category: 'lower_body',
    requiredEquipment: 'bodyweight',
    defaultDurationSeconds: 35,
    defaultReps: 15,
    targetMuscles: {
      primary: [MUSCLE_GROUPS.CALVES],
      secondary: [MUSCLE_GROUPS.GLUTES],
    },
    instructions: [
      'Stand with feet hip-width apart near a wall for balance.',
      'Press through the balls of both feet to lift heels as high as possible.',
      'Pause at the peak contraction for 1 second, feeling the calves engage.',
      'Lower slowly under control back to the starting flat-foot position.',
    ],
    commonMistakes: [
      'Rocking back onto the heels at the bottom.',
      'Bouncing quickly without controlled eccentric lowering.',
    ],
    easierVariations: [
      'Seated Calf Raises',
    ],
    harderVariations: [
      'Single-Leg Standing Calf Raises',
    ],
    safetyNotes: 'Gentle on joints. Avoid if experiencing acute Achilles tendon irritation.',
    demoVideoNote: 'Form verified against standard biomechanical kinematics.',
  },
];

export const SAMPLE_WORKOUT_ROUTINES = [
  {
    id: 'routine-starter',
    title: 'Full Body Foundation',
    category: 'Full Body',
    difficulty: 'Beginner',
    estimatedMinutes: 20,
    metValue: 5.0,
    caloriesBurnEstimate: '80–120 kcal (contextual)',
    description: 'A balanced, joint-friendly introduction to fundamental bodyweight movement patterns.',
    exerciseIds: ['ex-squat', 'ex-pushup', 'ex-glute-bridge', 'ex-plank'],
  },
  {
    id: 'routine-metabolic',
    title: 'Fat Loss & Core Circuit',
    category: 'Full Body Metabolic',
    difficulty: 'Intermediate',
    estimatedMinutes: 30,
    metValue: 6.0,
    caloriesBurnEstimate: '140–200 kcal (contextual)',
    description: 'Elevated tempo circuit designed to maximize energy expenditure while protecting joints.',
    exerciseIds: ['ex-squat', 'ex-pushup', 'ex-reverse-lunge', 'ex-bird-dog', 'ex-plank'],
  },
  {
    id: 'routine-low-impact',
    title: 'Joint-Friendly Mobility & Core',
    category: 'Low Impact',
    difficulty: 'Beginner',
    estimatedMinutes: 20,
    metValue: 4.0,
    caloriesBurnEstimate: '70–100 kcal (contextual)',
    description: 'Engineered specifically for individuals with joint sensitivities or starting fresh.',
    exerciseIds: ['ex-glute-bridge', 'ex-bird-dog', 'ex-plank', 'ex-calf-raise'],
  },
];
