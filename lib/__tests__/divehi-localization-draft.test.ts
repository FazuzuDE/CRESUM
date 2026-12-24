import {
  acceptsDivehiDeviceTag,
  divehiCardinal,
  divehiDirection,
  formatDivehiNumber,
  formatDivehiDate,
} from '../i18n/divehi-formats';
import { logicalIcon, textDirectionStyle } from '../i18n/direction';
import { normalizeDecimalInput, normalizeInputDigits } from '../i18n/format';
import { normalizeSearch } from '../i18n/search/engine';

it('recognizes dv and the Thaana device locale without claiming other scripts', () => {
  for (const tag of ['dv', 'dv-MV', 'dv-Thaa-MV'])
    expect(acceptsDivehiDeviceTag(tag)).toBe(true);
  for (const tag of ['dv-Latn-MV', 'en-MV', 'ar-MV'])
    expect(acceptsDivehiDeviceTag(tag)).toBe(false);
  expect(textDirectionStyle(divehiDirection)).toMatchObject({
    direction: 'ltr',
    writingDirection: 'rtl',
    textAlign: 'right',
    letterSpacing: 0,
  });
  expect(logicalIcon('chevron-back', divehiDirection)).toBe('chevron-forward');
});

it('formats Latin decimal digits and handles Arabic-Indic keyboard digits', () => {
  expect(formatDivehiNumber(1234.5)).toBe('1,234.5');
  expect(normalizeDecimalInput('12.50')).toBe('12.50');
  expect(normalizeDecimalInput('١٢٫٥٠')).toBe('12.50');
  expect(normalizeInputDigits('١٢')).toBe('12');
  expect(normalizeDecimalInput('1,234.50')).toBeNull();
  expect(divehiCardinal(-1)).toBe('one');
  expect(divehiCardinal(0)).toBe('other');
  expect(divehiCardinal(1.1)).toBe('other');
});

it('preserves Thaana vowel marks in mixed-script search', () => {
  const text = 'ދިވެހިބަސް CRESUM 12.5';
  const normalized = normalizeSearch(text);
  expect(normalized).toContain('ދިވެހިބަސް');
  expect(normalized).toContain('cresum');
  expect(normalized).toContain('12 5');
  expect(normalizeSearch(text.normalize('NFD'))).toBe(normalized);
});

it('uses sourced Gregorian month and weekday names in reduced ICU', () => {
  const epoch = Date.UTC(2026, 11, 23, 12, 30);
  const text = formatDivehiDate(epoch, { dateStyle: 'full', timeZone: 'UTC' });
  expect(text).toContain('ޑިސެމްބަރު');
  expect(text).toContain('ބުދަ');
  expect(text).toContain('2026');
  expect(
    formatDivehiDate(epoch, {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
    }),
  ).toBe('12:30');
});
