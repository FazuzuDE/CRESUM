import { findExercise, filterExercises } from '@/lib/exercise-library';
import {
  defaultExerciseEquipment,
  exerciseEquipmentCatalog,
} from '@/lib/exercise-equipment-catalog';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { localeRegistry, type AppLocale } from '@/lib/i18n/registry';
import { searchAliases } from '@/lib/i18n/search/aliases';
import { resolvePilotWordmark } from '@/lib/exercise-pilot-wordmark';

const id = 'chin-up';
const equipment = 'pull-up-bar';

it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds the underhand chin-up, localized aliases and catalog label in %s',
  (locale) => {
    const name = catalogLabel(locale, 'exercise', id, '');
    const machine = catalogLabel(locale, 'equipment', equipment, '');
    expect(name).not.toBe('');
    expect(machine).not.toBe('');
    for (const query of new Set([
      name,
      ...searchAliases[locale].exercise[id],
    ])) {
      expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(id);
    }
  },
);

it('keeps the existing overhand pull-up identity and links the concrete default equipment', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'vertical-pull',
    measurement: 'repetitions',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'upper-back'],
  });
  expect(findExercise(id)?.perSide).toBeUndefined();
  expect(defaultExerciseEquipment(id)).toEqual(['bodyweight', equipment]);
  expect(
    filterExercises([findExercise(id)!], { equipment: 'bodyweight' }),
  ).toHaveLength(1);
  expect(
    exerciseEquipmentCatalog.find((item) => item.id === equipment),
  ).toBeDefined();
  expect(defaultExerciseEquipment('pull-up')).toEqual(['bodyweight']);
  expect(searchLocalizedExercises({ query: 'Pull-Up' }, 'en')[0]?.id).toBe(
    'pull-up',
  );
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
