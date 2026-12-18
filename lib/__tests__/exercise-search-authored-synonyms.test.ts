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
