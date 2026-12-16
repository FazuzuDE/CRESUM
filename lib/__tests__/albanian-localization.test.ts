import { projectDatePicker } from '../picker-date';
import { createTranslator } from '../i18n/engine';
import { catalogLabel, searchLocalizedExercises } from '../i18n/catalog';
import {
  formatDate,
  formatEntryNumber,
  formatLocaleTag,
  formatNumber,
  normalizeDecimalInput,
} from '../i18n/format';
import { resolveLocale } from '../i18n/registry';
import aliases from '../i18n/search/sq';
import {
  exerciseSearchScore,
  prepareExerciseQuery,
  searchEquipment,
} from '../i18n/search/engine';

const unaccented = (value: string) =>
  value.normalize('NFD').replace(/\p{M}/gu, '');

it('selects Shqip using device priority and honors a manual choice', () => {
  for (const tag of ['sq-AL', 'sq-XK', 'sq-MK', 'sq-Latn-AL', 'sq']) {
    expect(resolveLocale('system', [tag, 'de-DE'])).toBe('sq');
    expect(resolveLocale('system', ['de-DE', tag])).toBe('de');
    expect(resolveLocale('de', [tag])).toBe('de');
  }
  expect(formatLocaleTag('sq')).toBe('sq-AL');
  expect(formatEntryNumber('sq', '62.5')).toBe('62,5');
  expect(formatEntryNumber('sq', '62,5')).toBe('62,5');
  expect(normalizeDecimalInput('62,5')).toBe('62.5');
  expect(formatNumber('sq', 62.5)).toBe('62,5');
  expect(
    formatDate('sq', Date.UTC(2026, 11, 15), {
      month: 'long',
      timeZone: 'UTC',
    }),
  ).toBe('dhjetor');
  expect(
    [0, 1, 2, 11].map((n) => new Intl.PluralRules('sq-AL').select(n)),
  ).toEqual(['other', 'one', 'other', 'other']);
});

it('ranks Albanian exercise names and gym terms first with or without diacritics', () => {
  const failures: string[] = [];
  for (const [id, names] of Object.entries(aliases.exercise)) {
    expect(
      new Set(names.map((name) => unaccented(name.toLowerCase()))).size,
    ).toBe(names.length);
    const title = catalogLabel('sq', 'exercise', id, '');
    for (const query of new Set(
      [title, ...names].flatMap((name) => [name, unaccented(name)]),
    )) {
      const first = searchLocalizedExercises({ query }, 'sq', true)[0]?.id;
      if (first !== id) failures.push(`${query}: ${first} instead of ${id}`);
    }
  }
  expect(failures).toEqual([]);
});

it('finds equipment and muscles using Albanian search terms', () => {
  for (const [id, names] of Object.entries(aliases.equipment))
    for (const query of names)
      expect(searchEquipment(query).map((item) => item.id)).toContain(id);

  for (const query of aliases.muscle.chest)
    expect(
      searchLocalizedExercises({ query }, 'sq', true).map((item) => item.id),
    ).toContain('barbell-bench-press');
  for (const query of aliases.muscle.hamstrings)
    expect(
      searchLocalizedExercises({ query }, 'sq', true).map((item) => item.id),
    ).toContain('glute-ham-raise');
});

it('uses only a low-ranked exact Albanian fallback in existing UI languages', () => {
  const query = prepareExerciseQuery('vrap në tapet vrapimi');
  expect(exerciseSearchScore('treadmill-running', query, 'sq')).toBeGreaterThan(
    0,
  );
  expect(exerciseSearchScore('treadmill-running', query, 'en')).toBe(1);
  expect(exerciseSearchScore('treadmill-running', query, 'lv')).toBe(1);
  expect(
    exerciseSearchScore(
      'treadmill-running',
      prepareExerciseQuery('pajisje vrapimi'),
      'en',
    ),
  ).toBe(0);
  expect(
    exerciseSearchScore(
      'incline-dumbbell-press',
      prepareExerciseQuery('hantel'),
      'de',
    ),
  ).toBe(980);
});

it('uses Albanian presentation on runtimes without Albanian ICU tables', () => {
  const formatNumberLocales = Intl.NumberFormat.supportedLocalesOf.bind(
    Intl.NumberFormat,
  );
  const formatDateLocales = Intl.DateTimeFormat.supportedLocalesOf.bind(
    Intl.DateTimeFormat,
  );
  const numberSupport = jest
    .spyOn(Intl.NumberFormat, 'supportedLocalesOf')
    .mockImplementation((locale, options) =>
      locale === 'sq-AL' ? [] : formatNumberLocales(locale, options),
    );
  const dateSupport = jest
    .spyOn(Intl.DateTimeFormat, 'supportedLocalesOf')
    .mockImplementation((locale, options) =>
      locale === 'sq-AL' ? [] : formatDateLocales(locale, options),
    );
  try {
    expect(formatNumber('sq', 12345.6)).toBe('12\u00a0345,6');
    expect(formatEntryNumber('sq', '62.5')).toBe('62,5');
    expect(
      formatNumber('sq', 12.5, {
        style: 'unit',
        unit: 'mile',
        unitDisplay: 'short',
      }),
    ).toBe('12,5 mi');
    const t = createTranslator('sq');
    expect(t('filter.saved', { count: 1000 })).toContain('1\u00a0000');
    const date = Date.UTC(2026, 11, 15, 23, 5);
    expect(
      formatDate('sq', date, {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }),
    ).toBe('dhjetor 2026');
    expect(formatDate('sq', date, { dateStyle: 'full', timeZone: 'UTC' })).toBe(
      'e martë, 15 dhjetor 2026',
    );
    expect(
      formatDate('sq', date, {
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'Europe/Tirane',
      }),
    ).toBe('16 dhjetor në 12:05 p.d.');
    expect(
      projectDatePicker(date, undefined, undefined, 'sq-AL').columns[1][11],
    ).toBe('dhjetor');
    expect(
      formatNumber('sq', 0.125, { style: 'percent', maximumFractionDigits: 1 }),
    ).toBe('12,5%');
    expect(formatNumber('en', 62.5)).toBe('62.5');
  } finally {
    numberSupport.mockRestore();
    dateSupport.mockRestore();
  }
});
