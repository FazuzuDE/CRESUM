import { Image } from 'react-native';
import { TechniqueArtwork } from '@/components/TechniqueArtwork';
import { ExerciseArtworkWordmark } from '@/components/ExerciseArtworkWordmark';
import { MuscleMap } from '@/components/MuscleMap';
import { findExercise } from '@/lib/exercise-library';
import { defaultExerciseEquipment } from '@/lib/exercise-equipment-catalog';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import {
  catalogLabel,
  exerciseMuscleLabel,
  searchLocalizedExercises,
} from '@/lib/i18n/catalog';
import { localeRegistry, type AppLocale } from '@/lib/i18n/registry';
import { searchAliases } from '@/lib/i18n/search/aliases';
import { resolvePilotWordmark } from '@/lib/exercise-pilot-wordmark';
import { colors } from '@/lib/theme';

const { act, create } = jest.requireActual('react-test-renderer');
const id = 'incline-smith-machine-press';

it.each(Object.keys(localeRegistry) as AppLocale[])(
  'shows the distinct Smith-machine card and matches all queries in %s',
  (locale) => {
    const name = catalogLabel(locale, 'exercise', id, '');
    expect(name).not.toBe('');
    for (const query of [name, ...searchAliases[locale].exercise[id]]) {
      expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(id);
    }
    for (const part of [
      'pectoralis-major-clavicular',
      'pectoralis-major-sternocostal',
    ] as const)
      expect(exerciseMuscleLabel(locale, part)).not.toBe(part);
  },
);

it('logs repetitions with the Smith machine and bench and resolves four distinct frames', () => {
  expect(findExercise(id)).toMatchObject({
    measurement: 'repetitions',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front-delts', 'triceps'],
  });
  expect(findExercise(id)?.perSide).toBeUndefined();
  expect(defaultExerciseEquipment(id)).toEqual(['smith-machine', 'bench']);
  expect(
    searchLocalizedExercises({ query: 'incline barbell bench press' }, 'en')[0]
      ?.id,
  ).toBe('incline-barbell-bench-press');
  const frames = [];
  for (const model of ['male', 'female'] as const)
    for (const phase of ['start', 'finish'] as const) {
      frames.push(resolveExerciseArtwork(id, phase, model));
      expect(resolvePilotWordmark(id, model, phase)).toMatchObject({
        model,
        phase,
      });
    }
  expect(frames).not.toContain(null);
  expect(new Set(frames).size).toBe(4);
});

it.each([160, 340])(
  'clips the upper and lower chest masks independently on a %d high map',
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
    const top = region('pectoralis-major-clavicular-left');
    const lower = region('pectoralis-major-sternocostal-left');
    expect(top.props.fill).toBe(colors.musclePrimary);
    expect(lower.props.fill).toBe(colors.muscleSecondary);
    expect(top.props.clipPath).toMatch(/clavicular-left/);
    expect(lower.props.clipPath).toMatch(/sternocostal-left/);
    expect(region('deltoid-anterior-right').props.fill).toBe(
      colors.muscleSecondary,
    );
    expect(region('triceps-right-approved').props.fill).toBe(
      colors.muscleSecondary,
    );
    act(() => view.unmount());
  },
);

it('keeps the approved wordmark aligned to the visible image while a phase loads', () => {
  let view!: ReturnType<typeof create>;
  act(() => {
    view = create(<TechniqueArtwork imageKey={id} phase="START" />);
  });
  const phase = () => view.root.findByType(ExerciseArtworkWordmark).props.phase;
  act(() => view.root.findAllByType(Image)[0].props.onLoad());
  act(() => view.update(<TechniqueArtwork imageKey={id} phase="FINISH" />));
  expect(phase()).toBe('start');
  act(() => view.root.findAllByType(Image)[1].props.onLoad());
  expect(phase()).toBe('finish');
  act(() => view.unmount());
});
