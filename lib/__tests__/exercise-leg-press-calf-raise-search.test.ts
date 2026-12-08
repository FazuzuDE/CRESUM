import { searchLocalizedExercises } from '../i18n/catalog';
import { catalogs } from '../i18n/messages';
import { localeRegistry, type AppLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';

const first = (query: string, locale: AppLocale = 'en') =>
  searchLocalizedExercises({ query }, locale)[0]?.id;

it('finds leg press calf raises in every locale without redirecting nearby exercises', () => {
  const id = 'leg-press-calf-raise';
  for (const locale of Object.keys(localeRegistry) as AppLocale[]) {
    const title = catalogs[locale]['catalog.exercise.leg-press-calf-raise'];
    expect(title).toBeTruthy();
    for (const query of [title, ...searchAliases[locale].exercise[id]]) {
      expect({ locale, query, result: first(query, locale) }).toEqual({
        locale,
        query,
        result: id,
      });
    }
  }
  expect(first('leg press')).toBe('leg-press');
  expect(first('donkey calf raise')).toBe('donkey-calf-raise-machine');
  expect(first('seated calf raise')).toBe('seated-calf-raise');
});
