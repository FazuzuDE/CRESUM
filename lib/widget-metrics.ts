import { canonicalExerciseId, findExercise } from './exercise-library';
import { cardioElapsed, isCardioExerciseId } from './cardio-timer';
import {
  completedSetMetrics,
  completedSetTimestamp,
  volume,
} from './workout-metrics';
import type { WorkoutSession } from './workout-model';
import { progressPeriodStart } from './progress-periods';

export const windows = ['1W', '4W', '8W', '3M', '1Y'] as const;
export type MetricWindow = (typeof windows)[number];
export const totals = ['volume', 'workouts', 'duration', 'sets'] as const;
export type Aggregate = (typeof totals)[number];
export type MetricKind = Aggregate | 'weight' | 'reps' | 'estimate' | 'cardio';
export type Metric = {
  kind: MetricKind;
  exercise?: string;
  period: MetricWindow;
};
export type MetricId = `metric-${number}`;
export function isMetric(id: string): id is MetricId {
  return /^metric-[1-9]\d{0,8}$/.test(id);
}
export function kindsFor(exercise: string): readonly MetricKind[] {
  return isCardioExerciseId(exercise)
    ? ['cardio']
    : ['weight', 'reps', 'estimate'];
}
export function readMetric(raw: unknown): Metric | undefined {
  if (!raw || typeof raw !== 'object' || !('kind' in raw) || !('period' in raw))
    return;
  const { kind, period, exercise } = raw as Metric;
  if (!windows.includes(period)) return;
  if (totals.some((k) => k === kind)) return { kind, period };
  if (typeof exercise !== 'string' || !findExercise(exercise)) return;
  const id = canonicalExerciseId(exercise);
  if (id && kindsFor(id).includes(kind)) return { kind, period, exercise: id };
}
export function metricStart(period: MetricWindow, now: number) {
  if (period !== '4W' && period !== '8W')
    return progressPeriodStart(period, now)!;
  const date = new Date(now);
  date.setDate(date.getDate() - (period === '8W' ? 56 : 28));
  return date.getTime();
}
function exerciseSample(session: WorkoutSession, spec: Metric) {
  let peak: number | undefined;
  for (const item of session.exercises) {
    if (canonicalExerciseId(item.libraryId) !== spec.exercise) continue;
    if (spec.kind === 'cardio') {
      if (item.cardio) {
        const minutes = cardioElapsed(item.cardio, session.finishedAt!) / 60000;
        if (minutes > 0) peak = (peak ?? 0) + minutes;
      }
      continue;
    }
    for (const set of item.sets) {
      if (set.type === 'warmup') continue;
      const m = completedSetMetrics(set);
      if (!m) continue;
      const v =
        spec.kind === 'estimate'
          ? m.estimatedOneRepMax
          : spec.kind === 'reps'
            ? m.otherSideReps === undefined
              ? m.reps
              : undefined
            : m.weight;
      if (v !== undefined && Number.isFinite(v)) peak = Math.max(peak ?? v, v);
    }
  }
  return peak;
}
function sample(session: WorkoutSession, spec: Metric) {
  switch (spec.kind) {
    case 'volume':
      return volume(session);
    case 'duration':
      return (session.finishedAt! - session.startedAt) / 60000;
    case 'workouts':
      return 1;
    case 'sets':
      return session.exercises.reduce(
        (n, e) =>
          n + e.sets.filter((s) => completedSetMetrics(s) !== undefined).length,
        0,
      );
    default:
      return exerciseSample(session, spec);
  }
}
export type MetricPoint = { time: number; value: number };
// Exercise cards compare the first and last comparable session. Totals compare
// adjacent non-overlapping windows and show cumulative progress in this one.
export function projectMetric(
  history: readonly WorkoutSession[],
  spec: Metric,
  now: number,
) {
  const start = metricStart(spec.period, now),
    earliest = spec.exercise ? start : metricStart(spec.period, start);
  const points: MetricPoint[] = [];
  let past: number | undefined;
  for (const session of history) {
    const time = session.finishedAt;
    if (
      time === undefined ||
      !Number.isFinite(time) ||
      !Number.isFinite(session.startedAt) ||
      time < session.startedAt ||
      time < earliest ||
      time > now
    )
      continue;
    const n = sample(session, spec);
    if (n === undefined || !Number.isFinite(n)) continue;
    if (time < start) past = (past ?? 0) + n;
    else points.push({ time, value: n });
  }
  points.sort((a, b) => a.time - b.time);
  if (!spec.exercise) {
    let sum = 0;
    for (const p of points) {
      sum += p.value;
      p.value = sum;
    }
  }
  const value = points.at(-1)?.value;
  const baseline = spec.exercise
    ? points.length > 1
      ? points[0].value
      : undefined
    : past;
  const delta =
    value !== undefined && baseline !== undefined
      ? value - baseline
      : undefined;
  const ratio = delta !== undefined && baseline ? delta / baseline : undefined;
  return { points, value, baseline, delta, ratio };
}

export type BilateralSessionSample = {
  workoutId: string;
  time: number;
  hasUnpaired: boolean;
  left?: number;
  right?: number;
};

