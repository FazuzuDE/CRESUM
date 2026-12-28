import { compatibleExerciseEquipment } from './exercise-equipment-catalog';
import type { EquipmentId } from './exercise-taxonomy';
import { exerciseLibrary } from './exercise-library';
import type { GymProfile } from './gym-profiles';
import type { LibraryExercise } from './workout-model';

export type RelatedContext = {
  gym?: GymProfile;
  excludedIds?: readonly string[];
};

// Both technique guides require one handle from each of two pulleys.
const dualCable = new Set([
  'standing-dual-cable-reverse-fly',
  'cable-chest-fly',
]);
const dualStations: readonly EquipmentId[] = [
  'bridged-high-cable-crossover',
  'compact-dual-adjustable-cable-station',
];
const singleTowerExercises = new Set([
  'cable-rope-face-pull',
  'cable-straight-arm-pulldown',
  'cable-lateral-raise',
  'cable-biceps-curl',
  'cable-triceps-pushdown',
  'overhead-cable-triceps-extension',
  'cable-glute-kickback',
  'standing-cable-hip-abduction',
  'standing-cable-hip-adduction',
  'cable-crunch',
  'standing-cable-anti-rotation-press',
  'standing-cable-wood-chop-high-to-low',
  'cable-rope-pull-through',
]);

// Positive evidence only. These are sufficient station choices, not mandatory illustrations.
const stations: Partial<Record<string, readonly EquipmentId[]>> = {
  'machine-chest-press': ['plate-loaded-seated-chest-press-machine'],
  'plate-loaded-incline-chest-press': [
    'plate-loaded-incline-chest-press-machine',
  ],
  'plate-loaded-decline-chest-press': [
    'plate-loaded-decline-chest-press-machine',
  ],
  'upright-stationary-bike': ['upright-exercise-bike'],
  'machine-hip-adduction': ['seated-hip-adduction-machine'],
  'captains-chair-knee-raise': ['captains-chair-station'],
  'plate-loaded-shrug-machine': ['plate-loaded-shrug-apparatus'],
  'machine-hack-squat': ['hack-squat-sled'],
  'plate-loaded-v-squat': ['plate-loaded-v-squat-machine'],
  'pendulum-squat-machine': ['pendulum-squat-apparatus'],
  'lever-belt-squat': ['lever-belt-squat-machine'],
  'assisted-pull-up': ['assisted-pull-up-station'],
  'leg-press': ['inclined-leg-press-machine'],
  'leg-press-calf-raise': ['inclined-leg-press-machine'],
  'seated-leg-curl': ['seated-leg-curl-machine'],
  'single-leg-seated-leg-curl': ['seated-leg-curl-machine'],
  'leg-extension': ['leg-extension-machine'],
  'lying-leg-curl': ['lying-leg-curl-machine'],
  'machine-shoulder-press': [
    'selectorized-shoulder-press-machine',
    'plate-loaded-shoulder-press-machine',
  ],
  'single-arm-plate-loaded-shoulder-press': [
    'plate-loaded-shoulder-press-machine',
  ],
  'machine-high-row': ['plate-loaded-high-row-machine'],
  'seated-plate-loaded-pullover': ['plate-loaded-pullover-machine'],
};
export function relatedEquipment({
  id,
  equipment,
}: LibraryExercise): readonly EquipmentId[] {
  if (
    ['pull-up', 'hanging-straight-leg-raise', 'hanging-knee-raise'].includes(id)
  )
    return ['pull-up-bar'];
  return equipment ?? [];
}

export function inventoryStatus(exercise: LibraryExercise, gym?: GymProfile) {
  const equipment = relatedEquipment(exercise);
  if (!equipment.length) return 'unknown';
  // Machine and bench are also search categories for more specific stations.
  const required = equipment.filter(
    (id) =>
      id !== 'bodyweight' &&
      id !== 'machine' &&
      !(id === 'bench' && equipment.includes('preacher-curl-bench')),
  );
  if (!required.length && !equipment.includes('machine')) return 'available';
  if (!gym) return 'unknown';
  // A station satisfies only its own requirement, never additional equipment.
  let unconfirmed = false;
  if (
    equipment.includes('machine') &&
    (!required.length || stations[exercise.id])
  ) {
    if (
      !gym.equipment.some(
        (id) =>
          stations[exercise.id]?.includes(id) ||
          compatibleExerciseEquipment(exercise.id, id),
      )
    ) {
      if (!gym.equipment.includes('machine')) return 'missing';
      unconfirmed = true;
    }
  }
  for (const id of required) {
    if (id === 'cable' && dualCable.has(exercise.id)) {
      if (gym.equipment.some((item) => dualStations.includes(item))) continue;
      if (!gym.equipment.includes('cable')) return 'missing';
      unconfirmed = true;
      continue;
    }
    if (
      id === 'cable' &&
      singleTowerExercises.has(exercise.id) &&
      gym.equipment.some(
        (item) =>
          item === 'single-adjustable-cable-tower' ||
          dualStations.includes(item),
      )
    )
      continue;
    if (!gym.equipment.includes(id)) return 'missing';
  }
  return unconfirmed ? 'unknown' : 'available';
}

export function relatedExercises(
  source: LibraryExercise,
  { gym, excludedIds = [] }: RelatedContext,
  onlyAvailable = false,
  catalog: readonly LibraryExercise[] = exerciseLibrary,
) {
  const excluded = new Set([source.id, ...excludedIds]);
  // The library derives primaryMuscles from regional primary roles, never secondary roles.
  const matches = catalog.flatMap((exercise) => {
    if (
      excluded.has(exercise.id) ||
      !source.movementPattern ||
      !exercise.movementPattern ||
      !exercise.primaryMuscles?.some((id) =>
        source.primaryMuscles?.includes(id),
      )
    )
      return [];
    const status = inventoryStatus(exercise, gym);
    if (onlyAvailable && status !== 'available') return [];
    return [
      {
        exercise,
        status,
        sameMovement: exercise.movementPattern === source.movementPattern,
      },
    ];
  });
  // Keep the approved bench examples first, without hiding other variants.
  if (source.id === 'barbell-bench-press') {
    const order = ['dumbbell-bench-press', 'push-up', 'machine-chest-press'];
    const rank = (id: string) =>
      order.includes(id) ? order.indexOf(id) : order.length;
    matches.sort((a, b) => rank(a.exercise.id) - rank(b.exercise.id));
  }
  return matches;
}
