import { RelatedExercises } from '../../components/RelatedExercises';
import { ExerciseArtwork } from '../../components/ExerciseArtwork';
import { relatedExercises } from '../related-exercises';
import { renderedText } from './rendered-text';
import { isPressable } from './pressable';
import { expectReadableText } from './text-contrast';
import {
  Dimensions,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import type { ReactElement } from 'react';
import { KeyboardControls } from '../../components/KeyboardControls';
import { ExerciseLibrary } from '../../components/ExerciseLibrary';
import { Workout } from '../../components/Workout';
import { AppPicker } from '../../components/AppPicker';
import { AppButton } from '../../components/AppButton';
import {
  AppThemeProvider,
  THEME_PREFERENCE_KEY,
} from '../../components/AppThemeProvider';
import { ExerciseTechnique } from '../../components/ExerciseTechnique';
import { ProfileSettings } from '../../components/ProfileSettings';
import { HOME_DESIGN_KEY } from '../../components/useHomeDesign';
import { appPalettes } from '../theme';
import { exerciseLibrary, findExercise } from '../exercise-library';
import { defaultTemplates } from '../workout-catalog';
import { startWorkout } from '../workout-engine';
import App from '../../app/index';
import { Dock } from '../../components/Dock';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { completeOnboardingForTest } from './onboarding-fixture';

const { act, create } = jest.requireActual('react-test-renderer');
type ScrollNode = {
  props: {
    horizontal?: boolean;
    keyboardShouldPersistTaps?: string;
    style?: StyleProp<ViewStyle>;
  };
};

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(async () => {}),
  NotificationFeedbackType: { Success: 'success' },
}));
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));

const renderLibrary = (element: ReactElement) => {
  let view!: ReturnType<typeof create>;
  act(() => {
    view = create(element);
  });
  return view;
};

const findPressable = (
  view: ReturnType<typeof create>,
  accessibilityLabel: string,
) =>
  view.root
    .findAll(isPressable)
    .find((node: { props: { accessibilityLabel?: string } }) =>
      node.props.accessibilityLabel?.startsWith(accessibilityLabel),
    );

const resultLabels = (view: ReturnType<typeof create>, prefix: string) =>
  view.root
    .findAll(isPressable)
    .map(
      (node: { props: { accessibilityLabel?: string } }) =>
        node.props.accessibilityLabel,
    )
    .filter((label: string | undefined): label is string =>
      Boolean(label?.startsWith(prefix)),
    );

const chooseFilter = (
  view: ReturnType<typeof create>,
  filter: string,
  value: string,
) => {
  act(() => findPressable(view, filter).props.onPress());
  const picker = view.root.findByType(AppPicker);
  const row = picker.props.columns[0].indexOf(value);
  expect(row).toBeGreaterThanOrEqual(0);
  act(() => picker.props.onChange(0, row));
  const done = view.root
    .findAllByType(AppButton)
    .find((node: { props: { title: string } }) => node.props.title === 'Done');
  act(() => done.props.onPress());
};

