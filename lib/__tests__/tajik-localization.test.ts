import { exerciseLibrary } from '../exercise-library';
import { searchLocalizedExercises } from '../i18n/catalog';
import { createTranslator } from '../i18n/engine';
import { formatDate, formatLocaleTag, formatNumber } from '../i18n/format';
import { catalogs } from '../i18n/messages';
import { resolveLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';
import { searchEquipment } from '../i18n/search/engine';
import {
  applyQuickSets,
  parseQuickSets,
  quickSetValues,
} from '../quick-set-entry';
import { finishWorkout, startWorkout, toggleSet } from '../workout-engine';
import { newestFirstHistory } from '../workout-history';

it('selects Tajik Cyrillic without claiming coverage of other scripts', () => {
  for (const tag of ['tg', 'tg-TJ', 'tg-Cyrl-TJ'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('tg');
  expect(resolveLocale('system', ['tg-Arab-TJ', 'en-GB'])).toBe('en');
  expect(resolveLocale('system', ['tg-Latn-TJ', 'de-DE'])).toBe('de');
  expect(formatLocaleTag('tg')).toBe('tg-TJ');
  expect(formatNumber('tg', 12.5)).toBe('12,5');
});

it('applies CLDR Tajik cardinals when the runtime omits Tajik plural rules', () => {
  const support = Intl.PluralRules.supportedLocalesOf.bind(Intl.PluralRules);
  const spy = jest
    .spyOn(Intl.PluralRules, 'supportedLocalesOf')
    .mockImplementation((locale, options) =>
      locale === 'tg' ? [] : support(locale, options),
    );
  try {
    const t = createTranslator('tg', {
      'common.setCount': { one: 'як', other: 'дигар' },
    });
    for (const count of [0, 0.5, 1, -1])
      expect(t('common.setCount', { count })).toBe('як');
    for (const count of [1.1, 2, 11, 21])
      expect(t('common.setCount', { count })).toBe('дигар');
  } finally {
    spy.mockRestore();
  }
});

it('indexes equipment, exercise and muscle coverage and finds Tajik aliases across interfaces', () => {
  const { exercise, equipment, muscle } = searchAliases.tg;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  for (const locale of ['tg', 'de'] as const) {
    for (const form of ['NFC', 'NFD'] as const)
      expect(
        searchLocalizedExercises(
          {
            query: 'боло бурдани гантелҳо аз паҳлу барои китф'.normalize(form),
          },
          locale,
        )[0]?.id,
      ).toBe('dumbbell-lateral-raise');
    expect(searchEquipment('мила барои дискҳои вазн', locale)[0]?.id).toBe(
      'barbell',
    );
  }
});

it('retains decimal-comma input in completed workouts', () => {
  const libraryId = 'barbell-bench-press';
  const session = startWorkout(
    { id: 'tg-test', name: 'Санҷиш', exerciseIds: [libraryId] },
    exerciseLibrary,
  );
  const target = session.exercises[0];
  const kg = catalogs.tg['progress.kg'];
  const draft = parseQuickSets(`12,5 ${kg} 10`, target, 'tg', kg, 1)!;
  const values = quickSetValues(draft.sets[0], draft.unit, libraryId)!;
  const updated = applyQuickSets(session, session.id, target.id, [
    { id: target.sets[0].id, values },
  ]);
  const completed = toggleSet(updated, 0, 0, session.startedAt + 1_000).session;
  const history = newestFirstHistory([
    finishWorkout(completed, session.startedAt + 2_000),
  ]);
  expect(history[0].exercises[0].sets[0]).toMatchObject({
    weight: '12.5',
    reps: '10',
  });
});

it('retains decimal comma and Cyrillic dates when device ICU omits Tajik', () => {
  const num = Intl.NumberFormat;
  const date = Intl.DateTimeFormat;
  const numberSpy = jest
    .spyOn(Intl, 'NumberFormat')
    .mockImplementation(
      (locale, options) =>
        new num(locale === 'tg-TJ' ? 'en-US' : locale, options),
    );
  const dateSpy = jest
    .spyOn(Intl, 'DateTimeFormat')
    .mockImplementation(
      (locale, options) =>
        new date(locale === 'tg-TJ' ? 'en-US' : locale, options),
    );
  try {
    expect(formatNumber('tg', 12345.6)).toBe('12\u00a0345,6');
    expect(formatNumber('tg', 0.2, { style: 'percent' })).toBe('20%');
    const epoch = Date.UTC(2026, 11, 22, 17, 5);
    expect(
      formatDate('tg', epoch, { dateStyle: 'full', timeZone: 'UTC' }),
    ).toBe('Сешанбе, 22 Декабр 2026');
    expect(
      formatDate('tg', epoch, {
        dateStyle: 'long',
        timeStyle: 'short',
        timeZone: 'Asia/Dushanbe',
      }),
    ).toBe('22 Декабр 2026 соати 22:05');
    const jan = Date.UTC(2026, 0, 2, 7, 9);
    expect(formatDate('tg', jan, { timeZone: 'UTC' })).toBe('2.1.2026');
    expect(formatDate('tg', jan, { dateStyle: 'short', timeZone: 'UTC' })).toBe(
      '02/01/26',
    );
    expect(
      createTranslator('tg', { ...catalogs.tg })('common.setCount', {
        count: 1001,
      }),
    ).toBe('1\u00a0001 сет');
  } finally {
    numberSpy.mockRestore();
    dateSpy.mockRestore();
  }
});

it.each([
  ['da', 'T-bar-romaskine med bryststøtte'],
  ['mk', 'Т бар машина со потпора'],
] as const)(
  'preserves the first T-bar search result in %s',
  (locale, query) => {
    expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(
      'chest-supported-t-bar-row',
    );
  },
);
