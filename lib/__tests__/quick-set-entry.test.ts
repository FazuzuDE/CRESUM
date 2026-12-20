import { exerciseLibrary } from '../exercise-library';
import {
  applyQuickSets,
  parseQuickSets,
  quickSetValues,
} from '../quick-set-entry';
import { formatEntryNumber } from '../i18n/format';
import { catalogs } from '../i18n/messages';
import type { AppLocale } from '../i18n/registry';
import { startWorkout } from '../workout-engine';

const exercise = {
  libraryId: 'barbell-bench-press',
  name: 'Barbell Bench Press',
};
const parse = (line: string, limit = 3) =>
  parseQuickSets(line, exercise, 'ru', 'кг', limit);

it('previews localized exercise names, units, decimal weights and numerals', () => {
  expect(parse('Жим 60 кг 10 10 8')).toEqual({
    unit: 'kg',
    sets: [
      { weight: '60', reps: '10' },
      { weight: '60', reps: '10' },
      { weight: '60', reps: '8' },
    ],
  });
  expect(parse('٦٠,٥kg ١٠ ٨')?.sets[0]).toEqual({ weight: '60,5', reps: '10' });
  expect(parse('Bench press 100 lbs 8')?.unit).toBe('lb');
  expect(
    quickSetValues({ weight: '100', reps: '8' }, 'lb', exercise.libraryId),
  ).toEqual({ weight: '45.359237', reps: '8' });
});

it.each(Object.keys(catalogs) as AppLocale[])(
  'parses the displayed quick-entry example in %s',
  (locale) => {
    const kg = catalogs[locale]['progress.kg'];
    const line = [
      formatEntryNumber(locale, '60'),
      kg,
      formatEntryNumber(locale, '10'),
      formatEntryNumber(locale, '8'),
    ].join(' ');
    expect(parseQuickSets(line, exercise, locale, kg, 2)).toEqual({
      unit: 'kg',
      sets: [
        { weight: '60', reps: '10' },
        { weight: '60', reps: '8' },
      ],
    });
  },
);

it('accepts the exact Amharic kilogram abbreviation and rejects other dotted units', () => {
  const kg = catalogs.am['progress.kg'];
  expect(parseQuickSets('60 ኪ.ግ. 10 8', exercise, 'am', kg, 2)).toEqual({
    unit: 'kg',
    sets: [
      { weight: '60', reps: '10' },
      { weight: '60', reps: '8' },
    ],
  });
  for (const invalid of ['ኪ..ግ.', 'ኪ.ል.', 'k.g.']) {
    expect(
      parseQuickSets('60 ' + invalid + ' 10', exercise, 'am', kg, 2),
    ).toBeUndefined();
  }
});

it('accepts a straight keyboard quote for Hebrew kg without accepting unknown units', () => {
  const kg = catalogs.he['progress.kg'];
  const typed = parseQuickSets('60 ק"ג 10 8', exercise, 'he', kg, 2);
  expect(typed).toEqual({
    unit: 'kg',
    sets: [
      { weight: '60', reps: '10' },
      { weight: '60', reps: '8' },
    ],
  });
  expect(parseQuickSets('60 ק"ד 10', exercise, 'he', kg, 2)).toBeUndefined();
  expect(parseQuickSets('60 k"g 10', exercise, 'en', 'kg', 2)).toBeUndefined();
});

it.each([
  'Присед 60 кг 10',
  '60 xyz 10',
  '60 kg 10 and 8',
  '60 kg 0',
  '60 kg 10 8 6 4',
  '60 kg 2.5',
])('rejects invalid input %s without dropping tokens', (line) => {
  expect(parse(line)).toBeUndefined();
});

it('applies different repetitions with one transform and rejects a stale target atomically', () => {
  const workout = startWorkout(
    { id: 'test', name: 'Test', exerciseIds: [exercise.libraryId] },
    exerciseLibrary,
  );
  const target = workout.exercises[0];
  const changes = target.sets.slice(0, 2).map((set, index) => ({
    id: set.id,
    values: { weight: '60', reps: index === 0 ? '10' : '8' },
  }));
  const saved = applyQuickSets(workout, workout.id, target.id, changes);
  expect(saved.exercises[0].sets.slice(0, 2)).toMatchObject([
    { weight: '60', reps: '10', entered: true },
    { weight: '60', reps: '8', entered: true },
  ]);
  expect(
    saved.exercises[0].sets.every(
      ({ completedAt }) => completedAt === undefined,
    ),
  ).toBe(true);
  expect(
    applyQuickSets(workout, workout.id, target.id, [
      changes[0],
      { ...changes[1], id: 'removed' },
    ]),
  ).toBe(workout);
});
