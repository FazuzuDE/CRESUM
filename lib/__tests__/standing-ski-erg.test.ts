import { defaultExerciseEquipment } from '@/lib/exercise-equipment-catalog';
import { findExercise } from '@/lib/exercise-library';
import { cardioExerciseIds, readCardioTimers } from '@/lib/cardio-timer';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import { resolvePilotWordmark } from '@/lib/exercise-pilot-wordmark';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { localeRegistry, type AppLocale } from '@/lib/i18n/registry';
import { searchAliases } from '@/lib/i18n/search/aliases';

const id = 'standing-ski-erg';
const equipment = 'ski-erg-machine';

it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds standing SkiErg using all exercise aliases in %s',
  (locale) => {
    const name = catalogLabel(locale, 'exercise', id, '');
    const machine = catalogLabel(locale, 'equipment', equipment, '');
    const aliases = searchAliases[locale].exercise[id];
    expect(name).not.toBe('');
    expect(machine).not.toBe('');
    expect(aliases.length).toBeGreaterThanOrEqual(2);
    expect(
      searchAliases[locale].equipment[equipment].length,
    ).toBeGreaterThanOrEqual(2);
    for (const query of new Set([name, ...aliases])) {
      expect(
        searchLocalizedExercises({ query }, locale).some(
          (item) => item.id === id,
        ),
      ).toBe(true);
    }
  },
);

it('restores SkiErg alongside existing upright and recumbent timers', () => {
  const timers = {
    skiErg: {
      exerciseId: cardioExerciseIds.ski_erg,
      goalSeconds: 180,
      elapsedMs: 18000,
    },
    recumbent: {
      exerciseId: cardioExerciseIds.recumbent_bike,
      goalSeconds: 120,
      elapsedMs: 30000,
    },
    upright: {
      exerciseId: cardioExerciseIds.stationary_bike,
      goalSeconds: 120,
      elapsedMs: 0,
    },
  };
  expect(readCardioTimers(JSON.stringify(timers))).toEqual(
    new Map(Object.entries(timers)),
  );
  expect(timers.upright.exerciseId).toBe('upright-stationary-bike');
  expect(timers.recumbent.exerciseId).toBe('recumbent-bike');
  expect(timers.skiErg.exerciseId).toBe(id);
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'cardio',
    measurement: 'duration',
    primaryMuscles: ['lats', 'abs'],
  });
  expect(defaultExerciseEquipment(id)).toEqual([equipment]);
});

it('links the four approved phases and equipment wordmark', () => {
  const frames = [];
  for (const model of ['male', 'female'] as const) {
    for (const phase of ['start', 'finish'] as const) {
      frames.push(resolveExerciseArtwork(id, phase, model));
      expect(resolvePilotWordmark(id, model, phase)).toMatchObject({
        model,
        phase,
      });
    }
  }
  expect(frames).not.toContain(null);
  expect(new Set(frames).size).toBe(4);
  expect(resolvePilotWordmark(equipment, 'male', 'start')).not.toBeNull();
});
