import { findExercise } from '@/lib/exercise-library';
import { defaultExerciseEquipment } from '@/lib/exercise-equipment-catalog';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { localeRegistry, type AppLocale } from '@/lib/i18n/registry';
import { searchAliases } from '@/lib/i18n/search/aliases';
import { resolvePilotWordmark } from '@/lib/exercise-pilot-wordmark';

const id = 'flat-dumbbell-fly';
it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds the flat fly by local copy and aliases in %s',
  (locale) => {
    const name = catalogLabel(locale, 'exercise', id, '');
    expect(name).not.toBe('');
    for (const query of new Set([
      name,
      ...searchAliases[locale].exercise[id],
    ])) {
      expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(id);
    }
  },
);
it('keeps the existing press/cable identities and resolves four flat-fly phase frames', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'isolation',
    measurement: 'repetitions',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front-delts'],
  });
  expect(defaultExerciseEquipment(id)).toEqual(['dumbbell', 'bench']);
  expect(
    searchLocalizedExercises({ query: 'dumbbell bench press' }, 'en')[0]?.id,
  ).toBe('dumbbell-bench-press');
  expect(
    searchLocalizedExercises({ query: 'cable chest fly' }, 'en')[0]?.id,
  ).toBe('cable-chest-fly');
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
});
