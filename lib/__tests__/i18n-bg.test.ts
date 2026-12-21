import { exerciseLibrary } from '../exercise-library';
import { catalogLabel, searchLocalizedExercises } from '../i18n/catalog';
import { formatEntryNumber, formatLocaleTag } from '../i18n/format';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';
import { normalizeSearch } from '../i18n/search/engine';

it('selects Bulgarian for bg-BG and does not infer a neighboring language', () => {
  expect(resolveLocale('system', ['bg-BG'])).toBe('bg');
  expect(resolveLocale('system', ['mk-MK', 'de-DE'])).toBe('mk');
  expect(resolveLocale('system', ['mk-Latn-MK', 'de-DE'])).toBe('de');
  expect(resolveLocale('system', ['cnr-ME', 'de-DE'])).toBe('de');
  expect(resolveLocale('de', ['bg-BG'])).toBe('de');
  expect(formatLocaleTag('bg')).toBe('bg-BG');
  expect(localeRegistry.bg).toMatchObject({
    nativeName: 'Български',
    direction: 'ltr',
    released: false,
  });
});

it.each(['62.5', '62,5'])('shows %s as a Bulgarian number', (raw) => {
  expect(formatEntryNumber('bg', raw)).toBe('62,5');
});

it('ranks every Bulgarian exercise first by its title and exact aliases', () => {
  const failures: string[] = [];
  for (const { id, name } of exerciseLibrary) {
    for (const alias of [
      catalogLabel('bg', 'exercise', id, name),
      ...searchAliases.bg.exercise[id],
    ]) {
      for (const query of new Set([alias, normalizeSearch(alias)])) {
        const first = searchLocalizedExercises({ query }, 'bg', true)[0]?.id;
        if (first !== id) failures.push(`${query}: ${first} instead of ${id}`);
      }
    }
  }
  expect(failures).toEqual([]);
}, 60000);

it.each([
  ['мъртва тяга', 'barbell-deadlift'],
  ['martva tyaga', 'barbell-deadlift'],
  ['mrtva tyaga', 'barbell-deadlift'],
  ['клек с щанга', 'barbell-back-squat'],
  ['klek s shtanga', 'barbell-back-squat'],
  ['klek s shchanga', 'barbell-back-squat'],
  ['гребане с щанга', 'barbell-bent-over-row'],
  ['grebane s shtanga', 'barbell-bent-over-row'],
  ['grebane s shchanga', 'barbell-bent-over-row'],
  ['ротари торсо', 'rotary-torso'],
  ['седяща гръбна екстензия на машина', 'machine-seated-back-extension'],
  ['обратна хиперекстензия с валяк', 'roller-reverse-hyperextension'],
  ['обратни коремни преси', 'bodyweight-floor-reverse-crunch'],
  ['GHD сгъване за задно бедро', 'glute-ham-raise'],
])('ranks grouped Bulgarian query %s as %s', (query, id) => {
  expect(searchLocalizedExercises({ query }, 'bg')[0]?.id).toBe(id);
});