it.each([
  ['light', 'light', 'original'],
  ['dark', 'dark', 'original'],
  ['limeTempo', 'light', 'bca'],
] as const)(
  'keeps search, combined filters and exercise details usable in %s',
  async (palette, mode, design) => {
    const colors = appPalettes[palette];
    let view!: ReturnType<typeof create>;
    const storage = {
      getItem: async (key: string) =>
        ({ [THEME_PREFERENCE_KEY]: mode, [HOME_DESIGN_KEY]: design })[key] ??
        null,
      setItem: async () => {},
    };
    const libraryButton = () =>
      view.root
        .findAllByType(AppButton)
        .find(
          (node: { props: { title: string } }) =>
            node.props.title === 'Exercise Library',
        );
    const search = () => view.root.findByType(TextInput);
    const press = (label: string) =>
      act(async () => findPressable(view, label).props.onPress());
    const textColor = (
      control: ReturnType<typeof create>['root'],
      copy: string,
    ) =>
      StyleSheet.flatten(
        control
          .findAllByType(Text)
          .find(
            (node: { props: { children: unknown } }) =>
              node.props.children === copy,
          ).props.style,
      ).color;

    try {
      await act(async () => {
        view = create(
          <AppThemeProvider storage={storage}>
            <ProfileSettings
              templates={[]}
              history={[]}
              busy={false}
              createTemplate={jest.fn()}
              updateTemplate={jest.fn()}
              deleteTemplate={jest.fn()}
            />
          </AppThemeProvider>,
        );
      });
      await act(async () => libraryButton().props.onPress());
      const searchStyle = StyleSheet.flatten(search().props.style);
      expect(searchStyle).toMatchObject({
        backgroundColor: colors.surface,
        color: colors.textPrimary,
      });
      expectReadableText(searchStyle.color, searchStyle.backgroundColor);
      expectReadableText(
        search().props.placeholderTextColor,
        searchStyle.backgroundColor,
      );

      act(() => search().props.onChangeText('press'));
      expect(resultLabels(view, 'View Barbell Bench Press')).toHaveLength(1);
      chooseFilter(view, 'Filter muscle All', 'Chest');
      chooseFilter(view, 'Filter equipment All', 'Dumbbell');

      for (const [label, copy] of [
        ['Filter muscle Chest', 'Chest'],
        ['Filter equipment Dumbbell', 'Dumbbell'],
      ]) {
        const filter = findPressable(view, label);
        const { backgroundColor } = StyleSheet.flatten(
          filter.props.style({ pressed: false }),
        );
        expect(backgroundColor).toBe(colors.primaryTint);
        expectReadableText(textColor(filter, copy), backgroundColor);
      }

      const name = 'Incline Dumbbell Press';
      expect(resultLabels(view, 'View Barbell Bench Press')).toHaveLength(0);
      expect(resultLabels(view, 'View Dumbbell Shoulder Press')).toHaveLength(
        0,
      );
      expect(textColor(findPressable(view, `View ${name}`), name)).toBe(
        colors.textPrimary,
      );
      expectReadableText(
        textColor(findPressable(view, `Technique for ${name}`), 'Technique'),
        colors.surface,
      );
      await press(`View ${name}`);
      expect(view.root.findByType(ExerciseTechnique).props.exercise.id).toBe(
        'incline-dumbbell-press',
      );
      const technique = findPressable(view, 'Exercise detail Technique');
      expect(technique.props.accessibilityState.selected).toBe(true);
      expectReadableText(
        textColor(technique, 'Technique'),
        StyleSheet.flatten(technique.props.style).backgroundColor,
      );
      await press('Exercise detail Statistics');
      expect(
        findPressable(view, 'Exercise detail Statistics').props
          .accessibilityState.selected,
      ).toBe(true);
      await press('Exercise detail Related');
      const more = resultLabels(view, '').filter((label: string) =>
        label.includes(' more · '),
      );
      const visibleArt = () =>
        view.root
          .findByType(RelatedExercises)
          .findAllByType(ExerciseArtwork)
          .map((node: { props: { imageKey: string } }) => node.props.imageKey)
          .sort();
      const all = relatedExercises(findExercise('incline-dumbbell-press')!, {})
        .map(({ exercise }) => exercise.imageKey)
        .sort();
      expect(more).toHaveLength(2);
      expect(visibleArt()).toHaveLength(6);
      await press(more[0]);
      expect(findPressable(view, more[1])).toBeDefined();
      await press(more[1]);
      expect(resultLabels(view, 'Collapse · ')).toHaveLength(2);
      expect(visibleArt()).toEqual(all);
      await press('Collapse · Same muscles');
      expect(visibleArt().length).toBeLessThan(all.length);
      expect(findPressable(view, more[1])).toBeDefined();
      await press(more[1]);
      await press('Available only');
      expect(resultLabels(view, 'Collapse · ')).toHaveLength(0);
      expect(
        resultLabels(view, '').filter((label: string) =>
          label.includes(' more · '),
        ),
      ).toHaveLength(0);
      await press('View Push-Up,');
      const child = view.root.findAllByType(ExerciseTechnique)[1];
      expect(child.props.exercise.id).toBe('push-up');
      expect(child.props.readOnly).toBe(true);
      expect(child.props.renderAction).toBeUndefined();
      await act(async () => child.props.onClose());
      expect(
        findPressable(view, 'Available only').props.accessibilityState.checked,
      ).toBe(true);
      await press('Available only');
      expect(resultLabels(view, 'Collapse · ')).toHaveLength(2);
      expect(visibleArt()).toEqual(all);
      await press('Close exercise details');
      expect(search().props.value).toBe('press');
      expect(findPressable(view, 'Filter muscle Chest')).toBeDefined();
      expect(findPressable(view, 'Filter equipment Dumbbell')).toBeDefined();
      expect(resultLabels(view, `View ${name}`)).toHaveLength(1);

      chooseFilter(view, 'Filter equipment Dumbbell', 'All');
      expect(resultLabels(view, 'View Barbell Bench Press')).toHaveLength(1);
      expect(findPressable(view, 'Filter muscle Chest')).toBeDefined();

      act(() => search().props.onChangeText('not-a-real-exercise'));
      expect(renderedText(view.toJSON())).toContain('No exercises found');
      await press('Back to Profile');
      expect(libraryButton()).toBeDefined();
    } finally {
      if (view) await act(async () => view.unmount());
    }
  },
);

