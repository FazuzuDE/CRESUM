import { searchLocalizedExercises } from '../i18n/catalog';
import { createTranslator } from '../i18n/engine';
import { formatEntryNumber, normalizeDecimalInput } from '../i18n/format';
import { catalogs } from '../i18n/messages';
import { LocaleStore } from '../i18n/preference-store';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import { normalizeSearch } from '../i18n/search/engine';
import { localizedTechnique } from '../i18n/technique';

it.each(['hr', 'hr-HR', 'hr-BA', 'HR-hr'])(
  'uses Hrvatski for a Croatian device tag %s',
  (tag) => {
    expect(resolveLocale('system', [tag, 'en-US'])).toBe('hr');
  },
);

it('does not map unregistered Balkan languages to Croatian', () => {
  expect(resolveLocale('system', ['bs-BA', 'de-DE'])).toBe('de');
  expect(resolveLocale('system', ['cnr-ME'])).toBe('en');
});

it('uses explicit Serbian Latin instead of Croatian or the secondary language', () => {
  expect(resolveLocale('system', ['sr-Latn-RS', 'de-DE'])).toBe('sr-Latn');
});

it('keeps a selected Croatian preference and can return to device language', async () => {
  let stored: string | null = null;
  const driver = {
    getItem: async () => stored,
    setItem: async (_key: string, value: string) => {
      stored = value;
    },
  };
  const store = new LocaleStore(driver, () => ['de-DE']);
  await store.load();
  expect(await store.select('hr')).toBe(true);
  const reopened = new LocaleStore(driver, () => ['de-DE']);
  await reopened.load();
  expect(reopened.getSnapshot().locale).toBe('hr');
  expect(await reopened.select('system')).toBe(true);
  expect(reopened.getSnapshot().locale).toBe('de');
});

it('has full catalog key parity but no production acceptance flag', () => {
  expect(Object.keys(catalogs.hr).sort()).toEqual(
    Object.keys(catalogs.en).sort(),
  );
  expect(localeRegistry.hr).toMatchObject({
    nativeName: 'Hrvatski',
    direction: 'ltr',
    released: false,
  });
});

it.each([
  [1, 'sekunda'],
  [2, 'sekunde'],
  [11, 'sekundi'],
  [21, 'sekunda'],
  [22, 'sekunde'],
  [1.1, 'sekunda'],
  [1.2, 'sekunde'],
  [1.5, 'sekundi'],
])('uses Croatian plurals for %s', (count, noun) => {
  expect(createTranslator('hr')('workout.remaining', { count })).toContain(
    new Intl.NumberFormat('hr').format(count) + ' ' + noun,
  );
});

it('round-trips decimal comma without losing stored precision', () => {
  expect(formatEntryNumber('hr', '62.5125')).toBe('62,5125');
  expect(normalizeDecimalInput('62,5125')).toBe('62.5125');
  expect(normalizeDecimalInput('62.5125')).toBe('62.5125');
  expect(normalizeSearch('ČUČANJ S BUČICAMA')).toBe('cucanj s bucicama');
  expect(normalizeSearch('leđa')).toBe('leda');
});

it.each([
  ['čučanj bez utega', 'bodyweight-squat'],
  ['obicni cucnjevi bez tezine', 'bodyweight-squat'],
  ['obrnuti iskoraci bez utega', 'bodyweight-reverse-lunge'],
  ['obrnuti iskoraci s bučicama', 'dumbbell-reverse-lunge'],
  ['izdržaj na podlakticama', 'plank'],
  ['GHD pregib za stražnju ložu', 'glute-ham-raise'],
  ['obrnuti trbusnjaci na podu', 'bodyweight-floor-reverse-crunch'],
  ['abdukcija kuka na sajli', 'standing-cable-hip-abduction'],
  ['adukcija kuka na sajli', 'standing-cable-hip-adduction'],
  ['lat pulldown V ručka', 'lat-pulldown-close-neutral-v-handle'],
  [
    'lat pulldown ergonomskom ruckom',
    'lat-pulldown-close-neutral-ergonomic-handle',
  ],
])('finds the exact Croatian exercise variant for %s', (query, expected) => {
  expect(searchLocalizedExercises({ query }, 'hr', true)[0]?.id).toBe(expected);
});

it('accurately distinguishes supporting and moving legs', () => {
  expect(
    localizedTechnique('hr', 'single-leg-dumbbell-rdl')?.checks[0],
  ).toContain('prema oslonjenoj nozi');
  expect(
    localizedTechnique('hr', 'single-leg-seated-leg-curl')?.checks[0],
  ).toContain('nogu koja pomiče valjak');
  expect(
    localizedTechnique('hr', 'standing-cable-hip-abduction')?.setup[0],
  ).toContain('udaljenijeg gležnja');
  expect(
    localizedTechnique('hr', 'standing-cable-hip-adduction')?.setup[0],
  ).toContain('bližeg gležnja');
});
