import { MuscleMap } from '@/components/MuscleMap';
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
import { colors } from '@/lib/theme';

const { act, create } = jest.requireActual('react-test-renderer');
const id = 'machine-lateral-raise';
const equipment = 'lateral-raise-machine';

it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds the seated lateral-raise machine, localized aliases and catalog label in %s',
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

it('keeps the existing dumbbell/cable identities and links the concrete default equipment', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'isolation',
    measurement: 'repetitions',
    primaryMuscles: ['side-delts'],
    secondaryMuscles: ['front-delts'],
  });
  expect(findExercise(id)?.perSide).toBeUndefined();
  expect(defaultExerciseEquipment(id)).toEqual([equipment]);
  expect(
    filterExercises([findExercise(id)!], { equipment: 'machine' }),
  ).toHaveLength(1);
  expect(
    exerciseEquipmentCatalog.find((item) => item.id === equipment),
  ).toBeDefined();
  expect(defaultExerciseEquipment('dumbbell-lateral-raise')).toEqual([
    'dumbbell',
  ]);
  expect(
    searchLocalizedExercises({ query: 'cable lateral raise' }, 'en')[0]?.id,
  ).toBe('cable-lateral-raise');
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

it.each([160, 340])(
  'uses middle deltoids primary and front shoulders secondary at height %d',
  (height) => {
    const phaseRoles = findExercise(id)!;
    let view!: ReturnType<typeof create>;
    act(() => {
      view = create(
        <MuscleMap
          muscles={[
            ...phaseRoles.primaryMuscles.map((id) => ({
              id,
              primary: 1,
              secondary: 0,
            })),
            ...phaseRoles.secondaryMuscles.map((id) => ({
              id,
              primary: 0,
              secondary: 1,
            })),
          ]}
          height={height}
        />,
      );
    });
    const region = (key: string) =>
      view.root.findAllByProps({ testID: `anatomical-region-${key}` })[0];
    expect(region('deltoid-lateral-left').props.fill).toBe(
      colors.musclePrimary,
    );
    expect(region('deltoid-anterior-right').props.fill).toBe(
      colors.muscleSecondary,
    );
    act(() => view.unmount());
  },
);
