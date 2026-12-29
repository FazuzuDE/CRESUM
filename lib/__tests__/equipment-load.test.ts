import {
  changePart,
  configureExercise,
  configureLoad,
  formatLoad,
  initialEquipment,
  loadPart,
  loadValid,
  preferredLoad,
  readEquipment,
  readLoadSetup,
  sameLoad,
  type LoadSetup,
} from '../equipment-load';
import { storedWeight } from '../weight-units';
import { changePlan, commitPlan, reopenGymSet } from '../raw-set-plan';
import { saveSetEntry, suggestSetValues } from '../set-entry';
import { gymPreferences } from '../gym-history';
import { toggleSet } from '../workout-engine';
import { readActiveWorkout, readCompletedWorkout } from '../workout-repository';
import { completedSetMetrics } from '../workout-metrics';
import type { WorkoutSession } from '../workout-model';
const db = 'dumbbell-bench-press';
const pair: LoadSetup = { kind: 'pair', display: 'pair' };
const split: LoadSetup = { kind: 'split', left: '12' };
const bar: LoadSetup = { kind: 'bar', bar: '20', perSide: false };
function fixture(): WorkoutSession {
  return {
    id: 'training',
    templateId: 'plan',
    name: 'Push',
    startedAt: 1,
    currentExerciseIndex: 0,
    restDurationSeconds: 60,
    exercises: [
      {
        id: 'e',
        libraryId: db,
        name: 'Press',
        muscle: 'Chest',
        sets: [
          { id: 'a', weight: '48', reps: '8', loadSetup: pair, completedAt: 2 },
          { id: 'b', weight: '48', reps: '8', loadSetup: pair },
          { id: 'c', weight: '', reps: '8' },
          { id: 'd', weight: '18', reps: '8', completedAt: 4 },
        ],
      },
    ],
  };
}
it('keeps the total invariant when changing display, including exact pounds', () => {
  const v = changePart({ weight: '', loadSetup: pair }, '24')!;
  expect(v.weight).toBe('48');
  for (const [display, str] of [
    ['pair', '24 + 24'],
    ['each', '24'],
    ['total', '48'],
  ] as const) {
    const next = configureLoad(v, { kind: 'pair', display })!;
    expect(formatLoad(next, (w) => w)).toBe(str);
    expect(
      completedSetMetrics({ ...next, completedAt: 2, reps: '8' })?.volume,
    ).toBe(384);
  }
  const pounds = storedWeight('12.25', 'lb');
  const loaded = changePart(v, pounds)!;
  expect(loaded.weight).toBe(storedWeight('24.5', 'lb'));
  expect(loadPart(loaded)).toBe(pounds);
  expect(configureLoad(loaded, { kind: 'single' })?.weight).toBe(pounds);
});
it('changes either hand independently, then explicitly chooses which side to link', () => {
  let v = changePart({ weight: '24', loadSetup: split }, '10', true)!;
  expect(v.weight).toBe('22');
  expect(loadPart(v, true)).toBe('10');
  expect(configureLoad(v, pair)?.weight).toBe('24');
  expect(configureLoad(v, pair, true)?.weight).toBe('20');
  v = changePart(v, '12.05')!;
  expect(v.weight).toBe('22.05');
  expect(loadPart(v, true)).toBe('10');
  expect(loadValid({ weight: '4', loadSetup: split })).toBe(false);
});
it('keeps total or plate mass according to selected input and rejects overweight bars', () => {
  const value = { weight: '80', loadSetup: bar };
  const total = configureLoad(value, { ...bar, bar: '15' })!;
  expect(total.weight).toBe('80');
  expect(loadPart(total, false, true)).toBe('32.5');
  const plates = configureLoad(value, { ...bar, bar: '15', perSide: true })!;
  expect(plates.weight).toBe('75');
  expect(loadPart(plates)).toBe('30');
  expect(
    configureLoad(plates, { ...bar, bar: '17.5', perSide: true })?.weight,
  ).toBe('77.5');
  expect(changePart(plates, '0')?.weight).toBe('15');
  expect(configureLoad({ weight: '12' }, bar)).toBeUndefined();
  expect(readLoadSetup({ ...bar, bar: '0' })).toBeUndefined();
});
it('honours exercise, gym and profile precedence and rejects malformed settings', () => {
  const id = 'barbell-bench-press';
  const p = { ...initialEquipment, bar: '15' };
  expect(preferredLoad(id, p)).toMatchObject({ bar: '15' });
  expect(preferredLoad(id, p, '10')).toMatchObject({ bar: '10' });
  const remembered = readEquipment({
    ...p,
    overrides: { [id]: bar, [db]: split },
  });
  expect(preferredLoad(id, remembered, '10')).toEqual(bar);
  expect(preferredLoad(db, remembered)).toEqual({ kind: 'split', left: '0' });
  expect(preferredLoad('goblet-squat', p)).toEqual({ kind: 'single' });
  expect(preferredLoad('machine-shoulder-press', p)).toBeUndefined();
  expect(readEquipment({ ...p, bar: 'Infinity' })).toEqual(initialEquipment);
  expect(
    gymPreferences(
      JSON.stringify({ mode: 'last', plans: ['plan'], equipment: remembered }),
    ),
  ).toEqual({ mode: 'last', plans: ['plan'], equipment: remembered });
});
it('scopes changes, protects logged sets and rejects stale confirmations', () => {
  const session = fixture(),
    e = session.exercises[0];
  const once = configureExercise(e, 1, e.sets[1], { kind: 'single' }, false)!;
  expect(once.sets[1].weight).toBe('24');
  expect(once.sets[2]).toBe(e.sets[2]);
  const all = configureExercise(e, 1, e.sets[1], split, true)!;
  expect(all.sets[0]).toBe(e.sets[0]);
  expect(all.sets[3]).toBe(e.sets[3]);
  expect(all.sets[2]).toMatchObject({
    weight: '',
    loadSetup: { kind: 'split', left: '0' },
  });
  const latest = toggleSet(session, 0, 1, 6).session;
  expect(commitPlan(latest, session.id, e, all)).toBe(latest);
  expect(configureExercise(e, 0, e.sets[0], split, true)).toBeUndefined();
});
it('recovers weights through log, reopen, copy and history without upgrading legacy scalars', () => {
  const session = fixture();
  const edited = saveSetEntry(
    session,
    'training',
    'e',
    'b',
    { weight: '22', loadSetup: split, reps: '8' },
    'always',
  );
  const copied = changePlan(edited, { kind: 'copy', index: 1 })!;
  expect(copied.sets[2].loadSetup).toEqual(split);
  const done = toggleSet(edited, 0, 1, 8).session;
  const restored = readActiveWorkout(JSON.parse(JSON.stringify(done)));
  const row = restored.exercises[0].sets[1];
  expect(row.loadSetup).toEqual(split);
  expect(completedSetMetrics(row)?.volume).toBe(176);
  const reopened = reopenGymSet(restored, 'training', restored.exercises[0], 1);
  expect(reopened.exercises[0].sets[1]).toMatchObject({
    weight: '22',
    reps: '8',
    loadSetup: split,
  });
  const completed = readCompletedWorkout({
    ...done,
    finishedAt: 99,
    restEndsAt: undefined,
    restTrackingSetId: undefined,
  });
  expect(completed.exercises[0].sets[1].loadSetup).toEqual(split);
  expect(completed.exercises[0].sets[3].loadSetup).toBeUndefined();
  expect(sameLoad(undefined, pair)).toBe(false);
  expect(
    suggestSetValues(
      restored.exercises[0],
      { id: 'next', weight: '', reps: '8', loadSetup: pair },
      row,
    ).weight,
  ).toBe('');
  expect(() =>
    readActiveWorkout({
      ...session,
      exercises: [{ ...session.exercises[0], sets: [{ ...row, weight: '1' }] }],
    }),
  ).toThrow();
});
it('permits a draft with one side, then logs both masses without a symmetric 1RM estimate', () => {
  const s = fixture(),
    e = s.exercises[0];
  Object.assign(e.sets[1], { weight: '12', loadSetup: split });
  expect(() => toggleSet(s, 0, 1, 7)).toThrow();
  const both = changePart(e.sets[1], '10', true)!;
  Object.assign(e.sets[1], both);
  const saved = toggleSet(s, 0, 1, 7).session.exercises[0].sets[1];
  expect(completedSetMetrics(saved)).toEqual({
    weight: 22,
    reps: 8,
    volume: 176,
  });
});
