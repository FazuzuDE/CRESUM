import { createTranslator } from '../i18n/engine';
import { formatNumber } from '../i18n/format';
import { findExercise } from '../exercise-library';
import { inventoryStatus, relatedExercises } from '../related-exercises';
import type { GymProfile } from '../gym-profiles';
const gym = (...equipment: GymProfile['equipment']) => ({
  equipment,
  id: 'gym',
  name: 'Gym',
  settings: {},
});
const exercise = (id: string) => findExercise(id)!;
const bench = exercise('barbell-bench-press');
it('uses shared primary roles across broad and regional records and exact exclusions', () => {
  const rows = relatedExercises(bench, {
    excludedIds: ['incline-dumbbell-press'],
  });
  const ids = (same: boolean) =>
    rows.filter((r) => r.sameMovement === same).map((r) => r.exercise.id);
  expect(ids(true)).toEqual(
    expect.arrayContaining([
      'push-up',
      'machine-chest-press',
      'dumbbell-bench-press',
      'incline-barbell-bench-press',
    ]),
  );
  expect(ids(false)).toEqual(
    expect.arrayContaining(['flat-dumbbell-fly', 'cable-chest-fly']),
  );
  for (const id of [
    bench.id,
    'incline-dumbbell-press',
    'single-arm-landmine-press',
  ])
    expect(rows.some((r) => r.exercise.id === id)).toBe(false);
  expect(relatedExercises({ ...bench, primaryMuscles: [] }, {})).toEqual([]);
  expect(
    relatedExercises(bench, { gym: gym() }, true, [
      exercise('flat-dumbbell-fly'),
    ]),
  ).toEqual([]);
});
it('keeps exact variants and side metadata', () => {
  const rows = relatedExercises(exercise('bodyweight-squat'), {});
  for (const id of ['goblet-squat', 'kettlebell-goblet-squat'])
    expect(rows.some((r) => r.exercise.id === id)).toBe(true);
  expect(rows.some((r) => r.exercise.perSide)).toBe(true);
});
it('distinguishes missing, empty and generic inventory from confirmed equipment', () => {
  for (const id of ['dumbbell-bench-press', 'flat-dumbbell-fly']) {
    expect(inventoryStatus(exercise(id))).toBe('unknown');
    expect(inventoryStatus(exercise(id), gym())).toBe('missing');
    expect(inventoryStatus(exercise(id), gym('dumbbell'))).toBe('missing');
    expect(inventoryStatus(exercise(id), gym('dumbbell', 'bench'))).toBe(
      'available',
    );
  }
  expect(inventoryStatus(exercise('push-up'))).toBe('available');
  expect(inventoryStatus(exercise('bodyweight-step-up'), gym())).toBe(
    'missing',
  );
  expect(
    inventoryStatus(exercise('bodyweight-step-up'), gym('step-platform')),
  ).toBe('available');
  expect(inventoryStatus(exercise('machine-chest-press'), gym('machine'))).toBe(
    'unknown',
  );
  expect(
    inventoryStatus(
      exercise('vertical-leg-press'),
      gym('vertical-leg-press-machine'),
    ),
  ).toBe('available');
  expect(inventoryStatus({ ...bench, equipment: [] }, gym())).toBe('unknown');
});
it('checks supports and accepts sufficient stations independently of the preview', () => {
  expect(inventoryStatus(exercise('pull-up'), gym())).toBe('missing');
  expect(
    inventoryStatus(exercise('hanging-knee-raise'), gym('pull-up-bar')),
  ).toBe('available');
  expect(
    inventoryStatus(
      exercise('machine-chest-press'),
      gym('plate-loaded-seated-chest-press-machine'),
    ),
  ).toBe('available');
});
it.each(['standing-dual-cable-reverse-fly', 'cable-chest-fly'])(
  'requires two pulleys for %s',
  (id) => {
    const item = exercise(id);
    expect(inventoryStatus(item, gym('cable'))).toBe('unknown');
    expect(inventoryStatus(item, gym('single-adjustable-cable-tower'))).toBe(
      'missing',
    );
    expect(inventoryStatus(item, gym())).toBe('missing');
    expect(
      inventoryStatus(item, gym('compact-dual-adjustable-cable-station')),
    ).toBe('available');
    expect(inventoryStatus(item, gym('bridged-high-cable-crossover'))).toBe(
      'available',
    );
    expect(
      inventoryStatus(
        { ...item, equipment: ['cable', 'bench'] },
        gym('bridged-high-cable-crossover'),
      ),
    ).toBe('missing');
  },
);
it('keeps single pulley movements and checks every requirement', () => {
  const item = exercise('cable-biceps-curl');
  expect(inventoryStatus(item, gym('cable'))).toBe('available');
  expect(inventoryStatus(item, gym('single-adjustable-cable-tower'))).toBe(
    'available',
  );
  expect(
    inventoryStatus(
      { ...exercise('machine-chest-press'), equipment: ['machine', 'bench'] },
      gym('plate-loaded-seated-chest-press-machine'),
    ),
  ).toBe('missing');
});

it('formats large remaining counts in the selected locale', () => {
  for (const locale of ['ru', 'ar', 'en', 'zh-Hant'] as const) {
    const remaining = 12345;
    expect(createTranslator(locale)('related.more', { remaining })).toContain(
      formatNumber(locale, remaining),
    );
  }
});
