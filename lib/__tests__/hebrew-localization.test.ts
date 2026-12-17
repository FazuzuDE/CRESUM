import { createTranslator } from '../i18n/engine';
import { formatDate, formatEntryNumber, formatNumber } from '../i18n/format';
import { isAppLocale, localeRegistry, resolveLocale } from '../i18n/registry';
import {
  exerciseSearchScore,
  prepareExerciseQuery,
  searchEquipment,
} from '../i18n/search/engine';
import aliases from '../i18n/search/he';

it('selects Hebrew RTL from modern or legacy Hebrew system language tags', () => {
  expect(resolveLocale('system', ['he-IL', 'en'])).toBe('he');
  expect(resolveLocale('system', ['iw-IL', 'en'])).toBe('he');
  expect(resolveLocale('system', ['IW', 'en'])).toBe('he');
  expect(isAppLocale('iw')).toBe(false);
  expect(resolveLocale('de', ['iw-IL'])).toBe('de');
  expect(localeRegistry.he).toMatchObject({
    direction: 'rtl',
    released: false,
  });
});

it('preserves Latin number formatting, decimal input, and Gregorian calendar data', () => {
  expect(formatEntryNumber('he', '62,5')).toBe('62.5');
  expect(formatNumber('he', 12345.6)).toBe('12,345.6');
  expect(
    formatDate('he', Date.UTC(2026, 11, 16, 12), {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }),
  ).toBe('דצמבר 2026');
  const t = createTranslator('he');
  expect(
    [0, 0.5, 1, 1.2, 2, 21].map((n) => new Intl.PluralRules('he-IL').select(n)),
  ).toEqual(['other', 'one', 'one', 'other', 'two', 'other']);
  expect(t('home.exercises', { count: 2 })).toBe('\u20682\u2069 תרגילים');
  expect(t('history.set', { index: 1, weight: '62.5', reps: '8' })).toContain(
    '\u206662.5',
  );
});

it('matches Hebrew with niqqud without changing legacy ranking or query shapes', () => {
  const pointed = prepareExerciseQuery('סְקְוָואט ללא משקולות');
  const ordinary = prepareExerciseQuery(
    aliases.exercise['bodyweight-squat'][0],
  );
  const score = (
    q: ReturnType<typeof prepareExerciseQuery>,
    locale: 'he' | 'en',
  ) => exerciseSearchScore('bodyweight-squat', q, locale);
  expect(pointed.values[0]).not.toBe(ordinary.values[0]);
  expect(score(pointed, 'he')).toBe(score(ordinary, 'he'));
  expect(score(pointed, 'he')).toBeGreaterThanOrEqual(1000);
  expect(score(pointed, 'en')).toBe(1);
  expect(searchEquipment('מְשְׁקוֹלֶת יָד').map((item) => item.id)).toContain(
    'dumbbell',
  );
});
