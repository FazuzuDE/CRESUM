import {
  formatBelarusianNumberFallback,
  formatBelarusianDateFallback,
} from '../i18n/belarusian-formats';
import { exerciseLibrary } from '../exercise-library';
import { projectDatePicker } from '../picker-date';
import { catalogLabel, searchLocalizedExercises } from '../i18n/catalog';
import { createTranslator } from '../i18n/engine';
import {
  formatDate,
  formatEntryNumber,
  formatLocaleTag,
  formatNumber,
  normalizeDecimalInput,
} from '../i18n/format';
import { catalogs } from '../i18n/messages';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import aliases from '../i18n/search/be';
import type { SearchAliasCatalog } from '../i18n/search/types';
import {
  exerciseSearchScore,
  prepareExerciseQuery,
  searchEquipment,
} from '../i18n/search/engine';
const exerciseAliases: Record<string, readonly string[]> = (
  aliases as SearchAliasCatalog
).exercise;

const parameters = (message: string) =>
  [...message.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)]
    .map(([, token]) => token.trim())
    .sort();

it('selects Беларуская with system device priority and manual overrides', () => {
  expect(localeRegistry.be).toMatchObject({
    nativeName: 'Беларуская',
    flag: '🇧🇾',
    direction: 'ltr',
  });
  for (const tag of ['be-BY', 'be-Cyrl-BY', 'be']) {
    expect(resolveLocale('system', [tag, 'de-DE'])).toBe('be');
    expect(resolveLocale('system', ['de-DE', tag])).toBe('de');
    expect(resolveLocale('ru', [tag])).toBe('ru');
  }
  expect(resolveLocale('system', ['ru-BY', 'be-BY'])).toBe('ru');
  expect(resolveLocale('be', ['ru-BY'])).toBe('be');
  expect(formatLocaleTag('be')).toBe('be-BY');
});

it('matches every English resource key and interpolation parameter', () => {
  const en = catalogs.en as Record<string, unknown>;
  const be = catalogs.be as Record<string, unknown>;
  const categories = ['few', 'many', 'one', 'other'];
  expect(Object.keys(be).sort()).toEqual(Object.keys(en).sort());
  const failures: string[] = [];
  for (const [key, source] of Object.entries(en)) {
    const translation = be[key];
    if (typeof source === 'string') {
      if (
        typeof translation !== 'string' ||
        !translation.trim() ||
        JSON.stringify(parameters(translation)) !==
          JSON.stringify(parameters(source))
      )
        failures.push(key);
      continue;
    }
    const forms = translation as Record<string, string>;
    if (
      !forms ||
      JSON.stringify(Object.keys(forms).sort()) !== JSON.stringify(categories)
    ) {
      failures.push(key + ':categories');
      continue;
    }
    const original = source as Record<string, string>;
    for (const category of categories) {
      if (
        !forms[category]?.trim() ||
        JSON.stringify(parameters(forms[category])) !==
          JSON.stringify(parameters(original[category] ?? original.other))
      )
        failures.push(key + ':' + category);
    }
  }
  expect(failures).toEqual([]);
});

it('uses Belarusian calendar cases, decimal formatting and local input', () => {
  const date = Date.UTC(2026, 11, 16, 12);
  expect(formatDate('be', date, { month: 'long', timeZone: 'UTC' })).toBe(
    'снежань',
  );
  expect(
    formatDate('be', date, { month: 'long', day: 'numeric', timeZone: 'UTC' }),
  ).toBe('16 снежня');
  expect(
    projectDatePicker(date, undefined, undefined, 'be-BY').columns[1],
  ).toHaveLength(12);
  expect(
    projectDatePicker(date, undefined, undefined, 'be-BY').columns[1][11],
  ).toBe('снежань');
  expect(formatNumber('be', 1234.5)).toBe('1234,5');
  expect(formatNumber('be', 12345.6)).toBe('12\u00a0345,6');
  expect(formatEntryNumber('be', '62.50')).toBe('62,50');
  expect(formatEntryNumber('be', '62,50')).toBe('62,50');
  expect(normalizeDecimalInput('62,50')).toBe('62.50');
  expect(normalizeDecimalInput('62.50')).toBe('62.50');
});

it('renders one, few, many and fractional Belarusian plurals in the actual translator', () => {
  const t = createTranslator('be');
  const rows: [number, string][] = [
    [0, '0 выкананых падыходаў'],
    [1, '1 выкананы падыход'],
    [2, '2 выкананыя падыходы'],
    [5, '5 выкананых падыходаў'],
    [11, '11 выкананых падыходаў'],
    [21, '21 выкананы падыход'],
    [22, '22 выкананыя падыходы'],
    [1.2, '1,2 выкананага падыходу'],
  ];
  for (const [count, text] of rows)
    expect(t('history.completedSets', { count })).toBe(text);
});

it('indexes each localized exercise title and its authored synonyms', () => {
  const ids = exerciseLibrary.map(({ id }) => id).sort();
  expect(Object.keys(aliases.exercise).sort()).toEqual(ids);
  const failures: string[] = [];
  for (const { id } of exerciseLibrary) {
    const title = catalogLabel('be', 'exercise', id, '');
    for (const name of [title, ...(exerciseAliases[id] ?? [])]) {
      if (
        !name.trim() ||
        exerciseSearchScore(id, prepareExerciseQuery(name), 'be') <= 0
      )
        failures.push(id + ': ' + name);
    }
  }
  expect(failures).toEqual([]);
});

it('accepts Belarusian keyboard variants and keeps an established German score', () => {
  const id = 'glute-ham-raise';
  const title = catalogLabel('be', 'exercise', id, '');
  expect(title).toMatch(/’/);
  const options = [
    title,
    title.replace(/’/g, "'"),
    title.replace(/’/g, 'ʼ'),
    title.replace(/’/g, ''),
    title.replace(/’/g, "'").replace(/ў/g, 'у'),
  ];
  for (const query of options) {
    expect(searchLocalizedExercises({ query }, 'be', true)[0]?.id).toBe(id);
    expect(exerciseSearchScore(id, prepareExerciseQuery(query), 'en')).toBe(1);
  }
  expect(
    exerciseSearchScore(
      'incline-dumbbell-press',
      prepareExerciseQuery('hantel'),
      'de',
    ),
  ).toBe(980);
  for (const query of aliases.equipment.kettlebell)
    expect(searchEquipment(query).map(({ id: key }) => key)).toContain(
      'kettlebell',
    );
});

it('formats Belarusian dates and numbers when ICU lacks Belarusian data', () => {
  const d = new Date(Date.UTC(2026, 11, 16, 19, 4));
  const options = { timeZone: 'UTC' } as const;
  expect(formatBelarusianNumberFallback(1234.5)).toBe('1234,5');
  expect(formatBelarusianNumberFallback(12345.6)).toBe('12\u00a0345,6');
  expect(formatBelarusianNumberFallback(1234.5, { useGrouping: true })).toBe(
    '1\u00a0234,5',
  );
  expect(formatBelarusianDateFallback(d, { ...options, month: 'long' })).toBe(
    'снежань',
  );
  expect(
    formatBelarusianDateFallback(d, {
      ...options,
      month: 'long',
      day: 'numeric',
    }),
  ).toBe('16 снежня');
  expect(
    formatBelarusianDateFallback(d, {
      ...options,
      dateStyle: 'full',
      timeStyle: 'short',
    }),
  ).toBe('серада, 16 снежня 2026 г. у 19:04');
  expect(
    formatBelarusianDateFallback(d, { ...options, dateStyle: 'short' }),
  ).toBe('16.12.26');
});
