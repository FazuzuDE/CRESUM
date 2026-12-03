import type {
  DropSetSegment,
  LibraryExercise,
  WorkoutSession,
  WorkoutSetEntry,
  WorkoutSetExtensions,
  WorkoutState,
} from './workout-model';

type SetNumbers = {
  weight: number;
  reps: number;
  otherSideReps?: number;
};

const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const decimalWeight = /^\d+(\.\d+)?$/;
const wholeRepetitions = /^\d+$/;

function readSetEntry(value: unknown): WorkoutSetEntry | undefined {
  if (
    !object(value) ||
    typeof value.weight !== 'string' ||
    typeof value.reps !== 'string' ||
    (value.otherSideReps !== undefined &&
      typeof value.otherSideReps !== 'string')
  )
    return undefined;
  const { weight, reps, otherSideReps } = value;
  return {
    weight: weight.replace(',', '.').trim(),
    reps: reps.trim(),
    ...(otherSideReps === undefined
      ? {}
      : { otherSideReps: otherSideReps.trim() }),
  };
}

function setNumbers(entry: WorkoutSetEntry): SetNumbers | undefined {
  if (!decimalWeight.test(entry.weight) || !wholeRepetitions.test(entry.reps))
    return undefined;
  const weight = Number(entry.weight);
  const reps = Number(entry.reps);
  if (!Number.isFinite(weight) || !Number.isInteger(reps) || reps <= 0)
    return undefined;
  if (entry.otherSideReps === undefined) return { weight, reps };
  const otherSideReps = Number(entry.otherSideReps);
  if (
    !wholeRepetitions.test(entry.otherSideReps) ||
    !Number.isSafeInteger(otherSideReps) ||
    otherSideReps <= 0
  )
    return undefined;
  return { weight, reps, otherSideReps };
}

export function readSetNumbers(value: unknown): SetNumbers | undefined {
  const entry = readSetEntry(value);
  return entry && setNumbers(entry);
}

export const maxDropSegments = 5;

export function readDropSet(
  value: unknown,
  parent: SetNumbers,
  type: unknown,
): { segments: DropSetSegment[]; volume: number } | undefined {
  if (
    type !== 'working' ||
    !Array.isArray(value) ||
    value.length === 0 ||
    value.length > maxDropSegments
  )
    return undefined;

  const ids = new Set<string>();
  const segments: DropSetSegment[] = [];
  let priorWeight = parent.weight;
  let volume = parent.weight * (parent.reps + (parent.otherSideReps ?? 0));
  for (const segment of value) {
    if (
      !object(segment) ||
      typeof segment.id !== 'string' ||
      !segment.id.trim() ||
      segment.id.length > 160 ||
      ids.has(segment.id)
    )
      return undefined;
    const entry = readSetEntry(segment);
    const numbers = entry && setNumbers(entry);
    if (
      !entry ||
      !numbers ||
      numbers.weight >= priorWeight ||
      (numbers.otherSideReps === undefined) !==
        (parent.otherSideReps === undefined)
    )
      return undefined;
    volume += numbers.weight * (numbers.reps + (numbers.otherSideReps ?? 0));
    if (!Number.isFinite(volume)) return undefined;

    ids.add(segment.id);
    segments.push({ ...entry, id: segment.id });
    priorWeight = numbers.weight;
  }
  return { segments, volume };
}

export function readSetExtensions(
  set: Readonly<Record<string, unknown>>,
  exercise: LibraryExercise | undefined,
  hasCardio: boolean,
): WorkoutSetExtensions | undefined {
  const { dropSegments, performedToFailure, type } = set;
  if (dropSegments === undefined && performedToFailure === undefined) return {};
  const parent = readSetNumbers(set);
  if (
    !parent ||
    hasCardio ||
    (exercise?.measurement !== undefined &&
      exercise.measurement !== 'repetitions') ||
    (exercise?.perSide && parent.otherSideReps === undefined) ||
    (exercise?.id === 'bodyweight-step-up' && parent.weight !== 0) ||
    (performedToFailure !== undefined && performedToFailure !== true)
  )
    return undefined;
  const drop =
    dropSegments === undefined
      ? undefined
      : readDropSet(dropSegments, parent, type);
  if (dropSegments !== undefined && !drop) return undefined;
  return {
    ...(drop ? { dropSegments: drop.segments } : {}),
    ...(performedToFailure === true ? { performedToFailure } : {}),
  };
}

export const workoutHasSetExtensions = (workout: WorkoutSession): boolean =>
  workout.exercises.some(({ sets }) =>
    sets.some(
      (set) =>
        set.dropSegments !== undefined || set.performedToFailure !== undefined,
    ),
  );

export function withWorkoutSetSchema(state: WorkoutState): WorkoutState {
  if (
    state.schemaVersion === 1 &&
    ((state.activeWorkout && workoutHasSetExtensions(state.activeWorkout)) ||
      state.history.some(workoutHasSetExtensions))
  )
    return { ...state, schemaVersion: 2 };
  return state;
}
