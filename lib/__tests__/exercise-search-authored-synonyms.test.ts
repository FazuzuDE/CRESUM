import { exerciseLibrary } from '../exercise-library';
import { searchLocalizedExercises } from '../i18n/catalog';
import { catalogs } from '../i18n/messages';
import { localeRegistry, type AppLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';

const ids = (query: string, locale: AppLocale) =>
  searchLocalizedExercises({ query }, locale).map((record) => record.id);

it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds every authored %s synonym in another UI language',
  (locale) => {
    for (const exercise of exerciseLibrary) {
      const expected =
        exercise.id === 'kettlebell-goblet-squat'
          ? 'goblet-squat'
          : exercise.id;
      for (const alias of searchAliases[locale].exercise[exercise.id])
        expect(ids(alias, 'de')).toContain(expected);
      const name = (catalogs[locale] as Record<string, unknown>)[
        `catalog.exercise.${exercise.id}`
      ] as string;
      expect(ids(name, 'fr')).toContain(expected);
    }
  },
);

// The whole-catalog same-locale projection joins the existing four verified
// locale shards. Full local/non-partitioned Jest still checks every locale.
const libraryCardId = (id: string) =>
  id === 'kettlebell-goblet-squat' ? 'goblet-squat' : id;
const expectedCatalog = [
  ...new Set(exerciseLibrary.map(({ id }) => libraryCardId(id))),
].sort();
it.each(Object.keys(localeRegistry) as AppLocale[])(
  'projects every %s catalog record to browse and search',
  (locale) => {
    expect(
      searchLocalizedExercises({}, locale)
        .map(({ id }) => id)
        .sort(),
    ).toEqual(expectedCatalog);
    for (const exercise of exerciseLibrary) {
      const id = libraryCardId(exercise.id);
      const alias = searchAliases[locale].exercise[exercise.id][0];
      expect(ids(alias, locale)).toContain(id);
    }
  },
);
