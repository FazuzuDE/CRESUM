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

it('selects Turkmen Latin without claiming other scripts', () => {
  for (const tag of ['tk', 'tk-TM', 'tk-Latn-TM'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('tk');
  expect(resolveLocale('system', ['tk-Cyrl-TM', 'de-DE'])).toBe('de');
  expect(resolveLocale('system', ['tk-Arab-IR', 'en-GB'])).toBe('en');
  expect(formatLocaleTag('tk')).toBe('tk-TM');
  expect(formatNumber('tk', 12.5)).toBe('12,5');
});

it('preserves Turkmen dates and numbers without device ICU support', () => {
  const num = Intl.NumberFormat;
  const date = Intl.DateTimeFormat;
  const numberSpy = jest
    .spyOn(Intl, 'NumberFormat')
    .mockImplementation(
      (locale, options) =>
        new num(locale === 'tk-TM' ? 'en-US' : locale, options),
    );
  const dateSpy = jest
    .spyOn(Intl, 'DateTimeFormat')
    .mockImplementation(
      (locale, options) =>
        new date(locale === 'tk-TM' ? 'en-US' : locale, options),
    );
  try {
    expect(formatNumber('tk', 12345.6)).toBe('12\u00a0345,6');
    const epoch = Date.UTC(2026, 11, 22, 17, 5);
    expect(
      formatDate('tk', epoch, { dateStyle: 'short', timeZone: 'UTC' }),
    ).toBe('22.12.2026');
    expect(
      formatDate('tk', epoch, { dateStyle: 'full', timeZone: 'UTC' }),
    ).toBe('22 dekabr 2026 sişenbe');
    expect(formatDate('tk', epoch, { month: 'long', timeZone: 'UTC' })).toBe(
      'Dekabr',
    );
    expect(
      formatDate('tk', epoch, {
        dateStyle: 'long',
        timeStyle: 'short',
        timeZone: 'Asia/Ashgabat',
      }),
    ).toBe('22 dekabr 2026 sagat 22:05');
    const t = createTranslator('tk', {
      ...catalogs.tk,
      'common.setCount': {
        one: '{{count, number}} ýeke',
        other: '{{count, number}} köp',
      },
    });
    expect(t('common.setCount', { count: 1001 })).toBe('1\u00a0001 köp');
    expect(t('common.setCount', { count: 1 })).toBe('1 ýeke');
    expect(t('common.setCount', { count: 0 })).toBe('0 köp');
  } finally {
    numberSpy.mockRestore();
    dateSpy.mockRestore();
  }
});

it('covers exercise, equipment and muscle aliases', () => {
  const { exercise, equipment, muscle } = searchAliases.tk;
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
  for (const locale of ['tk', 'de', 'fr'] as const) {
    for (const query of [
      'Döş daýançly T-mil çekişi',
      'Dos dayancly T-mil cekisi',
    ])
      expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(
        'chest-supported-t-bar-row',
      );
    expect(searchEquipment('göni ştanga mili', locale)[0]?.id).toBe('barbell');
  }
  for (const [locale, query] of [
    ['da', 'T-bar-romaskine med bryststøtte'],
    ['mk', 'Т бар машина со потпора'],
  ] as const)
    expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(
      'chest-supported-t-bar-row',
    );
});

it('keeps canonical numbers after decimal-comma input and saving to history', () => {
  const id = 'barbell-bench-press';
  const session = startWorkout(
    { id: 'tk-test', name: 'Barlag', exerciseIds: [id] },
    exerciseLibrary,
  );
  const target = session.exercises[0];
  const kg = catalogs.tk['progress.kg'];
  const draft = parseQuickSets(`62,5 ${kg} 8`, target, 'tk', kg, 1)!;
  const values = quickSetValues(draft.sets[0], draft.unit, id)!;
  const updated = applyQuickSets(session, session.id, target.id, [
    { id: target.sets[0].id, values },
  ]);
  const completed = toggleSet(updated, 0, 0, session.startedAt + 1_000).session;
  const history = newestFirstHistory([
    finishWorkout(completed, session.startedAt + 2_000),
  ]);
  expect(history[0].exercises[0].sets[0]).toMatchObject({
    weight: '62.5',
    reps: '8',
  });
});
