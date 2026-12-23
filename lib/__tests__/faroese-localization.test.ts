import { exerciseLibrary } from '../exercise-library';
import { searchLocalizedExercises } from '../i18n/catalog';
import { createTranslator } from '../i18n/engine';
import {
  formatDate,
  formatEntryNumber,
  formatLocaleTag,
  formatNumber,
} from '../i18n/format';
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

it('selects Faroese Latin script and recognizes the Faroe Islands region', () => {
  for (const tag of ['fo', 'fo-FO', 'fo-Latn-FO'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('fo');
  expect(resolveLocale('system', ['fo-Cyrl-FO', 'de-DE'])).toBe('de');
  expect(formatLocaleTag('fo')).toBe('fo-FO');
  expect(formatNumber('fo', 12.5)).toBe('12,5');
  expect(formatEntryNumber('fo', '12.5')).toBe('12,5');
});

it('uses one for one, other for zero and other cardinals', () => {
  const t = createTranslator('fo', {
    'common.setCount': { one: 'eitt', other: 'onnur' },
  });
  for (const count of [1, -1])
    expect(t('common.setCount', { count })).toBe('eitt');
  for (const count of [0, 0.1, 1.1, 2, 11, 21])
    expect(t('common.setCount', { count })).toBe('onnur');
});

it('has complete authored alias coverage and discovers Faroese names across UI locales', () => {
  const { exercise, equipment, muscle } = searchAliases.fo;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  for (const locale of ['fo', 'de'] as const) {
    for (const form of ['NFC', 'NFD'] as const)
      expect(
        searchLocalizedExercises(
          { query: 'Knæliggjandi knæboygging við skivum'.normalize(form) },
          locale,
        ).some(({ id }) => id === 'plate-loaded-kneeling-leg-curl'),
      ).toBe(true);
    expect(
      searchEquipment('Tríkantað kaðalhandtak', locale).some(
        ({ id }) => id === 'v-handle',
      ),
    ).toBe(true);
  }
  expect(
    searchLocalizedExercises(
      { query: 'T-bar-romaskine med bryststøtte' },
      'da',
    )[0]?.id,
  ).toBe('chest-supported-t-bar-row');
});

it('preserves decimal-comma input in recorded history', () => {
  const libraryId = 'barbell-bench-press';
  const session = startWorkout(
    { id: 'fo-test', name: 'Venjing', exerciseIds: [libraryId] },
    exerciseLibrary,
  );
  const target = session.exercises[0];
  const kg = catalogs.fo['progress.kg'];
  const draft = parseQuickSets(`12,5 ${kg} 10`, target, 'fo', kg, 1)!;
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

it('preserves decimal punctuation and native Faroese dates when ICU omits Faroese', () => {
  const num = Intl.NumberFormat;
  const date = Intl.DateTimeFormat;
  const numberSpy = jest
    .spyOn(Intl, 'NumberFormat')
    .mockImplementation(
      (locale, options) =>
        new num(locale === 'fo-FO' ? 'en-US' : locale, options),
    );
  const dateSpy = jest
    .spyOn(Intl, 'DateTimeFormat')
    .mockImplementation(
      (locale, options) =>
        new date(locale === 'fo-FO' ? 'en-US' : locale, options),
    );
  try {
    expect(formatNumber('fo', 12345.6)).toBe('12.345,6');
    expect(formatNumber('fo', 0.2, { style: 'percent' })).toBe('20\u00a0%');
    const epoch = Date.UTC(2026, 11, 23, 14, 25);
    expect(
      formatDate('fo', epoch, { dateStyle: 'full', timeZone: 'UTC' }),
    ).toBe('mikudagur, 23. desember 2026');
    expect(
      formatDate('fo', epoch, {
        dateStyle: 'long',
        timeStyle: 'short',
        timeZone: 'UTC',
      }),
    ).toBe('23. desember 2026 kl. 14:25');
    const jan = Date.UTC(2026, 0, 2, 7, 9);
    expect(formatDate('fo', jan, { timeZone: 'UTC' })).toBe('02.01.2026');
    expect(formatDate('fo', jan, { dateStyle: 'short', timeZone: 'UTC' })).toBe(
      '02.01.26',
    );
    expect(
      createTranslator('fo', { ...catalogs.fo })('common.setCount', {
        count: 1001,
      }),
    ).toBe('1.001 sett');
  } finally {
    numberSpy.mockRestore();
    dateSpy.mockRestore();
  }
});
