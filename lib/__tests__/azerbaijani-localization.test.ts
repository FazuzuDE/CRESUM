import {
  azerbaijaniLocaleTag,
  needsAzerbaijaniDateFallback,
  needsAzerbaijaniNumberFallback,
} from '../i18n/azerbaijani-formats';
import { formatDate, formatEntryNumber, formatNumber } from '../i18n/format';
import { catalogs } from '../i18n/messages';
import { resolveLocale } from '../i18n/registry';
import {
  exerciseSearchScore,
  prepareExerciseQuery,
  searchEquipment,
} from '../i18n/search/engine';
import { saveSetEntry } from '../set-entry';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
import { startWorkout } from '../workout-engine';

const date = Intl.DateTimeFormat;
const number = Intl.NumberFormat;
afterEach(() => jest.restoreAllMocks());

it('selects the Latin Azerbaijani pack, not a different script', () => {
  for (const tag of ['az', 'az-AZ', 'az-Latn', 'az-Latn-AZ', 'AZ-latn-AZ'])
    expect(resolveLocale('system', [tag, 'en-US'])).toBe('az');
  for (const tag of ['az-Cyrl-AZ', 'az-Arab-IR'])
    expect(resolveLocale('system', [tag, 'uk-UA'])).toBe('uk');
  expect(resolveLocale('az', ['az-Cyrl-AZ'])).toBe('az');
});

it('falls back for regional defaults in unsupported scripts without overriding explicit Latin', () => {
  for (const tag of ['az-IR', 'AZ-iq', 'az-RU', 'az-IR-u-nu-latn'])
    expect(resolveLocale('system', [tag, 'de-DE'])).toBe('de');
  for (const tag of ['az-Latn-IR', 'az-Latn-IQ', 'az-Latn-RU'])
    expect(resolveLocale('system', [tag, 'de-DE'])).toBe('az');
  expect(resolveLocale('system', ['az-IR'])).toBe('en');
  expect(resolveLocale('az', ['az-IR', 'de-DE'])).toBe('az');
});

it('repairs reduced ICU and keeps grouped display separate from editable weight', () => {
  jest
    .spyOn(Intl, 'DateTimeFormat')
    .mockImplementation(
      (locale, options) =>
        new date(locale === azerbaijaniLocaleTag ? 'en-US' : locale, options),
    );
  jest
    .spyOn(Intl, 'NumberFormat')
    .mockImplementation(
      (locale, options) =>
        new number(locale === azerbaijaniLocaleTag ? 'en-US' : locale, options),
    );
  expect(needsAzerbaijaniDateFallback()).toBe(true);
  expect(needsAzerbaijaniNumberFallback()).toBe(true);
  expect(
    formatDate('az', Date.UTC(2026, 2, 4), {
      dateStyle: 'full',
      timeZone: 'UTC',
    }),
  ).toBe('4 mart 2026, çərşənbə');
  expect(formatNumber('az', 12345.6)).toBe('12.345,6');
  expect(formatEntryNumber('az', '12345.6')).toBe('12345,6');
  const initial = startWorkout(defaultTemplates[0], exerciseLibrary, 1000);
  const exercise = initial.exercises[0];
  const target = exercise.sets[0].id;
  for (const weight of ['12.5', '12,5']) {
    const saved = saveSetEntry(initial, initial.id, exercise.id, target, {
      weight,
      reps: '8',
    });
    expect(saved.exercises[0].sets[0].weight).toBe('12.5');
    expect(formatEntryNumber('az', saved.exercises[0].sets[0].weight)).toBe(
      '12,5',
    );
    expect(() =>
      saveSetEntry(saved, initial.id, exercise.id, target, {
        weight: '12.345,6',
        reps: '8',
      }),
    ).toThrow();
    expect(saved.exercises[0].sets[0].weight).toBe('12.5');
  }
  expect(
    saveSetEntry(initial, initial.id, exercise.id, target, {
      weight: '12.345',
      reps: '8',
    }).exercises[0].sets[0].weight,
  ).toBe('12.345');
});

it('prefers native display labels and discovers curated basic-keyboard aliases', () => {
  const id = 'barbell-bench-press';
  const title = catalogs.az['catalog.exercise.barbell-bench-press'];
  const score = (text: string, locale: 'az' | 'en' | 'tr') =>
    exerciseSearchScore(id, prepareExerciseQuery(text), locale);
  expect(score(title, 'az')).toBe(1001);
  expect(score(title.toLocaleUpperCase('az-Latn-AZ'), 'az')).toBe(1001);
  expect(score('sine pressi ştanqa ilə', 'az')).toBeGreaterThan(0);
  expect(score('bench press', 'en')).toBe(1000);
  expect(score('sine pressi ştanqa ilə xyz', 'tr')).toBe(0);
  expect(searchEquipment('gire', 'az').map(({ id }) => id)).toContain(
    'kettlebell',
  );
  expect(searchEquipment('гантельки', 'az').map(({ id }) => id)).toContain(
    'dumbbell',
  );
});
