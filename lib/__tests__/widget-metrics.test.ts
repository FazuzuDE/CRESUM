import {
  projectBilateralReps,
  bilateralRepChart,
  projectMetric,
  readMetric,
  type Metric,
} from '../widget-metrics';
import { parseHomeLayout, defaultHomeLayout } from '../home-layout';
import type { WorkoutSession } from '../workout-model';
const now = new Date(2026, 11, 14, 12).getTime(),
  day = 86400000;
const spec: Metric = {
  kind: 'weight',
  exercise: 'machine-hip-thrust',
  period: '4W',
};
function workout(days: number, weight: number) {
  const finishedAt = now - day * days;
  return {
    id: String(days),
    finishedAt,
    startedAt: finishedAt - 600000,
    exercises: [
      {
        libraryId: spec.exercise,
        sets: [
          { weight: String(weight), reps: '10', completedAt: finishedAt },
          { weight: '999', reps: '5' },
        ],
      },
    ],
  } as WorkoutSession;
}
it('compares earliest and latest valid sessions, ignoring warmups and future workouts', () => {
  const end = workout(0, 90);
  end.exercises[0].sets.push({
    ...end.exercises[0].sets[0],
    type: 'warmup',
    weight: '120',
  });
  const history = [end, workout(-1, 115), workout(29, 55), workout(14, 80)];
  expect(projectMetric(history, spec, now)).toMatchObject({
    value: 90,
    delta: 10,
    ratio: 0.125,
  });
  expect(
    projectMetric(history, { ...spec, kind: 'estimate' }, now).value,
  ).toBeCloseTo(120);
  expect(projectMetric(history, { ...spec, kind: 'reps' }, now).value).toBe(10);
  expect(
    projectMetric(history, { ...spec, period: '1W' }, now).delta,
  ).toBeUndefined();
  expect(
    projectMetric([workout(1, 34), workout(0, 32)], spec, now).ratio,
  ).toBeCloseTo(-2 / 34);
  expect(
    projectMetric([workout(1, 0), workout(0, 32)], spec, now).ratio,
  ).toBeUndefined();
  expect(
    projectMetric([{ ...end, finishedAt: undefined }], spec, now).value,
  ).toBeUndefined();
});
it('compares adjacent windows with cumulative current totals', () => {
  const history = [
    workout(31, 80),
    workout(1, 10),
    workout(2, 80),
    workout(60, 200),
  ];
  for (const [kind, value] of [
    ['volume', 900],
    ['workouts', 2],
    ['sets', 2],
    ['duration', 20],
  ] as const)
    expect(projectMetric(history, { kind, period: '4W' }, now).value).toBe(
      value,
    );
  expect(
    projectMetric(history, { kind: 'volume', period: '4W' }, now),
  ).toMatchObject({ delta: 100, ratio: 0.125 });
});
it('handles recorded cardio in minutes and validates metric combinations', () => {
  const exercise = 'treadmill-running';
  const w = workout(1, 0);
  w.exercises[0].libraryId = exercise;
  w.exercises[0].cardio = {
    exerciseId: exercise,
    elapsedMs: 24000 * 60,
    goalSeconds: 1800,
  };
  expect(
    projectMetric([w], { exercise, kind: 'cardio', period: '4W' }, now).value,
  ).toBe(24);
  expect(readMetric({ ...spec, exercise })).toBeUndefined();
  expect(readMetric({ ...spec, period: 'bad' })).toBeUndefined();
});
it('retains independently configured instances without changing built-ins', () => {
  const base = defaultHomeLayout();
  const extra = [
    { id: 'metric-1', size: 'icon', metric: spec, visible: true },
    {
      id: 'metric-2',
      size: 'large',
      metric: { ...spec, period: '1Y' },
      visible: false,
    },
  ];
  const draft = { ...base, widgets: [...extra, ...base.widgets] };
  expect(parseHomeLayout(draft)).toEqual(draft);
  expect(parseHomeLayout({ ...draft, version: 1 })).toEqual(base);
});
it('keeps eight-week exercise and aggregate comparisons independent of four weeks', () => {
  const history = [
    workout(1, 90),
    workout(16, 80),
    workout(37, 65),
    workout(60, 40),
  ];
  const longer = { ...spec, period: '8W' } as const;
  expect(readMetric(longer)).toEqual(longer);
  expect(projectMetric(history, spec, now)).toMatchObject({
    value: 90,
    delta: 10,
  });
  expect(projectMetric(history, longer, now)).toMatchObject({
    value: 90,
    delta: 25,
  });
  expect(
    projectMetric(history, { kind: 'workouts', period: '8W' }, now),
  ).toMatchObject({ value: 3, delta: 2 });
});

