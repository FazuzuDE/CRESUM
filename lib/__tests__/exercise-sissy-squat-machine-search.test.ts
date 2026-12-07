import { searchLocalizedExercises } from '../i18n/catalog';
import { catalogs } from '../i18n/messages';
import { localeRegistry, type AppLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';

const ids = (query: string, locale: AppLocale = 'en') =>
  searchLocalizedExercises({ query }, locale).map((record) => record.id);

it('finds sissy squat machine in all locales without redirecting nearby squat variants', () => {
  const id = 'sissy-squat-machine';
  for (const locale of Object.keys(localeRegistry) as AppLocale[]) {
    const title = catalogs[locale]['catalog.exercise.sissy-squat-machine'];
    expect(title).toBeTruthy();
    for (const query of [title, ...searchAliases[locale].exercise[id]]) {
      expect({ query, locale, id: ids(query, locale)[0] }).toEqual({
        query,
        locale,
        id,
      });
    }
  }
  expect(ids('hack squat', 'en')[0]).toBe('machine-hack-squat');
  expect(ids('bodyweight squat', 'en')[0]).toBe('bodyweight-squat');
});
