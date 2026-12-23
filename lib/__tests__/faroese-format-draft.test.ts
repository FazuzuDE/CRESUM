import {
  formatFaroeseDateFallback,
  formatFaroeseNumberFallback,
} from '../i18n/faroese-formats';

const date = new Date(Date.UTC(2026, 11, 23, 17, 30));
const utc = { timeZone: 'UTC' } as const;

it('uses Faroese separators and retains exact decimal precision', () => {
  expect(formatFaroeseNumberFallback(12345.6)).toBe('12.345,6');
  expect(
    formatFaroeseNumberFallback(62.125, { maximumFractionDigits: 3 }),
  ).toBe('62,125');
});

it('formats Faroese full and abbreviated Gregorian dates and times', () => {
  expect(
    formatFaroeseDateFallback(date, {
      ...utc,
      dateStyle: 'full',
      timeStyle: 'short',
    }),
  ).toBe('mikudagur, 23. desember 2026 kl. 17:30');
  expect(formatFaroeseDateFallback(date, { ...utc, dateStyle: 'medium' })).toBe(
    '23.12.2026',
  );
  expect(formatFaroeseDateFallback(date, { ...utc, dateStyle: 'short' })).toBe(
    '23.12.26',
  );
  expect(formatFaroeseDateFallback(date, { ...utc, month: 'long' })).toBe(
    'desember',
  );
  expect(
    formatFaroeseDateFallback(date, { ...utc, month: 'short', day: 'numeric' }),
  ).toBe('23. des.');
});

it('preserves explicit timezone and 24-hour time', () => {
  expect(
    formatFaroeseDateFallback(date, {
      timeZone: 'Europe/Berlin',
      hour: '2-digit',
      minute: '2-digit',
    }),
  ).toBe('18:30');
});

it('uses padded numeric date and nonbreaking percent spacing', () => {
  expect(formatFaroeseDateFallback(new Date(Date.UTC(2026, 0, 2)), utc)).toBe(
    '02.01.2026',
  );
  expect(formatFaroeseNumberFallback(0.2, { style: 'percent' })).toBe(
    '20\u00a0%',
  );
});
