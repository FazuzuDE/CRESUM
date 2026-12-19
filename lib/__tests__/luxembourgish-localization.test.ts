import { searchLocalizedExercises } from '../i18n/catalog';
import { createTranslator } from '../i18n/engine';
import { formatDate, formatLocaleTag, formatNumber } from '../i18n/format';
import {
  formatLuxembourgishDateFallback,
  formatLuxembourgishNumberFallback,
} from '../i18n/luxembourgish-formats';
import { isAppLocale, resolveLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';
import { searchEquipment } from '../i18n/search/engine';

it('selects Luxembourgish without replacing French or German preferences', () => {
  for (const tag of ['lb', 'lb-LU', 'lb-Latn-LU'])
    expect(resolveLocale('system', [tag, 'fr-LU'])).toBe('lb');
  expect(resolveLocale('system', ['fr-LU', 'lb-LU'])).toBe('fr');
  expect(resolveLocale('system', ['de-LU', 'lb-LU'])).toBe('de');
  expect(resolveLocale('de', ['lb-LU'])).toBe('de');
  expect(isAppLocale('lb')).toBe(true);
});

it('formats Luxembourgish units, calendar and plural distinctions', () => {
  const t = createTranslator('lb', {
    'history.completedSets': {
      one: 'LB_ONE {{count, number}}',
      other: 'LB_OTHER {{count, number}}',
    },
  });
  expect(t('history.completedSets', { count: 1 })).toBe('LB_ONE 1');
  for (const count of [0, 2, 14])
    expect(t('history.completedSets', { count })).toBe(`LB_OTHER ${count}`);
  expect(formatLocaleTag('lb')).toBe('lb-LU');
  expect(formatNumber('lb', 12345.6)).toBe('12.345,6');
  expect(
    formatDate('lb', Date.UTC(2026, 11, 19, 12), {
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }),
  ).toBe('19. Dezember');
  // Unlike December, May detects an accidental German Intl fallback.
  expect(
    formatDate('lb', Date.UTC(2026, 4, 19, 12), {
      month: 'long',
      timeZone: 'UTC',
    }),
  ).toBe('Mee');
});

it('covers every Luxembourgish search catalog group', () => {
  const { exercise, equipment, muscle } = searchAliases.lb;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  expect(exercise['cable-rope-face-pull']).toHaveLength(8);
  expect(exercise['machine-hack-squat']).toHaveLength(3);
});

it('ranks Luxembourgish exercise variants and keeps local equipment search scoped', () => {
  for (const [query, id] of [
    ['Seel a Richtung Gesiicht zéien', 'cable-rope-face-pull'],
    ['Rudderen op enger Säit mat Kuerzhantel', 'one-arm-dumbbell-row'],
    ['Knéihiewen um Stäipgerät', 'captains-chair-knee-raise'],
    ['Knéihiewen un der Klimmzuchstaang', 'hanging-knee-raise'],
  ]) {
    expect(searchLocalizedExercises({ query }, 'lb')[0]?.id).toBe(id);
  }
  expect(
    searchEquipment('Foussmanschett fir de Kabelzuch', 'lb').map(
      ({ id }) => id,
    ),
  ).toContain('ankle-strap');
  expect(
    searchEquipment('Foussmanschett fir de Kabelzuch', 'en').map(
      ({ id }) => id,
    ),
  ).toContain('ankle-strap');
  // Exact aliases are shared; partial Luxembourgish matches stay local.
  expect(
    searchEquipment('Foussmanschett fir de Kabel', 'lb').map(({ id }) => id),
  ).toContain('ankle-strap');
  expect(
    searchEquipment('Foussmanschett fir de Kabel', 'en').map(({ id }) => id),
  ).not.toContain('ankle-strap');
});

it('keeps decimal input and Gregorian dates when device Intl omits Luxembourgish', () => {
  const date = new Date(Date.UTC(2026, 4, 19, 10, 20, 30));
  expect(formatLuxembourgishNumberFallback(12345.6)).toBe('12.345,6');
  expect(formatLuxembourgishNumberFallback(12.5)).toBe('12,5');
  expect(
    formatLuxembourgishDateFallback(date, {
      dateStyle: 'full',
      timeZone: 'UTC',
    }),
  ).toBe('Dënschdeg, 19. Mee 2026');
  expect(
    formatLuxembourgishDateFallback(date, {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Europe/Luxembourg',
    }),
  ).toBe('19. Mee 2026 12:20');
  expect(
    formatLuxembourgishDateFallback(date, {
      dateStyle: 'short',
      timeZone: 'UTC',
    }),
  ).toBe('19.05.26');
  const numberSupport = jest
    .spyOn(Intl.NumberFormat, 'supportedLocalesOf')
    .mockReturnValue([]);
  const dateSupport = jest
    .spyOn(Intl.DateTimeFormat, 'supportedLocalesOf')
    .mockReturnValue([]);
  try {
    expect(formatNumber('lb', 12.5)).toBe('12,5');
    expect(
      formatDate('lb', date.getTime(), { month: 'long', timeZone: 'UTC' }),
    ).toBe('Mee');
  } finally {
    numberSupport.mockRestore();
    dateSupport.mockRestore();
  }
});
