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
import {
  formatGalicianDateFallback,
  formatGalicianNumberFallback,
} from '../i18n/galician-formats';

it('selects Galego by explicit preference or a compatible Latin device tag', () => {
  for (const tag of ['gl', 'gl-ES', 'gl-Latn-ES']) {
    expect(resolveLocale('system', [tag])).toBe('gl');
    expect(resolveLocale('gl', [tag, 'en'])).toBe('gl');
  }
  expect(resolveLocale('system', ['gl-Cyrl-ES', 'es-ES'])).toBe('es');
  expect(localeRegistry.gl).toMatchObject({
    nativeName: 'Galego',
    direction: 'ltr',
    released: false,
  });
  expect(formatLocaleTag('gl')).toBe('gl-ES');
  expect(formatNumber('gl', 1234.5, { minimumFractionDigits: 2 })).toBe(
    '1.234,50',
  );
  expect(formatEntryNumber('gl', '12.50')).toBe('12,50');
  expect(Object.keys(catalogs.gl).sort()).toEqual(
    Object.keys(catalogs.en).sort(),
  );
  expect(createTranslator('gl')('common.setCount', { count: 1 })).toBe(
    '1 serie',
  );
  expect(createTranslator('gl')('common.setCount', { count: 2 })).toBe(
    '2 series',
  );
});

it('preserves Galician decimal and Gregorian display when ICU data is absent', () => {
  const date = new Date(Date.UTC(2026, 11, 24, 13, 5));
  expect(
    formatGalicianNumberFallback(1234.5, {
      minimumFractionDigits: 2,
    }),
  ).toBe('1.234,50');
  expect(
    formatGalicianDateFallback(date, {
      dateStyle: 'full',
      timeZone: 'UTC',
    }),
  ).toBe('xoves, 24 de decembro de 2026');
  expect(
    formatGalicianDateFallback(date, {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
    }),
  ).toBe('13:05');
});

it('retains authored Galician search alternatives across UI languages', () => {
  expect(Object.keys(searchAliases.gl.exercise)).toHaveLength(136);
  expect(Object.keys(searchAliases.gl.equipment)).toHaveLength(77);
  expect(Object.keys(searchAliases.gl.muscle)).toHaveLength(17);
  const query = searchAliases.gl.exercise['barbell-bench-press'][0];
  const equipment = searchAliases.gl.equipment.barbell[0];
  for (const locale of ['gl', 'de'] as const) {
    expect(
      searchLocalizedExercises({ query }, locale).map((x) => x.id),
    ).toContain('barbell-bench-press');
    expect(searchEquipment(equipment, locale).map((x) => x.id)).toContain(
      'barbell',
    );
  }
});

it.each(['12.5', '12,5'])(
  'keeps canonical weight and reps through Galician input %s and saved history',
  (weight) => {
    const id = 'barbell-bench-press';
    const session = startWorkout(
      { id: 'gl-test', name: 'Adestramento', exerciseIds: [id] },
      exerciseLibrary,
    );
    const target = session.exercises[0];
    const kg = catalogs.gl['progress.kg'];
    const draft = parseQuickSets(`${weight} ${kg} 10`, target, 'gl', kg, 1)!;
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
      createTranslator('gl')('common.setCount', { count: 2 }),
    ).not.toContain('{{');
  },
);

it.each(['12.5', '12,5'])(
  'retains distinct side repetitions in saved Galician history with input %s',
  (weight) => {
    const id = 'kneeling-glute-kickback-machine';
    const values = normalizedEntry({ weight, reps: '8', otherSideReps: '6' });
    expect(values).toEqual({ weight: '12.5', reps: '8', otherSideReps: '6' });
    expect(entryIsValid(values, id)).toBe(true);
    const active = startWorkout(
      { id: 'gl-paired', name: 'QA', exerciseIds: [id] },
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
