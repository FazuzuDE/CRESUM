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
  formatUzbekDateFallback,
  needsUzbekDateFallback,
  needsUzbekNumberFallback,
  uzbekLocaleTag,
} from '../i18n/uzbek-formats';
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

function stubReducedUzbekIntl() {
  jest.spyOn(Intl, 'DateTimeFormat').mockImplementation((locale, options) => {
    if (locale !== uzbekLocaleTag) return new dateFormat(locale, options);
    const format = new dateFormat('en-US', options);
    const fullOptions = format.resolvedOptions();
    // Model partial data: reported locale is Uzbek despite an invalid month.
    jest.spyOn(format, 'resolvedOptions').mockReturnValue({
      ...fullOptions,
      locale: 'uz',
    });
    Object.defineProperty(format, 'format', {
      value: () =>
        options?.month === 'long' ? 'M12' : '2026 M12 17, Thu 05:04',
    });
    return format;
  });
  jest.spyOn(Intl, 'NumberFormat').mockImplementation((locale, options) => {
    return new numberFormat(
      locale === uzbekLocaleTag ? 'en-US' : locale,
      options,
    );
  });
}

test('system routing recognizes only Latin Uzbek and skips unsupported scripts', () => {
  for (const tag of [
    'uz-Latn-UZ',
    'uz',
    'uz-UZ',
    'UZ-lAtN-uz',
    'uz-Latn',
    'uz-Latn-AF',
  ])
    expect(resolveLocale('system', [tag, 'en-US'])).toBe('uz');
  for (const tag of [
    'uz-Arab-AF',
    'uz-Arab',
    'uz-AF',
    'uz-Cyrl-UZ',
    'uz-Cyrl',
  ]) {
    expect(resolveLocale('system', [tag, 'uk-UA'])).toBe('uk');
    expect(resolveLocale('system', [tag])).toBe('en');
    expect(resolveLocale('uz', [tag])).toBe('uz');
  }
  expect(resolveLocale('system', ['uz-Arab-AF', 'uz-Latn-UZ'])).toBe('uz');
  expect(localeRegistry.uz.direction).toBe('ltr');
  expect(formatLocaleTag('uz')).toBe('uz-Latn-UZ');
});

test('partial ICU uses genuine Uzbek month labels and Gregorian history date/time', () => {
  stubReducedUzbekIntl();
  expect(needsUzbekDateFallback()).toBe(true);
  expect(needsUzbekNumberFallback()).toBe(true);
  expect(formatDate('uz', december, { month: 'long', ...utc })).toBe('Dekabr');
  expect(formatDate('uz', december, { month: 'short', ...utc })).toBe('Dek');
  expect(
    formatDate('uz', december, { month: 'long', year: 'numeric', ...utc }),
  ).toBe('dekabr, 2026');
  expect(formatDate('uz', december, { dateStyle: 'full', ...utc })).toBe(
    'payshanba, 17-dekabr, 2026',
  );
  expect(
    formatDate('uz', december, {
      dateStyle: 'medium',
      timeStyle: 'short',
      ...utc,
    }),
  ).toBe('17-dek, 2026, 05:04');
  expect(formatDate('uz', march, { dateStyle: 'short', ...utc })).toBe(
    '04/03/26',
  );
  const picker = projectDatePicker(
    calendarTime(2026, 11, 17),
    calendarTime(2026, 0, 1),
    calendarTime(2026, 11, 31),
    uzbekLocaleTag,
  );
  expect(picker.columns[1]).toEqual([
    'Yanvar',
    'Fevral',
    'Mart',
    'Aprel',
    'May',
    'Iyun',
    'Iyul',
    'Avgust',
    'Sentabr',
    'Oktabr',
    'Noyabr',
    'Dekabr',
  ]);
  expect(picker.selected).toEqual([16, 11, 0]);
  const boundary = Date.UTC(2026, 11, 31, 23, 5);
  const fields = { dateStyle: 'medium', timeStyle: 'short' } as const;
  expect(
    formatDate('uz', boundary, { ...fields, timeZone: 'Asia/Tashkent' }),
  ).toBe('1-yan, 2027, 04:05');
  expect(
    formatWorkoutTime(
      'uz',
      boundary,
      { utcOffsetMinutes: 300, timeZone: 'Asia/Tashkent' },
      {
        ...fields,
        timeZone: 'America/Los_Angeles',
      },
    ),
  ).toBe('1-yan, 2027, 04:05');
});

test('Latin Uzbek keeps 12.5 unchanged in saved workout data, even when displayed with a comma', () => {
  stubReducedUzbekIntl();
  expect(formatNumber('uz', 12345.6)).toBe('12\u00a0345,6');
  expect(
    formatNumber('uz', 0.125, { style: 'percent', maximumFractionDigits: 1 }),
  ).toBe('12,5%');
  expect(
    formatNumber('uz', 12.5, {
      style: 'unit',
      unit: 'mile',
      unitDisplay: 'short',
    }),
  ).toBe('12,5 mil');
  expect(
    formatNumber('uz', 1, {
      style: 'unit',
      unit: 'minute',
      unitDisplay: 'short',
    }),
  ).toBe('1 daq.');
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
    expect(formatEntryNumber('uz', set.weight)).toBe('12,5');
    expect(JSON.parse(JSON.stringify(set)).weight).toBe('12.5');
  }
});

test('fallback matches full Uzbek ICU across the date patterns actually used by the app', () => {
  if (needsUzbekDateFallback()) return;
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
      expect(formatUzbekDateFallback(new Date(epoch), options)).toBe(
        new dateFormat(uzbekLocaleTag, options).format(epoch),
      );
    }
});

test('Uzbek cardinals keep CLDR one/other selection even without full date and number data', () => {
  stubReducedUzbekIntl();
  const plural = new Intl.PluralRules(uzbekLocaleTag);
  expect([0, 1, 2, 5, 0.5, 1.5].map((n) => plural.select(n))).toEqual([
    'other',
    'one',
    'other',
    'other',
    'other',
    'other',
  ]);
});