describe('ExerciseLibrary', () => {
  it('adds the exact exercise found through slang from a different language', () => {
    const onAdd = jest.fn();
    const view = renderLibrary(
      <ExerciseLibrary visible onAdd={onAdd} onClose={jest.fn()} />,
    );
    act(() => view.root.findByType(TextInput).props.onChangeText('молотки'));
    expect(resultLabels(view, 'Add ')).toEqual(['Add Hammer Curl']);
    act(() => findPressable(view, 'Add Hammer Curl').props.onPress());
    expect(onAdd).toHaveBeenCalledWith(
      exerciseLibrary.find((record) => record.id === 'hammer-curl'),
    );
    act(() => view.unmount());
  });

  it('hides the keyboard without clearing a filtered exercise search', async () => {
    const platform = jest.replaceProperty(Platform, 'OS', 'ios');
    const getDimensions = jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 390,
      height: 800,
      scale: 1,
      fontScale: 1,
    });
    const listeners = new Map<string, (event: unknown) => void>();
    const addListener = jest
      .spyOn(Keyboard, 'addListener')
      .mockImplementation((name, handler) => {
        listeners.set(name, handler as (event: unknown) => void);
        return { remove: () => listeners.delete(name) };
      });
    const dismiss = jest
      .spyOn(Keyboard, 'dismiss')
      .mockImplementation(() => {});
    let view!: ReturnType<typeof create>;
    await act(async () => {
      view = create(
        <KeyboardControls>
          <ExerciseLibrary visible presentation="page" onClose={jest.fn()} />
        </KeyboardControls>,
      );
    });
    try {
      const viewport = view.root
        .findAllByType(View)
        .find(
          ({ props }: { props: Record<string, unknown> }) =>
            props.collapsable === false && props.onLayout && props.ref,
        );
      viewport.props.ref.current = {
        measureInWindow: (callback: (...values: number[]) => void) =>
          callback(0, 60, 390, 740),
      };
      const search = () => view.root.findByType(TextInput);
      act(() => search().props.onChangeText('bench press'));
      expect(findPressable(view, 'Hide keyboard')).toBeUndefined();
      await act(async () =>
        listeners.get('keyboardWillChangeFrame')?.({
          endCoordinates: { screenY: 500, height: 300 },
        }),
      );
      const button = findPressable(view, 'Hide keyboard');
      const anchor = button.parent.parent;
      expect(StyleSheet.flatten(anchor.props.style).bottom).toBe(312);
      const matches = resultLabels(view, 'Technique for ');
      act(() => button.props.onPress());
      expect(dismiss).toHaveBeenCalledTimes(1);
      act(() => listeners.get('keyboardDidHide')?.({}));
      expect(findPressable(view, 'Hide keyboard')).toBeUndefined();
      expect(search().props.value).toBe('bench press');
      expect(resultLabels(view, 'Technique for ')).toEqual(matches);
      expect(matches).toContain('Technique for Barbell Bench Press');
    } finally {
      act(() => view.unmount());
      addListener.mockRestore();
      dismiss.mockRestore();
      getDimensions.mockRestore();
      platform.restore();
    }
  });

  it('searches names case-insensitively and renders no-results state', () => {
    const view = renderLibrary(
      <ExerciseLibrary visible onClose={jest.fn()} onAdd={jest.fn()} />,
    );
    const search = view.root.findByType(TextInput);

    act(() => search.props.onChangeText('BENCH'));
    expect(resultLabels(view, 'Add Barbell Bench Press')).toHaveLength(1);
    expect(resultLabels(view, 'Add Barbell Back Squat')).toHaveLength(0);

    act(() => search.props.onChangeText('not-a-real-exercise'));
    expect(renderedText(view.toJSON())).toContain('No exercises found');
  });

  it('combines muscle and equipment filters through real presses', () => {
    const view = renderLibrary(
      <ExerciseLibrary visible onClose={jest.fn()} onAdd={jest.fn()} />,
    );

    chooseFilter(view, 'Filter muscle All', 'Chest');
    chooseFilter(view, 'Filter equipment All', 'Dumbbell');

    expect(resultLabels(view, 'Add Incline Dumbbell Press')).toHaveLength(1);
    expect(resultLabels(view, 'Add Barbell Bench Press')).toHaveLength(0);
  });

  it('scrolls both compact wheel filters and results in one edge-to-edge viewport', () => {
    const view = renderLibrary(
      <ExerciseLibrary visible onClose={jest.fn()} onAdd={jest.fn()} />,
    );
    const scrollViews = view.root.findAllByType(ScrollView);
    const horizontal = scrollViews.filter(
      (node: ScrollNode) => node.props.horizontal,
    );
    const results = scrollViews.find(
      (node: ScrollNode) => node.props.keyboardShouldPersistTaps === 'handled',
    );

    expect(horizontal).toHaveLength(0);
    expect(resultLabels(view, 'Filter ')).toHaveLength(2);
    expect(StyleSheet.flatten(results?.props.style).flex).toBe(1);
    expect(results.props.contentInsetAdjustmentBehavior).toBe('never');
    expect(results.findByType(TextInput)).toBeDefined();
    expect(
      results
        .findAll(isPressable)
        .filter((node: { props: { accessibilityLabel?: string } }) =>
          node.props.accessibilityLabel?.startsWith('Filter '),
        ),
    ).toHaveLength(2);
  });

  it('adds an exercise and exposes controlled selection state', () => {
    const onAdd = jest.fn();
    const onToggle = jest.fn();
    const view = renderLibrary(
      <ExerciseLibrary visible onClose={jest.fn()} onAdd={onAdd} />,
    );

    act(() => findPressable(view, 'Add Barbell Bench Press')?.props.onPress());
    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'barbell-bench-press' }),
    );

    act(() =>
      view.update(
        <ExerciseLibrary
          visible
          onClose={jest.fn()}
          selectedIds={['barbell-bench-press']}
          onToggle={onToggle}
        />,
      ),
    );

    const selected = findPressable(view, 'Select Barbell Bench Press');
    expect(selected?.props.accessibilityState).toMatchObject({ checked: true });
    act(() => selected?.props.onPress());
    expect(onToggle).toHaveBeenCalledWith('barbell-bench-press');
  });

  it('resets transient search and filters on close without owning selection', () => {
    const onClose = jest.fn();
    const props = {
      visible: true,
      onClose,
      selectedIds: ['barbell-bench-press'],
      onToggle: jest.fn(),
    };
    const view = renderLibrary(<ExerciseLibrary {...props} />);

    act(() => view.root.findByType(TextInput).props.onChangeText('squat'));
    chooseFilter(view, 'Filter muscle All', 'Quadriceps');
    act(() => findPressable(view, 'Close exercise library')?.props.onPress());
    expect(onClose).toHaveBeenCalledTimes(1);

    act(() => view.update(<ExerciseLibrary {...props} visible={false} />));
    act(() => view.update(<ExerciseLibrary {...props} visible />));

    expect(view.root.findByType(TextInput).props.value).toBe('');
    expect(resultLabels(view, 'Select Barbell Bench Press')).toHaveLength(1);
    expect(
      findPressable(view, 'Select Barbell Bench Press')?.props
        .accessibilityState,
    ).toMatchObject({ checked: true });
  });
});

