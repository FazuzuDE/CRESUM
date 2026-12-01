import { findExercise } from '@/lib/exercise-library';
import { defaultExerciseEquipment } from '@/lib/exercise-equipment-catalog';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { localeRegistry, type AppLocale } from '@/lib/i18n/registry';
import { searchAliases } from '@/lib/i18n/search/aliases';
import { resolvePilotWordmark } from '@/lib/exercise-pilot-wordmark';

const id = 'incline-push-up';
it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds the hands-elevated push-up by local copy and aliases in %s',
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
it('keeps the existing flat push-up identity and resolves four incline phase frames', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'horizontal-push',
    measurement: 'repetitions',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front-delts', 'abs'],
  });
  expect(defaultExerciseEquipment(id)).toEqual(['bodyweight', 'bench']);
  expect(searchLocalizedExercises({ query: 'Push-Up' }, 'en')[0]?.id).toBe(
    'push-up',
  );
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
