import { findExercise, filterExercises } from '@/lib/exercise-library';
import { defaultExerciseEquipment } from '@/lib/exercise-equipment-catalog';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { localeRegistry, type AppLocale } from '@/lib/i18n/registry';
import { searchAliases } from '@/lib/i18n/search/aliases';
import { resolvePilotWordmark } from '@/lib/exercise-pilot-wordmark';

const id = 'treadmill-running';
const equipment = 'treadmill-machine';
it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds the running variant by local copy and aliases in %s',
  (locale) => {
    const name = catalogLabel(locale, 'exercise', id, '');
    expect(name).not.toBe('');
    const machine = catalogLabel(locale, 'equipment', equipment, '');
    expect(machine).not.toBe('');
    for (const query of new Set([
      name,
      ...searchAliases[locale].exercise[id],
    ])) {
      expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(id);
    }
  },
);
it('keeps walking distinct and resolves four running frames', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'cardio',
    measurement: 'duration',
    primaryMuscles: ['quadriceps', 'calves', 'glutes'],
    secondaryMuscles: ['hamstrings'],
  });
  expect(defaultExerciseEquipment(id)).toEqual([equipment]);
  expect(
    searchLocalizedExercises({ query: 'Treadmill walking' }, 'en')[0]?.id,
  ).toBe('treadmill-walking');
  expect(
    searchLocalizedExercises({ query: 'cable chest fly' }, 'en')[0]?.id,
  ).toBe('cable-chest-fly');
  expect(
    filterExercises([findExercise(id)!], { equipment: 'machine' }),
  ).toHaveLength(1);
  expect(resolvePilotWordmark(equipment, 'male', 'start')).not.toBeNull();
  expect(defaultExerciseEquipment('treadmill-walking')).toEqual([equipment]);
  expect(
    searchLocalizedExercises({ query: 'Treadmill' }, 'en').map((x) => x.id),
  ).toEqual(expect.arrayContaining(['treadmill-running', 'treadmill-walking']));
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
