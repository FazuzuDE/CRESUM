import { stableExerciseIdentity } from './progress-analytics';
import { completedSetMetrics, completedSetTimestamp } from './workout-metrics';
import type {
  WorkoutExercise,
  WorkoutSession,
  WorkoutSet,
} from './workout-model';

type RecordSet = { exerciseId: string; setId: string };

export type PersonalRecord = RecordSet & {
  sessionId: string;
  libraryId: string;
  exerciseName: string;
  weight?: number;
  reps?: number;
  estimatedOneRepMax?: number;
};

export type PersonalRecordNotice = PersonalRecord & { expiresAt: number };

function comparableMetrics(set: WorkoutSet) {
  if (
    set.type === 'warmup' ||
    set.otherSideReps !== undefined ||
    set.dropSegments?.length
  )
    return;
  return completedSetMetrics(set);
}

const findSet = (exercise: WorkoutExercise | undefined, id: string) =>
  exercise?.sets.find((set) => set.id === id);

export function personalRecordForSet(
  previous: WorkoutSession,
  active: WorkoutSession,
  history: readonly WorkoutSession[],
  target: RecordSet,
): PersonalRecord | undefined {
  if (previous.id !== active.id) return;
  const previousSet = findSet(
    previous.exercises.find((exercise) => exercise.id === target.exerciseId),
    target.setId,
  );
  if (!previousSet || previousSet.completedAt !== undefined) return;

  const exercise = active.exercises.find(
    (item) => item.id === target.exerciseId,
  );
  const set = findSet(exercise, target.setId);
  if (!exercise || exercise.cardio || !set) return;
  const recordedAt = completedSetTimestamp(set, active.startedAt);
  const current = comparableMetrics(set);
  if (recordedAt === undefined || !current) return;

  const { identityKey, exerciseId } = stableExerciseIdentity(active, exercise);
  // More assistance reduces the load the athlete lifts on these machines.
  const assisted =
    exerciseId === 'assisted-pull-up' || exerciseId === 'assisted-dip-machine';
  let bestWeight = 0;
  let bestReps = 0;
  let bestEstimate = 0;
  for (const session of [previous, ...history]) {
    const finishedAt =
      session === previous ? session.startedAt : session.finishedAt;
    if (
      finishedAt === undefined ||
      !Number.isFinite(finishedAt) ||
      (session !== previous && finishedAt > recordedAt)
    )
      continue;
    for (const candidate of session.exercises) {
      if (
        candidate.cardio ||
        stableExerciseIdentity(session, candidate).identityKey !== identityKey
      )
        continue;
      for (const earlierSet of candidate.sets) {
        if (completedSetTimestamp(earlierSet, finishedAt) === undefined)
          continue;
        const earlier = comparableMetrics(earlierSet);
        if (!earlier) continue;
        bestWeight = Math.max(bestWeight, earlier.weight);
        if (earlier.weight === current.weight)
          bestReps = Math.max(bestReps, earlier.reps);
        bestEstimate = Math.max(bestEstimate, earlier.estimatedOneRepMax ?? 0);
      }
    }
  }

  const weight =
    !assisted && bestWeight > 0 && current.weight > bestWeight
      ? current.weight
      : undefined;
  const reps =
    bestReps > 0 && current.reps > bestReps ? current.reps : undefined;
  const estimatedOneRepMax =
    !assisted &&
    bestEstimate > 0 &&
    (current.estimatedOneRepMax ?? 0) > bestEstimate
      ? current.estimatedOneRepMax
      : undefined;
  if (
    weight === undefined &&
    reps === undefined &&
    estimatedOneRepMax === undefined
  )
    return;

  return {
    ...target,
    sessionId: active.id,
    libraryId: exercise.libraryId,
    exerciseName: exercise.name,
    weight,
    reps,
    estimatedOneRepMax,
  };
}
