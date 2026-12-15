import { searchLocalizedExercises } from '../i18n/catalog';
import { formatLocaleTag, formatEntryNumber } from '../i18n/format';
import { resolveLocale } from '../i18n/registry';
import aliases from '../i18n/search/lv';
import {
  exerciseSearchScore,
  prepareExerciseQuery,
} from '../i18n/search/engine';

it('resolves Latvian device preferences and respects manual selection', () => {
  expect(resolveLocale('system', ['lv-LV', 'lt-LT'])).toBe('lv');
  expect(resolveLocale('system', ['lt-LT', 'lv-LV'])).toBe('lt');
  expect(resolveLocale('de', ['lv-LV'])).toBe('de');
  expect(formatLocaleTag('lv')).toBe('lv-LV');
  expect(formatEntryNumber('lv', '62.5')).toBe('62,5');
  expect(formatEntryNumber('lv', '62,5')).toBe('62,5');
  const plural = new Intl.PluralRules('lv-LV');
  expect([0, 1, 2, 10, 11, 21].map((n) => plural.select(n))).toEqual([
    'zero',
    'one',
    'other',
    'zero',
    'zero',
    'one',
  ]);
});

it.each(Object.entries(aliases.exercise))(
  'ranks the Latvian aliases for %s first',
  (id, names) => {
    for (const query of names) {
      expect({
        query,
        first: searchLocalizedExercises({ query }, 'lv', true)[0]?.id,
      }).toEqual({ query, first: id });
    }
  },
);

it('keeps Latvian fuzzy matches out of existing locale scores', () => {
  expect(
    exerciseSearchScore(
      'barbell-sumo-deadlift',
      prepareExerciseQuery('lat'),
      'en',
    ),
  ).toBe(0);
  expect(
    exerciseSearchScore(
      'incline-dumbbell-press',
      prepareExerciseQuery('hantel'),
      'de',
    ),
  ).toBe(980);
});
