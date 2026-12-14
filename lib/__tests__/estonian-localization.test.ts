import { searchLocalizedExercises } from '../i18n/catalog';
import { formatDate, formatEntryNumber, formatLocaleTag } from '../i18n/format';
import { catalogs } from '../i18n/messages';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import aliases from '../i18n/search/et';
import {
  exerciseSearchScore,
  prepareExerciseQuery,
} from '../i18n/search/engine';

it('selects Eesti without replacing Finnish or a saved manual choice', () => {
  expect(resolveLocale('system', ['et-EE', 'fi-FI'])).toBe('et');
  expect(resolveLocale('system', ['fi-FI', 'et-EE'])).toBe('fi');
  expect(resolveLocale('de', ['et-EE', 'fi-FI'])).toBe('de');
  const nativeNames = Object.values(localeRegistry)
    .map((locale) => locale.nativeName)
    .sort((a, b) => a.localeCompare(b, 'en'));
  const index = nativeNames.indexOf('Eesti');
  expect(nativeNames.slice(index - 1, index + 2)).toEqual([
    'Deutsch',
    'Eesti',
    'English',
  ]);
});

it('formats Estonian decimals, date and plural forms', () => {
  expect(formatLocaleTag('et')).toBe('et-EE');
  expect(formatEntryNumber('et', '12.5')).toBe('12,5');
  expect(formatEntryNumber('et', '12,5')).toBe('12,5');
  expect(
    formatDate('et', Date.UTC(2026, 11, 13), {
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }),
  ).toBe('13. detsember');
  expect(
    [0, 1, 2, 21, 1.2].map((n) => new Intl.PluralRules('et-EE').select(n)),
  ).toEqual(['other', 'one', 'other', 'other', 'other']);
});

it.each([
  ['kükk', 'bodyweight-squat'],
  ['kukk', 'bodyweight-squat'],
  ['kükid', 'bodyweight-squat'],
  ['lamades surumine', 'barbell-bench-press'],
  ['jõutõmme', 'barbell-deadlift'],
  ['joutomme', 'barbell-deadlift'],
  ['Rumeenia jõutõmme', 'barbell-romanian-deadlift'],
  ['Rumeenia jõutõmme hantlitega', 'dumbbell-romanian-deadlift'],
  ['ühe jalaga jõutõmme', 'single-leg-dumbbell-rdl'],
  ['pokaalkükk hantliga', 'goblet-squat'],
  ['pokaalkükk sangpommiga', 'goblet-squat'],
  ['tagurpidi krõnksud', 'bodyweight-floor-reverse-crunch'],
  ['GHD tagareiekõverdus', 'glute-ham-raise'],
])('ranks %s first for %s in Estonian', (query, id) => {
  expect(searchLocalizedExercises({ query }, 'et')[0]?.id).toBe(id);
});

it('preserves the separate kettlebell identity in exact-variant mode', () => {
  expect(
    searchLocalizedExercises({ query: 'pokaalkükk sangpommiga' }, 'et', true)[0]
      ?.id,
  ).toBe('kettlebell-goblet-squat');
});

it.each(
  (Object.keys(aliases.exercise) as (keyof typeof aliases.exercise)[]).map(
    (id) => [id] as const,
  ),
)('indexes every Estonian name and alias for %s', (id) => {
  for (const query of [
    catalogs.et[`catalog.exercise.${id}`],
    ...aliases.exercise[id],
  ]) {
    expect(
      exerciseSearchScore(id, prepareExerciseQuery(query), 'et'),
    ).toBeGreaterThanOrEqual(1000);
  }
});
