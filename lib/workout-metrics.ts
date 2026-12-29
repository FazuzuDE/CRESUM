import type { LoadSetup } from './equipment-load';
import type { DropSetSegment, SetType } from './workout-model';
import { readDropSet, readSetNumbers } from './workout-set-extensions';

type VolumeSession = {
  exercises: {
    sets: {
      weight: string;
      loadSetup?: LoadSetup;
      reps: string;
      otherSideReps?: string;
      completedAt?: number;
      done?: boolean;
      type?: SetType;
      dropSegments?: DropSetSegment[];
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

export const completedSetMetrics = (
  set: AnalyticsSet,
): CompletedSetMetrics | undefined => {
  if (typeof set.completedAt !== 'number' && set.done !== true) return;

  const numbers = readSetNumbers(set);
  if (!numbers) return;
  const { weight, reps, otherSideReps } = numbers;
  const setVolume =
    set.dropSegments === undefined
      ? weight * (reps + (otherSideReps ?? 0))
      : readDropSet(set.dropSegments, numbers, set.type)?.volume;
  const estimatedOneRepMax = epley(weight, reps);
  if (
    setVolume === undefined ||
    !Number.isFinite(setVolume) ||
    !Number.isFinite(estimatedOneRepMax)
  )
    return;

  return {
    weight,
    reps,
    volume: setVolume,
    ...(otherSideReps === undefined
      ? weight > 0 && set.type !== 'warmup' && set.loadSetup?.kind !== 'split'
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