// Explicit per-side repetition data is a separate series from legacy scalar
// repetitions. Per-session peaks are independent: they need not come from
// the same set, so never present them as a single recorded pair of reps.
export function projectBilateralReps(
  history: readonly WorkoutSession[],
  spec: Metric,
  now: number,
) {
  if (spec.kind !== 'reps' || !spec.exercise) return;
  const start = metricStart(spec.period, now);
  const sessions: BilateralSessionSample[] = [];
  let latestUnpaired: number | undefined;
  for (const session of history) {
    const time = session.finishedAt;
    if (
      time === undefined ||
      !Number.isFinite(time) ||
      !Number.isFinite(session.startedAt) ||
      session.startedAt < 0 ||
      time < session.startedAt ||
      time < start ||
      time > now
    )
      continue;
    let leftPeak: number | undefined;
    let rightPeak: number | undefined;
    let hasUnpaired = false;
    for (const item of session.exercises) {
      if (canonicalExerciseId(item.libraryId) !== spec.exercise) continue;
      for (const set of item.sets) {
        if (set.type === 'warmup') continue;
        const completedAt = completedSetTimestamp(set, time);
        if (
          completedAt === undefined ||
          completedAt < session.startedAt ||
          completedAt > time
        )
          continue;
        const m = completedSetMetrics(set);
        if (!m || !Number.isSafeInteger(m.reps)) continue;
        if (m.otherSideReps === undefined) {
          latestUnpaired = Math.max(latestUnpaired ?? time, time);
          hasUnpaired = true;
          continue;
        }
        leftPeak = Math.max(leftPeak ?? m.reps, m.reps);
        rightPeak = Math.max(rightPeak ?? m.otherSideReps, m.otherSideReps);
      }
    }
    if (leftPeak !== undefined && rightPeak !== undefined) {
      sessions.push({
        workoutId: session.id,
        time,
        hasUnpaired,
        left: leftPeak,
        right: rightPeak,
      });
    } else if (hasUnpaired) {
      // Preserve the session on the common chart axis, but leave both
      // series missing rather than treating legacy scalar reps as a side.
      sessions.push({ workoutId: session.id, time, hasUnpaired });
    }
  }
  sessions.sort(
    (a, b) => a.time - b.time || a.workoutId.localeCompare(b.workoutId),
  );
  const left: MetricPoint[] = [];
  const right: MetricPoint[] = [];
  for (const row of sessions) {
    if (row.left === undefined || row.right === undefined) continue;
    left.push({ time: row.time, value: row.left });
    right.push({ time: row.time, value: row.right });
  }
  if (!left.length) return;
  const summarize = (points: MetricPoint[]) => {
    const value = points.at(-1)?.value;
    const baseline = points.length > 1 ? points[0].value : undefined;
    const delta =
      value !== undefined && baseline !== undefined
        ? value - baseline
        : undefined;
    const ratio =
      delta !== undefined && baseline ? delta / baseline : undefined;
    return { points, value, baseline, delta, ratio };
  };
  return {
    sessions,
    left: summarize(left),
    right: summarize(right),
    latestUnpaired,
  };
}

export type BilateralReps = NonNullable<
  ReturnType<typeof projectBilateralReps>
>;
export type BilateralChartPoint = {
  index: number;
  x: number;
  y: number;
};

// Shared workout-order axis and integer repetition scale. An unpaired session breaks
// each path rather than connecting across a missing observation or plotting 0.
export function bilateralRepChart(sessions: readonly BilateralSessionSample[]) {
  const values = sessions.flatMap(({ left, right }) =>
    left === undefined || right === undefined ? [] : [left, right],
  );
  if (!values.length) return;
  const low = values.reduce((a, b) => Math.min(a, b), Infinity);
  const high = values.reduce((a, b) => Math.max(a, b), 0);
  const step = Math.max(1, Math.ceil((high - low + 2) / 3));
  const min = Math.max(0, Math.floor((low - 1) / step) * step);
  const max = Math.max(min + step, Math.ceil((high + 1) / step) * step);
  const x = (index: number) =>
    sessions.length === 1 ? 171 : 36 + (270 * index) / (sessions.length - 1);
  const y = (value: number) => 105 - (94 * (value - min)) / (max - min);
  const ticks = Array.from(
    { length: Math.round((max - min) / step) + 1 },
    (_, index) => {
      const value = min + index * step;
      return { value, y: y(value) };
    },
  );
  const side = (name: 'left' | 'right') => {
    const paths: BilateralChartPoint[][] = [];
    let path: BilateralChartPoint[] = [];
    sessions.forEach((session, index) => {
      const value = session[name];
      if (value === undefined) {
        if (path.length) paths.push(path);
        path = [];
      } else {
        path.push({ index, x: x(index), y: y(value) });
      }
    });
    if (path.length) paths.push(path);
    return paths;
  };
  const labelCount = Math.min(4, sessions.length);
  const labels = Array.from(
    new Set(
      Array.from({ length: labelCount }, (_, index) =>
        Math.round(
          (index * (sessions.length - 1)) / Math.max(1, labelCount - 1),
        ),
      ),
    ),
    (index) => ({ index, x: x(index), time: sessions[index].time }),
  );
  return { ticks, left: side('left'), right: side('right'), labels };
}
