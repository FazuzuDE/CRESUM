import 'intl-pluralrules';
import {
  formatDate,
  formatEntryNumber,
  formatLocaleTag,
  formatNumber,
  formatWorkoutTime,
} from '../i18n/format';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import {
  formatGeorgianDateFallback,
  georgianLocaleTag,
  needsGeorgianDateFallback,
  needsGeorgianNumberFallback,
} from '../i18n/georgian-formats';
import { calendarTime, projectDatePicker } from '../picker-date';
import { saveSetEntry } from '../set-entry';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
import { startWorkout } from '../workout-engine';

const december = Date.UTC(2026, 11, 17, 5, 4, 3);
const march = Date.UTC(2026, 2, 4, 5, 4, 3);
const utc = { timeZone: 'UTC' };
const dateFormat = Intl.DateTimeFormat;
const numberFormat = Intl.NumberFormat;

afterEach(() => jest.restoreAllMocks());

function stubReducedGeorgianIntl() {
  jest.spyOn(Intl, 'DateTimeFormat').mockImplementation((locale, options) => {
    if (locale !== georgianLocaleTag) return new dateFormat(locale, options);
    const format = new dateFormat('en-US', options);
    jest.spyOn(format, 'resolvedOptions').mockReturnValue({
      ...format.resolvedOptions(),
      locale: 'ka-GE',
    });
    // Browser can claim ka-GE while rendering root ICU month/weekday data.
    Object.defineProperty(format, 'format', {
      value: () =>
        options?.month === 'long' ? 'M12' : '2026 M12 17, Thu 05:04',
    });
    return format;
  });
  jest.spyOn(Intl, 'NumberFormat').mockImplementation((locale, options) => {
    return new numberFormat(
      locale === georgianLocaleTag ? 'en-US' : locale,
      options,
    );
  });
}

test('system routing recognizes Georgian script but skips unsupported explicit scripts', () => {
  for (const tag of ['ka-GE', 'ka', 'ka-Geor', 'ka-Geor-GE', 'KA-gE', 'ka-TR'])
    expect(resolveLocale('system', [tag, 'en-US'])).toBe('ka');
  for (const tag of ['ka-Arab-GE', 'ka-Latn', 'ka-Cyrl-GE', 'ka-Geok-GE']) {
    expect(resolveLocale('system', [tag, 'uk-UA'])).toBe('uk');
    expect(resolveLocale('system', [tag])).toBe('en');
    expect(resolveLocale('ka', [tag])).toBe('ka');
  }
  expect(resolveLocale('system', ['ka-Latn-GE', 'ka-Geor-GE'])).toBe('ka');
  expect(resolveLocale('system', ['en-GE', 'ka-GE'])).toBe('en');
  expect(localeRegistry.ka.direction).toBe('ltr');
  expect(formatLocaleTag('ka')).toBe('ka-GE');
});

test('partial ICU uses genuine Georgian calendar and workout-history date strings', () => {
  stubReducedGeorgianIntl();
  expect(needsGeorgianDateFallback()).toBe(true);
  expect(needsGeorgianNumberFallback()).toBe(true);
  expect(formatDate('ka', december, { month: 'long', ...utc })).toBe(
    'დეკემბერი',
  );
  expect(formatDate('ka', december, { month: 'short', ...utc })).toBe('დეკ');
  expect(
    formatDate('ka', december, { month: 'long', year: 'numeric', ...utc }),
  ).toBe('დეკემბერი, 2026');
  expect(formatDate('ka', december, { dateStyle: 'full', ...utc })).toBe(
    'ხუთშაბათი, 17 დეკემბერი, 2026',
  );
  expect(
    formatDate('ka', december, {
      dateStyle: 'medium',
      timeStyle: 'short',
      ...utc,
    }),
  ).toBe('17 დეკ. 2026, 05:04');
  expect(formatDate('ka', march, utc)).toBe('4.3.2026');
  expect(formatDate('ka', march, { dateStyle: 'short', ...utc })).toBe(
    '04.03.26',
  );
  const picker = projectDatePicker(
    calendarTime(2026, 11, 17),
    calendarTime(2026, 0, 1),
    calendarTime(2026, 11, 31),
    georgianLocaleTag,
  );
  expect(picker.columns[1]).toEqual([
    'იანვარი',
    'თებერვალი',
    'მარტი',
    'აპრილი',
    'მაისი',
    'ივნისი',
    'ივლისი',
    'აგვისტო',
    'სექტემბერი',
    'ოქტომბერი',
    'ნოემბერი',
    'დეკემბერი',
  ]);
  expect(picker.selected).toEqual([16, 11, 0]);
  const boundary = Date.UTC(2026, 11, 31, 23, 5);
  const fields = { dateStyle: 'medium', timeStyle: 'short' } as const;
  expect(
    formatDate('ka', boundary, { ...fields, timeZone: 'Asia/Tbilisi' }),
  ).toBe('1 იან. 2027, 03:05');
  expect(
    formatWorkoutTime(
      'ka',
      boundary,
      { utcOffsetMinutes: 240, timeZone: 'Asia/Tbilisi' },
      {
        ...fields,
        timeZone: 'America/Los_Angeles',
      },
    ),
  ).toBe('1 იან. 2027, 03:05');
});

