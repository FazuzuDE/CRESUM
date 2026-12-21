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

it('selects Macedonian Cyrillic and applies local decimal, date and plural forms', () => {
  for (const tag of ['mk', 'mk-MK', 'mk-Cyrl-MK'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('mk');
  expect(resolveLocale('system', ['mk-Latn-MK', 'en-GB'])).toBe('en');
  expect(formatLocaleTag('mk')).toBe('mk-MK');
  expect(formatNumber('mk', 12345.6)).toBe('12.345,6');
  expect(
    formatDate('mk', Date.UTC(2026, 11, 21, 12), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }),
  ).toBe('21 декември 2026 г.');
  const t = createTranslator('mk');
  expect(t('muscle.completed', { count: 21 })).toBe('21 завршена серија');
  expect(t('muscle.completed', { count: 11 })).toBe('11 завршени серии');
});

it('indexes each Macedonian search group across interface languages', () => {
  const { exercise, equipment, muscle } = searchAliases.mk;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  for (const locale of ['mk', 'de'] as const) {
    for (const form of ['NFC', 'NFD'] as const)
      expect(
        searchLocalizedExercises(
          { query: 'лежејќи потисок за гради со шипка'.normalize(form) },
          locale,
        )[0]?.id,
      ).toBe('barbell-bench-press');
    expect(searchEquipment('долга права шипка за тегови', locale)[0]?.id).toBe(
      'barbell',
    );
  }
});

it('retains decimal-comma input in completed workouts', () => {
  const libraryId = 'barbell-bench-press';
  const session = startWorkout(
    { id: 'mk-test', name: 'Тест', exerciseIds: [libraryId] },
    exerciseLibrary,
  );
  const target = session.exercises[0];
  const kg = catalogs.mk['progress.kg'];
  const draft = parseQuickSets(`12,5 ${kg} 10`, target, 'mk', kg, 1)!;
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

it('preserves Macedonian numbers, dates and counted messages when ICU omits mk', () => {
  const num = Intl.NumberFormat;
  const date = Intl.DateTimeFormat;
  const numberSpy = jest
    .spyOn(Intl, 'NumberFormat')
    .mockImplementation(
      (locale, options) =>
        new num(locale === 'mk-MK' ? 'en-US' : locale, options),
    );
  const dateSpy = jest
    .spyOn(Intl, 'DateTimeFormat')
    .mockImplementation(
      (locale, options) =>
        new date(locale === 'mk-MK' ? 'en-US' : locale, options),
    );
  const supported = Intl.PluralRules.supportedLocalesOf.bind(Intl.PluralRules);
  const pluralSpy = jest
    .spyOn(Intl.PluralRules, 'supportedLocalesOf')
    .mockImplementation((locales, options) =>
      locales === 'mk' ? [] : supported(locales, options),
    );
  try {
    expect(formatNumber('mk', 12345.6)).toBe('12.345,6');
    expect(formatNumber('mk', 0.2, { style: 'percent' })).toBe('20\u00a0%');
    expect(formatNumber('mk', 12.5, { style: 'unit', unit: 'meter' })).toBe(
      '12,5 m',
    );
    expect(formatNumber('en', 12345.6)).toBe('12,345.6');
    const epoch = Date.UTC(2026, 11, 21, 17, 5);
    expect(formatDate('mk', epoch, { timeZone: 'UTC' })).toBe('21.12.2026 г.');
    expect(
      formatDate('mk', epoch, { dateStyle: 'full', timeZone: 'UTC' }),
    ).toBe('понеделник, 21 декември 2026 г.');
    expect(
      formatDate('mk', epoch, {
        dateStyle: 'long',
        timeStyle: 'short',
        timeZone: 'Europe/Skopje',
      }),
    ).toBe('21 декември 2026 г., во 18:05');
    const january = Date.UTC(2026, 0, 2, 7, 9);
    expect(formatDate('mk', january, { timeZone: 'UTC' })).toBe('2.1.2026 г.');
    expect(
      formatDate('mk', january, {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'UTC',
      }),
    ).toBe('2 јан. 2026 г., во 07:09');
    const t = createTranslator('mk', { ...catalogs.mk });
    expect(t('muscle.completed', { count: 1001 })).toBe(
      '1.001 завршена серија',
    );
    expect(t('muscle.completed', { count: 1011 })).toBe('1.011 завршени серии');
    expect(t('muscle.completed', { count: 1.1 })).toBe('1,1 завршена серија');
    expect(t('muscle.completed', { count: 1.11 })).toBe('1,11 завршени серии');
  } finally {
    numberSpy.mockRestore();
    dateSpy.mockRestore();
    pluralSpy.mockRestore();
  }
});
