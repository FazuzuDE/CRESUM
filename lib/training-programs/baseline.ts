import { canonicalExerciseId, findExercise } from '../exercise-library';
import { isPriorWorkout } from '../set-entry';
import { completedSetTimestamp } from '../workout-metrics';
import type { WorkoutExercise, WorkoutSession } from '../workout-model';
import { readSetNumbers } from '../workout-set-extensions';

type WorkingSet = NonNullable<ReturnType<typeof readSetNumbers>>;
export type ProgramBaselines = ReadonlyMap<
  string,
  { startedAt: number; values: WorkingSet }
>;

function sampleKey(exercise: WorkoutExercise, perSide: boolean) {
  const id = canonicalExerciseId(exercise.libraryId) ?? exercise.libraryId;
  return JSON.stringify([id, perSide]);
}

export function programAssignmentId(
  workout: WorkoutSession | null | undefined,
  assignmentsByTemplate?: ReadonlyMap<string, string>,
) {
  if (!workout) return;
  return (
    workout.programSlot?.assignmentId ??
    assignmentsByTemplate?.get(workout.templateId)
  );
}

function supportsWorkingSets(exercise: WorkoutExercise) {
  const measurement = findExercise(exercise.libraryId)?.measurement;
  return (
    !exercise.cardio &&
    (measurement === undefined || measurement === 'repetitions')
  );
}

function* workingSets(exercise: WorkoutExercise, recordedThrough: number) {
  for (const set of exercise.sets) {
    if (set.type === 'warmup' || set.dropSegments !== undefined) continue;
    const timestamp = completedSetTimestamp(set, recordedThrough);
    if (timestamp === undefined || timestamp > recordedThrough) continue;
    const values = readSetNumbers(set);
    if (values) yield values;
  }
}

export function projectProgramBaselines(
  history: readonly WorkoutSession[],
  assignmentId: string | undefined,
  sessionId: string | undefined,
  startedAt: number | undefined,
  assignmentsByTemplate?: ReadonlyMap<string, string>,
): ProgramBaselines | undefined {
  if (assignmentId === undefined || startedAt === undefined) return;
  const samples = new Map<string, { startedAt: number; values: WorkingSet }>();
  for (const workout of history) {
    const { finishedAt } = workout;
    if (
      programAssignmentId(workout, assignmentsByTemplate) !== assignmentId ||
      workout.id === sessionId ||
      workout.deload ||
      finishedAt === undefined ||
      finishedAt > startedAt ||
      !isPriorWorkout(workout)
    )
      continue;
    for (const exercise of workout.exercises) {
      if (!supportsWorkingSets(exercise)) continue;
      for (const values of workingSets(exercise, finishedAt)) {
        const key = sampleKey(exercise, values.otherSideReps !== undefined);
        const previous = samples.get(key);
        if (!previous || workout.startedAt < previous.startedAt) {
          samples.set(key, { startedAt: workout.startedAt, values });
        }
      }
    }
  }
  return samples;
}

export function compareProgramWorkingSet(
  baselines: ProgramBaselines | undefined,
  exercise: WorkoutExercise,
  recordedThrough = Infinity,
) {
  if (!baselines || !supportsWorkingSets(exercise)) return;
  const current = workingSets(exercise, recordedThrough).next().value;
  const perSide = current
    ? current.otherSideReps !== undefined
    : Boolean(
        exercise.target?.perSide || findExercise(exercise.libraryId)?.perSide,
      );
  const initial = baselines.get(sampleKey(exercise, perSide))?.values;
  const change =
    initial && current
      ? {
          weight: current.weight - initial.weight,
          reps: current.reps - initial.reps,
          ...(current.otherSideReps !== undefined &&
          initial.otherSideReps !== undefined
            ? { otherSideReps: current.otherSideReps - initial.otherSideReps }
            : {}),
        }
      : undefined;
  return { initial, current, change };
}
