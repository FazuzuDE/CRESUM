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

it('selects Pashto only for supported Arabic-script tags', () => {
  for (const tag of ['ps', 'ps-AF', 'ps-Arab-AF'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('ps');
  expect(resolveLocale('system', ['ps-Latn-AF', 'en-GB'])).toBe('en');
  expect(resolveLocale('ps', ['en-GB'])).toBe('ps');
  expect(localeRegistry.ps.direction).toBe('rtl');
  expect(localeRegistry.ps.released).toBe(false);
  expect(formatLocaleTag('ps')).toBe('ps-AF');
});

it('formats Pashto numbers, Gregorian dates and plurals', () => {
  expect(formatNumber('ps', 12345.6)).toBe('۱۲٬۳۴۵٫۶');
  expect(formatEntryNumber('ps', '۱۲٫۵')).toBe('12٫5');
  expect(normalizeDecimalInput('۱۲٫۵')).toBe('12.5');
  expect(normalizeInputDigits('۸')).toBe('8');
  expect(normalizeDecimalInput('۱۲٫٫۵')).toBeNull();
  const epoch = Date.UTC(2026, 11, 23, 12);
  const formatted = formatDate('ps', epoch, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  });
  expect(formatted).toMatch(/۲۰۲۶.*دسمبر.*۲۳/);
  const t = createTranslator('ps', {
    ...catalogs.ps,
    'common.setCount': {
      one: '{{count, number}} دوره',
      other: '{{count, number}} دورې',
    },
  });
  expect(t('common.setCount', { count: 1 })).toBe('۱ دوره');
  expect(t('common.setCount', { count: 8 })).toBe('۸ دورې');
});

it('uses Pashto fallback when the native runtime has reduced ICU', () => {
  const num = Intl.NumberFormat;
  const date = Intl.DateTimeFormat;
  const numberSpy = jest
    .spyOn(Intl, 'NumberFormat')
    .mockImplementation((locale, options) => {
      return new num(
        locale === 'ps-AF' ? 'en-US' : locale,
        locale === 'ps-AF' ? { ...options, numberingSystem: 'latn' } : options,
      );
    });
  const dateSpy = jest
    .spyOn(Intl, 'DateTimeFormat')
    .mockImplementation((locale, options) => {
      return new date(
        locale === 'ps-AF' ? 'en-US' : locale,
        locale === 'ps-AF' ? { ...options, numberingSystem: 'latn' } : options,
      );
    });
  try {
    expect(formatNumber('ps', 12345.6)).toBe('۱۲٬۳۴۵٫۶');
    expect(
      formatDate('ps', Date.UTC(2026, 8, 1), {
        month: 'long',
        timeZone: 'UTC',
      }),
    ).toBe('سپتمبر');
    expect(
      formatDate('ps', Date.UTC(2026, 11, 23), {
        dateStyle: 'short',
        timeZone: 'UTC',
      }),
    ).toBe('۲۰۲۶/۱۲/۲۳');
    expect(
      formatDate('ps', Date.UTC(2026, 11, 23, 12, 30), {
        dateStyle: 'short',
        timeStyle: 'short',
        timeZone: 'UTC',
      }),
    ).toBe('۲۰۲۶/۱۲/۲۳ ۱۲:۳۰');
    expect(
      formatDate('ps', Date.UTC(2026, 11, 23, 12, 30), {
        dateStyle: 'long',
        timeStyle: 'short',
        timeZone: 'UTC',
      }),
    ).toBe('۲۰۲۶ دسمبر ۲۳ په ۱۲:۳۰');
  } finally {
    numberSpy.mockRestore();
    dateSpy.mockRestore();
  }
});

it('covers exercise, attachment and muscle aliases', () => {
  const { exercise, equipment, muscle } = searchAliases.ps;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  for (const terms of [
    ...Object.values(exercise),
    ...Object.values(equipment),
    ...Object.values(muscle),
  ]) {
    expect(terms.length).toBeGreaterThanOrEqual(2);
    expect(new Set(terms).size).toBe(terms.length);
  }
  expect(exercise['machine-hack-squat']).toHaveLength(3);
  expect(exercise['cable-rope-face-pull'].length).toBeGreaterThanOrEqual(8);
  expect(exercise['rotary-torso'].length).toBeGreaterThanOrEqual(5);
  const backExtension = exercise['machine-seated-back-extension'];
  expect(backExtension.length).toBeGreaterThanOrEqual(5);
  for (const id of [
    'vertical-leg-press',
    'seated-abdominal-crunch',
    'standing-leg-curl',
    'glute-ham-raise',
  ] as const)
    expect(exercise[id].length).toBeGreaterThanOrEqual(3);
  for (const locale of ['ps', 'de', 'en'] as const) {
    const exerciseQuery = { query: 'ټي بار روو ماشین' };
    const exerciseResults = searchLocalizedExercises(exerciseQuery, locale);
    const equipmentResults = searchEquipment('لاستی لرونکی ګرد وزن', locale);
    expect(exerciseResults.map((item) => item.id)).toContain(
      'chest-supported-t-bar-row',
    );
    expect(equipmentResults.map((item) => item.id)).toContain('kettlebell');
  }
});

it.each(['۱۲٫۵', '12,5'])('persists weight and reps from %s', (weight) => {
  const id = 'barbell-bench-press';
  const session = startWorkout(
    { id: 'ps-test', name: 'روزنه', exerciseIds: [id] },
    exerciseLibrary,
  );
  const target = session.exercises[0];
  const kg = catalogs.ps['progress.kg'];
  const draft = parseQuickSets(`${weight} ${kg} ۸`, target, 'ps', kg, 1)!;
  const values = quickSetValues(draft.sets[0], draft.unit, id)!;
  const updated = applyQuickSets(session, session.id, target.id, [
    { id: target.sets[0].id, values },
  ]);
  const completed = toggleSet(updated, 0, 0, session.startedAt + 1_000).session;
  const history = newestFirstHistory([
    finishWorkout(completed, session.startedAt + 2_000),
  ]);
  expect(history[0].exercises[0].sets[0]).toMatchObject({
    weight: '12.5',
    reps: '8',
  });
});