it('uses the reusable library to append an exercise to an active workout', () => {
  jest.useFakeTimers();
  const update = jest.fn();
  const session = startWorkout(defaultTemplates[0], exerciseLibrary, 1000);
  const view = renderLibrary(
    <Workout
      session={session}
      history={[]}
      update={update}
      finish={jest.fn()}
      busy={false}
    />,
  );
  const addButton = view.root
    .findAllByType(AppButton)
    .find((node: { props: { title: string } }) =>
      node.props.title.startsWith('Add exercise'),
    );

  act(() => addButton?.props.onPress());
  const sheet = view.root.findByType(ExerciseLibrary);
  expect(sheet.props.visible).toBe(true);

  act(() =>
    sheet.props.onAdd(exerciseLibrary.find(({ id }) => id === 'farmers-carry')),
  );
  expect(sheet.props.visible).toBe(true);
  const transform = update.mock.calls.at(-1)?.[0];
  expect(transform(session).exercises.at(-1).libraryId).toBe('farmers-carry');
  act(() => view.unmount());
  jest.useRealTimers();
});

it('selects canonical exercises for a template without rendering the full catalog', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });

  act(() => view.root.findByType(Dock).props.onChange('profile'));
  expect(renderedText(view.toJSON())).not.toContain("Farmer's Carry");

  const button = (title: string) =>
    view.root
      .findAllByType(AppButton)
      .find((node: { props: { title: string } }) => node.props.title === title);
  act(() => button('My workouts')?.props.onPress());
  act(() => button('Create Workout')?.props.onPress());
  act(() =>
    view.root
      .findByProps({ accessibilityLabel: 'Workout Name' })
      .props.onChangeText('New workout'),
  );
  act(() => button('Next')?.props.onPress());

  const sheet = view.root.findByType(ExerciseLibrary);
  act(() => sheet.props.onAdd(findExercise('barbell-bench-press')));
  act(() => button('Add Exercise')?.props.onPress());
  act(() => button('Add Exercise')?.props.onPress());
  act(() =>
    sheet.props.onAdd(
      exerciseLibrary.find((item) => item.id === 'seated-cable-row'),
    ),
  );
  act(() => button('Add Exercise')?.props.onPress());
  await act(async () => {
    button('Save Workout')?.props.onPress();
    await Promise.resolve();
  });

  const saved = JSON.parse((await AsyncStorage.getItem('fitflow_state_v1'))!);
  expect(saved.templates.at(-1).exerciseIds).toEqual([
    'barbell-bench-press',
    'seated-cable-row',
  ]);
  act(() => view.unmount());
});

