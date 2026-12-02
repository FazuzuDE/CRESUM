import { findExercise } from '@/lib/exercise-library';
import { defaultExerciseEquipment } from '@/lib/exercise-equipment-catalog';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import { resolvePilotWordmark } from '@/lib/exercise-pilot-wordmark';
import { findTechnique } from '@/lib/exercise-technique';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { localeRegistry, type AppLocale } from '@/lib/i18n/registry';
import { searchAliases } from '@/lib/i18n/search/aliases';

const id = 'seated-triceps-press';
const equipment = 'seated-triceps-press-machine';

it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds the seated triceps press by localized names and aliases in %s',
  (locale) => {
    const name = catalogLabel(locale, 'exercise', id, '');
    const machine = catalogLabel(locale, 'equipment', equipment, '');
    const aliases = searchAliases[locale].exercise[id];
    expect(name).not.toBe('');
    expect(machine).not.toBe('');
    expect(aliases.length).toBeGreaterThanOrEqual(2);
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

it('uses the specific selectorized machine and all four branded frames', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'isolation',
    measurement: 'repetitions',
    primaryMuscles: ['triceps'],
  });
  expect(defaultExerciseEquipment(id)).toEqual([equipment]);
  expect(defaultExerciseEquipment('assisted-dip-machine')).not.toContain(
    equipment,
  );
  expect(findTechnique(id)?.sources).toContain(
    'life-fitness-insignia-triceps-press',
  );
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
