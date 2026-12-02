import { defaultExerciseEquipment } from '@/lib/exercise-equipment-catalog';
import { findExercise } from '@/lib/exercise-library';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import { resolvePilotWordmark } from '@/lib/exercise-pilot-wordmark';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { localeRegistry, type AppLocale } from '@/lib/i18n/registry';
import { searchAliases } from '@/lib/i18n/search/aliases';

const id = 'selectorized-preacher-curl';
const equipment = 'selectorized-preacher-machine';

it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds seated machine preacher curl using all exercise aliases in %s',
  (locale) => {
    const name = catalogLabel(locale, 'exercise', id, '');
    const machine = catalogLabel(locale, 'equipment', equipment, '');
    const aliases = searchAliases[locale].exercise[id];
    expect(name).not.toBe('');
    expect(machine).not.toBe('');
    expect(aliases.length).toBeGreaterThanOrEqual(2);
    const equipmentAliases = searchAliases[locale].equipment[equipment];
    expect(equipmentAliases.length).toBeGreaterThanOrEqual(2);
    for (const query of new Set([
      name,
      machine,
      ...aliases,
      ...equipmentAliases,
    ])) {
      expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(id);
    }
  },
);

it('is a repetitions-based machine variant distinct from the free EZ bar', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'isolation',
    measurement: 'repetitions',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
  });
  expect(defaultExerciseEquipment(id)).toEqual([equipment]);
  expect(defaultExerciseEquipment('ez-bar-preacher-curl')).not.toContain(
    equipment,
  );
  expect(
    searchLocalizedExercises({ query: 'selectorized preacher curl' }, 'en')[0]
      ?.id,
  ).toBe(id);
  expect(
    searchLocalizedExercises({ query: 'Seated EZ-Bar Preacher Curl' }, 'en')[0]
      ?.id,
  ).toBe('ez-bar-preacher-curl');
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
