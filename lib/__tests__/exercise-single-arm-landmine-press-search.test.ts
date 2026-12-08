import { searchLocalizedExercises } from '../i18n/catalog';
import { catalogs } from '../i18n/messages';
import { localeRegistry, type AppLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';

const ids = (query: string, locale: AppLocale = 'en') =>
  searchLocalizedExercises({ query }, locale).map((record) => record.id);

it('finds single-arm landmine press in all locales without redirecting nearby shoulder presses', () => {
  const id = 'single-arm-landmine-press';
  for (const locale of Object.keys(localeRegistry) as AppLocale[]) {
    const title =
      catalogs[locale]['catalog.exercise.single-arm-landmine-press'];
    expect(title).toBeTruthy();
    for (const query of [title, ...searchAliases[locale].exercise[id]]) {
      expect({ query, locale, id: ids(query, locale)[0] }).toEqual({
        query,
        locale,
        id,
      });
    }
  }
  expect(ids('barbell overhead press', 'en')[0]).toBe('barbell-overhead-press');
  expect(ids('single arm plate loaded shoulder press', 'en')[0]).toBe(
    'single-arm-plate-loaded-shoulder-press',
  );
});
