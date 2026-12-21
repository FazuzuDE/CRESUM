import { exerciseLibrary } from '../exercise-library';
import { searchLocalizedExercises } from '../i18n/catalog';
import { createTranslator } from '../i18n/engine';
import {
  formatDate,
  formatEntryNumber,
  formatLocaleTag,
  formatNumber,
  normalizeDecimalInput,
  normalizeInputDigits,
} from '../i18n/format';
import { formatDistance } from '../i18n/measurements';
import { volumeNumber } from '../i18n/progress';
import { catalogs } from '../i18n/messages';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';
import { searchEquipment } from '../i18n/search/engine';
import {
  applyQuickSets,
  parseQuickSets,
  quickSetValues,
} from '../quick-set-entry';
import { finishWorkout, startWorkout, toggleSet } from '../workout-engine';
import { newestFirstHistory } from '../workout-history';

it('selects Lao-script Lao and formats numbers and dates consistently', () => {
  for (const tag of ['lo', 'lo-LA', 'lo-Laoo-LA'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('lo');
  expect(resolveLocale('system', ['lo-Latn-LA', 'en-GB'])).toBe('en');
  expect(localeRegistry.lo).toMatchObject({
    nativeName: 'ລາວ',
    direction: 'ltr',
  });
  expect(formatLocaleTag('lo')).toBe('lo-LA');
  expect(formatNumber('lo', 1234.5)).toBe('1.234,5');
  expect(createTranslator('lo')('muscle.completed', { count: 1234 })).toBe(
    '1.234 ຊຸດທີ່ສຳເລັດ',
  );
  expect(
    formatDate('lo', Date.UTC(2026, 11, 21, 12), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }),
  ).toBe('21 ທັນວາ 2026');
});

it('uses Lao numbers, dates and units when the runtime omits Lao ICU data', () => {
  const NumberFormat = Intl.NumberFormat;
  const DateTimeFormat = Intl.DateTimeFormat;
  const numberSpy = jest
    .spyOn(Intl, 'NumberFormat')
    .mockImplementation(
      (locale, options) =>
        new NumberFormat(locale === 'lo-LA' ? 'en-US' : locale, options),
    );
  const dateSpy = jest
    .spyOn(Intl, 'DateTimeFormat')
    .mockImplementation(
      (locale, options) =>
        new DateTimeFormat(locale === 'lo-LA' ? 'en-US' : locale, options),
    );
  try {
    expect(formatNumber('lo', 1234.5)).toBe('1.234,5');
    expect(formatEntryNumber('lo', '12.5')).toBe('12,5');
    expect(volumeNumber('lo', 12.5)).toBe('12,5');
    expect(formatDistance('lo', 12.5, 'kg')).toBe('12,5 ມ');
    expect(formatNumber('en', 1234.5)).toBe('1,234.5');
    const epoch = Date.UTC(2026, 0, 2, 7, 9);
    expect(
      formatDate('lo', epoch, { dateStyle: 'full', timeZone: 'UTC' }),
    ).toBe('ວັນສຸກ, 2 ມັງກອນ 2026');
    expect(formatDate('lo', epoch, { timeZone: 'UTC' })).toBe('2/1/2026');
  } finally {
    numberSpy.mockRestore();
    dateSpy.mockRestore();
  }
});

it('parses native digits without accepting an unfinished or malformed amount', () => {
  expect(normalizeInputDigits('໐໑໒໓໔໕໖໗໘໙')).toBe('0123456789');
  expect(normalizeInputDigits('໑໒.')).toBe('12.');
  expect(normalizeDecimalInput('໑໒.')).toBeNull();
  const exercise = {
    libraryId: 'barbell-bench-press',
    name: 'Barbell Bench Press',
  };
  const kg = catalogs.lo['progress.kg'];
  const expected = [
    { weight: '12.5', reps: '10' },
    { weight: '12.5', reps: '8' },
  ];
  for (const line of [
    '12.5 kg 10 8',
    '१२.५ kg १० ८',
    `໑໒.໕ ${kg} ໑໐ ໘`,
    `໑໒,໕ ${kg} ໑໐ ໘`,
  ]) {
    const draft = parseQuickSets(line, exercise, 'lo', kg, 2);
    expect(draft?.unit).toBe('kg');
    expect(
      draft?.sets.map((set) => quickSetValues(set, 'kg', exercise.libraryId)),
    ).toEqual(expected);
  }
  for (const line of [`໑໒..໕ ${kg} ໑໐`, `໑໒. ${kg} ໑໐`])
    expect(parseQuickSets(line, exercise, 'lo', kg, 2)).toBeUndefined();
});

it('retains a Lao-entered weight and rep count in the finished session', () => {
  const libraryId = 'barbell-bench-press';
  const session = startWorkout(
    { id: 'lo-test', name: 'Test', exerciseIds: [libraryId] },
    exerciseLibrary,
  );
  const target = session.exercises[0];
  const kg = catalogs.lo['progress.kg'];
  const draft = parseQuickSets(`໑໒.໕ ${kg} ໑໐`, target, 'lo', kg, 1)!;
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
    completedAt: session.startedAt + 1_000,
  });
});

it('covers every search group and finds Lao terms with either word breaks or common ligature spellings', () => {
  const { exercise, equipment, muscle } = searchAliases.lo;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  for (const locale of ['lo', 'de'] as const) {
    for (const query of [
      'ດຶງເຊືອກລູກລອກມາຫາໜ້າ',
      'ດຶງເຊືອກ ລູກລອກມາຫາໜ້າ',
      'ດຶງເຊືອກ\u200bລູກລອກມາຫາໜ້າ',
      'ດຶງເຊືອກລູກລອກມາຫາຫນ້າ',
    ]) {
      expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(
        'cable-rope-face-pull',
      );
    }
    for (const query of [
      'ແກນເຫຼັກຍາວສຳລັບໃສ່ແຜ່ນນ້ຳໜັກ',
      'ແກນເຫຼັກ ຍາວສຳລັບໃສ່ແຜ່ນນ້ຳໜັກ',
      'ແກນເຫຼັກ\u200bຍາວສຳລັບໃສ່ແຜ່ນນ້ຳໜັກ',
      'ແກນເຫຼັກຍາວສຳລັບໃສ່ແຜ່ນນ້ຳຫນັກ',
    ]) {
      expect(searchEquipment(query, locale)[0]?.id).toBe('barbell');
    }
  }
});
