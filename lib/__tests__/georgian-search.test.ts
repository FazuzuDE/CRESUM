import { catalogs } from '../i18n/messages';
import {
  exerciseSearchScore,
  normalizeSearch,
  prepareExerciseQuery,
  searchEquipment,
} from '../i18n/search/engine';
import aliases from '../i18n/search/ka';

const exerciseId = 'cable-chest-fly';
const alias = aliases.exercise[exerciseId][0];
const title = catalogs.ka[`catalog.exercise.${exerciseId}`];
const score = (
  text: string,
  locale: 'ka' | 'en' | 'ga' | 'uz' = 'ka',
  snapshot?: string,
) =>
  exerciseSearchScore(exerciseId, prepareExerciseQuery(text), locale, snapshot);

it('recognizes Mkhedruli and Mtavruli Georgian titles and synonyms with the same ranking', () => {
  // A literal Mtavruli fixture ensures this is not testing two identical inputs.
  expect(normalizeSearch('ᲮᲔᲚᲔᲑᲘᲡ')).toBe('ხელების');
  expect(alias.toUpperCase()).not.toBe(alias);
  expect(score(title)).toBe(1001);
  expect(score(title.toUpperCase())).toBe(1001);
  expect(score(alias)).toBe(1000.5);
  expect(score(alias.toUpperCase())).toBe(1000.5);
});

it.each(['en', 'ga', 'uz'] as const)(
  'only adds exact Georgian names at score 1 to %s without changing existing scores',
  (locale) => {
    expect(score(alias, locale)).toBe(1);
    expect(score(title.toUpperCase(), locale)).toBe(1);
    expect(score(alias, locale, alias)).toBe(1000);
    expect(score('ხელების შეკრება კროსოვ', locale)).toBe(0);
    expect(score('ხელების შეკრება კროსოვერზე ცრუ', locale)).toBe(0);
  },
);

it('keeps Georgian fuzzy matching local and preserves ordinary English ranking', () => {
  expect(score('ხელების შეკრება კროსოვ')).toBeGreaterThan(0);
  expect(score('ხელების შეკრება კროსოვერზე ცრუ')).toBe(0);
  expect(score('cable chest fly', 'en')).toBe(1001);
});

it('adds exact Georgian equipment to every UI but keeps its fuzzy matching local', () => {
  const name = aliases.equipment['ankle-strap'][0];
  const ids = (text: string, locale?: 'ka' | 'en' | 'uz') =>
    searchEquipment(text, locale).map(({ id }) => id);
  expect(ids(name.toUpperCase(), 'ka')).toEqual(ids(name, 'ka'));
  for (const locale of ['ka', 'en', 'uz', undefined] as const) {
    expect(ids(name, locale)).toContain('ankle-strap');
    expect(ids(aliases.equipment.rope[0], locale)).toContain('rope');
    expect(ids(catalogs.ka['catalog.equipment.dumbbell'], locale)).toContain(
      'dumbbell',
    );
  }
  expect(ids('ტერფის ღვედი ბლოკის', 'ka')).toContain('ankle-strap');
  expect(ids('ტერფის ღვედი ბლოკის', 'en')).not.toContain('ankle-strap');
  expect(ids('ტერფის ღვედი ბლოკის', 'uz')).not.toContain('ankle-strap');
  expect(ids('ტერფის ღვედი ბლოკის')).not.toContain('ankle-strap');
  expect(ids('гантельки')).toContain('dumbbell');
  expect(ids('косичка')).toContain('rope');
});
