import type { SetType } from './workout-model';

type VolumeSession = {
  exercises: {
    sets: {
      weight: string;
      reps: string;
      otherSideReps?: string;
      completedAt?: number;
      done?: boolean;
      type?: SetType;
    }[];
  }[];
};

export const epley = (weight: number, reps: number): number =>
  reps <= 1 ? weight : weight * (1 + reps / 30);

type AnalyticsSet = VolumeSession['exercises'][number]['sets'][number];

// The legacy loader normalizes done-only sets to the workout completion time.
export const completedSetTimestamp = (
  set: AnalyticsSet,
  workoutFinishedAt: number,
): number | undefined => {
  const timestamp =
    set.completedAt ?? (set.done === true ? workoutFinishedAt : undefined);
  return typeof timestamp === 'number' &&
    Number.isFinite(timestamp) &&
    timestamp >= 0
    ? timestamp
    : undefined;
};

export type CompletedSetMetrics = {
  weight: number;
  reps: number;
  volume: number;
  estimatedOneRepMax?: number;
  otherSideReps?: number;
};

const decimalWeight = /^\d+(\.\d+)?$/;
const wholeRepetitions = /^\d+$/;

export const completedSetMetrics = (
  set: AnalyticsSet,
): CompletedSetMetrics | undefined => {
  if (typeof set.completedAt !== 'number' && set.done !== true) return;

  const normalizedWeight = set.weight.replace(',', '.').trim();
  const normalizedReps = set.reps.trim();
  if (
    !decimalWeight.test(normalizedWeight) ||
    !wholeRepetitions.test(normalizedReps)
  )
    return;

  const weight = Number(normalizedWeight);
  const reps = Number(normalizedReps);
  if (
    !Number.isFinite(weight) ||
    weight < 0 ||
    !Number.isFinite(reps) ||
    !Number.isInteger(reps) ||
    reps <= 0
  )
    return;

  const otherSideReps =
    set.otherSideReps === undefined ? undefined : Number(set.otherSideReps);
  if (
    set.otherSideReps !== undefined &&
    (!wholeRepetitions.test(set.otherSideReps.trim()) ||
      !Number.isSafeInteger(otherSideReps) ||
      otherSideReps! <= 0)
  )
    return;
  const setVolume = weight * (reps + (otherSideReps ?? 0));
  const estimatedOneRepMax = epley(weight, reps);
  if (!Number.isFinite(setVolume) || !Number.isFinite(estimatedOneRepMax))
    return;

  return {
    weight,
    reps,
    volume: setVolume,
    ...(otherSideReps === undefined
      ? weight > 0 && set.type !== 'warmup'
        ? { estimatedOneRepMax }
        : {}
      : { otherSideReps }),
  };
};

// Preserve the existing completed-set definition while keeping every derived
// analytics total finite for both current and legacy workout snapshots.
export const volume = (session: VolumeSession): number =>
  session.exercises
    .flatMap((exercise) => exercise.sets)
    .reduce((total, set) => {
      const sample = completedSetMetrics(set);
      if (!sample) return total;
      const next = total + sample.volume;
      return Number.isFinite(next) ? next : total;
    }, 0);

// Used by period records, per-workout performance and Library statistics.
export type EstimatedSetCandidate = {
  estimatedOneRepMax: number;
  completedAt: number;
  workoutId: string;
  exerciseSnapshotId: string;
  setId: string;
  exerciseIndex: number;
  setIndex: number;
};

export const isBetterEstimate = (
  candidate: EstimatedSetCandidate,
  current: EstimatedSetCandidate,
): boolean => {
  if (candidate.estimatedOneRepMax !== current.estimatedOneRepMax)
    return candidate.estimatedOneRepMax > current.estimatedOneRepMax;
  if (candidate.completedAt !== current.completedAt)
    return candidate.completedAt > current.completedAt;
  const sourceKey = (sample: EstimatedSetCandidate) =>
    JSON.stringify([sample.workoutId, sample.exerciseSnapshotId, sample.setId]);
  const candidateKey = sourceKey(candidate),
    currentKey = sourceKey(current);
  if (candidateKey !== currentKey) return candidateKey < currentKey;
  return (
    candidate.exerciseIndex < current.exerciseIndex ||
    (candidate.exerciseIndex === current.exerciseIndex &&
      candidate.setIndex < current.setIndex)
  );
};
