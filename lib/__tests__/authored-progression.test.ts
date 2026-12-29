import {
  progressionOffer,
  authoredProgressionEvidence as evidence,
} from '../authored-progression';
import type { WorkoutSession } from '../workout-model';
import { WorkoutRepository } from '../workout-repository';

const bench = 'barbell-bench-press';
function workout(id: string, finishedAt?: number): WorkoutSession {
  return {
    id,
    templateId: 'manual',
    name: 'Session',
    currentExerciseIndex: 0,
    startedAt: finishedAt === undefined ? 1000 : 10,
    finishedAt,
    restDurationSeconds: 60,
    gym: {
      id: 'local',
      name: 'Local',
      equipment: ['barbell', 'bench', 'dumbbell'],
      settings: {},
      weights: { [bench]: { kg: 2.5, lb: [500, 750, 1000] } },
    },
    exercises: [
      {
        id: id + '-bench',
        libraryId: bench,
        name: 'Bench',
        muscle: 'Chest',
        sets: [
          {
            id: id + '-warm',
            type: 'warmup',
            weight: '25',
            reps: '12',
            completedAt: finishedAt,
          },
          {
            id: id + '-1',
            weight: '45.359237',
            reps: '9',
            completedAt: finishedAt,
          },
          { id: id + '-2', weight: '40', reps: '8', completedAt: finishedAt },
        ],
      },
    ],
  };
}

function select(history: WorkoutSession[], active = workout('now')) {
  return evidence(active, 'now-bench', history, 'manual', 'kg');
}

it('requires a separate opt-in for this plan and never reads a draft as history', () => {
  const now = workout('now'),
    prior = workout('prior', 300);
  for (const option of [undefined, 'other'])
    expect(evidence(now, 'now-bench', [prior], option, 'kg')).toBeUndefined();
  expect(select([])).toBeUndefined();
  expect(
    select([
      workout('now', 100),
      workout('fragment:a:b', 900),
      workout('later', 1001),
      workout('draft'),
    ]),
  ).toBeUndefined();
  expect(select([prior], { ...now, gym: undefined })).toBeUndefined();
  expect(select([prior], { ...now, finishedAt: 2000 })).toBeUndefined();
});

it('selects by timestamp, excluding a different plan, gym, variant and equipment', () => {
  const prior = workout('prior', 300),
    other = workout('other', 900);
  const wrong = workout('wrong', 920);
  wrong.exercises[0].libraryId = 'incline-barbell-bench-press';
  const history = [
    workout('older', 200),
    { ...other, templateId: 'different' },
    prior,
    wrong,
    { ...other, gym: { ...other.gym!, id: 'elsewhere' } },
    { ...other, gym: { ...other.gym!, equipment: [] } },
  ];
  const snapshot = JSON.stringify(history);
  expect(select(history)?.sessionId).toBe('prior');
  expect(JSON.stringify(history)).toBe(snapshot);
  expect(select([prior, workout('tie', 300)])).toBeUndefined();
});

it('preserves working ordinals, exact kg and failure without inferring set effort', () => {
  const prior = workout('prior', 300);
  const latest = workout('latest', 600);
  latest.effort = 9;
  const [, first, last] = latest.exercises[0].sets;
  delete first.completedAt;
  last.performedToFailure = true;
  const now = workout('now');
  now.exercises[0].sets.shift();
  const result = select([latest, prior], now);
  expect(result).toMatchObject({
    sessionEffort: 9,
    step: 2.5,
    sets: [
      null,
      {
        plannedSetId: 'now-2',
        recordedSetId: 'latest-2',
        performedToFailure: true,
        reps: 8,
        weightKg: '40',
      },
    ],
  });
  delete last.completedAt;
  expect(select([latest, prior], now)).toBeUndefined();
});

