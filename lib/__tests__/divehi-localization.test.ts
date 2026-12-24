import { catalogs } from '../i18n/messages';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import {
  formatLocaleTag,
  formatNumber,
  formatEntryNumber,
} from '../i18n/format';
import { createTranslator } from '../i18n/engine';
import { searchAliases } from '../i18n/search/aliases';
import { searchLocalizedExercises } from '../i18n/catalog';
import { searchEquipment } from '../i18n/search/engine';
import { exerciseLibrary } from '../exercise-library';
import {
  startWorkout,
  toggleSet,
  finishWorkout,
  updateSet,
} from '../workout-engine';
import { entryIsValid, normalizedEntry } from '../set-entry';
import {
  applyQuickSets,
  parseQuickSets,
  quickSetValues,
} from '../quick-set-entry';
import { newestFirstHistory } from '../workout-history';

it('offers Divehi only by explicit selection and preserves Thaana RTL and numeric entry', () => {
  for (const tag of ['dv', 'dv-MV', 'dv-Thaa-MV', 'dv-Latn-MV']) {
    expect(resolveLocale('system', [tag])).toBe('en');
    expect(resolveLocale('system', [tag, 'de-DE'])).toBe('de');
    expect(resolveLocale('dv', [tag, 'en'])).toBe('dv');
  }
  expect(localeRegistry.dv).toMatchObject({
    nativeName: 'ދިވެހިބަސް (Preview)',
    direction: 'rtl',
    released: false,
  });
  expect(formatLocaleTag('dv')).toBe('dv-MV');
  expect(formatNumber('dv', 1234.5)).toBe('1,234.5');
  expect(formatEntryNumber('dv', '١٢٫٥٠')).toBe('12.50');
  expect(Object.keys(catalogs.dv).sort()).toEqual(
    Object.keys(catalogs.en).sort(),
  );
});

it('retains the local search index with exact Thaana alternatives from other UI languages', () => {
  expect(Object.keys(searchAliases.dv.exercise)).toHaveLength(136);
  expect(Object.keys(searchAliases.dv.equipment)).toHaveLength(77);
  expect(Object.keys(searchAliases.dv.muscle)).toHaveLength(17);
  const aliases = searchAliases.dv.exercise['barbell-bench-press'];
  const query = aliases.find((v) => /\p{Script=Thaana}/u.test(v))!;
  for (const locale of ['dv', 'de'] as const) {
    expect(
      searchLocalizedExercises({ query }, locale).map((x) => x.id),
    ).toContain('barbell-bench-press');
  }
  const eq = searchAliases.dv.equipment.barbell.find((v) =>
    /\p{Script=Thaana}/u.test(v),
  )!;
  for (const locale of ['dv', 'de'] as const)
    expect(searchEquipment(eq, locale).map((x) => x.id)).toContain('barbell');
});

it.each(['12.5', '12,5', '١٢٫٥', '۱۲٫۵'])(
  'keeps canonical weight and reps through Divehi input %s and saved history',
  (weight) => {
    const id = 'barbell-bench-press';
    const session = startWorkout(
      { id: 'dv-test', name: 'ކަސްރަތު', exerciseIds: [id] },
      exerciseLibrary,
    );
    const target = session.exercises[0];
    const kg = catalogs.dv['progress.kg'];
    const draft = parseQuickSets(`${weight} ${kg} 10`, target, 'dv', kg, 1)!;
    const values = quickSetValues(draft.sets[0], draft.unit, id)!;
    const updated = applyQuickSets(session, session.id, target.id, [
      { id: target.sets[0].id, values },
    ]);
    const completed = toggleSet(
      updated,
      0,
      0,
      session.startedAt + 1000,
    ).session;
    const saved = newestFirstHistory([
      finishWorkout(completed, session.startedAt + 2000),
    ]);
    expect(saved[0].exercises[0].sets[0]).toMatchObject({
      weight: '12.5',
      reps: '10',
    });
    expect(
      createTranslator('dv')('common.setCount', { count: 2 }),
    ).not.toContain('{{');
  },
);

it('keeps left and right entry labels anatomically distinct in Divehi', () => {
  for (const key of [
    'workout.editLeft',
    'entry.exactLeft',
    'entry.decreaseLeft',
    'entry.increaseLeft',
  ] as const) {
    expect(catalogs.dv[key]).toContain('ލެފްޓް ފަރާތު');
    expect(catalogs.dv[key]).not.toContain('ރައިޓް');
    expect(catalogs.dv[key]).not.toContain('ކަނާތް');
  }
  for (const key of [
    'workout.editRight',
    'entry.exactRight',
    'entry.decreaseRight',
    'entry.increaseRight',
  ] as const) {
    expect(catalogs.dv[key]).toContain('ރައިޓް ފަރާތު');
    expect(catalogs.dv[key]).not.toContain('ލެފްޓް');
    expect(catalogs.dv[key]).not.toContain('ވާތް');
  }
  expect(catalogs.dv['entry.phLeft']).toBe('ލެފްޓް');
  expect(catalogs.dv['entry.phRight']).toBe('ރައިޓް');
  for (const key of [
    'history.bilateralSet',
    'progress.bilateral',
    'progress.loggedBilateral',
  ] as const) {
    expect(catalogs.dv[key]).toContain('{{reps}} ލެފްޓް / {{other}} ރައިޓް');
  }
});

it.each(['12.5', '12,5', '١٢٫٥', '۱۲٫۵'])(
  'retains distinct side repetitions in saved Divehi history with input %s',
  (weight) => {
    const id = 'kneeling-glute-kickback-machine';
    const values = normalizedEntry({ weight, reps: '٨', otherSideReps: '۶' });
    expect(values).toEqual({ weight: '12.5', reps: '8', otherSideReps: '6' });
    expect(entryIsValid(values, id)).toBe(true);
    const active = startWorkout(
      { id: 'dv-paired', name: 'QA', exerciseIds: [id] },
      exerciseLibrary,
    );
    const logged = toggleSet(
      updateSet(active, 0, 0, values),
      0,
      0,
      active.startedAt + 1000,
    ).session;
    const saved = newestFirstHistory(
      JSON.parse(
        JSON.stringify([finishWorkout(logged, active.startedAt + 2000)]),
      ),
    );
    expect(saved[0].exercises[0].sets[0]).toMatchObject(values);
  },
);
