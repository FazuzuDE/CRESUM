import { searchLocalizedExercises } from '../i18n/catalog';
import {
  formatDate,
  formatEntryNumber,
  formatLocaleTag,
  formatNumber,
} from '../i18n/format';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';
import { searchEquipment } from '../i18n/search/engine';

it('selects Iranian Persian without substituting it for Afghan Dari', () => {
  for (const tag of ['fa', 'fa-IR', 'fa-Arab-IR'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('fa');
  for (const tag of ['fa-AF', 'fa-Arab-AF', 'prs-AF', 'fa-Latn-IR'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('en');
  expect(resolveLocale('fa', ['en-GB'])).toBe('fa');
  expect(localeRegistry.fa.direction).toBe('rtl');
});

it('formats Persian digits and Gregorian dates and accepts both keyboards', () => {
  expect(formatLocaleTag('fa')).toBe('fa-IR');
  expect(formatNumber('fa', 12345.6)).toBe('۱۲٬۳۴۵٫۶');
  expect(formatEntryNumber('fa', '12.5')).toBe('12٫5');
  expect(formatEntryNumber('fa', '۱۲٫۵')).toBe('12٫5');
  expect(
    formatDate('fa', Date.UTC(2026, 11, 19, 12), {
      dateStyle: 'medium',
      timeZone: 'UTC',
    }),
  ).toMatch(/۲۰۲۶/);
});

it('covers every Persian catalog search group', () => {
  const { exercise, equipment, muscle } = searchAliases.fa;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  expect(exercise['cable-rope-face-pull']).toHaveLength(8);
  expect(exercise['machine-hack-squat']).toHaveLength(3);
});

it.each([
  'لت سیم‌کش دست باز',
  'لت سیم کش دست باز',
  'لت سیمکش دست باز',
  'لت سيم‌كش دست باز',
])('ranks the wide-grip lat pulldown first for %s', (query) => {
  const id = 'lat-pulldown-wide-pronated-bar';
  expect(searchLocalizedExercises({ query }, 'fa')[0]?.id).toBe(id);
  expect(
    searchLocalizedExercises({ query }, 'en').map((item) => item.id),
  ).toContain(id);
});

it('finds exact Persian equipment names from any UI, with fuzzy matching only in Persian', () => {
  const ids = (q: string, locale: 'fa' | 'en') =>
    searchEquipment(q, locale).map(({ id }) => id);
  expect(ids('کتل بل', 'fa')).toContain('kettlebell');
  expect(ids('کتل بل', 'en')).toContain('kettlebell');
  expect(ids('دسته طنابی سیم', 'fa')).toContain('rope');
  expect(ids('دسته طنابی سیم', 'en')).not.toContain('rope');
});