it('reads the current unit preset without rounding kg, aliasing levels or inventing a default', () => {
  const prior = workout('prior', 300),
    now = workout('now');
  const result = evidence(now, 'now-bench', [prior], 'manual', 'lb')!;
  expect(result.sets[0]?.weightKg).toBe('45.359237');
  expect(result.sets[0]?.performedToFailure).toBeUndefined();
  expect(result.sessionEffort).toBeUndefined();
  expect(result.step).toEqual([500, 750, 1000]);
  expect(result.step).not.toBe(now.gym!.weights![bench].lb);
  delete now.gym!.weights![bench].lb;
  expect(
    evidence(now, 'now-bench', [prior], 'manual', 'lb')?.step,
  ).toBeUndefined();
});

it('keeps independent side counts and never doubles a dumbbell entry', () => {
  const prior = workout('prior', 300),
    now = workout('now');
  for (const session of [prior, now]) {
    const exercise = session.exercises[0];
    exercise.libraryId = 'single-leg-dumbbell-rdl';
    exercise.sets.forEach((row) => (row.otherSideReps = '7'));
  }
  expect(select([prior], now)?.sets[0]).toMatchObject({
    weightKg: '45.359237',
    reps: 9,
    otherSideReps: 7,
  });
  delete prior.exercises[0].sets[1].otherSideReps;
  expect(select([prior], now)).toBeUndefined();
});

it.each(['push-up', 'assisted-pull-up', 'treadmill-running', 'unknown'])(
  'declines unsupported load basis %s',
  (id) => {
    const prior = workout('prior', 300),
      now = workout('now');
    prior.exercises[0].libraryId = now.exercises[0].libraryId = id;
    expect(select([prior], now)).toBeUndefined();
  },
);

it('rejects substitutions, ambiguous duplicates, changed set counts and drop segments', () => {
  for (const mode of [
    'substitute',
    'duplicate',
    'count',
    'drop',
    'zero',
    'generated',
  ]) {
    const prior = workout('prior', 300),
      e = prior.exercises[0];
    if (mode === 'substitute') e.alternativeTo = 'incline-barbell-bench-press';
    if (mode === 'duplicate') prior.exercises.push({ ...e, id: 'again' });
    if (mode === 'count') e.sets.pop();
    if (mode === 'drop')
      e.sets[1].dropSegments = [{ id: 'd', weight: '25', reps: '5' }];
    if (mode === 'zero') e.sets[1].weight = '0';
    if (mode === 'generated')
      e.target = {
        programId: 'generated',
        revision: 1,
        sourceRefs: [],
        repMin: 8,
        repMax: 12,
        restMin: 60,
        restMax: 90,
      };
    expect(select([prior, workout('older', 200)])).toBeUndefined();
  }
});

it('reconstructs evidence from persisted snapshots without adding fields or writing on read', async () => {
  const active = workout('now'),
    prior = workout('prior', 300);
  const data = new Map<string, string>();
  const storage = {
    getItem: async (key: string) => data.get(key) ?? null,
    setItem: jest.fn(async (key: string, value: string) => {
      data.set(key, value);
    }),
  };
  const repo = new WorkoutRepository(storage);
  await repo.save({
    ...(await repo.load()),
    activeWorkout: active,
    history: [prior],
  });
  storage.setItem.mockClear();
  const restored = await new WorkoutRepository(storage).load();
  expect(select(restored.history, restored.activeWorkout!)).toEqual(
    select([prior], active),
  );
  expect(storage.setItem).not.toHaveBeenCalled();
});

