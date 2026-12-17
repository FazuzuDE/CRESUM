import { createTranslator } from '../i18n/engine';
import { formatDate, formatEntryNumber, formatLocaleTag } from '../i18n/format';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import aliases from '../i18n/search/ga';
import {
  exerciseSearchScore,
  prepareExerciseQuery,
  searchEquipment,
} from '../i18n/search/engine';

it('selects Gaeilge only from an Irish language tag or an explicit preference', () => {
  expect(resolveLocale('system', ['ga-IE', 'en-IE'])).toBe('ga');
  expect(resolveLocale('system', ['ga-Latn-IE', 'en-IE'])).toBe('ga');
  expect(resolveLocale('system', ['en-IE'])).toBe('en');
  expect(resolveLocale('en', ['ga-IE'])).toBe('en');
  expect(resolveLocale('ga', ['en-IE'])).toBe('ga');
  expect(localeRegistry.ga).toMatchObject({
    nativeName: 'Gaeilge',
    direction: 'ltr',
    released: false,
  });
  expect(formatLocaleTag('ga')).toBe('ga-IE');
});

it('formats a real December heading and keeps decimal entry editable', () => {
  expect(formatEntryNumber('ga', '12.5')).toBe('12.5');
  expect(
    formatDate('ga', Date.UTC(2026, 11, 17, 12), {
      month: 'long',
      timeZone: 'UTC',
    }),
  ).toBe('Nollaig');
  const t = createTranslator('ga');
  expect(
    [1, 2, 3, 7, 11].map((count) => t('common.setCount', { count })),
  ).toEqual(['1 tacar', '2 thacar', '3 thacar', '7 dtacar', '11 tacar']);
});

it('finds Gaelic exercise and equipment aliases with or without accents', () => {
  expect(searchEquipment('zzqxqaae', 'ga')).toEqual([]);
  const score = (query: string) =>
    exerciseSearchScore(
      'vertical-leg-press',
      prepareExerciseQuery(query),
      'ga',
    );
  const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');
  for (const term of aliases.exercise['vertical-leg-press']) {
    expect(score(term)).toBeGreaterThanOrEqual(1000);
    expect(score(fold(term))).toBeGreaterThanOrEqual(1000);
  }
  for (const term of aliases.equipment['vertical-leg-press-machine']) {
    expect(searchEquipment(term, 'ga').map(({ id }) => id)).toContain(
      'vertical-leg-press-machine',
    );
    expect(searchEquipment(fold(term), 'ga').map(({ id }) => id)).toContain(
      'vertical-leg-press-machine',
    );
  }
});

it('adds an exact Gaelic hit without adding Irish fuzzy tokens to older languages', () => {
  const full = 'preas ingearach agus tú sínte';
  const id = 'vertical-leg-press';
  const score = (query: string, locale: 'ga' | 'de') =>
    exerciseSearchScore(id, prepareExerciseQuery(query), locale);
  expect(score(full, 'ga')).toBeGreaterThanOrEqual(1000);
  expect(score(full, 'de')).toBe(1);
  expect(score('preas ingearach agus tú sín', 'de')).toBe(0);
});

it('finds an exact Irish attachment alias without adding fuzzy legacy matches', () => {
  const alias = aliases.equipment.rope[0];
  expect(searchEquipment(alias).map(({ id }) => id)).toContain('rope');
  expect(searchEquipment(alias, 'de').map(({ id }) => id)).toContain('rope');
  expect(
    searchEquipment(alias.slice(0, -2), 'de').map(({ id }) => id),
  ).not.toContain('rope');
});
