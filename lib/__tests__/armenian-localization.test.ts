import 'intl-pluralrules';
import { catalogs } from '../i18n/messages';
import { formatDate, formatEntryNumber, formatNumber } from '../i18n/format';
import { formatArmenianDateFallback } from '../i18n/armenian-formats';
import { resolveLocale } from '../i18n/registry';
import {
  exerciseSearchScore,
  prepareExerciseQuery,
  searchEquipment,
} from '../i18n/search/engine';
import { projectDatePicker } from '../picker-date';
import aliases from '../i18n/search/hy';

const instant = Date.UTC(2026, 11, 17, 5, 4, 3);
const dateTimeFormat = Intl.DateTimeFormat;
const numberFormat = Intl.NumberFormat;

afterEach(() => jest.restoreAllMocks());

it('selects Armenian only for Armenian tags with compatible writing systems', () => {
  for (const tag of ['hy', 'hy-AM', 'hy-Armn-AM'])
    expect(resolveLocale('system', [tag])).toBe('hy');
  expect(resolveLocale('system', ['hy-Latn-AM', 'en-GB'])).toBe('en');
  expect(resolveLocale('system', ['en-AM'])).toBe('en');
});

it('formats Armenian calendar and decimal fields when the system has incomplete data', () => {
  jest
    .spyOn(Intl, 'DateTimeFormat')
    .mockImplementation(
      (locale, options) =>
        new dateTimeFormat(locale === 'hy-AM' ? 'en-US' : locale, options),
    );
  jest
    .spyOn(Intl, 'NumberFormat')
    .mockImplementation(
      (locale, options) =>
        new numberFormat(locale === 'hy-AM' ? 'en-US' : locale, options),
    );
  expect(
    formatDate('hy', instant, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }),
  ).toBe('2026 թ․ դեկտեմբեր');
  expect(
    formatDate('hy', instant, {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Yerevan',
    }),
  ).toBe('17 դեկ, 2026 թ., 09:04');
  expect(
    formatDate('hy', instant, { dateStyle: 'full', timeZone: 'UTC' }),
  ).toBe('2026 թ. դեկտեմբերի 17, հինգշաբթի');
  expect(
    formatDate('hy', Date.UTC(2026, 11, 31, 23), { timeZone: 'Asia/Yerevan' }),
  ).toBe('01.01.2027');
  expect(
    formatDate('hy', Date.UTC(2026, 2, 4), {
      dateStyle: 'short',
      timeZone: 'UTC',
    }),
  ).toBe('04.03.26');
  expect(formatNumber('hy', 12345.6)).toBe('12\u00a0345,6');
  expect(formatNumber('hy', 1.5, { style: 'unit', unit: 'kilogram' })).toBe(
    '1,5 կգ',
  );
  expect(formatEntryNumber('hy', '12.5')).toBe('12,5');
  expect(
    projectDatePicker(instant, undefined, undefined, 'hy-AM').columns[1],
  ).toHaveLength(12);
  expect(
    projectDatePicker(instant, undefined, undefined, 'hy-AM').columns[1][11],
  ).toBe('դեկտեմբեր');
});

it('shows the same civil dates as native Armenian on both supported ICU generations', () => {
  if (!dateTimeFormat.supportedLocalesOf('hy-AM').length) return;
  const patterns: Intl.DateTimeFormatOptions[] = [
    {},
    { dateStyle: 'full' },
    { dateStyle: 'long' },
    { dateStyle: 'medium' },
    { dateStyle: 'short' },
    { dateStyle: 'medium', timeStyle: 'short' },
    { year: 'numeric', month: 'long' },
    { month: 'short', year: '2-digit' },
    { day: 'numeric', month: 'short' },
    { day: 'numeric' },
    { month: 'long' },
    { weekday: 'short' },
    { weekday: 'long', month: 'long', day: 'numeric' },
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    },
    {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    },
    { hour: '2-digit', minute: '2-digit' },
  ];
  for (const epoch of [Date.UTC(2026, 2, 4, 0, 1, 2), instant]) {
    for (const timeZone of [
      'UTC',
      'Europe/Berlin',
      'Asia/Yerevan',
      'America/Los_Angeles',
    ]) {
      for (const pattern of patterns) {
        const options = { ...pattern, timeZone };
        const native = new dateTimeFormat('hy-AM', options).format(epoch);
        expect(formatDate('hy', epoch, options)).toBe(native);
        const fallback = formatArmenianDateFallback(new Date(epoch), options);
        // CLDR 47 places the day before the month in this weekday format.
        if (
          pattern.weekday === 'long' &&
          pattern.month === 'long' &&
          pattern.day === 'numeric'
        ) {
          const match = fallback.match(
            /^(\p{Script=Armenian}+) (\d+), (\p{Script=Armenian}+)$/u,
          );
          expect(match).not.toBeNull();
          expect([
            fallback,
            `${match?.[2]} ${match?.[1]}, ${match?.[3]}`,
          ]).toContain(native);
        } else {
          expect(fallback).toBe(native);
        }
      }
    }
  }
});

it('uses Armenian quantity forms and leaves existing English and Georgian data intact', () => {
  const plurals = new Intl.PluralRules('hy-AM');
  expect([0, 1, 1.3, 1.9, 2, 2.1, 100].map((n) => plurals.select(n))).toEqual([
    'one',
    'one',
    'one',
    'one',
    'other',
    'other',
    'other',
  ]);
  expect(catalogs.hy['common.setCount']).toEqual({
    one: '{{count, number}} մոտեցում',
    other: '{{count, number}} մոտեցում',
  });
  expect(formatDate('en', instant, { month: 'long', timeZone: 'UTC' })).toBe(
    'December',
  );
  expect(formatDate('ka', instant, { month: 'long', timeZone: 'UTC' })).toBe(
    'დეკემბერი',
  );
});

it('keeps Armenian fuzzy search local and cross-language equipment discovery exact', () => {
  const exercise = 'cable-rope-face-pull';
  const name = aliases.exercise[exercise][0];
  const score = (query: string, locale: 'hy' | 'en' | 'ka') =>
    exerciseSearchScore(exercise, prepareExerciseQuery(query), locale);
  expect(score(name, 'hy')).toBe(1000.5);
  const armenian = 'ոտքերի ժիմ վերև';
  const scorePress = (text: string, locale: 'hy' | 'en') =>
    exerciseSearchScore(
      'vertical-leg-press',
      prepareExerciseQuery(text),
      locale,
    );
  expect(scorePress(armenian.toUpperCase(), 'hy')).toBe(
    scorePress(armenian, 'hy'),
  );
  expect(scorePress(armenian.toUpperCase(), 'en')).toBe(1);
  expect(scorePress('ոտքերի ժիմ վերե', 'en')).toBe(0);
  expect(score(name, 'en')).toBe(1);
  expect(score(name, 'ka')).toBe(1);
  expect(score('ֆեյս փու', 'en')).toBe(0);
  expect(score('ֆեյս փու', 'hy')).toBeGreaterThan(0);
  const rope = aliases.equipment.rope[0];
  expect(searchEquipment(rope).map((x) => x.id)).toContain('rope');
  expect(searchEquipment(rope, 'ka').map((x) => x.id)).toContain('rope');
  expect(
    searchEquipment(rope.slice(0, -2), 'en').map((x) => x.id),
  ).not.toContain('rope');
  expect(searchEquipment(rope.slice(0, -2), 'hy').map((x) => x.id)).toContain(
    'rope',
  );
  expect(searchEquipment('гантельки').map((x) => x.id)).toContain('dumbbell');
});
