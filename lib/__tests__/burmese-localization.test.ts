import { exerciseLibrary } from '../exercise-library';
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
import {
  applyQuickSets,
  parseQuickSets,
  quickSetValues,
} from '../quick-set-entry';
import { finishWorkout, startWorkout, toggleSet } from '../workout-engine';
import { newestFirstHistory } from '../workout-history';

it('selects Burmese in Burmese script only and uses the Gregorian calendar', () => {
  for (const tag of ['my', 'my-MM', 'my-Mymr-MM'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('my');
  expect(resolveLocale('system', ['my-Latn-MM', 'en-GB'])).toBe('en');
  expect(localeRegistry.my).toMatchObject({
    nativeName: 'မြန်မာ',
    direction: 'ltr',
  });
  expect(formatLocaleTag('my')).toBe('my-MM');
  expect(formatNumber('my', 12.5)).toBe('၁၂.၅');
  expect(formatNumber('my', 1234.5)).toBe('၁,၂၃၄.၅');
  expect(
    formatDate('my', Date.UTC(2026, 11, 20, 12), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }),
  ).toBe('၂၀၂၆ ဒီဇင်ဘာ ၂၀');
});

it('preserves unfinished native drafts while canonicalizing completed weight and repetitions', () => {
  expect(normalizeInputDigits('၁၂.')).toBe('12.');
  expect(normalizeDecimalInput('၁၂.')).toBeNull();
  const exercise = {
    libraryId: 'barbell-bench-press',
    name: 'Barbell Bench Press',
  };
  const kg = catalogs.my['progress.kg'];
  const expected = [
    { weight: '12.5', reps: '10' },
    { weight: '12.5', reps: '8' },
  ];
  for (const line of [
    '12.5 kg 10 8',
    '၁၂.၅ kg ၁၀ ၈',
    `၁၂.၅ ${kg} ၁၀ ၈`,
    `၁၂,၅ ${kg} ၁၀ ၈`,
  ]) {
    const draft = parseQuickSets(line, exercise, 'my', kg, 2);
    expect(draft?.unit).toBe('kg');
    expect(
      draft?.sets.map((set) => quickSetValues(set, 'kg', exercise.libraryId)),
    ).toEqual(expected);
  }
  for (const line of [
    '၁၂..၅ kg ၁၀ ၈',
    '၁၂. kg ၁၀ ၈',
    '၁၂.၅ ကီ..လို ၁၀',
    '၁၂.၅ ကီလိုမီတာ ၁၀',
  ]) {
    expect(parseQuickSets(line, exercise, 'my', kg, 2)).toBeUndefined();
  }
});

it('finds authored Burmese aliases with or without a word break', () => {
  const { exercise, equipment, muscle } = searchAliases.my;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  for (const query of [
    'ဒေါင်လိုက် လက်ဂ်ပရက်စ်',
    'ဒေါင်လိုက်လက်ဂ်ပရက်စ်',
    'ဒေါင်လိုက်\u200bလက်ဂ်ပရက်စ်',
  ]) {
    for (const locale of ['my', 'en'] as const) {
      expect(
        searchLocalizedExercises({ query }, locale).map(({ id }) => id),
      ).toContain('vertical-leg-press');
    }
  }
  expect(searchEquipment('ဗီပုံ ကေဘယ်လ်လက်ကိုင်', 'en').map(({ id }) => id)).toContain(
    'v-handle',
  );
});

it('retains a Burmese-entered weight and rep count in the finished session', () => {
  const libraryId = 'barbell-bench-press';
  const session = startWorkout(
    { id: 'my-test', name: 'Test', exerciseIds: [libraryId] },
    exerciseLibrary,
  );
  const target = session.exercises[0];
  const kg = catalogs.my['progress.kg'];
  const draft = parseQuickSets(`၁၂.၅ ${kg} ၁၀`, target, 'my', kg, 1)!;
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
