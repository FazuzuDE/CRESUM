import type { BodyWeightEntry } from './body-weight';
import { readLoadEvidence } from './load-evidence';
import { stableExerciseIdentity } from './progress-analytics';
import {
  filterProgressWorkouts,
  progressPeriodStart,
  type ProgressPeriodId,
} from './progress-periods';
import { windowStart } from './raw-load-trend';
import { completedSetMetrics, completedSetTimestamp } from './workout-metrics';
import type { WorkoutSession, WorkoutSet } from './workout-model';

type Sample = {
  workoutId: string;
  workoutName: string;
  startedAt: number;
  finishedAt: number;
  exerciseSnapshotId: string;
  exerciseIndex: number;
  setId: string;
  setIndex: number;
  completedAt: number;
  weight: number;
  reps: number;
  setup: string;
  barKg?: number;
  origin?: WorkoutSet['csvLoadOrigin'];
};
type Workout = Pick<
  Sample,
  'workoutId' | 'workoutName' | 'startedAt' | 'finishedAt'
>;
export type StrengthPoint = Sample & {
  measurement: BodyWeightEntry;
  total: number;
  each?: number;
};
export type StrengthRow = Workout &
  (
    | { point: StrengthPoint }
    | { gap: 'load' | 'measurement' | 'reps' | 'setup' }
  );

const ageLimit = 168 * 60 * 60 * 1000;
function measurementIndex(entries: readonly BodyWeightEntry[]) {
  const byDate = new Map<number, BodyWeightEntry | null>();
  for (const entry of entries) {
    if (
      !entry.id ||
      !Number.isFinite(entry.kg) ||
      entry.kg <= 0 ||
      entry.kg > 1000 ||
      entry.recordedAt < 0 ||
      !Number.isFinite(entry.recordedAt)
    )
      continue;
    const previous = byDate.get(entry.recordedAt);
    if (previous === undefined) byDate.set(entry.recordedAt, entry);
    else if (previous?.kg !== entry.kg) byDate.set(entry.recordedAt, null);
    else if (entry.id < previous.id) byDate.set(entry.recordedAt, entry);
  }
  const times = [...byDate.keys()].sort((a, b) => a - b);
  return (start: number) => {
    let lo = 0,
      hi = times.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (times[mid] <= start) lo = mid + 1;
      else hi = mid;
    }
    const at = times[lo - 1];
    return start - at <= ageLimit ? byDate.get(at) : undefined;
  };
}

function loadBasis(id: string, set: WorkoutSet) {
  if (!set.loadSetup && !set.csvLoadOrigin) return;
  const evidence = readLoadEvidence(
    { loadSetup: set.loadSetup, csvLoadOrigin: set.csvLoadOrigin },
    id,
    set.weight,
  );
  const setup = evidence?.loadSetup;
  if (setup?.kind === 'pair') return 'pair';
  if (setup?.kind === 'bar') return 'bar:' + Number(setup.bar);
  if (evidence?.csvLoadOrigin?.basis === 'inclusive') return 'inclusive';
}

const key = (s: Sample) =>
  JSON.stringify([s.workoutId, s.exerciseSnapshotId, s.setId]);
function later(a: Sample, b: Sample) {
  if (a.completedAt !== b.completedAt) return a.completedAt > b.completedAt;
  const left = key(a),
    right = key(b);
  if (left !== right) return left < right;
  return a.exerciseIndex === b.exerciseIndex
    ? a.setIndex < b.setIndex
    : a.exerciseIndex < b.exerciseIndex;
}

