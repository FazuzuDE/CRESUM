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

const id = 'ez-bar-preacher-curl';
const equipment = 'preacher-curl-bench';

it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds the seated EZ preacher curl, localized aliases and catalog label in %s',
  (locale) => {
    const name = catalogLabel(locale, 'exercise', id, '');
    const machine = catalogLabel(locale, 'equipment', equipment, '');
    expect(name).not.toBe('');
    expect(machine).not.toBe('');
    for (const query of new Set([
      name,
      machine,
      ...searchAliases[locale].exercise[id],
      ...searchAliases[locale].equipment[equipment],
    ])) {
      expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(id);
    }
  },
);

it('keeps the standing EZ curl identity and links the concrete default equipment', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'isolation',
    measurement: 'repetitions',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
  });
  expect(findExercise(id)?.perSide).toBeUndefined();
  expect(defaultExerciseEquipment(id)).toEqual(['ez-bar', equipment]);
  expect(
    filterExercises([findExercise(id)!], { equipment: 'bench' }),
  ).toHaveLength(1);
  expect(
    exerciseEquipmentCatalog.find((item) => item.id === equipment),
  ).toBeDefined();
  expect(defaultExerciseEquipment('ez-bar-curl')).toEqual(['ez-bar']);
  expect(
    searchLocalizedExercises({ query: 'EZ Bar Biceps Curl' }, 'en')[0]?.id,
  ).toBe('ez-bar-curl');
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
