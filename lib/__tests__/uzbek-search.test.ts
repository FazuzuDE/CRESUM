import {
  exerciseSearchScore,
  normalizeSearch,
  prepareExerciseQuery,
  searchEquipment,
  uzbekSearchSpelling,
} from '../i18n/search/engine';
import { catalogs } from '../i18n/messages';
import aliases from '../i18n/search/uz';

const spellingMarks = ["'", '‘', '’', 'ʻ', 'ʼ'] as const;
const spell = (text: string, mark: string) => text.replace(/[ʻʼ]/gu, mark);

const exerciseId = 'cable-chest-fly';
const alias = aliases.exercise[exerciseId][0];
const title = catalogs.uz[`catalog.exercise.${exerciseId}`];
const score = (text: string, locale: 'uz' | 'en' | 'ga' = 'uz') =>
  exerciseSearchScore(exerciseId, prepareExerciseQuery(text), locale);

it.each(spellingMarks)(
  'finds Uzbek catalog names and genuine aliases with %s',
  (mark) => {
    expect(score(spell(title, mark))).toBe(1001);
    expect(score(spell(alias, mark))).toBe(1000.5);
    expect(score(spell(alias, mark), 'en')).toBe(1);
    expect(score(spell(alias, mark), 'ga')).toBe(1);
  },
);

it.each(spellingMarks)(
  'finds Uzbek equipment and distinguishes script punctuation with %s',
  (mark) => {
    const query = spell(aliases.equipment['ankle-strap'][0], mark);
    const matches = (locale?: 'uz' | 'en') =>
      searchEquipment(query, locale).map(({ id }) => id);
    expect(matches('uz')).toContain('ankle-strap');
    expect(matches('en')).toContain('ankle-strap');
    expect(matches()).toContain('ankle-strap');
    expect(
      uzbekSearchSpelling(spell('Oʻzbekcha ogʻirlik va eʼtibor', mark)),
    ).toBe('Oʻzbekcha ogʻirlik va eʻtibor');
    expect(uzbekSearchSpelling('ogirlik')).not.toBe(
      uzbekSearchSpelling('ogʻirlik'),
    );
  },
);

it('does not inject Uzbek prefixes or misspellings into other UIs', () => {
  expect(score("Krossoverda qo'l")).toBeGreaterThan(0);
  expect(score("Krossoverda qo'l", 'en')).toBe(0);
  expect(score("Krossoverda qo'l", 'ga')).toBe(0);
  expect(score("Krossoverda qo'llarni yadroooo", 'uz')).toBe(0);
  expect(score("Krossoverda qo'llarni yadroooo", 'en')).toBe(0);
});

it('keeps global normalization and ordinary exact English scores', () => {
  expect(normalizeSearch("o'")).toBe('o');
  expect(normalizeSearch('o’')).toBe('o');
  expect(normalizeSearch('o‘')).toBe('o');
  expect(normalizeSearch('oʻ')).toBe('oʻ');
  expect(normalizeSearch('eʼtibor')).toBe('etibor');
  expect(score('cable chest fly', 'en')).toBe(1001);
});

it('supports legacy equipment lookup without dropping its prior matches', () => {
  const cases = [
    [aliases.equipment.rope[0], 'rope'],
    [catalogs.uz['catalog.equipment.dumbbell'], 'dumbbell'],
    [aliases.equipment.dumbbell[0], 'dumbbell'],
    ['косичка', 'rope'],
    ['гантельки', 'dumbbell'],
  ] as const;
  for (const [query, id] of cases)
    expect(searchEquipment(query).map((item) => item.id)).toContain(id);
});

it('does not inject fuzzy Uzbek equipment prefixes into other UIs', () => {
  const prefix = "To'piqqa taqiladigan tros kama";
  expect(searchEquipment(prefix, 'uz').map((item) => item.id)).toContain(
    'ankle-strap',
  );
  for (const locale of [undefined, 'en', 'ga'] as const)
    expect(
      searchEquipment(prefix, locale).map((item) => item.id),
    ).not.toContain('ankle-strap');
});
