import { findTechnique } from '@/lib/exercise-technique';
import { findExercise, filterExercises } from '@/lib/exercise-library';
import { defaultExerciseEquipment } from '@/lib/exercise-equipment-catalog';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { localeRegistry, type AppLocale } from '@/lib/i18n/registry';
import { searchAliases } from '@/lib/i18n/search/aliases';
import { resolvePilotWordmark } from '@/lib/exercise-pilot-wordmark';

const id = 'glute-ham-raise';
const equipment = 'glute-ham-developer';

it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds the glute-ham raise by its localized name and aliases in %s',
  (locale) => {
    const name = catalogLabel(locale, 'exercise', id, '');
    const machine = catalogLabel(locale, 'equipment', equipment, '');
    const aliases = searchAliases[locale].exercise[id];
    expect(name).not.toBe('');
    expect(machine).not.toBe('');
    expect(aliases.length).toBeGreaterThanOrEqual(3);
    for (const query of new Set([name, ...aliases])) {
      expect(
        searchLocalizedExercises({ query }, locale).some(
          (item) => item.id === id,
        ),
      ).toBe(true);
    }
    expect(
      searchAliases[locale].equipment[equipment].length,
    ).toBeGreaterThanOrEqual(2);
  },
);

it('keeps GHD knee flexion distinct from back extensions and standing curls', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'isolation',
    measurement: 'repetitions',
    primaryMuscles: ['hamstrings'],
    secondaryMuscles: ['glutes', 'calves', 'lower-back'],
  });
  expect(findExercise('back-extension')?.id).toBe('back-extension');
  expect(findExercise('standing-leg-curl')?.id).toBe('standing-leg-curl');
  expect(findTechnique(id)?.sources).toContain(
    'nsca-glute-ham-raise-technique',
  );
  expect(defaultExerciseEquipment(id)).toEqual([equipment]);
  expect(
    filterExercises([findExercise(id)!], { equipment: 'machine' }),
  ).toHaveLength(1);
  expect(
    filterExercises([findExercise(id)!], { equipment: 'bodyweight' }),
  ).toHaveLength(1);
  expect(resolvePilotWordmark(equipment, 'male', 'start')).not.toBeNull();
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

it.each([
  'обратные скручивания',
  'обратное скручивание',
  'обратных скручиваний',
  'обратные скручивания на GHD',
  'обратное скручивание на ГХД',
  'глют хэм рэйз',
])('finds GHD by the Russian search-only phrase %s', (query) => {
  expect(
    searchLocalizedExercises({ query }, 'ru').map((item) => item.id),
  ).toContain(id);
  expect(findExercise(id)?.primaryMuscles).toEqual(['hamstrings']);
});

it('does not replace cable crunch or machine crunch in precise searches', () => {
  expect(
    searchLocalizedExercises({ query: 'скручивания на пресс сидя' }, 'ru')[0]
      ?.id,
  ).toBe('seated-abdominal-crunch');
  expect(searchLocalizedExercises({ query: 'cable crunch' }, 'en')[0]?.id).toBe(
    'cable-crunch',
  );
});
