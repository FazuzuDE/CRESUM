import { gymPreferences, gymHistorySet } from '../gym-history';
import type { WorkoutSet } from '../workout-model';
const row = (weight: number, warm = false): WorkoutSet => ({
  weight: String(weight),
  reps: '8',
  id: String(weight),
  completedAt: 1,
  type: warm ? 'warmup' : 'working',
});
const previous = [row(10, true), row(20), row(29), row(36), row(30)];
const plan = [
  row(5, true),
  row(9, true),
  row(1),
  row(2),
  row(3),
  row(4),
  row(5),
];
test('matches working ordinals independently of warmups and never substitutes another ordinal', () => {
  expect(
    plan.map((_, i) => gymHistorySet(plan, i, previous, 'ordinal')?.weight),
  ).toEqual(['10', undefined, '20', '29', '36', '30', undefined]);
  expect(gymHistorySet(plan, 4, previous, 'last')?.weight).toBe('30');
  expect(gymHistorySet(plan, 1, previous, 'last')?.weight).toBe('10');
});
test('preserves holes and excludes incomplete or incompatible entries', () => {
  const rows = previous.slice();
  rows[2] = { ...row(29), completedAt: undefined };
  rows[4] = { ...row(30), otherSideReps: '8' };
  expect(gymHistorySet(plan, 3, rows, 'ordinal')).toBeUndefined();
  expect(gymHistorySet(plan, 4, rows, 'ordinal')?.weight).toBe('36');
  expect(gymHistorySet(plan, 5, rows, 'last')?.weight).toBe('36');
  expect(gymHistorySet(plan, -1, rows, 'last')).toBeUndefined();
});
it('preserves legacy comparison modes without opting any plan in', () => {
  expect(gymPreferences('last')).toEqual({ mode: 'last', plans: [] });
  for (const raw of [null, 'ordinal', '{', '{"mode":"last","plans":[false]}'])
    expect(gymPreferences(raw).plans).toEqual([]);
  const prefs = { mode: 'last', plans: ['own-1', 'own-2'] };
  expect(gymPreferences(JSON.stringify(prefs))).toEqual(prefs);
});
