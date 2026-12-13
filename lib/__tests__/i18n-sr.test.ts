import { searchLocalizedExercises } from '../i18n/catalog';
import { createTranslator } from '../i18n/engine';
import { formatEntryNumber, formatLocaleTag } from '../i18n/format';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import { techniqueVideoLabel } from '../i18n/technique-video';

const scriptCases = [
  [
    'sr-Cyrl',
    'sr-Cyrl-RS',
    'Српски (ћирилица)',
    'Видео',
    'вежба',
    'вежбе',
    'вежби',
  ],
  [
    'sr-Latn',
    'sr-Latn-RS',
    'Srpski (latinica)',
    'Video',
    'vežba',
    'vežbe',
    'vežbi',
  ],
] as const;

it.each([
  ['sr', 'sr-Cyrl'],
  ['sr-RS', 'sr-Cyrl'],
  ['sr-BA', 'sr-Cyrl'],
  ['sr-XK', 'sr-Cyrl'],
  ['sr-ME', 'sr-Latn'],
  ['sr-Latn-RS', 'sr-Latn'],
  ['SR-Latn-BA', 'sr-Latn'],
  ['sr-Cyrl-ME', 'sr-Cyrl'],
  ['cnr-ME', 'de'],
  ['bs-BA', 'de'],
])('resolves %s to %s without inferring other languages', (tag, supported) => {
  expect(resolveLocale('system', [tag, 'de-DE'])).toBe(supported);
  expect(resolveLocale('de', [tag])).toBe('de');
});

it.each(scriptCases)(
  '%s uses its own label, video label, decimals and plural forms',
  (locale, tag, nativeName, video, one, few, other) => {
    expect(localeRegistry[locale]).toMatchObject({
      nativeName,
      direction: 'ltr',
      released: false,
    });
    expect(techniqueVideoLabel[locale]).toBe(video);
    expect(formatLocaleTag(locale)).toBe(tag);
    expect(formatEntryNumber(locale, '62.5')).toBe('62,5');
    expect(formatEntryNumber(locale, '62,5')).toBe('62,5');
    const t = createTranslator(locale);
    for (const [count, render] of [
      [1, `1 ${one}`],
      [2, `2 ${few}`],
      [11, `11 ${other}`],
      [21, `21 ${one}`],
      [22, `22 ${few}`],
    ] as const) {
      expect(t('library.count', { count })).toBe(render);
    }
  },
);

it.each([
  ['чучањ са шипком на леђима', 'barbell-back-squat'],
  ['čučanj sa šipkom na leđima', 'barbell-back-squat'],
  ['cucanj sa sipkom na ledjima', 'barbell-back-squat'],
  ['мртво дизање', 'barbell-deadlift'],
  ['mrtvo dizanje', 'barbell-deadlift'],
  ['GHD подизање', 'glute-ham-raise'],
  ['obrnuti trbusnjak', 'bodyweight-floor-reverse-crunch'],
  [
    'уско седеће веслање са V ручком',
    'seated-cable-row-close-neutral-v-handle',
  ],
  [
    'usko lat povlacenje ergonomskom ruckom',
    'lat-pulldown-close-neutral-ergonomic-handle',
  ],
  ['једноножни лег керл седећи', 'single-leg-seated-leg-curl'],
  ['step ap bez tegova', 'bodyweight-step-up'],
])('finds %s first in both Serbian interfaces', (query, expected) => {
  for (const locale of ['sr-Cyrl', 'sr-Latn'] as const) {
    expect(searchLocalizedExercises({ query }, locale, true)[0]?.id).toBe(
      expected,
    );
  }
});

it.each(['вертикални лег прес', 'vertikalni leg pres'])(
  'finds the exact Serbian name %s from a non-Serbian interface',
  (query) => {
    expect(
      searchLocalizedExercises({ query }, 'de').map(({ id }) => id),
    ).toContain('vertical-leg-press');
  },
);