const bilateralSpec: Metric = {
  kind: 'reps',
  exercise: 'single-leg-seated-leg-curl',
  period: '4W',
};
function bilateralWorkout(days: number, left: number, right: number) {
  const w = workout(days, 20);
  w.exercises[0].libraryId = bilateralSpec.exercise!;
  w.exercises[0].sets[0].reps = String(left);
  w.exercises[0].sets[0].otherSideReps = String(right);
  return w;
}
it('projects explicitly recorded left and right progress independently', () => {
  const before = bilateralWorkout(14, 8, 6);
  const after = bilateralWorkout(1, 8, 10);
  const history = [after, bilateralWorkout(-1, 20, 20), before];
  expect(projectMetric(history, bilateralSpec, now).value).toBeUndefined();
  const result = projectBilateralReps(history, bilateralSpec, now)!;
  expect(result.left).toMatchObject({ value: 8, baseline: 8, delta: 0 });
  expect(result.right).toMatchObject({ value: 10, baseline: 6, delta: 4 });
  expect(result.right.ratio).toBeCloseTo(4 / 6);
  expect(result.left.points.map((p) => p.time)).toEqual([
    before.finishedAt,
    after.finishedAt,
  ]);
  expect(result.latestUnpaired).toBeUndefined();
});
it('keeps independent peaks and excludes warmups, malformed and incomplete rows', () => {
  const w = bilateralWorkout(1, 12, 4);
  const initial = w.exercises[0].sets[0];
  w.exercises[0].sets.push(
    { ...initial, reps: '5', otherSideReps: '11' },
    { ...initial, reps: '100', otherSideReps: '100', type: 'warmup' },
    { ...initial, reps: '99', otherSideReps: 'invalid' },
    { ...initial, reps: '98', otherSideReps: '98', completedAt: undefined },
    { ...initial, reps: '97', otherSideReps: '97', completedAt: NaN },
    { ...initial, reps: '96', otherSideReps: '96', completedAt: now },
    { ...initial, reps: '95', otherSideReps: '95', completedAt: 0 },
    { ...initial, reps: '9007199254740992', otherSideReps: '94' },
  );
  const result = projectBilateralReps([w], bilateralSpec, now)!;
  expect(result.left.value).toBe(12);
  expect(result.right.value).toBe(11);
  expect(result.left.delta).toBeUndefined();
  expect(result.right.delta).toBeUndefined();
  expect(result.latestUnpaired).toBeUndefined();
});
it('does not fabricate missing side values or compare them to paired data', () => {
  const older = bilateralWorkout(10, 8, 6);
  const newer = bilateralWorkout(1, 20, 20);
  delete newer.exercises[0].sets[0].otherSideReps;
  const result = projectBilateralReps([older, newer], bilateralSpec, now)!;
  expect(result.left.value).toBe(8);
  expect(result.right.value).toBe(6);
  expect(result.right.delta).toBeUndefined();
  expect(result.latestUnpaired).toBe(newer.finishedAt);
  expect(projectBilateralReps([newer], bilateralSpec, now)).toBeUndefined();
  expect(
    projectBilateralReps([older], { ...bilateralSpec, kind: 'weight' }, now),
  ).toBeUndefined();
});

it('keeps only explicit paired values when a session also contains a scalar set', () => {
  const w = bilateralWorkout(1, 8, 6);
  const scalar = { ...w.exercises[0].sets[0], reps: '99' };
  delete scalar.otherSideReps;
  w.exercises[0].sets.push(scalar);
  const result = projectBilateralReps([w], bilateralSpec, now)!;
  expect(result.left.value).toBe(8);
  expect(result.right.value).toBe(6);
  expect(result.latestUnpaired).toBe(w.finishedAt);
});

it('keeps an unpaired day as a gap on both sides of the common timeline', () => {
  const older = bilateralWorkout(14, 8, 6);
  const legacy = bilateralWorkout(7, 99, 99);
  delete legacy.exercises[0].sets[0].otherSideReps;
  const newer = bilateralWorkout(1, 8, 10);
  const result = projectBilateralReps(
    [newer, legacy, older],
    bilateralSpec,
    now,
  )!;
  expect(result.sessions).toEqual([
    {
      workoutId: older.id,
      time: older.finishedAt,
      hasUnpaired: false,
      left: 8,
      right: 6,
    },
    { workoutId: legacy.id, time: legacy.finishedAt, hasUnpaired: true },
    {
      workoutId: newer.id,
      time: newer.finishedAt,
      hasUnpaired: false,
      left: 8,
      right: 10,
    },
  ]);
  expect(result.left.delta).toBe(0);
  expect(result.right.delta).toBe(4);
});

it('orders distinct sessions ending at the same timestamp by stable ID', () => {
  const a = { ...bilateralWorkout(1, 8, 6), id: 'a' };
  const b = { ...bilateralWorkout(1, 8, 10), id: 'b' };
  expect(projectBilateralReps([a, b], bilateralSpec, now)).toEqual(
    projectBilateralReps([b, a], bilateralSpec, now),
  );
});

it('uses a common scale and breaks both lines at scalar-only sessions', () => {
  const a = bilateralWorkout(14, 8, 6);
  const b = bilateralWorkout(7, 99, 99);
  delete b.exercises[0].sets[0].otherSideReps;
  const c = bilateralWorkout(1, 8, 10);
  const projected = projectBilateralReps([c, b, a], bilateralSpec, now)!;
  const chart = bilateralRepChart(projected.sessions)!;
  expect(chart.left.map((part) => part.map((p) => p.index))).toEqual([
    [0],
    [2],
  ]);
  expect(chart.right.map((part) => part.map((p) => p.index))).toEqual([
    [0],
    [2],
  ]);
  expect(chart.left[0][0].x).toBe(chart.right[0][0].x);
  expect(chart.left[0][0].y).toBe(chart.left[1][0].y);
  expect(chart.right[1][0].y).toBeLessThan(chart.right[0][0].y);
  expect(chart.labels).toHaveLength(3);
  expect(chart.ticks.every((tick) => Number.isInteger(tick.value))).toBe(true);
});

it('centers a single paired observation with finite chart coordinates', () => {
  const projected = projectBilateralReps(
    [bilateralWorkout(1, 8, 8)],
    bilateralSpec,
    now,
  )!;
  const chart = bilateralRepChart(projected.sessions)!;
  expect(chart.left[0][0]).toEqual(chart.right[0][0]);
  expect(chart.left[0][0].x).toBe(171);
  expect(Number.isFinite(chart.left[0][0].y)).toBe(true);
  expect(bilateralRepChart([])).toBeUndefined();
});
