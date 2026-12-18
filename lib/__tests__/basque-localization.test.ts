import {
  formatBasqueDateFallback,
  formatBasqueNumberFallback,
} from '../i18n/basque-formats';
import { searchLocalizedExercises } from '../i18n/catalog';
import { createTranslator } from '../i18n/engine';
import { formatLocaleTag, formatNumber } from '../i18n/format';
import { isAppLocale, resolveLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';
import { searchEquipment } from '../i18n/search/engine';

it('selects one Basque locale and respects explicit language settings', () => {
  for (const tag of ['eu', 'eu-ES', 'eu-FR', 'eu-Latn-ES'])
    expect(resolveLocale('system', [tag, 'de-DE'])).toBe('eu');
  expect(resolveLocale('system', ['eu-ES', 'es-ES'])).toBe('eu');
  expect(resolveLocale('system', ['eu-FR', 'fr-FR'])).toBe('eu');
  expect(resolveLocale('system', ['es-ES', 'eu-ES'])).toBe('es');
  expect(resolveLocale('system', ['fr-FR', 'eu-FR'])).toBe('fr');
  expect(resolveLocale('de', ['eu-ES'])).toBe('de');
  expect(isAppLocale('eu')).toBe(true);
});

it('formats Basque counts and numbers in the app translator', () => {
  const t = createTranslator('eu', {
    'history.completedSets': {
      one: 'EU_ONE {{count, number}}',
      other: 'EU_OTHER {{count, number}}',
    },
  });
  expect(t('history.completedSets', { count: 1 })).toBe('EU_ONE 1');
  for (const count of [0, 2, 14])
    expect(t('history.completedSets', { count })).toBe(`EU_OTHER ${count}`);
  expect(formatLocaleTag('eu')).toBe('eu-ES');
  expect(formatNumber('eu', 12345.6)).toBe('12.345,6');
});

it('covers every Basque search catalog group and the specialized minimums', () => {
  const { exercise, equipment, muscle } = searchAliases.eu;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  expect(exercise['cable-rope-face-pull']).toHaveLength(8);
  expect(exercise['machine-hack-squat']).toHaveLength(3);
  for (const id of [
    'standing-leg-curl',
    'glute-ham-raise',
    'vertical-leg-press',
    'seated-abdominal-crunch',
  ] as const)
    expect(exercise[id].length).toBeGreaterThanOrEqual(3);
  for (const id of ['rotary-torso', 'machine-seated-back-extension'] as const)
    expect(exercise[id].length).toBeGreaterThanOrEqual(5);
});

it('ranks authored Basque exercise searches first and returns named equipment', () => {
  for (const [query, id] of [
    ['sokaz tira lokietarantz', 'cable-rope-face-pull'],
    ['esku bakarreko mankuerna arraunketa', 'one-arm-dumbbell-row'],
    ['barruko arraunketa', 'indoor-rowing'],
    ['belaunak kapitain aulkian igo', 'captains-chair-knee-raise'],
  ]) {
    expect(searchLocalizedExercises({ query }, 'eu')[0]?.id).toBe(id);
  }
  expect(
    searchEquipment('orkatilako uhala kable loturarekin', 'eu').map(
      ({ id }) => id,
    ),
  ).toContain('ankle-strap');
  expect(
    searchEquipment('goiko polea duen dorre irekia', 'eu').map(({ id }) => id),
  ).toContain('open-high-pulley-tower');
});

it('keeps Basque date and number formats when the runtime omits its locale data', () => {
  const date = new Date(Date.UTC(2026, 11, 18, 19, 41));
  expect(formatBasqueNumberFallback(1234.5)).toBe('1.234,5');
  expect(formatBasqueNumberFallback(12345.6)).toBe('12.345,6');
  expect(
    formatBasqueDateFallback(date, { month: 'long', timeZone: 'UTC' }),
  ).toBe('abendua');
  expect(
    formatBasqueDateFallback(date, { dateStyle: 'full', timeZone: 'UTC' }),
  ).toBe('2026(e)ko abenduaren 18(a), ostirala');
  expect(
    formatBasqueDateFallback(date, {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'Europe/Berlin',
    }),
  ).toBe('20:41');
});
