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

it('selects Afghan Dari without replacing Iranian Persian', () => {
  for (const tag of ['fa-AF', 'fa-Arab-AF', 'prs', 'prs-AF', 'prs-Arab-AF'])
    expect(resolveLocale('system', [tag, 'en'])).toBe('fa-AF');
  for (const tag of ['fa', 'fa-IR', 'fa-Arab-IR'])
    expect(resolveLocale('system', [tag, 'en'])).toBe('fa');
  expect(resolveLocale('fa-AF', ['fa-IR'])).toBe('fa-AF');
  expect(localeRegistry['fa-AF'].direction).toBe('rtl');
  expect(
    catalogs['fa-AF']['catalog.exercise.upright-stationary-bike'],
  ).toContain('بایسکل');
});

it('formats Afghan Persian digits with the Gregorian calendar', () => {
  expect(formatLocaleTag('fa-AF')).toBe('fa-AF');
  expect(formatNumber('fa-AF', 12345.6)).toBe('۱۲٬۳۴۵٫۶');
  expect(formatEntryNumber('fa-AF', '۱۲٫۵')).toBe('12٫5');
  expect(formatEntryNumber('fa-AF', '12.5')).toBe('12٫5');
  expect(
    formatDate('fa-AF', Date.UTC(2026, 11, 19, 12), {
      dateStyle: 'medium',
      timeZone: 'UTC',
    }),
  ).toMatch(/۲۰۲۶/);
});

it.each(['fa', 'en-US'])(
  'keeps Afghan date and number presentation with reduced ICU (%s)',
  (fallback) => {
    const number = Intl.NumberFormat;
    const date = Intl.DateTimeFormat;
    const epoch = Date.UTC(2026, 11, 23, 12, 30);
    const numberSpy = jest
      .spyOn(Intl, 'NumberFormat')
      .mockImplementation((locale, options) => {
        return new number(
          locale === 'fa-AF' ? fallback : locale,
          locale === 'fa-AF' && fallback === 'en-US'
            ? { ...options, numberingSystem: 'latn' }
            : options,
        );
      });
    const dateSpy = jest
      .spyOn(Intl, 'DateTimeFormat')
      .mockImplementation((locale, options) => {
        const substitute =
          locale === 'fa-AF' || (locale === 'fa' && fallback === 'en-US');
        return new date(
          substitute ? fallback : locale,
          substitute && fallback === 'en-US'
            ? { ...options, numberingSystem: 'latn' }
            : options,
        );
      });
    try {
      expect(formatNumber('fa-AF', 12345.6)).toBe('۱۲٬۳۴۵٫۶');
      expect(
        formatDate('fa-AF', epoch, { month: 'long', timeZone: 'UTC' }),
      ).toBe('دسمبر');
      expect(
        formatDate('fa-AF', epoch, {
          dateStyle: 'short',
          timeStyle: 'short',
          timeZone: 'UTC',
        }),
      ).toBe('۲۰۲۶/۱۲/۲۳, ۱۲:۳۰');
      expect(
        formatDate('fa-AF', epoch, {
          dateStyle: 'long',
          timeStyle: 'short',
          timeZone: 'UTC',
        }),
      ).toBe('۲۳ دسمبر ۲۰۲۶ ساعت ۱۲:۳۰');
      const t = createTranslator('fa-AF', {
        ...catalogs['fa-AF'],
        'common.setCount': {
          one: '{{count, number}} ست',
          other: '{{count, number}} ست',
        },
      });
      expect(t('common.setCount', { count: 8 })).toBe('۸ ست');
    } finally {
      numberSpy.mockRestore();
      dateSpy.mockRestore();
    }
  },
);

it('covers authored aliases across locales', () => {
  const { exercise, equipment, muscle } = searchAliases['fa-AF'];
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  for (const locale of ['fa-AF', 'en'] as const) {
    const exerciseQuery = { query: 'بایسکل ثابت قائم' };
    const exerciseResults = searchLocalizedExercises(exerciseQuery, locale);
    const equipmentResults = searchEquipment('چوکی تمرین', locale);
    expect(exerciseResults.map(({ id }) => id)).toContain(
      'upright-stationary-bike',
    );
    expect(equipmentResults.map(({ id }) => id)).toContain('bench');
  }
});

it.each(['۱۲٫۵', '12,5', '12.5'])(
  'persists a completed set with weight entered as %s',
  (weight) => {
    const id = 'barbell-bench-press';
    const session = startWorkout(
      { id: 'dari-test', name: 'تمرین', exerciseIds: [id] },
      exerciseLibrary,
    );
    const target = session.exercises[0];
    const kg = catalogs['fa-AF']['progress.kg'];
    const draft = parseQuickSets(`${weight} ${kg} ۸`, target, 'fa-AF', kg, 1)!;
    const values = quickSetValues(draft.sets[0], draft.unit, id)!;
    const updated = applyQuickSets(session, session.id, target.id, [
      { id: target.sets[0].id, values },
    ]);
    const completed = toggleSet(
      updated,
      0,
      0,
      session.startedAt + 1_000,
    ).session;
    const history = newestFirstHistory([
      finishWorkout(completed, session.startedAt + 2_000),
    ]);
    expect(history[0].exercises[0].sets[0]).toMatchObject({
      weight: '12.5',
      reps: '8',
    });
    expect(
      parseQuickSets('۱۲٫٫۵ kg ۸', target, 'fa-AF', kg, 1),
    ).toBeUndefined();
  },
);