it('shows canonical exercise names for saved legacy templates on Home', async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(
    'fitflow_state_v1',
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [],
      templates: [
        {
          id: 'legacy-template',
          name: 'Legacy Template',
          exerciseIds: ['bench', 'row'],
        },
      ],
    }),
  );
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });

  const rendered = renderedText(view.toJSON());
  expect(rendered).toContain('Barbell Bench Press');
  expect(rendered).toContain('Seated Cable Row');
  act(() => view.unmount());
});

it('reports available and unavailable exercise counts truthfully on Home', async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(
    'fitflow_state_v1',
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [],
      templates: [
        {
          id: 'partially-stale',
          name: 'Partially Stale',
          exerciseIds: ['bench', 'missing-exercise', 'row'],
        },
      ],
    }),
  );
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });

  expect(renderedText(view.toJSON())).toContain('2 available · 1 unavailable');
  act(() => view.unmount());
});

it('offers a read-only full library page with working search and Back', () => {
  const onClose = jest.fn();
  const view = renderLibrary(
    <ExerciseLibrary visible presentation="page" onClose={onClose} />,
  );
  try {
    expect(resultLabels(view, 'Add ')).toHaveLength(0);
    expect(resultLabels(view, 'Select ')).toHaveLength(0);
    expect(renderedText(view.toJSON())).toContain('Barbell Bench Press');
    act(() => view.root.findByType(TextInput).props.onChangeText('not-real'));
    expect(renderedText(view.toJSON())).toContain('No exercises found');
    act(() => findPressable(view, 'Back to Profile')?.props.onPress());
    expect(onClose).toHaveBeenCalledTimes(1);
  } finally {
    act(() => view.unmount());
  }
});

