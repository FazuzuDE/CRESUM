import { searchLocalizedExercises } from '../i18n/catalog';
import { createTranslator } from '../i18n/engine';
import { formatEntryNumber, formatLocaleTag } from '../i18n/format';
import { resolveLocale } from '../i18n/registry';
import slovenianAliases from '../i18n/search/sl';

it('selects Slovenian by system tag while respecting locale order and explicit choice', () => {
  expect(resolveLocale('system', ['sl-SI', 'sk-SK'])).toBe('sl');
  expect(resolveLocale('system', ['sl-AT', 'de-AT'])).toBe('sl');
  expect(resolveLocale('system', ['sk-SK', 'sl-SI'])).toBe('sk');
  expect(resolveLocale('sk', ['sl-SI'])).toBe('sk');
});

it('formats decimal input and distinguishes the four Slovenian plural forms', () => {
  expect(formatEntryNumber('sl', '62.5')).toBe('62,5');
  expect(formatEntryNumber('sl', '62,5')).toBe('62,5');
  const rules = new Intl.PluralRules(formatLocaleTag('sl'));
  const t = createTranslator('sl');
  for (const [count, category, label] of [
    [1, 'one', '1 vaja'],
    [2, 'two', '2 vaji'],
    [3, 'few', '3 vaje'],
    [22, 'other', '22 vaj'],
    [102, 'two', '102 vaji'],
  ] as const) {
    expect(rules.select(count)).toBe(category);
    expect(t('library.count', { count })).toBe(label);
  }
});

it.each([
  ['počep', 'bodyweight-squat'],
  ['počepi', 'bodyweight-squat'],
  ['pocepi', 'bodyweight-squat'],
  ['pocepe', 'bodyweight-squat'],
  ['bolgarski pocepi', 'bulgarian-split-squat'],
  ['potisk s palico na ravni klopi', 'barbell-bench-press'],
  ['posevni potisk s palico', 'incline-barbell-bench-press'],
  ['potisk za prsi na negativnem naklonu', 'plate-loaded-decline-chest-press'],
  ['obratni trebusnjaki', 'bodyweight-floor-reverse-crunch'],
  ['ghd', 'glute-ham-raise'],
])('ranks %s first in Slovenian search', (query, id) => {
  expect(searchLocalizedExercises({ query }, 'sl')[0]?.id).toBe(id);
});

it('ranks every curated name and its accentless form for the correct exercise', () => {
  const failures: string[] = [];
  for (const [id, aliases] of Object.entries(slovenianAliases.exercise)) {
    for (const alias of aliases) {
      for (const query of new Set([
        alias,
        alias.normalize('NFD').replace(/\p{M}/gu, ''),
      ])) {
        const first = searchLocalizedExercises({ query }, 'sl', true)[0]?.id;
        if (first !== id) failures.push(`${query}: ${first} instead of ${id}`);
      }
    }
  }
  expect(failures).toEqual([]);
});
