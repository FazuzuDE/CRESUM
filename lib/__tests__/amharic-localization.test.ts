import { searchLocalizedExercises } from '../i18n/catalog';
import {
  formatDate,
  formatLocaleTag,
  formatNumber,
  normalizeDecimalInput,
} from '../i18n/format';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';
import { searchEquipment } from '../i18n/search/engine';

it('selects Ethiopic Amharic without changing script or writing direction', () => {
  for (const tag of ['am', 'am-ET', 'am-Ethi-ET'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('am');
  expect(resolveLocale('system', ['am-Latn-ET', 'en-GB'])).toBe('en');
  expect(localeRegistry.am).toMatchObject({
    nativeName: 'አማርኛ',
    direction: 'ltr',
  });
});

it('formats Latin decimal digits and Gregorian dates for Amharic', () => {
  expect(formatLocaleTag('am')).toBe('am-ET');
  expect(formatNumber('am', 12.5)).toBe('12.5');
  expect(normalizeDecimalInput('12.5')).toBe('12.5');
  expect(
    formatDate('am', Date.UTC(2026, 11, 20, 12), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }),
  ).toMatch(/ዲሴምበር/);
});

it('covers every Amharic search group, including accessories', () => {
  const { exercise, equipment, muscle } = searchAliases.am;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  expect(exercise['cable-rope-face-pull']).toHaveLength(8);
  expect(exercise['machine-hack-squat']).toHaveLength(3);
  expect(
    searchEquipment('ባለሶስት ማዕዘን የሮው መያዣ', 'am').map(({ id }) => id),
  ).toContain('v-handle');
});

it('ranks the vertical leg press with ordinary or Ethiopic wordspace', () => {
  const alias = 'ቨርቲካል ሌግ ፕሬስ';
  for (const query of [alias, alias.replaceAll(' ', '\u1361')]) {
    expect(searchLocalizedExercises({ query }, 'am')[0]?.id).toBe(
      'vertical-leg-press',
    );
  }
});
