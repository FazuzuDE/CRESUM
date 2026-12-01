import {
  parentMuscleRoles,
  type RegionalMuscleRoles,
} from './exercise-muscle-roles';
import type { LibraryExercise } from './workout-model';
import type { EquipmentId, MuscleId } from './exercise-taxonomy';

type LibraryExerciseInput = Omit<
  LibraryExercise,
  'imageKey' | 'primaryMuscles' | 'secondaryMuscles' | 'regionalMuscles'
> & { imageKey?: string } & (
    | Pick<LibraryExercise, 'primaryMuscles' | 'secondaryMuscles'>
    | { regionalMuscles: RegionalMuscleRoles }
  );

const exercise = (value: LibraryExerciseInput): LibraryExercise => {
  const base = {
    measurement: 'repetitions' as const,
    ...value,
    imageKey: value.imageKey ?? value.id,
  };
  if ('primaryMuscles' in base) return base;
  const { primary, secondary } = parentMuscleRoles(base.regionalMuscles);
  return { ...base, primaryMuscles: primary, secondaryMuscles: secondary };
};

export const exerciseLibrary = [
  exercise({
    id: 'vertical-leg-press',
    name: 'Vertical Leg Press',
    measurement: 'repetitions',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['adductors'],
    equipment: ['machine', 'vertical-leg-press-machine'],
    movementPattern: 'squat',
  }),
  exercise({
    id: 'upright-stationary-bike',
    name: 'Upright stationary bike',
    measurement: 'duration',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'calves'],
    equipment: ['machine'],
    movementPattern: 'cardio',
  }),
  exercise({
    id: 'elliptical-trainer',
    name: 'Elliptical Trainer',
    measurement: 'duration',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'calves'],
    equipment: ['machine', 'elliptical-cross-trainer'],
    movementPattern: 'cardio',
  }),
  exercise({
    id: 'treadmill-running',
    name: 'Treadmill Running',
    measurement: 'duration',
    primaryMuscles: ['quadriceps', 'calves', 'glutes'],
    secondaryMuscles: ['hamstrings'],
    equipment: ['machine', 'treadmill-machine'],
    movementPattern: 'cardio',
  }),
  exercise({
    id: 'indoor-rowing',
    name: 'Indoor Rowing',
    measurement: 'duration',
    primaryMuscles: ['quadriceps', 'glutes', 'lats'],
    secondaryMuscles: ['hamstrings', 'upper-back', 'biceps', 'abs'],
    equipment: ['machine', 'rowing-machine'],
    movementPattern: 'cardio',
  }),
  exercise({
    id: 'stair-climbing',
    name: 'Stair Climbing Machine',
    measurement: 'duration',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'calves'],
    equipment: ['machine', 'stair-climber'],
    movementPattern: 'cardio',
  }),
  exercise({
    id: 'treadmill-walking',
    name: 'Treadmill walking',
    measurement: 'duration',
    primaryMuscles: ['quadriceps', 'calves', 'glutes'],
    secondaryMuscles: ['hamstrings'],
    equipment: ['machine', 'treadmill-machine'],
    movementPattern: 'cardio',
  }),
  exercise({
    id: 'barbell-bench-press',
    name: 'Barbell Bench Press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front-delts'],
    equipment: ['barbell', 'bench'],
    movementPattern: 'horizontal-push',
  }),
  exercise({
    id: 'incline-smith-machine-press',
    name: 'Incline Smith Machine Press',
    regionalMuscles: {
      primary: ['pectoralis-major-clavicular'],
      secondary: ['pectoralis-major-sternocostal', 'front-delts', 'triceps'],
    },
    equipment: ['smith-machine', 'bench'],
    movementPattern: 'horizontal-push',
  }),
  exercise({
    id: 'incline-barbell-bench-press',
    name: 'Incline Barbell Bench Press',
    regionalMuscles: {
      primary: ['pectoralis-major-clavicular'],
      secondary: ['pectoralis-major-sternocostal', 'front-delts', 'triceps'],
    },
    equipment: ['barbell', 'bench'],
    movementPattern: 'horizontal-push',
  }),
  exercise({
    id: 'incline-dumbbell-press',
    name: 'Incline Dumbbell Press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front-delts', 'triceps'],
    equipment: ['dumbbell', 'bench'],
    movementPattern: 'horizontal-push',
  }),
  exercise({
    id: 'dumbbell-bench-press',
    name: 'Dumbbell Bench Press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front-delts'],
    equipment: ['dumbbell', 'bench'],
    movementPattern: 'horizontal-push',
  }),
  exercise({
    id: 'machine-chest-press',
    name: 'Machine Chest Press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front-delts'],
    equipment: ['machine'],
    movementPattern: 'horizontal-push',
  }),
  exercise({
    id: 'flat-dumbbell-fly',
    name: 'Flat Dumbbell Fly',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front-delts'],
    equipment: ['dumbbell', 'bench'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'cable-chest-fly',
    name: 'Cable Chest Fly',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front-delts'],
    equipment: ['cable'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'pec-deck-fly',
    name: 'Pec Deck Fly',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front-delts'],
    equipment: ['machine'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'incline-push-up',
    name: 'Incline Push-Up',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front-delts', 'abs'],
    equipment: ['bodyweight', 'bench'],
    movementPattern: 'horizontal-push',
  }),
  exercise({
    id: 'push-up',
    name: 'Push-Up',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front-delts', 'abs'],
    equipment: ['bodyweight'],
    movementPattern: 'horizontal-push',
  }),
  exercise({
    id: 'barbell-bent-over-row',
    name: 'Barbell Bent-Over Row',
    primaryMuscles: ['upper-back', 'lats'],
    secondaryMuscles: ['rear-delts', 'biceps', 'lower-back'],
    equipment: ['barbell'],
    movementPattern: 'horizontal-pull',
  }),
  exercise({
    id: 'cable-rope-face-pull',
    name: 'Cable Rope Face Pull',
    regionalMuscles: {
      primary: ['rear-delts', 'rhomboids'],
      secondary: ['trapezius-middle', 'infraspinatus', 'biceps'],
    },
    equipment: ['cable'],
    movementPattern: 'horizontal-pull',
  }),
  exercise({
    id: 'seated-cable-row',
    name: 'Seated Cable Row',
    primaryMuscles: ['upper-back', 'lats'],
    secondaryMuscles: ['biceps', 'rear-delts'],
    equipment: ['cable'],
    movementPattern: 'horizontal-pull',
  }),
  exercise({
    id: 'seated-cable-row-close-neutral-v-handle',
    name: 'Close Neutral V-Handle Seated Cable Row',
    primaryMuscles: ['upper-back', 'lats'],
    secondaryMuscles: ['biceps', 'rear-delts'],
    equipment: ['cable'],
    movementPattern: 'horizontal-pull',
  }),
  exercise({
    id: 'one-arm-dumbbell-row',
    name: 'One-Arm Dumbbell Row',
    primaryMuscles: ['lats', 'upper-back'],
    secondaryMuscles: ['biceps', 'rear-delts'],
    equipment: ['dumbbell', 'bench'],
    movementPattern: 'horizontal-pull',
  }),
  exercise({
    id: 'chest-supported-dumbbell-row',
    name: 'Chest-Supported Dumbbell Row',
    primaryMuscles: ['upper-back', 'lats'],
    secondaryMuscles: ['biceps', 'rear-delts'],
    equipment: ['dumbbell', 'bench'],
    movementPattern: 'horizontal-pull',
  }),
  exercise({
    id: 'lat-pulldown',
    name: 'Lat Pulldown',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'upper-back'],
    equipment: ['cable'],
    movementPattern: 'vertical-pull',
  }),
  exercise({
    id: 'lat-pulldown-wide-pronated-bar',
    name: 'Wide Pronated Bar Lat Pulldown',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'upper-back'],
    equipment: ['cable'],
    movementPattern: 'vertical-pull',
  }),
  exercise({
    id: 'lat-pulldown-close-neutral-v-handle',
    name: 'Close Neutral V-Handle Lat Pulldown',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'upper-back'],
    equipment: ['cable'],
    movementPattern: 'vertical-pull',
  }),
  exercise({
    id: 'lat-pulldown-reverse-grip',
    name: 'Reverse-Grip Lat Pulldown',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'upper-back'],
    equipment: ['cable'],
    movementPattern: 'vertical-pull',
  }),
  exercise({
    id: 'lat-pulldown-close-neutral-ergonomic-handle',
    name: 'Close Neutral Ergonomic Handle Lat Pulldown',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'upper-back'],
    equipment: ['cable'],
    movementPattern: 'vertical-pull',
  }),
  exercise({
    id: 'chin-up',
    name: 'Chin-Up',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'upper-back'],
    equipment: ['bodyweight', 'pull-up-bar'],
    movementPattern: 'vertical-pull',
  }),
  exercise({
    id: 'pull-up',
    name: 'Pull-Up',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'upper-back', 'forearms'],
    equipment: ['bodyweight'],
    movementPattern: 'vertical-pull',
  }),
  exercise({
    id: 'assisted-pull-up',
    name: 'Assisted Pull-Up',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'upper-back'],
    equipment: ['machine'],
    movementPattern: 'vertical-pull',
  }),
  exercise({
    id: 'machine-high-row',
    name: 'Machine High Row',
    primaryMuscles: ['upper-back', 'lats'],
    secondaryMuscles: ['rear-delts', 'biceps'],
    equipment: ['machine'],
    movementPattern: 'horizontal-pull',
  }),
  exercise({
    id: 'cable-straight-arm-pulldown',
    name: 'Cable Straight-Arm Pulldown',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['triceps'],
    equipment: ['cable'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'barbell-deadlift',
    name: 'Barbell Deadlift',
    primaryMuscles: ['glutes', 'hamstrings', 'lower-back'],
    secondaryMuscles: ['traps', 'forearms', 'quadriceps'],
    equipment: ['barbell'],
    movementPattern: 'hinge',
  }),
  exercise({
    id: 'dumbbell-shoulder-press',
    name: 'Dumbbell Shoulder Press',
    primaryMuscles: ['front-delts', 'side-delts'],
    secondaryMuscles: ['triceps'],
    equipment: ['dumbbell'],
    movementPattern: 'vertical-push',
  }),
  exercise({
    id: 'barbell-overhead-press',
    name: 'Barbell Overhead Press',
    primaryMuscles: ['front-delts', 'side-delts'],
    secondaryMuscles: ['triceps', 'abs'],
    equipment: ['barbell'],
    movementPattern: 'vertical-push',
  }),
  exercise({
    id: 'machine-shoulder-press',
    name: 'Machine Shoulder Press',
    primaryMuscles: ['front-delts', 'side-delts'],
    secondaryMuscles: ['triceps'],
    equipment: ['machine'],
    movementPattern: 'vertical-push',
  }),
  exercise({
    id: 'machine-lateral-raise',
    name: 'Seated Machine Lateral Raise',
    primaryMuscles: ['side-delts'],
    secondaryMuscles: ['front-delts'],
    equipment: ['machine', 'lateral-raise-machine'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'dumbbell-lateral-raise',
    name: 'Dumbbell Lateral Raise',
    primaryMuscles: ['side-delts'],
    secondaryMuscles: ['front-delts'],
    equipment: ['dumbbell'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'cable-lateral-raise',
    name: 'Cable Lateral Raise',
    primaryMuscles: ['side-delts'],
    secondaryMuscles: ['front-delts'],
    equipment: ['cable'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'reverse-pec-deck',
    name: 'Reverse Pec Deck',
    primaryMuscles: ['rear-delts'],
    secondaryMuscles: ['upper-back'],
    equipment: ['machine'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'resistance-band-pull-apart',
    name: 'Resistance Band Pull-Apart',
    primaryMuscles: ['rear-delts', 'upper-back'],
    secondaryMuscles: ['traps'],
    equipment: ['resistance-band'],
    movementPattern: 'horizontal-pull',
  }),
  exercise({
    id: 'dumbbell-biceps-curl',
    name: 'Dumbbell Biceps Curl',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    equipment: ['dumbbell'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'barbell-curl',
    name: 'Barbell Curl',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    equipment: ['barbell'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'ez-bar-preacher-curl',
    name: 'Seated EZ-Bar Preacher Curl',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    equipment: ['ez-bar', 'bench', 'preacher-curl-bench'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'ez-bar-curl',
    name: 'EZ Bar Curl',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    equipment: ['ez-bar'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'hammer-curl',
    name: 'Hammer Curl',
    primaryMuscles: ['biceps', 'forearms'],
    secondaryMuscles: [],
    equipment: ['dumbbell'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'cable-biceps-curl',
    name: 'Cable Biceps Curl',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    equipment: ['cable'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'cable-triceps-pushdown',
    name: 'Cable Triceps Pushdown',
    primaryMuscles: ['triceps'],
    secondaryMuscles: [],
    equipment: ['cable'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'overhead-cable-triceps-extension',
    name: 'Overhead Cable Triceps Extension',
    primaryMuscles: ['triceps'],
    secondaryMuscles: [],
    equipment: ['cable'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'dumbbell-overhead-triceps-extension',
    name: 'Dumbbell Overhead Triceps Extension',
    primaryMuscles: ['triceps'],
    secondaryMuscles: [],
    equipment: ['dumbbell'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'close-grip-bench-press',
    name: 'Close-Grip Bench Press',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['chest', 'front-delts'],
    equipment: ['barbell', 'bench'],
    movementPattern: 'horizontal-push',
  }),
  exercise({
    id: 'parallel-bar-dip',
    name: 'Parallel Bar Dip',
    primaryMuscles: ['chest', 'triceps'],
    secondaryMuscles: ['front-delts'],
    equipment: ['bodyweight', 'parallel-dip-bars'],
    movementPattern: 'vertical-push',
  }),
  exercise({
    id: 'assisted-dip-machine',
    name: 'Assisted Dip Machine',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['chest', 'front-delts'],
    equipment: ['machine'],
    movementPattern: 'vertical-push',
  }),
  exercise({
    id: 'barbell-back-squat',
    name: 'Barbell Back Squat',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'adductors', 'lower-back'],
    equipment: ['barbell'],
    movementPattern: 'squat',
  }),
  exercise({
    id: 'barbell-front-squat',
    name: 'Barbell Front Squat',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['abs', 'upper-back'],
    equipment: ['barbell'],
    movementPattern: 'squat',
  }),
  exercise({
    id: 'machine-hack-squat',
    name: '45° Hack Squat (Machine)',
    imageKey: 'machine-hack-squat',
    primaryMuscles: ['quadriceps'],
    secondaryMuscles: ['glutes', 'hamstrings'],
    equipment: ['machine'],
    movementPattern: 'squat',
    measurement: 'repetitions',
  }),
  exercise({
    id: 'leg-press',
    name: 'Leg Press',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'adductors'],
    equipment: ['machine'],
    movementPattern: 'squat',
  }),
  exercise({
    id: 'smith-machine-squat',
    name: 'Smith Machine Squat',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'adductors'],
    equipment: ['smith-machine'],
    movementPattern: 'squat',
  }),
  exercise({
    id: 'goblet-squat',
    name: 'Goblet Squat',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'adductors', 'abs'],
    equipment: ['dumbbell'],
    movementPattern: 'squat',
  }),
  exercise({
    id: 'kettlebell-goblet-squat',
    name: 'Goblet Squat',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'adductors', 'abs'],
    equipment: ['kettlebell'],
    movementPattern: 'squat',
  }),
  exercise({
    id: 'dumbbell-reverse-lunge',
    name: 'Dumbbell Reverse Lunge',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'adductors'],
    equipment: ['dumbbell'],
    movementPattern: 'lunge',
  }),
  exercise({
    id: 'bulgarian-split-squat',
    name: 'Bulgarian Split Squat',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'adductors'],
    equipment: ['dumbbell', 'bench'],
    movementPattern: 'lunge',
  }),
  exercise({
    id: 'leg-extension',
    name: 'Leg Extension',
    primaryMuscles: ['quadriceps'],
    secondaryMuscles: [],
    equipment: ['machine'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'lying-leg-curl',
    name: 'Lying Leg Curl',
    primaryMuscles: ['hamstrings'],
    secondaryMuscles: ['calves'],
    equipment: ['machine'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'seated-leg-curl',
    name: 'Seated Leg Curl',
    primaryMuscles: ['hamstrings'],
    secondaryMuscles: ['calves'],
    equipment: ['machine'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'barbell-romanian-deadlift',
    name: 'Barbell Romanian Deadlift',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['lower-back', 'forearms'],
    equipment: ['barbell'],
    movementPattern: 'hinge',
  }),
  exercise({
    id: 'dumbbell-romanian-deadlift',
    name: 'Dumbbell Romanian Deadlift',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['lower-back', 'forearms'],
    equipment: ['dumbbell'],
    movementPattern: 'hinge',
  }),
  exercise({
    id: 'machine-hip-thrust',
    name: 'Machine Hip Thrust',
    regionalMuscles: {
      primary: ['gluteus-maximus'],
      secondary: ['hamstrings'],
    },
    equipment: ['machine', 'hip-thrust-machine'],
    movementPattern: 'hinge',
  }),
  exercise({
    id: 'barbell-hip-thrust',
    name: 'Barbell Hip Thrust',
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings', 'quadriceps'],
    equipment: ['barbell', 'bench'],
    movementPattern: 'hinge',
  }),
  exercise({
    id: 'cable-glute-kickback',
    name: 'Cable Glute Kickback',
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings'],
    equipment: ['cable'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'standing-calf-raise',
    name: 'Standing Calf Raise',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    equipment: ['machine'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'seated-calf-raise',
    name: 'Seated Calf Raise',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    equipment: ['machine'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'machine-hip-abduction',
    name: 'Seated Hip Abduction (Machine)',
    imageKey: 'machine-hip-abduction',
    regionalMuscles: {
      primary: ['gluteus-medius', 'gluteus-minimus'],
      secondary: ['tensor-fasciae-latae', 'gluteus-maximus-upper'],
    },
    movementPattern: 'isolation',
    measurement: 'repetitions',
    equipment: ['machine'],
  }),
  exercise({
    id: 'machine-hip-adduction',
    name: 'Machine Hip Adduction',
    primaryMuscles: ['adductors'],
    secondaryMuscles: [],
    equipment: ['machine'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'kettlebell-swing',
    name: 'Kettlebell Swing',
    primaryMuscles: ['glutes', 'hamstrings'],
    secondaryMuscles: ['lower-back', 'forearms'],
    equipment: ['kettlebell'],
    movementPattern: 'hinge',
  }),
  exercise({
    id: 'plank',
    measurement: 'duration',
    name: 'Plank',
    primaryMuscles: ['abs'],
    secondaryMuscles: ['glutes'],
    equipment: ['bodyweight'],
    movementPattern: 'core',
  }),
  exercise({
    id: 'captains-chair-knee-raise',
    name: 'Captain’s Chair Knee Raise',
    primaryMuscles: ['abs'],
    secondaryMuscles: [],
    equipment: ['machine'],
    movementPattern: 'core',
  }),
  exercise({
    id: 'hanging-straight-leg-raise',
    name: 'Hanging Straight Leg Raise',
    primaryMuscles: ['abs'],
    secondaryMuscles: ['forearms'],
    equipment: ['bodyweight'],
    movementPattern: 'core',
  }),
  exercise({
    id: 'hanging-knee-raise',
    name: 'Hanging Knee Raise',
    primaryMuscles: ['abs'],
    secondaryMuscles: ['forearms'],
    equipment: ['bodyweight'],
    movementPattern: 'core',
  }),
  exercise({
    id: 'cable-crunch',
    name: 'Cable Crunch',
    primaryMuscles: ['abs'],
    secondaryMuscles: [],
    equipment: ['cable'],
    movementPattern: 'core',
  }),
  exercise({
    id: 'back-extension',
    name: 'Back Extension',
    primaryMuscles: ['lower-back'],
    secondaryMuscles: ['glutes', 'hamstrings'],
    equipment: ['machine'],
    movementPattern: 'hinge',
  }),
  exercise({
    id: 'dumbbell-shrug',
    name: 'Dumbbell Shrug',
    primaryMuscles: ['traps'],
    secondaryMuscles: ['forearms'],
    equipment: ['dumbbell'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'farmers-carry',
    measurement: 'distance',
    name: "Farmer's Carry",
    primaryMuscles: ['forearms', 'traps'],
    secondaryMuscles: ['abs', 'glutes'],
    equipment: ['dumbbell'],
    movementPattern: 'carry',
  }),
  exercise({
    id: 'standing-cable-anti-rotation-press',
    name: 'Standing Cable Anti-rotation Press',
    primaryMuscles: ['abs'],
    secondaryMuscles: [],
    equipment: ['cable'],
    movementPattern: 'core',
    perSide: true,
  }),
  exercise({
    id: 'bodyweight-step-up',
    name: 'Bodyweight Step-up',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings'],
    equipment: ['bodyweight', 'step-platform'],
    movementPattern: 'lunge',
    perSide: true,
  }),
  exercise({
    id: 'dumbbell-floor-glute-bridge',
    name: 'Dumbbell Floor Glute Bridge',
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings'],
    equipment: ['dumbbell'],
    movementPattern: 'hinge',
  }),
  exercise({
    id: 'lying-barbell-triceps-extension',
    name: 'Lying Barbell Triceps Extension',
    primaryMuscles: ['triceps'],
    secondaryMuscles: [],
    equipment: ['barbell', 'bench'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'standing-dual-cable-reverse-fly',
    name: 'Standing Dual-Cable Reverse Fly',
    regionalMuscles: {
      primary: ['rear-delts'],
      secondary: ['rhomboids', 'trapezius-middle'],
    },
    equipment: ['cable'],
    movementPattern: 'isolation',
  }),
  exercise({
    id: 'standing-cable-wood-chop-high-to-low',
    name: 'Standing High-to-Low Cable Wood Chop',
    regionalMuscles: { primary: ['external-obliques'], secondary: [] },
    equipment: ['cable'],
    movementPattern: 'core',
    perSide: true,
  }),
  exercise({
    id: 'cable-rope-pull-through',
    name: 'Cable Rope Pull-Through',
    regionalMuscles: {
      primary: ['gluteus-maximus'],
      secondary: ['hamstrings'],
    },
    equipment: ['cable'],
    movementPattern: 'hinge',
  }),
] as const satisfies readonly LibraryExercise[];

export type ExerciseId = (typeof exerciseLibrary)[number]['id'];

export const legacyExerciseIds = {
  bench: 'barbell-bench-press',
  incline: 'incline-dumbbell-press',
  row: 'seated-cable-row',
  pulldown: 'lat-pulldown',
  press: 'dumbbell-shoulder-press',
  lateral: 'dumbbell-lateral-raise',
  squat: 'barbell-back-squat',
  legpress: 'leg-press',
  deadlift: 'barbell-deadlift',
  curl: 'dumbbell-biceps-curl',
  triceps: 'cable-triceps-pushdown',
  calf: 'standing-calf-raise',
} as const satisfies Record<string, ExerciseId>;

const exerciseById = new Map(exerciseLibrary.map((item) => [item.id, item]));

export const canonicalExerciseId = (id: string): ExerciseId | undefined => {
  if (exerciseById.has(id as ExerciseId)) return id as ExerciseId;
  return Object.prototype.hasOwnProperty.call(legacyExerciseIds, id)
    ? legacyExerciseIds[id as keyof typeof legacyExerciseIds]
    : undefined;
};

export const findExercise = (id: string): LibraryExercise | undefined => {
  const canonicalId = canonicalExerciseId(id);
  return canonicalId ? exerciseById.get(canonicalId) : undefined;
};

export const cardioExerciseIds = {
  treadmill_walking: 'treadmill-walking',
  stationary_bike: 'upright-stationary-bike',
  elliptical: 'elliptical-trainer',
  treadmill_running: 'treadmill-running',
  indoor_rowing: 'indoor-rowing',
  stair_climbing: 'stair-climbing',
} as const;

export function isManualWorkoutExercise({
  id,
  movementPattern,
  measurement,
}: Pick<LibraryExercise, 'id' | 'movementPattern' | 'measurement'>) {
  // These entries already have a manual workflow with the existing set editor.
  if (id === 'plank' || id === 'farmers-carry') return true;
  return (
    movementPattern !== 'cardio' &&
    (measurement === undefined || measurement === 'repetitions')
  );
}

export type ExerciseFilters = {
  query?: string;
  muscle?: MuscleId;
  equipment?: EquipmentId;
};

export const filterExercises = (
  catalog: readonly LibraryExercise[],
  filters: ExerciseFilters = {},
): LibraryExercise[] => {
  const query = filters.query?.trim().toLocaleLowerCase() ?? '';

  return catalog.filter(
    (item) =>
      (!query || item.name.toLocaleLowerCase().includes(query)) &&
      (!filters.muscle ||
        item.primaryMuscles.some((id) => id === filters.muscle) ||
        item.secondaryMuscles.some((id) => id === filters.muscle)) &&
      (!filters.equipment ||
        item.equipment.some((id) => id === filters.equipment)),
  );
};
