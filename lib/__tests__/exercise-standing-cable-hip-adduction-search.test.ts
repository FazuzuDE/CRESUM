import { searchLocalizedExercises } from '../i18n/catalog';
import { catalogs } from '../i18n/messages';
import { localeRegistry, type AppLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';
import { defaultExerciseEquipment } from '../exercise-equipment-catalog';

const first = (query: string, locale: AppLocale = 'en') =>
  searchLocalizedExercises({ query }, locale)[0]?.id;

it('finds the standing cable hip adduction by all translated titles and aliases', () => {
  const id = 'standing-cable-hip-adduction';
  for (const locale of Object.keys(localeRegistry) as AppLocale[]) {
    const title =
      catalogs[locale]['catalog.exercise.standing-cable-hip-adduction'];
    expect(title).toBeTruthy();
    for (const query of [title, ...searchAliases[locale].exercise[id]]) {
      expect({ locale, query, result: first(query, locale) }).toEqual({
        locale,
        query,
        result: id,
      });
    }
  }
  expect(first('hip adductor machine')).toBe('machine-hip-adduction');
  expect(first('standing cable hip abduction')).toBe(
    'standing-cable-hip-abduction',
  );
  expect(first('cable glute kickback')).toBe('cable-glute-kickback');
  expect(defaultExerciseEquipment(id)).toEqual(
    expect.arrayContaining(['cable', 'ankle-strap']),
  );
});
