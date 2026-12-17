import { createTranslator } from '../i18n/engine';
import {
  formatDate,
  formatEntryNumber,
  formatLocaleTag,
  formatNumber,
} from '../i18n/format';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import {
  exerciseSearchScore,
  prepareExerciseQuery,
  searchEquipment,
} from '../i18n/search/engine';
import aliases from '../i18n/search/ca';

it('selects Catalan from Catalan device tags without replacing an explicit Spanish choice', () => {
  expect(resolveLocale('system', ['ca-ES', 'es-ES'])).toBe('ca');
  expect(resolveLocale('system', ['ca-AD', 'fr-FR'])).toBe('ca');
  expect(resolveLocale('system', ['ca-ES-valencia', 'es-ES'])).toBe('ca');
  expect(resolveLocale('es', ['ca-ES'])).toBe('es');
  expect(localeRegistry.ca).toMatchObject({
    direction: 'ltr',
    released: false,
  });
  expect(formatLocaleTag('ca')).toBe('ca-ES');
});

it('formats editable Catalan numbers, dates and noun forms', () => {
  expect(formatEntryNumber('ca', '62.5')).toBe('62,5');
  expect(formatEntryNumber('ca', '62,5')).toBe('62,5');
  expect(formatNumber('ca', 12345.6)).toBe('12.345,6');
  expect(
    formatDate('ca', Date.UTC(2026, 11, 16, 12), {
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }),
  ).toBe('16 de desembre');
  const t = createTranslator('ca');
  expect(t('home.exercises', { count: 1 })).toBe('1 exercici');
  expect(t('home.exercises', { count: 2 })).toBe('2 exercicis');
  expect(t('home.exercises', { count: 1000000 })).toMatch(/ exercicis$/);
});

it('finds Catalan labels without a middle dot and fills an old UI only on exact matches', () => {
  const score = (query: string, locale: 'ca' | 'en') =>
    exerciseSearchScore(
      'parallel-bar-dip',
      prepareExerciseQuery(query),
      locale,
    );
  expect(score('fons en barres paral·leles', 'ca')).toBeGreaterThanOrEqual(
    1000,
  );
  expect(score('fons en barres paralleles', 'ca')).toBeGreaterThanOrEqual(1000);
  expect(score('fons en barres paralleles', 'en')).toBe(1);
  expect(
    searchEquipment(aliases.equipment['vertical-leg-press-machine'][1]).map(
      (item) => item.id,
    ),
  ).toContain('vertical-leg-press-machine');
});
