import { createTranslator } from '../i18n/engine';
import { LocaleStore } from '../i18n/preference-store';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import { catalogs } from '../i18n/messages';
import { searchLocalizedExercises } from '../i18n/catalog';
import { formatEntryNumber, normalizeDecimalInput } from '../i18n/format';

it.each(['ro', 'ro-RO', 'ro-MD', 'ro-Latn-RO'])(
  'resolves the Romanian device tag %s',
  (tag) => {
    expect(resolveLocale('system', [tag, 'en-US'])).toBe('ro');
  },
);

it('preserves explicit Romanian across restart and returns to device language', async () => {
  let stored: string | null = null;
  const driver = {
    getItem: async () => stored,
    setItem: async (_key: string, value: string) => {
      stored = value;
    },
  };
  const store = new LocaleStore(driver, () => ['en-US']);
  await store.load();
  expect(await store.select('ro')).toBe(true);
  const reopened = new LocaleStore(driver, () => ['en-US']);
  await reopened.load();
  expect(reopened.getSnapshot().locale).toBe('ro');
  expect(await reopened.select('system')).toBe(true);
  expect(reopened.getSnapshot().locale).toBe('en');
});

it('bundles each Romanian message without granting physical release acceptance', () => {
  expect(Object.keys(catalogs.ro).sort()).toEqual(
    Object.keys(catalogs.en).sort(),
  );
  expect(localeRegistry.ro).toMatchObject({
    nativeName: 'Română',
    direction: 'ltr',
    released: false,
  });
});

it.each([
  [0, '0 serii'],
  [1, '1 serie'],
  [2, '2 serii'],
  [19, '19 serii'],
  [20, '20 de serii'],
  [100, '100 de serii'],
  [101, '101 serii'],
  [1.5, '1,5 serii'],
])('uses Romanian grammar for count %s', (count, label) => {
  expect(createTranslator('ro')('common.setCount', { count })).toBe(label);
});

it('accepts a Romanian decimal comma without changing the saved precision', () => {
  expect(formatEntryNumber('ro', '62.5125')).toBe('62,5125');
  expect(normalizeDecimalInput('62,5125')).toBe('62.5125');
  expect(normalizeDecimalInput('1.000,25')).toBeNull();
});

it.each([
  ['gândacul mort', 'dead-bug'],
  ['gandacul mort', 'dead-bug'],
  ['flotare la sol', 'push-up'],
  ['flotări clasice', 'push-up'],
  ['genuflexiune fara greutate', 'bodyweight-squat'],
  ['genuflexiuni fără greutăți', 'bodyweight-squat'],
  ['flexii de genunchi la GHD', 'glute-ham-raise'],
  ['abdomene inverse la sol', 'bodyweight-floor-reverse-crunch'],
  ['RDL cu haltera', 'barbell-romanian-deadlift'],
  ['RDL unilateral cu gantere', 'single-leg-dumbbell-rdl'],
  ['adductii din sezut la aparat', 'machine-hip-adduction'],
  ['adductii de sold din picioare la scripete', 'standing-cable-hip-adduction'],
])('returns the exact variant for %s', (query, expected) => {
  expect(searchLocalizedExercises({ query }, 'ro', true)[0]?.id).toBe(expected);
});

it.each([
  'tracțiuni australiene',
  'tractiuni australiene',
  'tracţiuni australiene',
])('finds Romanian "%s" with the German UI selected', (query) => {
  expect(searchLocalizedExercises({ query }, 'de', true)[0]?.id).toBe(
    'bodyweight-inverted-row',
  );
});

it('recognizes English gym terminology with the Romanian UI selected', () => {
  expect(
    searchLocalizedExercises({ query: 'Romanian deadlift' }, 'ro', true)[0]?.id,
  ).toBe('barbell-romanian-deadlift');
});