it('lets the active workout add the available cardio exercises', () => {
  const onAdd = jest.fn();
  const view = renderLibrary(
    <ExerciseLibrary
      visible
      onClose={() => {}}
      onAdd={onAdd}
      allowCardio
      selectedIds={['barbell-bench-press']}
    />,
  );
  expect(renderedText(view.toJSON())).toContain(
    `${exerciseLibrary.length - 1} exercises`,
  );
  expect(
    findPressable(view, 'Already added Barbell Bench Press')?.props.disabled,
  ).toBe(true);
  expect(findPressable(view, 'Add Treadmill walking')?.props.disabled).toBe(
    false,
  );
  expect(
    findPressable(view, 'Add Upright stationary bike')?.props.disabled,
  ).toBe(false);
  expect(findPressable(view, 'Add Elliptical Trainer')?.props.disabled).toBe(
    false,
  );
  expect(findPressable(view, 'Technique for Elliptical Trainer')).toBeDefined();
  expect(findPressable(view, 'Add Treadmill Running')?.props.disabled).toBe(
    false,
  );
  expect(findPressable(view, 'Technique for Treadmill Running')).toBeDefined();
  expect(findPressable(view, 'Add Indoor Rowing')?.props.disabled).toBe(false);
  expect(findPressable(view, 'Technique for Indoor Rowing')).toBeDefined();
  expect(
    findPressable(view, 'Add Stair Climbing Machine')?.props.disabled,
  ).toBe(false);
  expect(
    findPressable(view, 'Technique for Stair Climbing Machine'),
  ).toBeDefined();
  expect(findPressable(view, 'Technique for Treadmill walking')).toBeDefined();
  expect(
    findPressable(view, 'Technique for Upright stationary bike'),
  ).toBeDefined();
  expect(renderedText(view.toJSON())).not.toContain(
    'Available in starter programs',
  );
  act(() => findPressable(view, 'Add Treadmill walking')?.props.onPress());
  act(() =>
    findPressable(view, 'Add Upright stationary bike')?.props.onPress(),
  );
  act(() => findPressable(view, 'Add Elliptical Trainer')?.props.onPress());
  act(() => findPressable(view, 'Add Treadmill Running')?.props.onPress());
  act(() => findPressable(view, 'Add Indoor Rowing')?.props.onPress());
  act(() => findPressable(view, 'Add Stair Climbing Machine')?.props.onPress());
  expect(onAdd.mock.calls.map(([entry]) => entry.id)).toEqual([
    'treadmill-walking',
    'upright-stationary-bike',
    'elliptical-trainer',
    'treadmill-running',
    'indoor-rowing',
    'stair-climbing',
  ]);
  act(() => view.unmount());
});

