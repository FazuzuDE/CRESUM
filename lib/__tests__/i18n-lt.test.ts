import { searchLocalizedExercises } from '../i18n/catalog';
import { formatEntryNumber, formatLocaleTag } from '../i18n/format';
import { createTranslator } from '../i18n/engine';
import { resolveLocale } from '../i18n/registry';
import { normalizeSearch } from '../i18n/search/engine';

it('selects Lithuanian by system tag without changing an explicit manual preference', () => {
  expect(resolveLocale('system', ['lt-LT'])).toBe('lt');
  expect(resolveLocale('system', ['lt'])).toBe('lt');
  expect(resolveLocale('system', ['lv-LV', 'de-DE'])).toBe('lv');
  expect(resolveLocale('system', ['fo-FO', 'de-DE'])).toBe('fo');
  expect(resolveLocale('system', ['fo-Cyrl-FO', 'de-DE'])).toBe('de');
  expect(resolveLocale('de', ['lt-LT'])).toBe('de');
});

it('formats Lithuanian decimals and distinguishes the four cardinal plural categories', () => {
  expect(formatEntryNumber('lt', '62.5')).toBe('62,5');
  expect(formatEntryNumber('lt', '62,5')).toBe('62,5');
  const locale = formatLocaleTag('lt');
  const rules = new Intl.PluralRules(locale);
  const t = createTranslator('lt');
  for (const [count, category, expected] of [
    [1, 'one', '1 pratimas'],
    [2, 'few', '2 pratimai'],
    [11, 'other', '11 pratimų'],
    [21, 'one', '21 pratimas'],
    [22, 'few', '22 pratimai'],
    [111, 'other', '111 pratimų'],
    [1.2, 'many', '1,2 pratimo'],
  ] as const) {
    expect(rules.select(count)).toBe(category);
    expect(t('library.count', { count })).toBe(expected);
  }
});

it('keeps standalone and full Lithuanian month forms separate', () => {
  const locale = formatLocaleTag('lt');
  const date = new Date(Date.UTC(2026, 11, 13));
  const month = (includeDay: boolean) =>
    new Intl.DateTimeFormat(locale, {
      month: 'long',
      ...(includeDay ? { day: 'numeric' } : {}),
      timeZone: 'UTC',
    })
      .formatToParts(date)
      .find(({ type }) => type === 'month')?.value;
  expect(month(false)).toBe('gruodis');
  expect(month(true)).toBe('gruodžio');
});

it.each([
  [
    'Štangos spaudimas gulint',
    'Stangos spaudimas gulint',
    'barbell-bench-press',
  ],
  [
    'Pritūpimas su štanga ant pečių',
    'Pritupimas su stanga ant peciu',
    'barbell-back-squat',
  ],
  ['Mirties trauka', 'Mirties trauka', 'barbell-deadlift'],
  [
    'Rumuniška trauka su štanga',
    'Rumuniska trauka su stanga',
    'barbell-romanian-deadlift',
  ],
  [
    'Rumuniška mirties trauka viena koja su hanteliais',
    'Rumuniska mirties trauka viena koja su hanteliais',
    'single-leg-dumbbell-rdl',
  ],
])('ranks %s with or without Lithuanian accents', (accented, plain, id) => {
  expect(normalizeSearch(accented)).toBe(normalizeSearch(plain));
  for (const query of new Set([accented, plain]))
    expect(searchLocalizedExercises({ query }, 'lt')[0]?.id).toBe(id);
});
