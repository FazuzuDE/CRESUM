// Copy to lib/__tests__/ along with i18n/kazakh-formats.ts during integration.
import {
  formatKazakhDateFallback,
  formatKazakhNumberFallback,
  needsKazakhDateFallback,
  needsKazakhNumberFallback,
} from '../i18n/kazakh-formats';

it('formats Kazakh numbers with grouped thousands, decimal comma and app units', () => {
  expect(formatKazakhNumberFallback(1234.5)).toBe('1\u00a0234,5');
  expect(formatKazakhNumberFallback(12345.6)).toBe('12\u00a0345,6');
  expect(
    formatKazakhNumberFallback(-12.054, { maximumFractionDigits: 2 }),
  ).toBe('-12,05');
  expect(formatKazakhNumberFallback(12345.6, { useGrouping: false })).toBe(
    '12345,6',
  );
  expect(
    formatKazakhNumberFallback(0.125, {
      style: 'percent',
      maximumFractionDigits: 1,
    }),
  ).toBe('12,5%');
  expect(
    formatKazakhNumberFallback(2.5, {
      style: 'unit',
      unit: 'mile',
      unitDisplay: 'narrow',
    }),
  ).toBe('2,5 миль');
  expect(
    formatKazakhNumberFallback(300, { style: 'unit', unit: 'meter' }),
  ).toBe('300 м');
  expect(
    formatKazakhNumberFallback(3, {
      style: 'unit',
      unit: 'minute',
      unitDisplay: 'long',
    }),
  ).toBe('3 минут');
  expect(formatKazakhNumberFallback(5, { style: 'unit', unit: 'second' })).toBe(
    '5 с',
  );
});

it('formats the calendar and progress timestamps using Kazakh date patterns', () => {
  const date = new Date(Date.UTC(2026, 11, 15, 23, 5, 7));
  const options = { timeZone: 'Asia/Almaty' };
  const display = (fields: Intl.DateTimeFormatOptions) =>
    formatKazakhDateFallback(date, { ...options, ...fields });
  expect(display({ month: 'long' })).toBe('Желтоқсан');
  expect(display({ day: 'numeric', month: 'long' })).toBe('16 желтоқсан');
  expect(display({ month: 'long', year: 'numeric' })).toBe('2026 ж. желтоқсан');
  expect(display({ weekday: 'short' })).toBe('ср');
  expect(display({ dateStyle: 'full' })).toBe('2026 ж. 16 желтоқсан, сәрсенбі');
  expect(display({ dateStyle: 'medium', timeStyle: 'short' })).toBe(
    '2026 ж. 16 жел., 04:05',
  );
  expect(
    display({
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
    }),
  ).toBe('16.12.2026, 4:05:07');
  expect(display({})).toBe('16.12.2026');
  expect(
    formatKazakhDateFallback(new Date(Date.UTC(2026, 1, 3)), {
      day: 'numeric',
      month: 'numeric',
      timeZone: 'UTC',
    }),
  ).toBe('03.02');
  expect(
    formatKazakhDateFallback(new Date(Date.UTC(2026, 1, 3, 7, 5)), {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    }),
  ).toBe('2026 ж. 03 ақп., 07:05');
});

it('detects incorrect root formatting even when the runtime advertises kk-KZ', () => {
  const numberFormat = Intl.NumberFormat;
  const dateTimeFormat = Intl.DateTimeFormat;
  const numbers = jest
    .spyOn(Intl, 'NumberFormat')
    .mockImplementation(
      (locale, options) =>
        new numberFormat(locale === 'kk-KZ' ? 'en-US' : locale, options),
    );
  const dates = jest
    .spyOn(Intl, 'DateTimeFormat')
    .mockImplementation(
      (locale, options) =>
        new dateTimeFormat(locale === 'kk-KZ' ? 'en-US' : locale, options),
    );
  try {
    expect(needsKazakhNumberFallback()).toBe(true);
    expect(needsKazakhDateFallback()).toBe(true);
  } finally {
    numbers.mockRestore();
    dates.mockRestore();
  }
});

it('uses only the 1 and other Kazakh cardinal plural categories', () => {
  const rules = new Intl.PluralRules('kk-KZ');
  expect([0, 1, 2, 11, 21, 1.2].map((n) => rules.select(n))).toEqual([
    'other',
    'one',
    'other',
    'other',
    'other',
    'other',
  ]);
});
