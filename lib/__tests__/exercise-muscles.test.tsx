import Svg, { Path } from 'react-native-svg';
import { palettes } from '../theme';
import * as Native from 'react-native';
import { AppButton } from '../../components/AppButton';
import { MuscleFunction } from '../../components/MuscleFunction';
import { muscleTaxonomy } from '../exercise-taxonomy';
import { ExerciseMuscles } from '../../components/ExerciseMuscles';
import { ExerciseTechnique } from '../../components/ExerciseTechnique';
import { ExerciseEquipmentSheet } from '../../components/ExerciseEquipmentSheet';
import { MuscleMap } from '../../components/MuscleMap';
import { LocalizationProvider } from '../../components/LocalizationProvider';
import { LocaleStore } from '../i18n/preference-store';
import { findExercise } from '../exercise-library';
import { isPressable } from './pressable';

const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));
const press = (v: any, name: string) =>
  act(() =>
    v.root
      .findAll(isPressable)
      .find((n: any) => n.props.accessibilityLabel === name)!
      .props.onPress(),
  );
const copy = (v: any) =>
  v.root
    .findAllByType(Native.Text)
    .map((n: any) => n.props.children)
    .join(' ');

afterEach(() => jest.restoreAllMocks());

it.each([
  [320, 1, 'column'],
  [390, 1.5, 'column'],
  [390, 1, 'row'],
] as const)(
  'keeps labels readable at width %s and fontScale %s',
  (width, fontScale, direction) => {
    jest
      .spyOn(jest.requireActual('react-native'), 'useWindowDimensions')
      .mockReturnValue({ width, height: 844, scale: 3, fontScale });
    let v: any;
    act(() => {
      v = create(<ExerciseMuscles exercise={findExercise('hammer-curl')!} />);
    });
    const row = v.root
      .findAllByType(Native.View)
      .find((n: any) => n.props.testID === 'exercise-muscle-summary')!;
    expect(Native.StyleSheet.flatten(row.props.style).flexDirection).toBe(
      direction,
    );
    expect(copy(v)).toContain('None listed');
    const map = v.root.findByType(MuscleMap);
    expect(map.props.muscles.filter((m: any) => m.secondary)).toEqual([]);
    act(() => v.unmount());
  },
);

it('retains the lower-back projection caveat in summary and expanded details', () => {
  let v: any;
  act(() => {
    v = create(
      <ExerciseMuscles exercise={findExercise('barbell-deadlift')!} />,
    );
  });
  expect(copy(v)).toContain('schematic projections beneath fascia');
  press(v, 'Muscle details for Barbell Deadlift');
  expect(copy(v).match(/schematic projections beneath fascia/g)).toHaveLength(
    2,
  );
  act(() => v.unmount());
});

it('closes stale details and follows the selected exact equipment variant', () => {
  let v: any;
  act(() => {
    v = create(
      <ExerciseTechnique
        exercise={findExercise('lat-pulldown-close-neutral-v-handle')!}
        onClose={() => {}}
      />,
    );
  });
  press(v, 'Muscle details for Close Neutral V-Handle Lat Pulldown');
  expect(v.root.findAllByType(MuscleMap)).toHaveLength(2);
  // Open the existing picker callback through its real equipment row.
  const equipment = v.root
    .findAll(isPressable)
    .find((n: any) =>
      n.props.accessibilityLabel?.startsWith('Change equipment:'),
    )!;
  act(() => equipment.props.onPress());
  act(() =>
    v.root
      .findByType(ExerciseEquipmentSheet)
      .props.onSelect('lat-pulldown-wide-pronated-bar'),
  );
  expect(v.root.findAllByType(MuscleMap)).toHaveLength(1);
  expect(
    v.root
      .findAll(isPressable)
      .some(
        (n: any) =>
          n.props.accessibilityLabel ===
          'Muscle details for Wide Pronated Bar Lat Pulldown',
      ),
  ).toBe(true);
  act(() => v.unmount());
});

it('updates role copy in all four languages while details stay open', async () => {
  const store = new LocaleStore(
    { getItem: async () => null, setItem: async () => {} },
    () => ['en'],
  );
  let v: any;
  await act(async () => {
    v = create(
      <LocalizationProvider store={store}>
        <ExerciseMuscles exercise={findExercise('dumbbell-biceps-curl')!} />
      </LocalizationProvider>,
    );
  });
  press(v, 'Muscle details for Dumbbell Biceps Curl');
  for (const [locale, expected] of [
    ['ru', 'Работающие мышцы'],
    ['de', 'Beanspruchte Muskeln'],
    ['fr', 'Muscles sollicités'],
    ['en', 'Working muscles'],
  ] as const) {
    await act(async () => {
      await store.select(locale);
    });
    expect(copy(v)).toContain(expected);
    expect(v.root.findAllByType(MuscleMap)).toHaveLength(2);
  }
  act(() => v.unmount());
});

it('explains upper-back projection in summary and expanded exercise details', () => {
  let v: any;
  act(() => {
    v = create(
      <ExerciseMuscles exercise={findExercise('seated-cable-row')!} />,
    );
  });
  expect(copy(v)).toContain('beneath trapezius');
  press(v, 'Muscle details for Seated Cable Row');
  expect(copy(v).match(/beneath trapezius/g)).toHaveLength(2);
  act(() => v.unmount());
});

