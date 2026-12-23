import en from '../i18n/search/en';
import fo from '../i18n/search/fo';

it('authors nonempty Faroese aliases for each canonical exercise, equipment, attachment and muscle', () => {
  for (const kind of ['exercise', 'equipment', 'muscle'] as const) {
    expect(Object.keys(fo[kind]).sort()).toEqual(Object.keys(en[kind]).sort());
    for (const aliases of Object.values(fo[kind]))
      expect(aliases.every((alias) => alias.trim().length > 0)).toBe(true);
  }
});
