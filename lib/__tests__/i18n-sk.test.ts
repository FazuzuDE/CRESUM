import { exerciseLibrary } from '../exercise-library';
import { catalogLabel, searchLocalizedExercises } from '../i18n/catalog';
import { formatEntryNumber, formatLocaleTag } from '../i18n/format';
import { resolveLocale, localeRegistry } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';
import { normalizeSearch } from '../i18n/search/engine';

it('selects Slovak for sk-SK while honoring manual preference and other locales', () => {
  expect(resolveLocale('system', ['sk-SK', 'de-DE'])).toBe('sk');
  expect(resolveLocale('system', ['SK-sk'])).toBe('sk');
  expect(resolveLocale('de', ['sk-SK'])).toBe('de');
  expect(resolveLocale('system', ['cs-CZ', 'sk-SK'])).toBe('cs');
  expect(resolveLocale('system', ['hr-HR', 'sk-SK'])).toBe('hr');
  expect(formatLocaleTag('sk')).toBe('sk-SK');
  expect(localeRegistry.sk).toMatchObject({
    nativeName: 'Slovenčina',
    direction: 'ltr',
    released: false,
  });
});

it.each(['62.5', '62,5'])('shows %s as a Slovak number', (raw) => {
  expect(formatEntryNumber('sk', raw)).toBe('62,5');
});

it('ranks each Slovak exercise first by display name and aliases, with and without diacritics', () => {
  const failures: string[] = [];
  for (const { id, name } of exerciseLibrary) {
    for (const alias of [
      catalogLabel('sk', 'exercise', id, name),
      ...searchAliases.sk.exercise[id],
    ]) {
      for (const query of new Set([alias, normalizeSearch(alias)])) {
        const first = searchLocalizedExercises({ query }, 'sk', true)[0]?.id;
        if (first !== id) failures.push(`${query}: ${first} instead of ${id}`);
      }
    }
  }
  expect(failures).toEqual([]);
}, 60000);

it.each([
  ['rotácia trupu na stroji', 'rotary-torso'],
  ['rotacia trupu na stroji', 'rotary-torso'],
  ['chrbtove extenzie na stroji', 'machine-seated-back-extension'],
  [
    'obrátené hyperextenzie na stroji s valcom',
    'roller-reverse-hyperextension',
  ],
  ['drepy bez závažia', 'bodyweight-squat'],
  ['výpady dozadu s činkami', 'dumbbell-reverse-lunge'],
  ['zakopávanie jednou nohou v sede', 'single-leg-seated-leg-curl'],
])('ranks ambiguous query %s as %s in the grouped library', (query, id) => {
  expect(searchLocalizedExercises({ query }, 'sk')[0]?.id).toBe(id);
});
