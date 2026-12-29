import { relativeStrength, strengthHistory } from '../relative-strength';
import type { WorkoutSession, WorkoutSet } from '../workout-model';
import { volume } from '../workout-metrics';
import {
  decodeHistoryWorkout,
  encodeHistoryWorkout,
} from '../sync/history-mapper';
import { HistoryRpc } from '../sync/history-rpc';

const day = 86400000;
const at = Date.UTC(2026, 11, 29, 12);
const now = at + 60000;
const db = 'dumbbell-bench-press';
const bar = 'barbell-bench-press';
const entry = (recordedAt = at, kg = 80, id = 'm') => ({ recordedAt, kg, id });
function session(
  id = 'session',
  start = at,
  patch: Partial<WorkoutSet> = {},
  libraryId = db,
): WorkoutSession {
  return {
    id,
    name: 'Upper',
    templateId: 'plan',
    restDurationSeconds: 60,
    currentExerciseIndex: 0,
    startedAt: start,
    finishedAt: start + 60000,
    exercises: [
      {
        id: 'ex',
        libraryId,
        name: 'Press',
        muscle: 'Chest',
        sets: [
          {
            id: 'set',
            reps: '8',
            weight: '48',
            completedAt: start + 30000,
            type: 'working',
            loadSetup: { kind: 'pair', display: 'each' },
            ...patch,
          },
        ],
      },
    ],
  };
}
const data = (history = [session()], id = db) =>
  strengthHistory(history, 'canonical:' + id, now);
