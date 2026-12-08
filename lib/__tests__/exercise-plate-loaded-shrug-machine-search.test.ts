import { searchLocalizedExercises } from '../i18n/catalog';
import { catalogs } from '../i18n/messages';
import { localeRegistry, type AppLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';

const first = (query: string, locale: AppLocale = 'en') =>
  searchLocalizedExercises({ query }, locale)[0]?.id;

it('finds the plate-loaded shrug in every locale without redirecting nearby exercises', () => {
  const id = 'plate-loaded-shrug-machine';
  for (const locale of Object.keys(localeRegistry) as AppLocale[]) {
    const title =
      catalogs[locale]['catalog.exercise.plate-loaded-shrug-machine'];
    expect(title).toBeTruthy();
    for (const query of [title, ...searchAliases[locale].exercise[id]]) {
      expect({ locale, query, result: first(query, locale) }).toEqual({
        locale,
        query,
        result: id,
      });
    }
  }
  expect(first('dumbbell shrug')).toBe('dumbbell-shrug');
  expect(first('farmer’s carry')).toBe('farmers-carry');
  expect(first('leg press calf raise')).toBe('leg-press-calf-raise');
});
