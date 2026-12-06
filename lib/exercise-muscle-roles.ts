import type { MuscleId } from './exercise-taxonomy';
import type { LibraryExercise } from './workout-model';

const exerciseMuscleGroups = {
  'pectoralis-major-clavicular': 'chest',
  'pectoralis-major-sternocostal': 'chest',
  'front-delts': 'front-delts',
  triceps: 'triceps',
  'gluteus-maximus': 'glutes',
  'external-obliques': 'abs',
  hamstrings: 'hamstrings',
  'rear-delts': 'rear-delts',
  rhomboids: 'upper-back',
  'trapezius-middle': 'traps',
  infraspinatus: null,
  biceps: 'biceps',
  'gluteus-medius': 'glutes',
  'gluteus-minimus': 'glutes',
  'tensor-fasciae-latae': null,
  'gluteus-maximus-upper': 'glutes',
} as const satisfies Record<string, MuscleId | null>;

export type AnatomicalMuscleId = keyof typeof exerciseMuscleGroups;
export type ExerciseMuscleId = MuscleId | AnatomicalMuscleId;
export type MuscleRoles<Id extends string> = {
  primary: readonly Id[];
  secondary: readonly Id[];
};

export type RegionalMuscleRoles = MuscleRoles<AnatomicalMuscleId>;

export function regionalRolesForGroup(
  roles: RegionalMuscleRoles | undefined,
  group: MuscleId,
): RegionalMuscleRoles | undefined {
  if (!roles) return;
  const primary = roles.primary.filter(
    (id) => exerciseMuscleGroups[id] === group,
  );
  const secondary = roles.secondary.filter(
    (id) => exerciseMuscleGroups[id] === group,
  );
  if (primary.length || secondary.length) return { primary, secondary };
}

export function parentMuscleRoles({
  primary,
  secondary,
}: RegionalMuscleRoles): MuscleRoles<MuscleId> {
  const groups = (ids: readonly AnatomicalMuscleId[]) => [
    ...new Set(
      ids.map((id) => exerciseMuscleGroups[id]).filter((id) => id !== null),
    ),
  ];
  const primaryGroups = groups(primary);
  return {
    primary: primaryGroups,
    secondary: groups(secondary).filter((id) => !primaryGroups.includes(id)),
  };
}

export function exerciseMuscleRoles(
  exercise: LibraryExercise,
): MuscleRoles<ExerciseMuscleId> {
  return (
    exercise.regionalMuscles ?? {
      primary: exercise.primaryMuscles,
      secondary: exercise.secondaryMuscles,
    }
  );
}