it('explains rear-shoulder regional coverage in summary and details', () => {
  let v: any;
  act(() => {
    v = create(
      <ExerciseMuscles exercise={findExercise('seated-cable-row')!} />,
    );
  });
  expect(copy(v)).toContain('rear/lateral boundary is approximate');
  press(v, 'Muscle details for Seated Cable Row');
  expect(copy(v).match(/rear\/lateral boundary is approximate/g)).toHaveLength(
    2,
  );
  act(() => v.unmount());
});

it('explains partial adductor coverage without a missing-group warning', () => {
  let v: any;
  act(() => {
    v = create(
      <ExerciseMuscles exercise={findExercise('machine-hip-adduction')!} />,
    );
  });
  expect(copy(v)).toContain('selected visible medial-thigh patches');
  expect(copy(v)).not.toContain('Not highlighted on this map:');
  press(v, 'Muscle details for Machine Hip Adduction');
  expect(copy(v).match(/selected visible medial-thigh patches/g)).toHaveLength(
    2,
  );
  act(() => v.unmount());
});

it.each(muscleTaxonomy)(
  'uses a matching catalog exercise for $id',
  ({ id }) => {
    let view: ReturnType<typeof create>;
    const onExample = jest.fn();
    act(() => {
      view = create(<MuscleFunction id={id} onExample={onExample} />);
    });
    act(() => view.root.findByType(AppButton).props.onPress());
    const example = onExample.mock.calls[0][0];
    expect([...example.primaryMuscles, ...example.secondaryMuscles]).toContain(
      id,
    );
    act(() => view.unmount());
  },
);

it('shows all four names and explains the two unavailable surface regions', () => {
  let v: any;
  act(() => {
    v = create(
      <ExerciseMuscles exercise={findExercise('machine-hip-abduction')!} />,
    );
  });
  const compact = v.root.findByType(MuscleMap);
  expect(compact.props.focusHips).toBe(true);
  expect(
    compact
      .findAllByType(Svg)
      .map((svg: { props: { viewBox: string } }) => svg.props.viewBox),
  ).toEqual(['207 375 320 380', '778 375 320 380']);
  expect(copy(v)).toContain('Gluteus medius · Gluteus minimus');
  expect(copy(v)).toContain(
    'Tensor fasciae latae · Upper fibers of gluteus maximus',
  );
  press(v, 'Muscle details for Seated Hip Abduction (Machine)');
  const [, expanded] = v.root.findAllByType(MuscleMap);
  expect(expanded.props.focusHips).toBeUndefined();
  expect(expanded.findAllByType(Svg)).toHaveLength(1);
  expect(copy(v)).toContain('lies beneath the gluteus medius');
  expect(copy(v)).toContain('without a separate boundary for these fibers');
  act(() => v.unmount());
});

it('shows the full Face Pull atlas with standard highlights in both modes', () => {
  let v: any;
  act(() => {
    v = create(
      <ExerciseMuscles exercise={findExercise('cable-rope-face-pull')!} />,
    );
  });
  const compact = v.root.findByType(MuscleMap);
  expect(compact.findAllByType(Svg)).toHaveLength(1);
  expect(compact.findByType(Svg).props.viewBox).toBe('40 0 1232 1199');
  expect(copy(v)).toContain('Rhomboids');
  expect(copy(v)).toContain('Middle trapezius · Infraspinatus · Biceps');
  expect(copy(v)).toContain('beneath trapezius');
  expect(copy(v).match(/Middle trapezius/g)).toHaveLength(2);
  const expected = [
    ['posterior-shoulder-surface-left-reference', 'musclePrimary'],
    ['posterior-shoulder-surface-right-reference', 'musclePrimary'],
    ['upper-back-projection-left', 'musclePrimary'],
    ['upper-back-projection-right', 'musclePrimary'],
    ['infraspinatus-left', 'muscleSecondary'],
    ['infraspinatus-right', 'muscleSecondary'],
    ['biceps-left-reference', 'muscleSecondary'],
    ['biceps-right-reference', 'muscleSecondary'],
  ] as const;
  const hasActiveRegion = (map: any) => {
    const highlighted = map
      .findAllByType(Path)
      .filter((item: any) =>
        [palettes.light.musclePrimary, palettes.light.muscleSecondary].includes(
          item.props.fill,
        ),
      );
    expect(highlighted).toHaveLength(expected.length);
    for (const [id, color] of expected) {
      const path = highlighted.find(
        (item: any) => item.props.testID === `anatomical-region-${id}`,
      );
      expect(path?.props.fill).toBe(palettes.light[color]);
      expect(path?.props.strokeDasharray).toBeUndefined();
    }
  };
  hasActiveRegion(compact);
  press(v, 'Muscle details for Cable Rope Face Pull');
  const [, expanded] = v.root.findAllByType(MuscleMap);
  expect(expanded.findByType(Svg).props.viewBox).toBe(
    compact.findByType(Svg).props.viewBox,
  );
  hasActiveRegion(expanded);
  act(() => v.unmount());
});

it('shows the illustrated fixed Face Pull rope in Technique', () => {
  let v: any;
  act(() => {
    v = create(
      <ExerciseTechnique
        exercise={findExercise('cable-rope-face-pull')!}
        onClose={() => {}}
      />,
    );
  });
  expect(copy(v)).toContain('Rope');
  act(() => v.unmount());
});