function scenario() {
  const now = workout('now'),
    prior = workout('prior', 300);
  for (const session of [prior, now]) {
    for (const row of session.exercises[0].sets.slice(1)) {
      row.weight = '60';
      row.reps = session === now ? '8' : '12';
    }
  }
  const offer = (
    step: number | number[] = 2.5,
    configured = true,
    unit: 'kg' | 'lb' = 'kg',
  ) =>
    progressionOffer(
      now,
      [prior],
      'manual',
      1,
      now.exercises[0].sets[1],
      unit,
      step,
      configured,
    );
  return { now, prior, offer };
}
it('offers one increment without changing the workout or history', () => {
  const { now, prior, offer } = scenario();
  const snapshot = JSON.stringify([now, prior]);
  expect(offer()).toMatchObject({
    weight: '62.5',
    min: 8,
    max: 12,
    increment: '2.5',
  });
  expect(offer(0.05)?.weight).toBe('60.05');
  expect(offer([5500, 6000, 6375])?.weight).toBe('63.75');
  expect(offer([5500, 6000])).toBeUndefined();
  expect(offer([5500, 6200])).toBeUndefined();
  expect(JSON.stringify([now, prior])).toEqual(snapshot);
});
it('uses the prescribed ceiling, never a changed target', () => {
  const { now, prior, offer } = scenario();
  now.exercises[0].target = {
    kind: 'authored',
    repMin: 8,
    repMax: 14,
    restMin: 60,
    restMax: 90,
  };
  expect(offer()).toBeUndefined();
  prior.exercises[0].target = now.exercises[0].target;
  expect(offer()).toBeUndefined();
  prior.exercises[0].sets.slice(1).forEach((row) => (row.reps = '14'));
  expect(offer()?.max).toBe(14);
});
it.each([
  'effort',
  'failure',
  'missing',
  'mixed',
  'reps',
  'entered',
  'complete',
  'deload',
  'wrong gym',
])('declines %s', (mode) => {
  const { now, prior, offer } = scenario();
  const row = prior.exercises[0].sets[2];
  if (mode === 'effort') prior.effort = 9;
  if (mode === 'failure') row.performedToFailure = true;
  if (mode === 'missing') delete row.completedAt;
  if (mode === 'mixed') row.weight = '61';
  if (mode === 'reps') row.reps = '11';
  if (mode === 'entered') now.exercises[0].sets[1].entered = true;
  if (mode === 'complete') now.exercises[0].sets[1].completedAt = 1100;
  if (mode === 'deload')
    prior.deload = {} as NonNullable<WorkoutSession['deload']>;
  if (mode === 'wrong gym') prior.gym!.id = 'elsewhere';
  expect(offer()).toBeUndefined();
});
it('requires a configured machine and excludes assistance', () => {
  const { now, prior, offer } = scenario();
  for (const s of [now, prior]) {
    s.exercises[0].libraryId = 'machine-shoulder-press';
    s.gym!.equipment = ['machine'];
  }
  expect(offer(5, false)).toBeUndefined();
  expect(offer([6000, 6650])?.weight).toBe('66.5');
  for (const s of [now, prior])
    s.exercises[0].libraryId = 'assisted-dip-machine';
  expect(offer()).toBeUndefined();
});
it('keeps exact per-hand pound increments and rejects lossy conversion', () => {
  const { now, prior, offer } = scenario();
  expect(offer(5, true, 'lb')).toBeUndefined();
  for (const s of [now, prior]) {
    s.exercises[0].libraryId = 'dumbbell-bench-press';
    s.exercises[0].sets.slice(1).forEach((row) => (row.weight = '22.6796185'));
  }
  expect(offer(5, true, 'lb')?.weight).toBe('24.94758035');
});
it('rejects opt-out, warmups, mismatched setup and an unavailable barbell load', () => {
  const { now, prior, offer } = scenario();
  const row = now.exercises[0].sets[1];
  expect(
    progressionOffer(now, [prior], undefined, 1, row, 'kg', 2.5, true),
  ).toBeUndefined();
  expect(
    progressionOffer(now, [prior], 'manual', 0, row, 'kg', 2.5, true),
  ).toBeUndefined();
  expect(
    progressionOffer(now, [prior], 'manual', 1, row, 'kg', 2.5, true, {
      bar: '20',
      pairs: ['0', '1'],
    }),
  ).toBeUndefined();
  now.gym!.settings[bench] = 'other';
  expect(offer()).toBeUndefined();
});

it('uses one increment per dumbbell only for compatible confirmed pairs', () => {
  const { now, prior, offer } = scenario();
  for (const session of [now, prior]) {
    session.exercises[0].libraryId = 'dumbbell-bench-press';
    for (const row of session.exercises[0].sets.slice(1))
      row.loadSetup = {
        kind: 'pair',
        display: session === now ? 'total' : 'pair',
      };
  }
  expect(offer(1)?.weight).toBe('62');
  delete prior.exercises[0].sets[1].loadSetup;
  expect(offer(1)).toBeUndefined();
});
