import { createTranslator } from '../i18n/engine';
import { LocaleStore } from '../i18n/preference-store';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import { catalogs } from '../i18n/messages';
import { searchLocalizedExercises } from '../i18n/catalog';
import { formatEntryNumber, normalizeDecimalInput } from '../i18n/format';

it.each(['ms', 'ms-MY', 'ms-BN', 'ms-Latn-MY'])(
  'resolves Malay system language %s',
  (tag) => {
    expect(resolveLocale('system', [tag, 'en-US'])).toBe('ms');
  },
);

it('continues to resolve Indonesian separately', () => {
  expect(resolveLocale('system', ['id-ID'])).toBe('id');
});

it('preserves explicit Malay and can return to the device language', async () => {
  let stored: string | null = null;
  const driver = {
    getItem: async () => stored,
    setItem: async (_key: string, value: string) => {
      stored = value;
    },
  };
  const store = new LocaleStore(driver, () => ['de-DE']);
  await store.load();
  expect(await store.select('ms')).toBe(true);
  const reopened = new LocaleStore(driver, () => ['de-DE']);
  await reopened.load();
  expect(reopened.getSnapshot().locale).toBe('ms');
  expect(await reopened.select('system')).toBe(true);
  expect(reopened.getSnapshot().locale).toBe('de');
});

it('bundles each Malay message without granting release acceptance', () => {
  expect(Object.keys(catalogs.ms).sort()).toEqual(
    Object.keys(catalogs.en).sort(),
  );
  expect(localeRegistry.ms).toMatchObject({
    nativeName: 'Bahasa Melayu',
    direction: 'ltr',
    released: false,
  });
});

it.each([0, 1, 2, 19, 20, 100, 101, 1.5])(
  'uses invariant Malay grammar for %s set(s)',
  (count) => {
    expect(createTranslator('ms')('workout.remaining', { count })).toBe(
      `Baki ${count} saat`,
    );
  },
);

it('accepts a decimal comma or point without changing stored precision', () => {
  expect(formatEntryNumber('ms', '12.5125')).toBe('12.5125');
  expect(normalizeDecimalInput('12.5125')).toBe('12.5125');
  expect(normalizeDecimalInput('12,5125')).toBe('12.5125');
  expect(normalizeDecimalInput('1.000,25')).toBeNull();
});

it.each([
  ['tekan-tubi', 'push-up'],
  ['tarik tali ke muka', 'cable-rope-face-pull'],
  ['putar batang tubuh sambil duduk', 'rotary-torso'],
  ['ekstensi lumbar duduk', 'machine-seated-back-extension'],
  ['rdl dumbel satu kaki', 'single-leg-dumbbell-rdl'],
  ['buka paha sambil duduk di mesin', 'machine-hip-abduction'],
  [
    'tarik kaki ke dalam dengan kabel sambil berdiri',
    'standing-cable-hip-adduction',
  ],
  ['ghd hamstring curl', 'glute-ham-raise'],
  ['crunch perut tanpa beban', 'bodyweight-floor-crunch'],
  ['reverse crunch lantai', 'bodyweight-floor-reverse-crunch'],
])('returns the exact Malay exercise variant for %s', (query, expected) => {
  expect(searchLocalizedExercises({ query }, 'ms', true)[0]?.id).toBe(expected);
});

it('keeps grouped goblet discovery and exact equipment variants separate', () => {
  const filters = {
    query: 'cangkung pegang kettlebell di dada',
    equipment: 'kettlebell',
  } as const;
  expect(searchLocalizedExercises(filters, 'ms')[0]?.id).toBe('goblet-squat');
  expect(searchLocalizedExercises(filters, 'ms', true)[0]?.id).toBe(
    'kettlebell-goblet-squat',
  );
  expect(
    searchLocalizedExercises(
      { query: 'cangkung goblet dumbel', equipment: 'dumbbell' },
      'ms',
      true,
    )[0]?.id,
  ).toBe('goblet-squat');
});
