import { canonicalExerciseId, findExercise } from './exercise-library';
import { cardioElapsed, isCardioExerciseId } from './cardio-timer';
import { completedSetMetrics, volume } from './workout-metrics';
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
            ? m.reps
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
