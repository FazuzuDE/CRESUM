import 'intl-pluralrules';
import { formatDate, formatWorkoutTime } from '../i18n/format';
import {
  formatIrishDateFallback,
  needsIrishDateFallback,
} from '../i18n/irish-formats';
import { calendarTime, projectDatePicker } from '../picker-date';

const instant = Date.UTC(2026, 11, 17, 5, 4, 3);
const march = Date.UTC(2026, 2, 4, 0, 1, 2);
const utc = { timeZone: 'UTC' };
const english = Intl.DateTimeFormat;

afterEach(() => jest.restoreAllMocks());

function stubIrishDateData() {
  jest.spyOn(Intl, 'DateTimeFormat').mockImplementation((locale, options) => {
    return new english(
      locale === 'ga' || locale === 'ga-IE' ? 'en-US' : locale,
      options,
    );
  });
}

test('reduced Intl localizes month picker, calendar, charts, and history', () => {
  stubIrishDateData();
  expect(needsIrishDateFallback()).toBe(true);
  expect(
    formatDate('ga', instant, { month: 'long', year: 'numeric', ...utc }),
  ).toBe('Nollaig 2026');
  expect(formatDate('ga', instant, { dateStyle: 'full', ...utc })).toBe(
    'Déardaoin 17 Nollaig 2026',
  );
  expect(formatDate('ga', instant, { weekday: 'short', ...utc })).toBe('Déar');
  expect(formatDate('ga', instant, { month: 'short', ...utc })).toBe('Noll');
  expect(formatDate('ga', march, utc)).toBe('04/03/2026');
  expect(formatDate('ga', march, { dateStyle: 'short', ...utc })).toBe(
    '4/3/26',
  );
  expect(
    formatDate('ga', march, {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      ...utc,
    }),
  ).toBe('04/03/2026, 00:01:02');
  const picker = projectDatePicker(
    calendarTime(2026, 11, 17),
    calendarTime(2026, 0, 1),
    calendarTime(2026, 11, 31),
    'ga-IE',
  );
  expect(picker.columns[1]).toEqual([
    'Eanáir',
    'Feabhra',
    'Márta',
    'Aibreán',
    'Bealtaine',
    'Meitheamh',
    'Iúil',
    'Lúnasa',
    'Meán Fómhair',
    'Deireadh Fómhair',
    'Samhain',
    'Nollaig',
  ]);
  expect(picker.selected).toEqual([16, 11, 0]);
  expect(
    projectDatePicker(instant, undefined, undefined, 'en-IE').columns[1][11],
  ).toBe('December');
});

test('Irish history preserves a saved workout wall time and respects explicit timezones without it', () => {
  stubIrishDateData();
  const boundary = Date.UTC(2026, 11, 31, 23, 5);
  const fields = { dateStyle: 'medium', timeStyle: 'short' } as const;
  expect(
    formatDate('ga', boundary, { ...fields, timeZone: 'Europe/Berlin' }),
  ).toBe('1 Ean 2027, 00:05');
  expect(
    formatDate('ga', boundary, { ...fields, timeZone: 'America/Los_Angeles' }),
  ).toBe('31 Noll 2026, 15:05');
  expect(
    formatWorkoutTime(
      'ga',
      boundary,
      { utcOffsetMinutes: 60, timeZone: 'Europe/Berlin' },
      {
        ...fields,
        timeZone: 'America/Los_Angeles',
      },
    ),
  ).toBe('1 Ean 2027, 00:05');
});

test('Irish DateTimeFormat probe also catches English months with a reported ga locale', () => {
  jest.spyOn(Intl, 'DateTimeFormat').mockImplementation((locale, options) => {
    const format = new english('en-US', options);
    if (locale === 'ga' || locale === 'ga-IE')
      jest.spyOn(format, 'resolvedOptions').mockImplementation(() => ({
        ...english.prototype.resolvedOptions.call(format),
        locale: 'ga-IE',
      }));
    return format;
  });
  expect(needsIrishDateFallback()).toBe(true);
});

test('fallback matches Irish Intl for the date formats used by the app when full ICU is present', () => {
  if (needsIrishDateFallback()) return;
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
  for (const epoch of [march, instant]) {
    for (const pattern of patterns) {
      const options = { ...pattern, ...utc };
      const date = new Date(epoch);
      const native = new english('ga-IE', options).format(epoch);
      const fallback = formatIrishDateFallback(date, options);
      expect(formatDate('ga', epoch, options)).toBe(native);
      if (pattern.dateStyle === 'short') {
        // CLDR 47 (e.g. CI's ICU 77) uses dd/MM/yyyy for short dates.
        // CLDR 48 uses d/M/yy. Both must identify the same civil day.
        const day = date.getUTCDate();
        const month = date.getUTCMonth() + 1;
        const year = String(date.getUTCFullYear());
        expect(fallback).toBe(`${day}/${month}/${year.slice(-2)}`);
        expect([
          fallback,
          `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`,
        ]).toContain(native);
      } else {
        expect(fallback).toBe(native);
      }
    }
  }
});

test('Irish plurals distinguish five categories, independently of Irish date availability', () => {
  stubIrishDateData();
  const rules = new Intl.PluralRules('ga-IE');
  expect([1, 2, 3, 7, 11, 0, 1.5].map((n) => rules.select(n))).toEqual([
    'one',
    'two',
    'few',
    'many',
    'other',
    'other',
    'other',
  ]);
});
