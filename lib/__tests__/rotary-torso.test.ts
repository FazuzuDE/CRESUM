import { findTechnique } from '@/lib/exercise-technique';
import { findExercise, filterExercises } from '@/lib/exercise-library';
import { defaultExerciseEquipment } from '@/lib/exercise-equipment-catalog';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { localeRegistry, type AppLocale } from '@/lib/i18n/registry';
import { searchAliases } from '@/lib/i18n/search/aliases';
import { resolvePilotWordmark } from '@/lib/exercise-pilot-wordmark';

const id = 'rotary-torso';
const equipment = 'rotary-torso-machine';

it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds the seated torso rotation by its localized name and aliases in %s',
  (locale) => {
    const name = catalogLabel(locale, 'exercise', id, '');
    const machine = catalogLabel(locale, 'equipment', equipment, '');
    const aliases = searchAliases[locale].exercise[id];
    expect(name).not.toBe('');
    expect(machine).not.toBe('');
    expect(aliases.length).toBeGreaterThanOrEqual(5);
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

it('keeps seated torso rotation distinct from cable anti-rotation', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'core',
    measurement: 'repetitions',
    primaryMuscles: ['abs'],
    secondaryMuscles: [],
  });
  expect(
    findExercise('standing-cable-anti-rotation-press')?.equipment,
  ).toContain('cable');
  expect(
    defaultExerciseEquipment('standing-cable-anti-rotation-press'),
  ).not.toContain(equipment);
  expect(findTechnique(id)?.sources).toContain(
    'technogym-selection-rotary-torso',
  );
  expect(defaultExerciseEquipment(id)).toEqual([equipment]);
  expect(
    filterExercises([findExercise(id)!], { equipment: 'machine' }),
  ).toHaveLength(1);
  expect(
    filterExercises([findExercise(id)!], { equipment: 'cable' }),
  ).toHaveLength(0);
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
