import { catalogs } from '../i18n/messages';
import { createTranslator } from '../i18n/engine';
import { formatEntryNumber, normalizeDecimalInput } from '../i18n/format';
import { LocaleStore } from '../i18n/preference-store';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import { searchLocalizedExercises } from '../i18n/catalog';
import { normalizeSearch } from '../i18n/search/engine';
import { localizedTechnique } from '../i18n/technique';

it.each(['hu', 'hu-HU', 'HU-hu'])('resolves Hungarian device tag %s', (tag) => {
  expect(resolveLocale('system', [tag, 'en-US'])).toBe('hu');
});

it('restores explicit Hungarian and lets the user return to device language', async () => {
  let stored: string | null = null;
  const driver = {
    getItem: async () => stored,
    setItem: async (_key: string, value: string) => {
      stored = value;
    },
  };
  const store = new LocaleStore(driver, () => ['de-DE']);
  await store.load();
  expect(await store.select('hu')).toBe(true);
  const reopened = new LocaleStore(driver, () => ['de-DE']);
  await reopened.load();
  expect(reopened.getSnapshot().locale).toBe('hu');
  expect(await reopened.select('system')).toBe(true);
  expect(reopened.getSnapshot().locale).toBe('de');
});

it('matches the source catalog without granting release acceptance', () => {
  expect(Object.keys(catalogs.hu).sort()).toEqual(
    Object.keys(catalogs.en).sort(),
  );
  expect(localeRegistry.hu).toMatchObject({
    nativeName: 'Magyar',
    direction: 'ltr',
    released: false,
  });
});

it.each([0, 1, 2, 1.5])(
  'uses singular Hungarian counted nouns for %s',
  (count) => {
    const format = new Intl.NumberFormat('hu').format(count);
    const result = createTranslator('hu')('workout.remaining', { count });
    expect(result).toContain(format);
    expect(result).toMatch(/másodperc$/u);
  },
);

it('keeps entered decimal precision and folds Hungarian search accents', () => {
  expect(formatEntryNumber('hu', '12.5125')).toBe('12,5125');
  expect(normalizeDecimalInput('12,5125')).toBe('12.5125');
  expect(normalizeSearch('HÚZÓDZKODÓRÚD')).toBe(
    normalizeSearch('huzodzkodorud'),
  );
  expect(normalizeSearch('felső gyűrű')).toBe(normalizeSearch('felso gyuru'));
});

it.each([
  ['fekvenyomás rúddal', 'barbell-bench-press'],
  ['fekve nyomás rúddal', 'barbell-bench-press'],
  ['fekvenyomás kézisúlyzóval', 'dumbbell-bench-press'],
  ['fekvenyomás kézisúlyzókkal', 'dumbbell-bench-press'],
  ['román felhúzás kézisúlyzóval', 'dumbbell-romanian-deadlift'],
  ['csigás oldalemelés', 'cable-lateral-raise'],
  ['tolódzkodókorlát', 'parallel-bar-dip'],
  ['forditott haspres fekve', 'bodyweight-floor-reverse-crunch'],
])('returns the exact variant for %s', (query, expected) => {
  expect(searchLocalizedExercises({ query }, 'hu', true)[0]?.id).toBe(expected);
});

it('keeps the correct leg when describing unilateral exercises', () => {
  expect(
    localizedTechnique('hu', 'single-leg-dumbbell-rdl')?.checks[0],
  ).toContain('támaszláb szerint');
  expect(
    localizedTechnique('hu', 'single-leg-seated-leg-curl')?.checks[0],
  ).toContain('hengert mozgató lábnál');
  expect(
    localizedTechnique('hu', 'standing-cable-hip-abduction')?.setup[0],
  ).toContain('távolabbi bokádra');
  expect(
    localizedTechnique('hu', 'standing-cable-hip-adduction')?.setup[0],
  ).toContain('közelebbi bokád');
});

it('accepts complete Hungarian names and aliases in other UI languages', () => {
  const query = 'tárcsás T-rudas evezőgép';
  const id = 'chest-supported-t-bar-row';
  expect(searchLocalizedExercises({ query }, 'hu', true)[0]?.id).toBe(id);
  expect(searchLocalizedExercises({ query }, 'de', true)[0]?.id).toBe(id);
  expect(
    searchLocalizedExercises({ query: 'Barbell Bench Press' }, 'hu', true)[0]
      ?.id,
  ).toBe('barbell-bench-press');
});
