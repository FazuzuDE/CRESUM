import { compatibleExerciseEquipment } from './exercise-equipment-catalog';
import type { EquipmentId } from './exercise-taxonomy';
import { exerciseLibrary } from './exercise-library';
import type { GymProfile } from './gym-profiles';
import type { LibraryExercise } from './workout-model';

export type RelatedContext = {
  gym?: GymProfile;
  excludedIds?: readonly string[];
};

// Positive evidence only. These are sufficient station choices, not mandatory illustrations.
const stations: Partial<Record<string, readonly EquipmentId[]>> = {
  'machine-chest-press': ['plate-loaded-seated-chest-press-machine'],
  'plate-loaded-incline-chest-press': [
    'plate-loaded-incline-chest-press-machine',
  ],
  'plate-loaded-decline-chest-press': [
    'plate-loaded-decline-chest-press-machine',
  ],
  'cable-chest-fly': [
    'bridged-high-cable-crossover',
    'compact-dual-adjustable-cable-station',
  ],
  'standing-dual-cable-reverse-fly': [
    'bridged-high-cable-crossover',
    'compact-dual-adjustable-cable-station',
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
  if (
    gym.equipment.some(
      (id) =>
        stations[exercise.id]?.includes(id) ||
        (!required.length && compatibleExerciseEquipment(exercise.id, id)),
    )
  )
    return 'available';
  if (!required.length)
    return gym.equipment.includes('machine') ? 'unknown' : 'missing';
  return required.every((id) => gym.equipment.includes(id))
    ? 'available'
    : 'missing';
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