test('comma display never rewrites canonical decimal in saved workout data or other locales', () => {
  stubReducedGeorgianIntl();
  expect(formatNumber('ka', 12345.6)).toBe('12\u00a0345,6');
  expect(
    formatNumber('ka', 0.125, { style: 'percent', maximumFractionDigits: 1 }),
  ).toBe('12,5%');
  expect(
    formatNumber('ka', 12.5, {
      style: 'unit',
      unit: 'mile',
      unitDisplay: 'short',
    }),
  ).toBe('12,5 მილი');
  expect(
    formatNumber('ka', 1, {
      style: 'unit',
      unit: 'minute',
      unitDisplay: 'short',
    }),
  ).toBe('1 წთ');
  expect(
    formatNumber('ka', 2, {
      style: 'unit',
      unit: 'second',
      unitDisplay: 'narrow',
    }),
  ).toBe('2წმ');
  expect(formatNumber('en', 12.5)).toBe('12.5');
  for (const weight of ['12.5', '12,5']) {
    const preview = startWorkout(defaultTemplates[0], exerciseLibrary, 1000);
    const exercise = preview.exercises[0];
    const record = saveSetEntry(
      preview,
      preview.id,
      exercise.id,
      exercise.sets[0].id,
      {
        weight,
        reps: '8',
      },
    );
    const set = record.exercises[0].sets[0];
    expect(set.weight).toBe('12.5');
    expect(set.reps).toBe('8');
    expect(formatEntryNumber('ka', set.weight)).toBe('12,5');
    expect(JSON.parse(JSON.stringify(set)).weight).toBe('12.5');
  }
});

test('fallback matches full Georgian ICU in the date patterns actually used by the app', () => {
  if (needsGeorgianDateFallback()) return;
  const patterns: Intl.DateTimeFormatOptions[] = [
    {},
    { dateStyle: 'full' },
    { dateStyle: 'long' },
    { dateStyle: 'medium' },
    { dateStyle: 'short' },
    { dateStyle: 'medium', timeStyle: 'short' },
    { month: 'long' },
    { month: 'short' },
    { month: 'long', year: 'numeric' },
    { month: 'short', year: '2-digit' },
    { day: 'numeric' },
    { day: 'numeric', month: 'short' },
    { weekday: 'short' },
    { day: 'numeric', month: 'long', weekday: 'long' },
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
  for (const epoch of [march, december])
    for (const pattern of patterns) {
      const options = { ...pattern, ...utc };
      expect(formatGeorgianDateFallback(new Date(epoch), options)).toBe(
        new dateFormat(georgianLocaleTag, options).format(epoch),
      );
    }
});

test('Georgian one/other cardinal selection survives reduced date and number data', () => {
  stubReducedGeorgianIntl();
  const plural = new Intl.PluralRules(georgianLocaleTag);
  expect([0, 1, 2, 5, 0.5, 1.5].map((n) => plural.select(n))).toEqual([
    'other',
    'one',
    'other',
    'other',
    'other',
    'other',
  ]);
});