// Resolve the comparison before clipping the time window so changing periods
// cannot silently switch repetition count or equipment configuration.
export function strengthHistory(
  history: readonly WorkoutSession[],
  identity: string,
  now: number,
) {
  const groups: { workout: Workout; samples: Sample[] }[] = [];
  const reps = new Set<number>();
  if (identity.startsWith('canonical:')) {
    for (const w of filterProgressWorkouts(history, 'ALL', now)) {
      const workout = {
        workoutId: w.id,
        workoutName: w.name,
        startedAt: w.startedAt,
        finishedAt: w.finishedAt!,
      };
      const samples: Sample[] = [];
      let present = false;
      w.exercises.forEach((exercise, exerciseIndex) => {
        if (
          exercise.cardio ||
          stableExerciseIdentity(w, exercise).identityKey !== identity
        )
          return;
        present = true;
        exercise.sets.forEach((set, setIndex) => {
          if (
            set.type === 'warmup' ||
            set.otherSideReps !== undefined ||
            set.dropSegments !== undefined
          )
            return;
          const completedAt = completedSetTimestamp(set, workout.finishedAt);
          if (
            completedAt === undefined ||
            completedAt < w.startedAt ||
            completedAt > workout.finishedAt
          )
            return;
          const metrics = completedSetMetrics(set);
          if (
            !metrics ||
            metrics.weight <= 0 ||
            !Number.isSafeInteger(metrics.reps)
          )
            return;
          const setup = loadBasis(exercise.libraryId, set);
          if (!setup) return;
          reps.add(metrics.reps);
          samples.push({
            ...workout,
            exerciseSnapshotId: exercise.id,
            exerciseIndex,
            setId: set.id,
            setIndex,
            completedAt,
            weight: metrics.weight,
            reps: metrics.reps,
            setup,
            ...(set.loadSetup?.kind === 'bar'
              ? { barKg: Number(set.loadSetup.bar) }
              : {}),
            origin: set.csvLoadOrigin,
          });
        });
      });
      if (present) groups.push({ workout, samples });
    }
  }
  const latest = groups
    .findLast((group) => group.samples.length)
    ?.samples.reduce((a, b) => (later(a, b) ? a : b));
  return {
    groups,
    counts: [...reps].sort((a, b) => a - b),
    defaultReps: latest?.reps,
  };
}

export function relativeStrength(
  data: ReturnType<typeof strengthHistory>,
  measurements: readonly BodyWeightEntry[],
  now: number,
  period: ProgressPeriodId | 4 | 8,
  reps = data.defaultReps,
) {
  const lookup = measurementIndex(measurements);
  const start =
    typeof period === 'number'
      ? windowStart(now, period)
      : (progressPeriodStart(period, now) ?? 0);
  const setup = data.groups
    .findLast((g) => g.samples.some((s) => s.reps === reps))
    ?.samples.filter((s) => s.reps === reps)
    .reduce((a, b) => (later(a, b) ? a : b)).setup;
  const rows: StrengthRow[] = [];
  for (const { workout, samples } of data.groups) {
    if (workout.finishedAt < start || workout.finishedAt > now) continue;
    let winner: Sample | undefined;
    for (const s of samples) {
      if (s.setup !== setup || s.reps !== reps) continue;
      if (
        !winner ||
        s.weight > winner.weight ||
        (s.weight === winner.weight && later(s, winner))
      )
        winner = s;
    }
    if (!winner) {
      rows.push({
        ...workout,
        gap: !samples.length
          ? 'load'
          : samples.some((s) => s.reps === reps)
            ? 'setup'
            : 'reps',
      });
      continue;
    }
    const measurement = lookup(workout.startedAt);
    const total = measurement ? winner.weight / measurement.kg : NaN;
    if (
      !measurement ||
      !Number.isFinite(total) ||
      total <= 0 ||
      (setup === 'pair' && total / 2 === 0)
    ) {
      rows.push({ ...workout, gap: 'measurement' });
      continue;
    }
    rows.push({
      ...workout,
      point: {
        ...winner,
        measurement,
        total,
        ...(setup === 'pair' ? { each: total / 2 } : {}),
      },
    });
  }
  const points = rows.flatMap((row) => ('point' in row ? [row.point] : []));
  return { rows, points, setup, reps, start };
}