it('uses the selected V7 action to remove from the active workout with three choices after progress', async () => {
  const initial = startWorkout(
    { id: 'press', name: 'Press', exerciseIds: ['barbell-bench-press'] },
    exerciseLibrary,
  );
  const exercise = initial.exercises[0];
  exercise.sets[0] = { ...exercise.sets[0], weight: '40', entered: true };
  const removeExercises = jest.fn(async () => true);
  const view = renderLibrary(
    <Workout
      session={initial}
      history={[]}
      busy={false}
      update={() => {}}
      finish={() => {}}
      removeExercises={removeExercises}
    />,
  );
  const add = view.root
    .findAllByType(AppButton)
    .find(
      (item: { props: { title: string } }) =>
        item.props.title === 'Add exercise',
    );
  act(() => add!.props.onPress());
  const remove = () =>
    findPressable(view, 'Remove Barbell Bench Press from the current workout');
  act(() => remove()!.props.onPress());
  expect(findPressable(view, 'Remove without saving')).toBeDefined();
  await act(async () => {
    await view.root
      .findAllByType(AppButton)
      .find((b: any) => b.props.title === 'Cancel' && b.props.swipeBack)
      .props.onPress();
  });
  expect(removeExercises).not.toHaveBeenCalled();

  act(() => remove()!.props.onPress());
  await act(async () => {
    await findPressable(view, 'Save and remove')!.props.onAccessibilityTap();
  });
  expect(removeExercises).toHaveBeenCalledWith(initial.id, [exercise.id], true);
  expect(view.root.findByType(ExerciseLibrary).props.visible).toBe(true);
  act(() => view.unmount());
});

it('keeps Raw favorites, details and discovery independent from the original workout actions', async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(HOME_DESIGN_KEY, 'raw');
  const onAdd = jest.fn(),
    onRemove = jest.fn();
  const session = startWorkout(
    {
      ...defaultTemplates[0],
      exerciseIds: ['leg-press', 'barbell-bench-press'],
    },
    exerciseLibrary,
    1000,
  );
  let view!: ReturnType<typeof create>;
  const mount = () =>
    act(async () => {
      view = create(
        <AppThemeProvider storage={AsyncStorage}>
          <ExerciseLibrary
            visible
            history={[{ ...session, finishedAt: 2000 }]}
            onClose={jest.fn()}
            onAdd={onAdd}
            onRemove={onRemove}
            allowCardio
            selectedIds={['leg-press']}
          />
        </AppThemeProvider>,
      );
    });
  const press = (label: string) =>
    act(async () => findPressable(view, label).props.onPress());
  const tap = (label: string) =>
    act(async () => {
      const control = view.root
        .findAll(isPressable)
        .find((node: ReturnType<typeof create>['root']) =>
          node
            .findAllByType(Text)
            .some(
              (t: { props: { children: unknown } }) =>
                t.props.children === label,
            ),
        );
      control.props.onPress();
    });
  try {
    await mount();
    expect(resultLabels(view, 'View ').slice(0, 3)).toEqual([
      'View Barbell Bench Press',
      'View Lat Pulldown',
      'View Leg Press',
    ]);
    await press('Favorites · Barbell Bench Press');
    expect(await AsyncStorage.getItem('cresum_library_favorites_v1')).toBe(
      '["barbell-bench-press"]',
    );
    await act(async () => view.unmount());
    await mount();
    await tap('Favorites');
    expect(resultLabels(view, 'View ')).toEqual(['View Barbell Bench Press']);
    await press('Statistics for Barbell Bench Press');
    expect(view.root.findByType(ExerciseTechnique).props.initialTab).toBe(
      'Statistics',
    );
    await press('Close exercise details');
    await press('Technique for Barbell Bench Press');
    expect(view.root.findByType(ExerciseTechnique).props.initialTab).toBe(
      'Technique',
    );
    await press('Close exercise details');
    await press('Favorites · Barbell Bench Press');
    expect(resultLabels(view, 'View ')).toEqual([]);
    await tap('All');
    act(() => view.root.findByType(TextInput).props.onChangeText('press'));
    chooseFilter(view, 'Filter muscle All', 'Chest');
    chooseFilter(view, 'Filter equipment All', 'Machine');
    expect(resultLabels(view, 'View Leg Press')).toEqual([]);
    await tap('Reset filters');
    expect(view.root.findByType(TextInput).props.value).toBe('');
    await tap('Recent');
    expect(resultLabels(view, 'View ')).toEqual([
      'View Leg Press',
      'View Barbell Bench Press',
    ]);
    expect(onAdd).not.toHaveBeenCalled();
    expect(onRemove).not.toHaveBeenCalled();
    await press('Add Barbell Bench Press');
    await press('Remove Leg Press from the current workout');
    expect(onAdd).toHaveBeenCalledWith(findExercise('barbell-bench-press'));
    expect(onRemove).toHaveBeenCalledWith(findExercise('leg-press'));
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk'));
    await press('Favorites · Barbell Bench Press');
    expect(
      findPressable(view, 'Favorites · Barbell Bench Press').props
        .accessibilityState,
    ).toMatchObject({ checked: false, disabled: true });
  } finally {
    if (view) await act(async () => view.unmount());
    await AsyncStorage.clear();
  }
});

