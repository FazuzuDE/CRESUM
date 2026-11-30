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
const id = 'machine-hip-thrust';
const equipment = 'hip-thrust-machine';

it.each(Object.keys(localeRegistry) as AppLocale[])(
  'finds the exact machine, localized aliases and catalog label in %s',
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

it('keeps the existing barbell identity and links the concrete default equipment', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'hinge',
    measurement: 'repetitions',
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings'],
  });
  expect(findExercise(id)?.perSide).toBeUndefined();
  expect(defaultExerciseEquipment(id)).toEqual([equipment]);
  expect(
    filterExercises([findExercise(id)!], { equipment: 'machine' }),
  ).toHaveLength(1);
  expect(
    exerciseEquipmentCatalog.find((item) => item.id === equipment),
  ).toBeDefined();
  expect(defaultExerciseEquipment('barbell-hip-thrust')).toEqual([
    'barbell',
    'bench',
  ]);
  expect(
    searchLocalizedExercises({ query: 'barbell hip thrust' }, 'en')[0]?.id,
  ).toBe('barbell-hip-thrust');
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
  'shows bilateral gluteus maximus and assisted hamstrings at map height %d',
  (height) => {
    let view!: ReturnType<typeof create>;
    act(() => {
      view = create(
        <MuscleMap
          muscles={[]}
          regional={findExercise(id)?.regionalMuscles}
          height={height}
        />,
      );
    });
    const region = (key: string) =>
      view.root.findAllByProps({ testID: `anatomical-region-${key}` })[0];
    for (const side of ['left', 'right']) {
      expect(region(`gluteus-maximus-${side}`).props.fill).toBe(
        colors.musclePrimary,
      );
      expect(region(`hamstrings-${side}-biceps-femoris`).props.fill).toBe(
        colors.muscleSecondary,
      );
      expect(region(`gluteus-medius-${side}`).props.fill).not.toBe(
        colors.musclePrimary,
      );
    }
    act(() => view.unmount());
  },
);
