import { projectMetric, readMetric, type Metric } from '../widget-metrics';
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
