import { searchLocalizedExercises } from '../i18n/catalog';
import {
  formatDate,
  formatLocaleTag,
  formatNumber,
  normalizeDecimalInput,
  normalizeInputDigits,
} from '../i18n/format';
import { catalogs } from '../i18n/messages';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';
import { searchEquipment } from '../i18n/search/engine';
import { parseQuickSets, quickSetValues } from '../quick-set-entry';

it('selects Khmer in Khmer script only and uses the Gregorian calendar', () => {
  for (const tag of ['km', 'km-KH', 'km-Khmr-KH'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('km');
  expect(resolveLocale('system', ['km-Latn-KH', 'en-GB'])).toBe('en');
  expect(localeRegistry.km).toMatchObject({
    nativeName: 'ភាសាខ្មែរ',
    direction: 'ltr',
  });
  expect(formatLocaleTag('km')).toBe('km-KH');
  expect(formatNumber('km', 12.5)).toBe('១២,៥');
  expect(formatNumber('km', 1234.5)).toBe('១.២៣៤,៥');
  expect(
    formatDate('km', Date.UTC(2026, 11, 20, 12), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }),
  ).toMatch(/ធ្នូ.*២០២៦/);
});

it('preserves unfinished native drafts while canonicalizing completed weight and repetitions', () => {
  expect(normalizeInputDigits('១២.')).toBe('12.');
  expect(normalizeDecimalInput('១២.')).toBeNull();
  const exercise = {
    libraryId: 'barbell-bench-press',
    name: 'Barbell Bench Press',
  };
  const kg = catalogs.km['progress.kg'];
  const expected = [
    { weight: '12.5', reps: '10' },
    { weight: '12.5', reps: '8' },
  ];
  for (const line of [
    '12.5 kg 10 8',
    '១២.៥ kg ១០ ៨',
    `១២.៥ ${kg} ១០ ៨`,
    `១២,៥ ${kg} ១០ ៨`,
  ]) {
    const draft = parseQuickSets(line, exercise, 'km', kg, 2);
    expect(draft?.unit).toBe('kg');
    expect(
      draft?.sets.map((set) => quickSetValues(set, 'kg', exercise.libraryId)),
    ).toEqual(expected);
  }
  for (const line of [
    '១២..៥ kg ១០ ៨',
    '១២. kg ១០ ៨',
    '១២.៥ គ..ក. ១០',
    '១២.៥ គខ. ១០',
  ]) {
    expect(parseQuickSets(line, exercise, 'km', kg, 2)).toBeUndefined();
  }
});

it('finds Khmer aliases from any UI locale and ignores zero-width word separators', () => {
  const { exercise, equipment, muscle } = searchAliases.km;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  for (const query of ['រុញជើងឡើងបញ្ឈរ', 'រុញជើង\u200bឡើងបញ្ឈរ']) {
    for (const locale of ['km', 'en'] as const) {
      expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(
        'vertical-leg-press',
      );
    }
  }
  expect(searchEquipment('ដៃកាន់វី', 'km').map(({ id }) => id)).toContain(
    'v-handle',
  );
});