it.each(['original', 'raw'] as const)(
  'keeps rapid query changes, filters and selection correct in the %s library',
  async (design) => {
    const onToggle = jest.fn();
    const onClose = jest.fn();
    const selectedIds = ['barbell-bench-press'];
    const storage = {
      getItem: async (key: string) =>
        ({ [HOME_DESIGN_KEY]: design })[key] ?? null,
      setItem: async () => {},
    };
    let view!: ReturnType<typeof create>;
    const library = (visible: boolean) => (
      <AppThemeProvider storage={storage}>
        <ExerciseLibrary
          visible={visible}
          onClose={onClose}
          onToggle={onToggle}
          selectedIds={selectedIds}
        />
      </AppThemeProvider>
    );
    const search = () => view.root.findByType(TextInput);
    const changeQuery = (query: string) =>
      act(() => search().props.onChangeText(query));
    try {
      await act(async () => {
        view = create(library(true));
      });
      changeQuery('not-a-real-exercise');
      expect(renderedText(view.toJSON())).toContain('No exercises found');

      changeQuery('');
      chooseFilter(view, 'Filter muscle All', 'Chest');
      chooseFilter(view, 'Filter equipment All', 'Dumbbell');
      act(() => {
        search().props.onChangeText('not-a-real-exercise');
        search().props.onChangeText('');
        search().props.onChangeText('incline dumbbell press');
      });
      expect(search().props.value).toBe('incline dumbbell press');
      expect(resultLabels(view, 'Select Incline Dumbbell Press')).toHaveLength(
        1,
      );
      expect(resultLabels(view, 'Select Barbell Bench Press')).toEqual([]);
      expect(onToggle).not.toHaveBeenCalled();

      await act(async () => {
        view.update(library(false));
      });
      await act(async () => {
        view.update(library(true));
      });
      expect(search().props.value).toBe('');
      expect(findPressable(view, 'Filter muscle All')).toBeDefined();
      expect(findPressable(view, 'Filter equipment All')).toBeDefined();
      expect(
        findPressable(view, 'Select Barbell Bench Press')?.props
          .accessibilityState,
      ).toMatchObject({ checked: true });

      changeQuery('молотки');
      expect(resultLabels(view, 'Select Hammer Curl')).toHaveLength(1);
      expect(onToggle).not.toHaveBeenCalled();
      act(() => findPressable(view, 'Select Hammer Curl').props.onPress());
      expect(onToggle.mock.calls).toEqual([['hammer-curl']]);
      expect(selectedIds).toEqual(['barbell-bench-press']);
    } finally {
      if (view) await act(async () => view.unmount());
    }
  },
);
