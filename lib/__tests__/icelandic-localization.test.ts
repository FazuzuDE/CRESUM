import { catalogLabel, searchLocalizedExercises } from '../i18n/catalog';
import { createTranslator } from '../i18n/engine';
import { formatDate, formatEntryNumber, formatNumber } from '../i18n/format';
import { resolveLocale } from '../i18n/registry';
import {
  exerciseSearchScore,
  prepareExerciseQuery,
  searchEquipment,
} from '../i18n/search/engine';
import aliases from '../i18n/search/is';

const keyboard = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/ð/g, 'd')
    .replace(/þ/g, 'th')
    .replace(/æ/g, 'ae');

it('selects Icelandic from the device and formats Icelandic quantities and dates', () => {
  expect(resolveLocale('system', ['is-IS', 'de-DE'])).toBe('is');
  expect(resolveLocale('de', ['is-IS'])).toBe('de');
  expect(formatEntryNumber('is', '62.5')).toBe('62,5');
  expect(formatNumber('is', 12345.6)).toBe('12.345,6');
  expect(
    formatDate('is', Date.UTC(2026, 11, 15), {
      month: 'long',
      timeZone: 'UTC',
    }),
  ).toBe('desember');
  expect(
    [1, 21, 101, 1.1, 11, 1.11].map((n) =>
      new Intl.PluralRules('is').select(n),
    ),
  ).toEqual(['one', 'one', 'one', 'one', 'other', 'other']);
  const t = createTranslator('is');
  expect(t('profile.exercises', { count: 21 })).toBe('21 æfing');
  expect(t('profile.exercises', { count: 11 })).toBe('11 æfingar');
});

it('finds every Icelandic exercise name and authored alias with Icelandic or ASCII input', () => {
  const failures: string[] = [];
  for (const [id, names] of Object.entries(aliases.exercise)) {
    const title = catalogLabel('is', 'exercise', id, '');
    for (const query of new Set(
      [title, ...names].flatMap((name) => [name, keyboard(name)]),
    )) {
      const score = exerciseSearchScore(id, prepareExerciseQuery(query), 'is');
      if (score <= 0) failures.push(`${id}: ${query}`);
    }
  }
  expect(failures).toEqual([]);
});

it('adds exact Icelandic terms in other interfaces without promoting them over existing hits', () => {
  for (const [id, names] of Object.entries(aliases.exercise)) {
    const title = catalogLabel('is', 'exercise', id, '');
    expect(
      exerciseSearchScore(id, prepareExerciseQuery(title), 'fr'),
    ).toBeGreaterThan(0);
    for (const name of names)
      expect(
        exerciseSearchScore(id, prepareExerciseQuery(name), 'de'),
      ).toBeGreaterThan(0);
  }
  expect(
    exerciseSearchScore(
      'bodyweight-squat',
      prepareExerciseQuery('hnébeygja án lóða'),
      'de',
    ),
  ).toBe(1);
  expect(
    exerciseSearchScore(
      'incline-dumbbell-press',
      prepareExerciseQuery('hantel'),
      'de',
    ),
  ).toBe(980);
});

it('finds Icelandic equipment aliases on either keyboard and muscles in exercise search', () => {
  for (const [id, names] of Object.entries(aliases.equipment))
    for (const name of names)
      for (const query of new Set([name, keyboard(name)]))
        expect(searchEquipment(query).map((item) => item.id)).toContain(id);

  for (const [id, exercises] of [
    ['chest', 'barbell-bench-press'],
    ['hamstrings', 'glute-ham-raise'],
  ] as const)
    for (const name of aliases.muscle[id])
      expect(
        exerciseSearchScore(
          exercises,
          prepareExerciseQuery(keyboard(name)),
          'is',
        ),
      ).toBeGreaterThan(0);
});

it.each([
  ['hnebeygja an loda', 'bodyweight-squat'],
  ['andlitstog með kaðli', 'cable-rope-face-pull'],
  ['sitjandi bolsnúningur', 'rotary-torso'],
  ['mjóbaksrétta í sæti', 'machine-seated-back-extension'],
])('ranks %s first in Icelandic', (query, id) => {
  expect(searchLocalizedExercises({ query }, 'is', true)[0]?.id).toBe(id);
});

it('falls back to Icelandic numbers and dates when a native runtime omits their locale data', () => {
  const nf = jest
    .spyOn(Intl.NumberFormat, 'supportedLocalesOf')
    .mockReturnValue([]);
  const df = jest
    .spyOn(Intl.DateTimeFormat, 'supportedLocalesOf')
    .mockReturnValue([]);
  try {
    expect(formatNumber('is', 12345.6)).toBe('12.345,6');
    expect(formatEntryNumber('is', '62.5')).toBe('62,5');
    expect(
      formatDate('is', Date.UTC(2026, 11, 15, 17, 30), {
        dateStyle: 'full',
        timeStyle: 'short',
        timeZone: 'UTC',
      }),
    ).toBe('þriðjudagur, 15. desember 2026 kl. 17:30');
  } finally {
    nf.mockRestore();
    df.mockRestore();
  }
});
