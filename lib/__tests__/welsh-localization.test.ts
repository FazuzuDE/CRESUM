import { formatWelshDateFallback } from '../i18n/welsh-formats';
import { searchAliases } from '../i18n/search/aliases';
import { searchLocalizedExercises } from '../i18n/catalog';
import { catalogs } from '../i18n/messages';
import {
  localeRegistry,
  resolveLocale,
  type AppLocale,
} from '../i18n/registry';
import {
  formatLocaleTag,
  formatNumber,
  formatEntryNumber,
  formatDate,
} from '../i18n/format';
import { createTranslator } from '../i18n/engine';
const locale = 'cy' as AppLocale;
it('resolves Welsh Latin tags and preserves the Divehi preview opt-in', () => {
  expect(resolveLocale('system', ['cy-GB'])).toBe('cy');
  expect(resolveLocale('system', ['cy-Latn-GB'])).toBe('cy');
  expect(resolveLocale('system', ['cy-Cyrl-GB', 'en'])).toBe('en');
  expect(resolveLocale('system', ['dv-MV', 'cy-GB'])).toBe('cy');
  expect(localeRegistry[locale]).toMatchObject({
    nativeName: 'Cymraeg',
    direction: 'ltr',
    released: false,
  });
  expect(formatLocaleTag(locale)).toBe('cy-GB');
  expect(formatNumber(locale, 1234.5)).toBe('1,234.5');
  expect(formatEntryNumber(locale, '12.50')).toBe('12.50');
  expect(Object.keys(catalogs[locale]).sort()).toEqual(
    Object.keys(catalogs.en).sort(),
  );
});
it('selects all Welsh CLDR cardinal categories for integers and fractions', () => {
  const t = createTranslator(locale, {
    'common.setCount': {
      zero: 'zero {{count}}',
      one: 'one {{count}}',
      two: 'two {{count}}',
      few: 'few {{count}}',
      many: 'many {{count}}',
      other: 'other {{count}}',
    },
  });
  for (const [n, category] of [
    [0, 'zero'],
    [1, 'one'],
    [2, 'two'],
    [3, 'few'],
    [6, 'many'],
    [4, 'other'],
    [5, 'other'],
    [7, 'other'],
    [1.5, 'other'],
    [12, 'other'],
  ] as const) {
    expect(t('common.setCount', { count: n })).toBe(category + ' ' + n);
  }
  expect(
    formatDate(locale, Date.UTC(2026, 1, 7, 12), {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
  ).toContain('Chwefror');
});

it('uses actual Welsh calendar words including under an English-only date runtime', () => {
  const date = new Date(Date.UTC(2026, 1, 7, 12));
  expect(
    formatDate(locale, date.getTime(), { dateStyle: 'full', timeZone: 'UTC' }),
  ).toContain('Dydd Sadwrn, 7 Chwefror 2026');
  expect(
    formatWelshDateFallback(date, { dateStyle: 'full', timeZone: 'UTC' }),
  ).toBe('Dydd Sadwrn, 7 Chwefror 2026');
  expect(
    formatWelshDateFallback(date, { dateStyle: 'short', timeZone: 'UTC' }),
  ).toBe('07/02/26');
  expect(
    formatWelshDateFallback(date, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'UTC',
    }),
  ).toBe('12:00 PM');
});

it('finds every Welsh exercise alias in another UI', () => {
  for (const [id, aliases] of Object.entries(searchAliases.cy.exercise)) {
    const expected = id === 'kettlebell-goblet-squat' ? 'goblet-squat' : id;
    for (const alias of aliases)
      expect(
        searchLocalizedExercises({ query: alias }, 'de').map((x) => x.id),
      ).toContain(expected);
  }
  expect(Object.keys(searchAliases.cy.equipment)).toHaveLength(77);
  expect(Object.keys(searchAliases.cy.muscle)).toHaveLength(17);
});

it('keeps German bench press matching and supports full Welsh search', () => {
  const german = searchLocalizedExercises({ query: 'Bankdrücken' }, 'de');
  expect(german.map((x) => x.id)).toContain('barbell-bench-press');
  const query = 'gwasg fainc fflat gyda bar pwysau';
  expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(
    'barbell-bench-press',
  );
  expect(searchLocalizedExercises({ query }, 'de').map((x) => x.id)).toContain(
    'barbell-bench-press',
  );
});