it('uses the saved total once, preserves sources and ignores the current display preference', () => {
  const h = [
    session(),
    session('old', at - day, {
      weight: '24',
      loadSetup: { kind: 'pair', display: 'total' },
    }),
  ];
  const before = JSON.stringify(h);
  const result = relativeStrength(data(h), [entry(at - day), entry()], now, 4);
  expect(result.points).toMatchObject([
    { each: 0.15, total: 0.3 },
    {
      each: 0.3,
      total: 0.6,
      workoutId: 'session',
      exerciseSnapshotId: 'ex',
      setId: 'set',
      reps: 8,
      measurement: entry(),
    },
  ]);
  expect(volume(h[0])).toBe(384);
  expect(JSON.stringify(h)).toBe(before);
});
it('looks up the latest measurement before start across window boundaries, rejects conflicts, stale or future evidence', () => {
  const prior = at - 7 * day;
  const d = data([session('before', prior)]);
  const lookup = (...entries: ReturnType<typeof entry>[]) =>
    relativeStrength(d, entries, now, '1W');
  expect(
    lookup(entry(prior - 7 * day), entry(prior + 1, 60)).points[0].total,
  ).toBe(0.6);
  expect(
    lookup(entry(prior, 70, 'z'), entry(prior, 70, 'a'), entry(prior - 1))
      .points[0].measurement.id,
  ).toBe('a');
  for (const measurements of [
    [],
    [entry(prior + 1)],
    [entry(prior - 7 * day - 1)],
    [entry(prior, 0)],
    [entry(prior, NaN)],
    [entry(prior - 1), entry(prior), entry(prior, 85, 'x')],
  ]) {
    expect(lookup(...measurements)).toMatchObject({
      points: [],
      rows: [{ gap: 'measurement' }],
    });
  }
});
it('compares only matching reps, picks the heaviest set then the most recent, keeps gaps and stable IDs', () => {
  const w = session();
  const sets = w.exercises[0].sets;
  const add = (id: string, weight: string, time: number) =>
    sets.push({ ...sets[0], id, weight, completedAt: at + time });
  add('early', '50', 50);
  add('z', '50', 100);
  add('a', '50', 100);
  const d = data([
    session('other', at - day, { reps: '6' }),
    w,
    session('future', now),
  ]);
  expect(d.counts).toEqual([6, 8]);
  expect(relativeStrength(d, [entry(at - day)], now, 8)).toMatchObject({
    reps: 8,
    rows: [{ gap: 'reps' }, { point: { weight: 50, setId: 'a', setIndex: 3 } }],
  });
  expect(
    relativeStrength(d, [entry(at - day)], now, 4, 6).points.map(
      (p) => p.workoutId,
    ),
  ).toEqual(['other']);
  expect(strengthHistory([w], 'legacy:ex', now).groups).toEqual([]);
});
it('leaves legacy, unknown, unilateral, incompatible and incomplete sets untouched', () => {
  const variants: Partial<WorkoutSet>[] = [
    { loadSetup: undefined },
    {
      loadSetup: undefined,
      csvLoadOrigin: {
        value: '48',
        source: 'Hevy',
        unit: 'kg',
        basis: 'unknown',
      },
    },
    { loadSetup: { kind: 'single' } },
    { loadSetup: { kind: 'split', left: '20' } },
    { loadSetup: { kind: 'bar', bar: '20', perSide: false } },
    { type: 'warmup' },
    { otherSideReps: '8' },
    { dropSegments: [{ id: 'd', weight: '4', reps: '8' }] },
    { weight: '0' },
    { completedAt: undefined },
    { completedAt: now + 1 },
    { weight: 'NaN' },
    {
      csvLoadOrigin: {
        source: 'Strong',
        unit: 'kg',
        value: '48',
        basis: 'each',
      },
    },
  ];
  for (const patch of variants)
    expect(
      relativeStrength(data([session('a', at, patch)]), [entry()], now, 'ALL')
        .rows,
    ).toEqual([expect.objectContaining({ gap: 'load' })]);
});
it('separates bar configurations and converts imported pounds only once', () => {
  const known = (mass: string) =>
    session(
      mass,
      at - Number(mass) * 1000,
      { loadSetup: { kind: 'bar', bar: mass, perSide: true }, weight: '60' },
      bar,
    );
  expect(
    relativeStrength(
      data([known('15'), known('20')], bar),
      [entry(at - day)],
      now,
      'ALL',
    ).rows,
  ).toMatchObject([{ gap: 'setup' }, { point: { total: 0.75 } }]);
  const inclusive = session(
    'lb',
    at,
    {
      weight: '27.2155422',
      loadSetup: undefined,
      csvLoadOrigin: {
        value: '60',
        unit: 'lb',
        source: 'Strong',
        basis: 'inclusive',
      },
    },
    bar,
  );
  const result = relativeStrength(
    data([inclusive, known('15')], bar),
    [entry(at - day, 90.718474)],
    now,
    'ALL',
  );
  expect(result.points).toHaveLength(1);
  expect(result.points[0].total).toBeCloseTo(0.3, 12);
  expect(result.points[0].each).toBeUndefined();
});
it('preserves confirmed load through History v6 and prevents a lossy v5 write', async () => {
  const workout = session('pair', at, {
    csvLoadOrigin: { value: '24', unit: 'kg', source: 'Hevy', basis: 'each' },
  });
  const payload = encodeHistoryWorkout(workout);
  const restored = decodeHistoryWorkout(payload);
  expect(restored.exercises[0].sets[0]).toMatchObject(
    workout.exercises[0].sets[0],
  );
  const input = {
    workoutId: workout.id,
    workout,
    mutationId: 'test',
    deviceId: 'phone',
    expectedRevision: null,
  };
  for (const historyLoadEvidence of [0, 1]) {
    const call = jest.fn(async (name: string) => ({
      error: null,
      data:
        name === 'get_equipment_group_capabilities'
          ? {
              historyGroups: 1,
              historyProtocol: 2,
              historySetTypes: 1,
              historyTimeContext: 1,
              historySetExtensions: 1,
              historyLoadEvidence,
            }
          : { revision: 1, changeSequence: '1' },
    }));
    const rpc = new HistoryRpc(call);
    if (historyLoadEvidence) {
      await rpc.publish(input);
      expect(call).toHaveBeenCalledWith(
        'publish_completed_workout_v6',
        expect.objectContaining({ p_workout: payload }),
      );
    } else {
      await expect(rpc.publish(input)).rejects.toMatchObject({
        kind: 'unsupported',
      });
      expect(call).toHaveBeenCalledTimes(1);
    }
  }
});
