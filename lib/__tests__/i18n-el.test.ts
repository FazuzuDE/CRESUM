import { catalogs } from '../i18n/messages';
import { createTranslator } from '../i18n/engine';
import { formatEntryNumber, normalizeDecimalInput } from '../i18n/format';
import { LocaleStore } from '../i18n/preference-store';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import { searchLocalizedExercises } from '../i18n/catalog';
import { normalizeSearch } from '../i18n/search/engine';
import { localizedTechnique } from '../i18n/technique';

it.each(['el', 'el-GR', 'el-CY', 'EL-cy'])(
  'resolves Greek device tag %s',
  (tag) => {
    expect(resolveLocale('system', [tag, 'en-US'])).toBe('el');
  },
);

it('preserves explicit Greek through reopening and returns to system language on request', async () => {
  let stored: string | null = null;
  const driver = {
    getItem: async () => stored,
    setItem: async (_key: string, value: string) => {
      stored = value;
    },
  };
  const store = new LocaleStore(driver, () => ['de-DE']);
  await store.load();
  expect(await store.select('el')).toBe(true);
  const reopened = new LocaleStore(driver, () => ['de-DE']);
  await reopened.load();
  expect(reopened.getSnapshot().locale).toBe('el');
  expect(await reopened.select('system')).toBe(true);
  expect(reopened.getSnapshot().locale).toBe('de');
});

it('has key parity without granting release acceptance', () => {
  expect(Object.keys(catalogs.el).sort()).toEqual(
    Object.keys(catalogs.en).sort(),
  );
  expect(localeRegistry.el).toMatchObject({
    nativeName: 'Ελληνικά',
    direction: 'ltr',
    released: false,
  });
});

it.each([
  [0, 'Απομένουν 0 δευτερόλεπτα'],
  [1, 'Απομένει 1 δευτερόλεπτο'],
  [2, 'Απομένουν 2 δευτερόλεπτα'],
  [1.5, 'Απομένουν 1,5 δευτερόλεπτα'],
])('uses Greek plural forms for %s seconds', (count, expected) => {
  expect(createTranslator('el')('workout.remaining', { count })).toBe(expected);
});

it('uses a decimal comma without changing input precision', () => {
  expect(formatEntryNumber('el', '12.5125')).toBe('12,5125');
  expect(normalizeDecimalInput('12.5125')).toBe('12.5125');
  expect(normalizeDecimalInput('12,5125')).toBe('12.5125');
});

it('folds tonos and both sigma spellings, keeping diaeresis', () => {
  expect(normalizeSearch('ΏΜΟΥΣ')).toBe(normalizeSearch('ώμους'));
  expect(normalizeSearch('αΐ')).toBe(normalizeSearch('ΑΪ'));
  expect(normalizeSearch('αΐ')).not.toBe(normalizeSearch('άι'));
});

it.each([
  ['ΠΑΓΚΟΣ ΜΕ ΜΠΑΡΑ', 'barbell-bench-press'],
  ['παγκος με αλτηρες', 'dumbbell-bench-press'],
  ['ρουμάνικο ντέντλιφτ με μπάρα', 'barbell-romanian-deadlift'],
  ['ανάποδα ροκανίσματα στο πάτωμα', 'bodyweight-floor-reverse-crunch'],
])('returns the exact variant for %s', (query, expected) => {
  expect(searchLocalizedExercises({ query }, 'el', true)[0]?.id).toBe(expected);
});

it.each([
  'standing-dual-cable-reverse-fly',
  'standing-cable-wood-chop-high-to-low',
  'cable-rope-pull-through',
])('provides actual localized technique for the catalog entry %s', (id) => {
  const technique = localizedTechnique('el', id);
  expect(technique?.setup[0]).toMatch(/\p{Script=Greek}/u);
  expect(technique?.movement[0]).toMatch(/\p{Script=Greek}/u);
});
