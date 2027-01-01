import { AppPicker } from '../../components/AppPicker';
import { WheelPickerSheet } from '../../components/WheelPickerSheet';
import { TemplateComposition } from '../../components/TemplateComposition';
import { compositionRows } from '../template-composition';
import { GymPicker } from '../../components/GymPicker';
import { RawLibraryHeader } from '../../components/RawLibrary';
import { AppFlatList } from '../../components/AppFlatList';
import { HOME_DESIGN_KEY } from '../../components/useHomeDesign';
import { exerciseLibrary } from '../workout-catalog';
import { PlateStack } from '../../components/PlateStack';
import { PlateChainSheet } from '../../components/PlateChainSheet';
import { GymHeader, GymFooter, RawGym } from '../../components/RawGym';
import { RawSetPlan } from '../../components/RawSetPlan';
import { WorkoutListRow, LiveSetRow } from '../../components/WorkoutListRow';
import { SetEntrySheet } from '../../components/SetEntrySheet';
import { ExerciseArtwork } from '../../components/ExerciseArtwork';
import { GymEditor } from '../../components/GymEditor';
import { ExerciseLibrary } from '../../components/ExerciseLibrary';
import { AppScrollView } from '../../components/AppScrollView';
import { isPressable } from './pressable';
import { editWorkoutSet } from './set-entry-fixture';
import { Text, StyleSheet, View } from 'react-native';
import App from '../../app/index';
import { AppButton } from '../../components/AppButton';
import { Confirmation } from '../../components/Confirmation';
import { Dock, type DockTab } from '../../components/Dock';
import {
  AppThemeProvider,
  THEME_PREFERENCE_KEY,
} from '../../components/AppThemeProvider';
import { appPalettes } from '../theme';
import { SessionEffortEditor } from '../../components/SessionEffortEditor';
import { GlassCard } from '../../components/GlassCard';
import { LocalizedTextInput } from '../../components/LayoutDirection';
import { Workout } from '../../components/Workout';
import { TrainingVolume } from '../../components/TrainingVolume';
import { ProgressScrollView } from '../../components/ProgressScrollView';
import { projectBilateralReps } from '../widget-metrics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { completeOnboardingForTest } from './onboarding-fixture';
import { STATE_KEY } from '../workout-repository';
import type { WorkoutSession } from '../workout-model';

const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(async () => {}),
  NotificationFeedbackType: { Success: 'success' },
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));

it('connects the actual screen inputs, timer, confirmation and persisted history', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  let view: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });
  const button = (title: string) =>
    view.root
      .findAllByType(AppButton)
      .find((node: { props: { title: string } }) => node.props.title === title);
  const pressable = (label: string) =>
    view.root
      .findAll(isPressable)
      .find(
        (node: { props: { accessibilityLabel: string } }) =>
          node.props.accessibilityLabel === label,
      );
  await act(async () => {
    pressable('Start Upper Body').props.onPress();
  });
  expect(button('Finish workout').props.disabled).toBe(true);
  await act(async () => {
    pressable('Complete set 1').props.onPress();
  });
  expect(
    view.root.findByType(Workout).props.session.exercises[0].sets[0]
      .completedAt,
  ).toBeUndefined();
  editWorkoutSet(view, 1, '60,5', '8');
  await act(async () => {
    pressable('Complete set 1').props.onPress();
  });
  expect(pressable('Edit set 1 weight').props.disabled).toBe(true);
  expect(button('Skip rest')).toBeDefined();
  await act(async () => {
    button('Skip rest').props.onPress();
  });
  expect(
    view.root.findByType(Workout).props.session.restEndsAt,
  ).toBeUndefined();
  await act(async () => {
    button('Finish workout').props.onPress();
  });
  const confirm = () =>
    view.root
      .findAllByType(Confirmation)
      .find(
        (node: { props: { title: string } }) =>
          node.props.title === 'Finish workout?',
      );
  expect(confirm().props.visible).toBe(true);
  await act(async () => {
    confirm().props.onCancel();
  });
  expect(view.root.findByType(Workout).props.session).not.toBeNull();
  await act(async () => {
    button('Finish workout').props.onPress();
  });
  await act(async () => {
    confirm().props.onConfirm();
  });
  const saved = JSON.parse((await AsyncStorage.getItem('fitflow_state_v1'))!);
  expect(saved.activeWorkout).toBeNull();
  expect(saved.history).toHaveLength(1);
  expect(saved.history[0].exercises[0].sets[0]).toMatchObject({
    weight: '60.5',
    reps: '8',
  });
  expect(JSON.stringify(view.toJSON())).toContain('Workout saved');
  expect(saved.history[0].effort).toBeUndefined();
  const rating = view.root.findByType(SessionEffortEditor);
  const choose = (score: string) =>
    rating
      .findAll(isPressable)
      .find(
        (node: {
          props: { accessibilityRole?: string; accessibilityLabel?: string };
        }) =>
          node.props.accessibilityRole === 'radio' &&
          node.props.accessibilityLabel === score,
      );
  await act(async () => choose('7').props.onPress());
  expect(
    JSON.parse((await AsyncStorage.getItem(STATE_KEY))!).history[0].effort,
  ).toBeUndefined();
  await act(async () =>
    rating
      .findAllByType(AppButton)
      .find(
        (node: { props: { title: string } }) =>
          node.props.title === 'Save changes',
      )
      .props.onPress(),
  );
  expect(
    JSON.parse((await AsyncStorage.getItem(STATE_KEY))!).history[0].effort,
  ).toBe(7);

  await act(async () => {
    view.unmount();
  });
}, 15_000);

it('shows a clock error in Finish confirmation and keeps the logged workout recoverable', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  const startedAt = 1_800_000_000_000;
  const clock = jest.spyOn(Date, 'now').mockReturnValue(startedAt);
  let view: ReturnType<typeof create>;
  try {
    await act(async () => {
      view = create(<App />);
    });
    const button = (title: string) =>
      view.root
        .findAllByType(AppButton)
        .find(
          (node: { props: { title: string } }) => node.props.title === title,
        );
    const pressable = (label: string) =>
      view.root
        .findAll(isPressable)
        .find(
          (node: { props: { accessibilityLabel: string } }) =>
            node.props.accessibilityLabel === label,
        );
    const confirmation = () =>
      view.root
        .findAllByType(Confirmation)
        .find(
          (node: { props: { title: string } }) =>
            node.props.title === 'Finish workout?',
        );
    await act(async () => {
      pressable('Start Upper Body').props.onPress();
    });
    editWorkoutSet(view, 1, '40', '10');
    await act(async () => {
      pressable('Complete set 1').props.onPress();
    });
    const savedActive = JSON.parse(
      (await AsyncStorage.getItem(STATE_KEY))!,
    ).activeWorkout;
    clock.mockReturnValue(startedAt - 60_000);
    await act(async () => {
      button('Finish workout').props.onPress();
    });
    await act(async () => {
      confirmation().props.onConfirm();
    });
    expect(confirmation().props.visible).toBe(true);
    expect(confirmation().props.error).toMatch(/device time/i);
    expect(confirmation().props.busy).toBe(false);
    expect(view.root.findByType(Workout).props.session).toEqual(savedActive);
    const saved = JSON.parse((await AsyncStorage.getItem(STATE_KEY))!);
    expect(saved.activeWorkout).toEqual(savedActive);
    expect(saved.history).toEqual([]);
    clock.mockReturnValue(startedAt + 60_000);
    await act(async () => {
      confirmation().props.onConfirm();
    });
    expect(JSON.stringify(view.toJSON())).toContain('Workout saved');
    expect(
      JSON.parse((await AsyncStorage.getItem(STATE_KEY))!).history,
    ).toHaveLength(1);
  } finally {
    if (view!)
      await act(async () => {
        view.unmount();
      });
    clock.mockRestore();
  }
}, 15_000);

it.each([false, true])(
  'confirms discard with completed sets=%s and returns Home only after a durable save',
  async (hasSets) => {
    await AsyncStorage.clear();
    await completeOnboardingForTest();
    let view: ReturnType<typeof create>;
    try {
      await act(async () => {
        view = create(<App />);
      });
      const button = (title: string) =>
        view.root
          .findAllByType(AppButton)
          .find(
            (node: { props: { title: string } }) => node.props.title === title,
          );
      const pressable = (label: string) =>
        view.root
          .findAll(isPressable)
          .find(
            (node: { props: { accessibilityLabel: string } }) =>
              node.props.accessibilityLabel === label,
          );
      const confirmation = () =>
        view.root
          .findAllByType(Confirmation)
          .find(
            (node: { props: { title: string } }) =>
              node.props.title === 'Discard workout?',
          );
      await act(async () => {
        pressable('Start Upper Body').props.onPress();
      });
      if (hasSets) {
        editWorkoutSet(view, 1, '40', '10');
        await act(async () => {
          pressable('Complete set 1').props.onPress();
        });
      }
      const before = await AsyncStorage.getItem(STATE_KEY);
      expect(button('Discard workout').props.disabled).toBe(false);
      expect(button('Discard workout').props.destructive).toBe(true);
      await act(async () => {
        button('Discard workout').props.onPress();
      });
      expect(confirmation().props.visible).toBe(true);
      expect(confirmation().props.destructive).toBe(true);
      expect(confirmation().props.message).toContain('History');
      await act(async () => {
        confirmation().props.onCancel();
      });
      expect(await AsyncStorage.getItem(STATE_KEY)).toBe(before);
      expect(view.root.findByType(Workout).props.session).not.toBeNull();
      await act(async () => {
        button('Discard workout').props.onPress();
      });
      if (hasSets)
        jest
          .mocked(AsyncStorage.setItem)
          .mockRejectedValueOnce(new Error('disk full'));
      await act(async () => {
        confirmation().props.onConfirm();
      });
      if (hasSets) {
        expect(confirmation().props.visible).toBe(true);
        expect(confirmation().props.error).toMatch(/could not be discarded/i);
        expect(await AsyncStorage.getItem(STATE_KEY)).toBe(before);
        await act(async () => {
          confirmation().props.onConfirm();
        });
      }
      const saved = JSON.parse((await AsyncStorage.getItem(STATE_KEY))!);
      expect(saved.activeWorkout).toBeNull();
      expect(saved.history).toEqual([]);
      expect(view.root.findAllByType(Workout)).toHaveLength(0);
      await act(async () => {
        pressable('Start Push Day').props.onPress();
      });
      expect(view.root.findByType(Workout).props.session.name).toBe('Push Day');
    } finally {
      if (view!)
        await act(async () => {
          view.unmount();
        });
    }
  },
  15_000,
);

it('restores a compact History summary and opens the saved snapshot after reload', async () => {
  await AsyncStorage.clear();
  const saved: WorkoutSession = {
    id: 'archived-session',
    templateId: 'deleted-template',
    name: 'Archived Session',
    startedAt: 1_700_000_000_000,
    finishedAt: 1_700_000_090_000,
    currentExerciseIndex: 0,
    restDurationSeconds: 90,
    exercises: [
      {
        id: 'archived-exercise',
        libraryId: 'barbell-bench-press',
        name: 'Archived Bench Snapshot',
        muscle: 'Archived Chest Snapshot',
        sets: [
          {
            id: 'archived-set',
            weight: '62.5',
            reps: '7',
            completedAt: 1_700_000_030_000,
          },
        ],
      },
    ],
  };
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [saved],
      templates: [],
    }),
  );

  let view: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });
  act(() => view.root.findByType(Dock).props.onChange('progress'));
  expect(
    view.root
      .findAll(isPressable)
      .find(
        (node: { props: { accessibilityLabel?: string } }) =>
          node.props.accessibilityLabel ===
          'Open Archived Session workout details',
      ),
  ).toBeDefined();
  await act(async () => view.unmount());

  await act(async () => {
    view = create(<App />);
  });
  act(() => view.root.findByType(Dock).props.onChange('progress'));
  const open = view.root
    .findAll(isPressable)
    .find(
      (node: { props: { accessibilityLabel?: string } }) =>
        node.props.accessibilityLabel ===
        'Open Archived Session workout details',
    );

  expect(open).toBeDefined();
  act(() => open?.props.onPress());
  const detail = JSON.stringify(view.toJSON());
  expect(detail).toContain('Archived Session');
  expect(detail).toContain('Archived Bench Snapshot');
  expect(detail).toContain('62.5 kg × 7');
  expect(detail).not.toContain('Barbell Bench Press');

  await act(async () => view.unmount());
});

it('derives stable safe Progress analytics from persisted History after reload', async () => {
  await AsyncStorage.clear();
  const saved = (
    id: string,
    finishedAt: number,
    libraryId: string,
    exerciseName: string,
    weight: string,
    reps: string,
  ): WorkoutSession => ({
    id,
    templateId: `deleted-${id}`,
    name: `Saved ${id}`,
    startedAt: finishedAt - 1_000,
    finishedAt,
    currentExerciseIndex: 0,
    restDurationSeconds: 90,
    exercises: [
      {
        id: `${id}-exercise`,
        libraryId,
        name: exerciseName,
        muscle: 'Saved muscle',
        sets: [
          {
            id: `${id}-set`,
            weight,
            reps,
            completedAt: finishedAt - 100,
          },
        ],
      },
    ],
  });
  const olderBest = saved(
    'older',
    1_700_000_002_000,
    'barbell-bench-press',
    'Original Saved Bench Name',
    '100',
    '5',
  );
  const newerLabel = saved(
    'newer',
    1_700_000_004_000,
    'bench',
    'Newest Saved Bench Name',
    '40',
    '5',
  );
  const invalid = saved(
    'invalid',
    1_700_000_003_000,
    'stale-id',
    'Invalid Legacy Snapshot',
    '-100',
    '10',
  );
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [olderBest, newerLabel, invalid],
      templates: [],
    }),
  );

  const renderProgress = async () => {
    let view!: ReturnType<typeof create>;
    await act(async () => {
      view = create(<App />);
    });
    act(() => view.root.findByType(Dock).props.onChange('progress'));
    act(() =>
      view.root
        .findAll(isPressable)
        .find(
          (node: { props: { accessibilityLabel?: string } }) =>
            node.props.accessibilityLabel === 'Progress period ALL',
        )
        ?.props.onPress(),
    );
    return view;
  };

  for (let pass = 0; pass < 2; pass += 1) {
    const view = await renderProgress();
    const progress = JSON.stringify(view.toJSON());
    const text = view.root
      .findAllByType(Text)
      .map((node: { props: { children?: unknown } }) =>
        Array.isArray(node.props.children)
          ? node.props.children
              .filter(
                (child) =>
                  typeof child === 'string' || typeof child === 'number',
              )
              .join('')
          : String(node.props.children ?? ''),
      );

    expect(progress).toContain('TRAINING VOLUME');
    expect(progress).toContain('700');
    expect(progress).toContain('Estimated 1RM');
    expect(progress).toContain('Newest Saved Bench Name');
    expect(text).toContain('100 kg × 5');
    expect(text).toContain('116.7 kg');
    expect(progress).not.toContain('Original Saved Bench Name');
    expect(progress).not.toContain('Invalid Legacy Snapshot');
    expect(progress).not.toContain('Barbell Bench Press');
    expect(progress).toContain('Some saved sets could not be included.');

    await act(async () => view.unmount());
  }
});

it('keeps Progress chart heights finite for very large finite volumes', async () => {
  await AsyncStorage.clear();
  const large = `1${'0'.repeat(307)}`;
  const saved: WorkoutSession = {
    id: 'large-session',
    templateId: 'large-template',
    name: 'Large finite workout',
    startedAt: 1_700_000_000_000,
    finishedAt: 1_700_000_001_000,
    currentExerciseIndex: 0,
    restDurationSeconds: 90,
    exercises: [
      {
        id: 'large-exercise',
        libraryId: 'custom-large',
        name: 'Large finite exercise',
        muscle: 'Saved muscle',
        sets: [
          {
            id: 'large-set',
            weight: large,
            reps: '10',
            completedAt: 1_700_000_000_900,
          },
        ],
      },
    ],
  };
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [saved],
      templates: [],
    }),
  );

  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });
  act(() => view.root.findByType(Dock).props.onChange('progress'));
  act(() =>
    view.root
      .findAll(isPressable)
      .find(
        (node: { props: { accessibilityLabel?: string } }) =>
          node.props.accessibilityLabel === 'Progress period ALL',
      )
      ?.props.onPress(),
  );

  const chart = view.root
    .findAllByType(View)
    .find((node: { props: { accessibilityLabel?: string } }) =>
      node.props.accessibilityLabel?.startsWith('Workout volume curve'),
    );
  const heights = chart!
    .findAllByType(View)
    .filter((node: { props: { style?: unknown } }) =>
      Array.isArray(node.props.style),
    )
    .map((node: { props: { style?: unknown } }) =>
      StyleSheet.flatten(
        node.props.style as import('react-native').StyleProp<
          import('react-native').ViewStyle
        >,
      ),
    )
    .map((style: { height?: unknown } | undefined) => style?.height)
    .filter((height: unknown): height is number => typeof height === 'number');

  expect(heights.length).toBeGreaterThan(0);
  expect(heights.every((height: number) => Number.isFinite(height))).toBe(true);
  // The native test preset has 2x text. Plot and label room scale with it.
  expect(Math.max(...heights)).toBeLessThanOrEqual(240);

  await act(async () => view.unmount());
});

it('scopes Progress by the selected period while keeping the full History archive', async () => {
  await AsyncStorage.clear();
  const now = new Date(2026, 8, 23, 12).getTime();
  const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(now);
  const saved = (
    id: string,
    finishedAt: number,
    weight: string,
  ): WorkoutSession => ({
    id,
    templateId: `template-${id}`,
    name: `${id} workout`,
    startedAt: finishedAt - 1_000,
    finishedAt,
    currentExerciseIndex: 0,
    restDurationSeconds: 90,
    exercises: [
      {
        id: `${id}-exercise`,
        libraryId: `custom-${id}`,
        name: `${id} exercise`,
        muscle: 'Saved muscle',
        sets: [
          {
            id: `${id}-set`,
            weight,
            reps: '5',
            completedAt: finishedAt - 100,
          },
        ],
      },
    ],
  });
  const older = saved('older', new Date(2026, 6, 23, 12).getTime(), '100');
  const recent = saved('recent', new Date(2026, 8, 13, 12).getTime(), '50');
  const future = saved('future', new Date(2026, 8, 24, 12).getTime(), '200');
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [future, older, recent],
      templates: [],
    }),
  );

  const renderProgress = async () => {
    let view!: ReturnType<typeof create>;
    await act(async () => {
      view = create(<App />);
    });
    await act(async () => {
      view.root.findByType(Dock).props.onChange('progress');
    });
    return view;
  };
  const periodButton = (view: ReturnType<typeof create>, period: string) =>
    view.root
      .findAll(isPressable)
      .find(
        (node: { props: { accessibilityLabel?: string } }) =>
          node.props.accessibilityLabel === `Progress period ${period}`,
      );
  const recordsCard = (view: ReturnType<typeof create>) =>
    view.root
      .findAllByType(GlassCard)
      .find((card: ReturnType<typeof create>['root']) =>
        card
          .findAllByType(Text)
          .some(
            (node: { props: { children?: unknown } }) =>
              node.props.children === 'Estimated 1RM',
          ),
      )!
      .findAllByType(Text)
      .map((node: { props: { children?: unknown } }) =>
        String(node.props.children),
      )
      .join(' ');

  const showsTotalKg = (view: ReturnType<typeof create>, total: string) =>
    view.root
      .findByType(TrainingVolume)
      .findAllByType(Text)
      .some(
        (node: any) =>
          Array.isArray(node.props.children) &&
          node.props.children[0] === total &&
          node
            .findAllByType(Text)
            .some((label: any) => label.props.children === 'kg'),
      );

  try {
    for (let pass = 0; pass < 2; pass += 1) {
      const view = await renderProgress();
      expect(periodButton(view, '1M')?.props.accessibilityState.selected).toBe(
        true,
      );
      expect(showsTotalKg(view, '250')).toBe(true);
      expect(view.root.findByType(TrainingVolume).props.totalVolume).toBe(250);
      expect(
        view.root
          .findByType(TrainingVolume)
          .props.workoutVolumes.map(
            (workout: { workoutId: string }) => workout.workoutId,
          ),
      ).toEqual(['recent']);
      expect(recordsCard(view)).toContain('recent exercise');
      expect(recordsCard(view)).not.toContain('older exercise');
      for (const label of ['1W', '1M', '3M', '6M', '1Y', 'ALL']) {
        const button = periodButton(view, label);
        expect(button?.props.accessibilityRole).toBe('button');
        const style = button?.props.style;
        expect(
          StyleSheet.flatten(
            typeof style === 'function' ? style({ pressed: false }) : style,
          ).minHeight,
        ).toBeGreaterThanOrEqual(44);
      }
      expect(
        view.root
          .findAll(isPressable)
          .filter((node: { props: { accessibilityLabel?: string } }) =>
            node.props.accessibilityLabel?.startsWith('Open '),
          ),
      ).toHaveLength(3);

      act(() => periodButton(view, '1W')?.props.onPress());
      expect(showsTotalKg(view, '0')).toBe(true);
      expect(recordsCard(view)).toContain('No estimated records');
      expect(
        view.root
          .findAllByType(View)
          .some((node: { props: { accessibilityLabel?: string } }) =>
            node.props.accessibilityLabel?.startsWith('Workout volume curve'),
          ),
      ).toBe(false);
      expect(
        view.root
          .findAll(isPressable)
          .filter((node: { props: { accessibilityLabel?: string } }) =>
            node.props.accessibilityLabel?.startsWith('Open '),
          ),
      ).toHaveLength(3);

      act(() => periodButton(view, 'ALL')?.props.onPress());
      expect(showsTotalKg(view, '750')).toBe(true);
      expect(recordsCard(view)).toContain('older exercise');
      expect(recordsCard(view)).not.toContain('future exercise');
      await act(async () => view.unmount());
    }
  } finally {
    nowSpy.mockRestore();
  }
});

it('can cancel a replacement after a logged set and then save it under the performed exercise', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  let view: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });
  const button = (title: string) =>
    view.root
      .findAllByType(AppButton)
      .find((node: { props: { title: string } }) => node.props.title === title);
  const pressable = (label: string) =>
    view.root
      .findAll(isPressable)
      .find(
        (node: { props: { accessibilityLabel: string } }) =>
          node.props.accessibilityLabel === label,
      );
  await act(async () => {
    pressable('Start Upper Body').props.onPress();
  });
  editWorkoutSet(view, 1, '60', '8');
  await act(async () => {
    pressable('Complete set 1').props.onPress();
  });
  await act(async () => {
    button('Replace exercise').props.onPress();
  });
  await act(async () => {
    pressable('Select Dumbbell Bench Press').props.onPress();
  });
  await act(async () => {
    pressable('Cancel').props.onPress();
  });
  expect(pressable('Save and replace')).toBeUndefined();
  expect(
    view.root.findByType(Workout).props.session.exercises[0].libraryId,
  ).toBe('barbell-bench-press');
  await act(async () => {
    pressable('Select Dumbbell Bench Press').props.onPress();
  });
  await act(async () => {
    pressable('Save and replace').props.onPress();
  });
  const { session, history } = view.root.findByType(Workout).props;
  expect(session.exercises[0]).toMatchObject({
    libraryId: 'dumbbell-bench-press',
    alternativeTo: 'barbell-bench-press',
  });
  expect(history[0].exercises[0]).toMatchObject({
    libraryId: 'barbell-bench-press',
    sets: [{ weight: '60', reps: '8' }],
  });
  await act(async () => {
    view.unmount();
  });
});

it('sets up and selects a gym from Profile, then displays its settings in Workout', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  let view: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });
  const press = (title: string) =>
    act(async () => {
      view.root
        .findAllByType(AppButton)
        .find(
          (node: { props: { title: string } }) => node.props.title === title,
        )
        .props.onPress();
    });
  const enter = (label: string, value: string) =>
    act(() => {
      view.root
        .findAllByType(LocalizedTextInput)
        .find(
          (node: { props: { accessibilityLabel: string } }) =>
            node.props.accessibilityLabel === label,
        )
        .props.onChangeText(value);
    });
  await act(async () => {
    view.root.findByType(Dock).props.onChange('profile');
  });
  await press('Gyms');
  await act(async () =>
    view.root
      .findAll(isPressable)
      .find((node: any) => node.props.accessibilityLabel === 'Add gym')
      .props.onPress(),
  );
  enter('Gym name', 'Downtown');
  const tap = (name: string) =>
    act(async () => {
      view.root
        .findAll(isPressable)
        .find((node: any) => node.props.accessibilityLabel === name)
        .props.onPress();
    });
  await tap('Inventory');
  await press('Barbell');
  await tap('Exercises');
  const tile = view.root
    .findByType(GymEditor)
    .findAllByType(ExerciseArtwork)[2];
  expect(tile.props).toMatchObject({
    startOnly: true,
    imageKey: 'lat-pulldown-wide-pronated-bar',
  });
  await tap('Wide Pronated Bar Lat Pulldown');
  enter('Step · kg', '2.5');
  await press('Done');
  await tap('Wide Pronated Bar Lat Pulldown');
  enter('Step · kg', '5');
  await press('Cancel');
  enter('Search exercise library', 'Barbell Bench Press');
  await tap('Barbell Bench Press');
  enter('Machine settings', 'Rack 4');
  await press('Done');
  await tap('Save changes');
  await act(async () =>
    view.root
      .findAll(isPressable)
      .find((node: any) => node.props.accessibilityLabel === 'Downtown')
      .props.onPress(),
  );
  await act(async () => {
    view.root.findByType(Dock).props.onChange('home');
  });
  await act(async () => {
    view.root
      .findAll(isPressable)
      .find(
        (node: { props: { accessibilityLabel: string } }) =>
          node.props.accessibilityLabel === 'Start Upper Body',
      )
      .props.onPress();
  });
  expect(view.root.findByType(Workout).props.session.gym).toMatchObject({
    name: 'Downtown',
    equipment: ['barbell'],
    weights: { 'lat-pulldown-wide-pronated-bar': { kg: 2.5 } },
    settings: { 'barbell-bench-press': 'Rack 4' },
  });
  const text = view.root
    .findAllByType(Text)
    .map((node: { props: { children: unknown } }) => node.props.children)
    .flat()
    .join(' ');
  expect(text).toContain('Rack 4');
  expect(text).toContain('Equipment not listed at this gym');
  act(() => view.unmount());
});

it('preserves logged sets and the rest deadline across theme switches and relaunch', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  await AsyncStorage.setItem(THEME_PREFERENCE_KEY, 'light');

  let view: ReturnType<typeof create> | undefined;
  const mount = () =>
    act(async () => {
      view = create(
        <AppThemeProvider storage={AsyncStorage}>
          <App />
        </AppThemeProvider>,
      );
    });
  const button = (title: string) =>
    view!.root
      .findAllByType(AppButton)
      .find((node: { props: { title: string } }) => node.props.title === title);
  const pressable = (label: string) =>
    view!.root
      .findAll(isPressable)
      .find(
        (node: { props: { accessibilityLabel: string } }) =>
          node.props.accessibilityLabel === label,
      );
  const navigate = (tab: DockTab) =>
    act(async () => view!.root.findByType(Dock).props.onChange(tab));
  const selectAppearance = async (option: string) => {
    await navigate('profile');
    if (!button(option))
      await act(async () => button('Appearance').props.onPress());
    await act(async () => button(option).props.onPress());
    await navigate('workout');
  };
  const workout = (): WorkoutSession =>
    view!.root.findByType(Workout).props.session;
  const restTextColor = () => {
    const timer = view!.root
      .findAllByType(Text)
      .find(({ props }: { props: { accessibilityLabel?: string } }) =>
        /^\d+ seconds? remaining$/.test(props.accessibilityLabel ?? ''),
      );
    return StyleSheet.flatten(timer?.props.style)?.color;
  };

  try {
    await mount();
    await act(async () => pressable('Start Upper Body').props.onPress());
    editWorkoutSet(view, 1, '60.5', '8');
    await act(async () => pressable('Complete set 1').props.onPress());
    editWorkoutSet(view, 2, '62.5', '7');
    const before = workout();
    expect(before.restEndsAt).toEqual(expect.any(Number));
    expect(before.exercises[0].sets[0]).toMatchObject({
      weight: '60.5',
      reps: '8',
      completedAt: expect.any(Number),
    });
    expect(before.exercises[0].sets[1]).toMatchObject({
      weight: '62.5',
      reps: '7',
    });

    expect(restTextColor()).toBe(appPalettes.light.primary);
    await selectAppearance('Dark');
    expect(restTextColor()).toBe(appPalettes.dark.primary);
    expect(workout()).toEqual(before);
    await selectAppearance('Lime Tempo');
    expect(restTextColor()).toBe(appPalettes.limeTempo.primary);
    expect(workout()).toEqual(before);

    await act(async () => view!.unmount());
    view = undefined;
    await mount();
    await navigate('workout');
    expect(restTextColor()).toBe(appPalettes.limeTempo.primary);
    expect(workout()).toEqual(before);

    await selectAppearance('Raw Performance V2');
    // React Native rejects even a single whitespace child of a native View.
    for (const node of view!.root.findByType(Workout).findAllByType(View)) {
      expect(
        node.children.filter((child: unknown) => typeof child === 'string'),
      ).toEqual([]);
    }
    expect(restTextColor()).toBe(appPalettes.raw.primary);
    expect(workout()).toEqual(before);
    expect(
      view!.root.findAllByProps({ testID: 'raw-set-value' }).length,
    ).toBeGreaterThan(0);
    await act(async () => pressable('Set plan').props.onPress());
    const plan = () => view!.root.findByType(RawSetPlan);
    const rows = () => plan().findAllByType(WorkoutListRow);
    expect(rows()[0].props.onPress).toBeUndefined();
    await act(async () => rows()[1].props.onPress());
    await act(async () =>
      view!.root.findByType(SetEntrySheet).props.onCancel(),
    );
    await act(async () => pressable('Choose equipment').props.onPress());
    expect(rows()[0].props.selected).toBe(true);
    await act(async () => pressable('Add equipment').props.onPress());
    const library = view!.root
      .findByType(Workout)
      .findAllByType(ExerciseLibrary)
      .find((n: any) => n.props.visible);
    expect(library).toBeDefined();
    await act(async () => library.props.onClose());
    await act(async () => rows()[0].props.onPress());
    await act(async () => plan().props.onClose());
    expect(workout()).toEqual(before);
    const workoutScroll = view!.root
      .findByType(Workout)
      .findAllByType(AppScrollView)
      .find(
        (node: { props: { workoutFooter?: unknown } }) =>
          node.props.workoutFooter,
      );
    expect(workoutScroll?.props.workoutFooter.props.title).toBe('Save set');
    expect(workoutScroll?.props.workoutFooter.props.accessibilityLabel).toBe(
      'Complete set 2',
    );
    await act(async () => pressable('Focus mode').props.onPress());
    expect(view!.root.findAllByType(Dock)).toHaveLength(0);
    expect(button('Log set').props.accessibilityLabel).toBe('Complete set 2');
    expect(button('Add exercise')).toBeUndefined();
    expect(workout()).toEqual(before);
    await act(async () => pressable('Summary').props.onPress());
    expect(button('Focus mode').props.checked).toBe(true);
    expect(button('Add exercise')).toBeDefined();
    await act(async () => pressable('Weight step').props.onPress());
    await act(async () => pressable('Uneven steps').props.onPress());
    await act(async () => pressable('Increments').props.onPress());
    await act(async () => pressable('Edit · Increments').props.onPress());
    await act(async () => pressable('Add weight').props.onPress());
    expect(button('Save').props.disabled).toBe(true);
    await act(async () => pressable('Add increment').props.onPress());
    await act(async () => pressable('Undo').props.onPress());
    await act(async () => pressable('Add increment').props.onPress());
    await act(async () => button('Save').props.onPress());
    expect(workout()).toEqual(before);
    await act(async () => button('Save').props.onPress());
    expect(workout()).toEqual(before);
    expect(
      Object.values(view!.root.findByType(Workout).props.weightSteps),
    ).toContainEqual([900, 1400]);
    await act(async () => pressable('Weight step').props.onPress());
    await act(async () => pressable('Even steps').props.onPress());
    await act(async () => pressable('Step · 1.25 kg').props.onPress());
    expect(
      Object.values(view!.root.findByType(Workout).props.weightSteps),
    ).toContainEqual([900, 1400]);
    await act(async () => button('Save').props.onPress());
    expect(workout()).toEqual(before);
    await act(async () => pressable('Summary').props.onPress());
    await act(async () => pressable('Increase weight').props.onPress());
    expect(workout().exercises[0].sets[1].weight).toBe('63.75');
    expect(workout().restEndsAt).toEqual(before.restEndsAt);
    await act(async () => pressable('Decrease weight').props.onPress());
    await act(async () => pressable('Summary').props.onPress());
    await act(async () => button('Focus mode').props.onPress());
    expect(view!.root.findAllByType(Dock)).toHaveLength(1);
    expect(button('Save set')).toBeDefined();
    expect(workout().exercises).toEqual(before.exercises);
    await act(async () => pressable('Increase repetitions').props.onPress());
    expect(workout().exercises[0].sets[1].reps).toBe('8');
    expect(workout().exercises[0].sets[0]).toEqual(before.exercises[0].sets[0]);
    expect(workout().restEndsAt).toEqual(before.restEndsAt);
    await act(async () => pressable('Decrease repetitions').props.onPress());
    await act(async () => button('Skip rest').props.onPress());
    expect(workout().restEndsAt).toBeUndefined();
    expect(workout().exercises).toEqual(before.exercises);
  } finally {
    if (view) await act(async () => view!.unmount());
  }
}, 15_000);

it('plans before starting, picks a saved plate, and restores targets without logging results', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  await AsyncStorage.setItem(HOME_DESIGN_KEY, 'raw');
  let view: ReturnType<typeof create>;
  const mount = async () => {
    await act(async () => {
      view = create(
        <AppThemeProvider storage={AsyncStorage}>
          <App />
        </AppThemeProvider>,
      );
    });
    await act(async () => view.root.findByType(Dock).props.onChange('workout'));
  };
  const click = async (label: string) =>
    act(async () => {
      const n =
        view.root
          .findAllByType(AppButton)
          .find(
            (b: any) =>
              b.props.title === label || b.props.accessibilityLabel === label,
          ) ??
        view.root
          .findAll(isPressable)
          .find((b: any) => b.props.accessibilityLabel === label);
      if (!n || n.props.disabled) throw Error(label);
      n.props.onPress();
    });
  const workout = () => view.root.findByType(Workout).props;
  const plan = () => view.root.findByType(RawSetPlan).props;
  const row = async (i: number) =>
    act(async () => view.root.findAllByType(WorkoutListRow)[i].props.onPress());
  const bench = exerciseLibrary.find((x) => x.id === 'barbell-bench-press')!;
  const add = async () => {
    await click('Add exercise');
    const library = view.root.findByType(ExerciseLibrary);
    const header = library.findByType(AppFlatList).props.ListHeaderComponent;
    expect(
      header.props.children.filter((item: unknown) => typeof item === 'string'),
    ).toEqual([]);
    const rawStrings = library
      .findAllByType(View)
      .flatMap((node: any) =>
        node.children.filter((child: unknown) => typeof child === 'string'),
      );
    expect(rawStrings).toEqual([]);
    await act(async () =>
      view.root.findByType(ExerciseLibrary).props.onAdd(bench),
    );
  };
  await mount();
  try {
    await click('Start without a plan');
    await click('Build first');
    await add();
    await click('Add Exercise');
    await click('Done · 1');
    await act(async () =>
      view.root.findByType(TemplateComposition).props.back(),
    );
    await act(async () =>
      view.root
        .findAllByType(Confirmation)
        .find((x: any) => x.props.visible)
        .props.onConfirm(),
    );
    expect(workout().session).toBeFalsy();
    await click('Start without a plan');
    await click('Build first');
    await add();
    await click('Weight step');
    await click('Step · 1.25 kg');
    await click('Save');
    await click('Warm-up');
    await row(0);
    await click('Choose on weight stack');
    await click('By steps');
    await click('Extra weight');
    await click('Increase weight');
    await click('Save');
    await act(async () =>
      view.root
        .findByType(SetEntrySheet)
        .findByType(LocalizedTextInput)
        .props.onChangeText('Bench A'),
    );
    await click('Save');
    await act(async () => view.root.findByType(PlateStack).props.edit(1));
    await click('Save set values');
    expect(plan().session.exercises[0].sets[0]).toMatchObject({
      weight: '19',
      type: 'warmup',
    });
    await row(1);
    await click('Choose on weight stack');
    await act(async () =>
      view.root
        .findByType(PlateChainSheet)
        .findAllByType(WorkoutListRow)[0]
        .props.onPress(),
    );
    await act(async () => view.root.findByType(PlateStack).props.edit(2));
    await click('Save set values');
    const id = plan().session.exercises[0].id;
    expect(workout().session).toBeFalsy();
    expect(
      JSON.parse((await AsyncStorage.getItem(STATE_KEY)) ?? '{}').activeWorkout,
    ).toBeFalsy();
    await click('Add Exercise');
    await click('Done · 1');
    const earliest = Date.now();
    await click('Start Workout');
    expect(workout().session.startedAt).toBeGreaterThanOrEqual(earliest);
    expect(
      workout().weightSteps[JSON.stringify([id, 'kg'])].slice(0, 3),
    ).toEqual([1400, 1900, 2300]);
    const verify = () => {
      const active = workout().session as WorkoutSession;
      // Reserve header space before the first scroll measurement.
      const screen = view.root.findByType(Workout);
      expect(screen.findByType(GymHeader)).toBeDefined();
      const list = screen
        .findAllByType(AppScrollView)
        .find((node: any) => node.findAllByType(RawGym).length);
      expect(list.props.fixedHeader).toBeUndefined();
      expect(list.props.safeAreaEdges).toEqual([]);
      expect(active.restEndsAt).toBeUndefined();
      expect(active.exercises[0].sets).toHaveLength(4);
      expect(active.exercises[0].sets[1]).toMatchObject({
        weight: '23',
        reps: '10',
        plannedWeight: true,
        plannedReps: true,
        type: 'working',
      });
      for (const set of active.exercises[0].sets) {
        expect(set.completedAt).toBeUndefined();
        expect(set.entered).toBeUndefined();
      }
    };
    verify();
    await act(async () => view.unmount());
    await mount();
    verify();
  } finally {
    await act(async () => view.unmount());
  }
});

it('shows a real saved right-side improvement when returning to Progress in the same minute', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  const minute = new Date(2026, 9, 22, 12).getTime();
  const clock = jest.spyOn(Date, 'now').mockReturnValue(minute + 10_000);
  const completed = (
    id: string,
    finishedAt: number,
    right: number,
  ): WorkoutSession => ({
    id,
    templateId: 'custom',
    name: id,
    startedAt: finishedAt - 600_000,
    finishedAt,
    currentExerciseIndex: 0,
    restDurationSeconds: 90,
    exercises: [
      {
        id: id + '-exercise',
        libraryId: 'single-leg-seated-leg-curl',
        name: 'Seated leg curl',
        muscle: 'Hamstrings',
        sets: [
          {
            id: id + '-set',
            weight: '20',
            reps: '8',
            otherSideReps: String(right),
            completedAt: finishedAt - 100,
          },
        ],
      },
    ],
  });
  const prior = completed('prior', minute - 86_400_000, 6);
  const future = completed('future', minute + 58_000, 99);
  const active = completed('improved', minute, 10);
  delete active.finishedAt;
  // The actual save path must add the new finished workout to the history.
  // The future fixture must remain excluded from the visible analytics.
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: active,
      history: [future, prior],
      templates: [],
    }),
  );
  let view: ReturnType<typeof create>;
  try {
    await act(async () => {
      view = create(<App />);
    });
    const open = async (tab: DockTab) => {
      await act(async () => {
        view.root.findByType(Dock).props.onChange(tab);
      });
    };
    const reps = () => {
      const { history, now } =
        view.root.findByType(ProgressScrollView).props.data;
      return projectBilateralReps(
        history,
        { kind: 'reps', exercise: 'single-leg-seated-leg-curl', period: '4W' },
        now,
      );
    };
    await open('progress');
    expect(reps()?.right.value).toBe(6);
    expect(view.root.findByType(TrainingVolume).props.totalVolume).toBe(280);
    await open('workout');
    clock.mockReturnValue(minute + 42_000);
    const finish = view.root
      .findAllByType(AppButton)
      .find(
        (node: { props: { title: string } }) =>
          node.props.title === 'Finish and save',
      );
    expect(finish?.props.disabled).toBe(false);
    await act(async () => {
      finish!.props.onPress();
    });
    const confirmation = view.root
      .findAllByType(Confirmation)
      .find(
        (node: { props: { title: string } }) =>
          node.props.title === 'Finish workout?',
      );
    expect(confirmation?.props.visible).toBe(true);
    await act(async () => {
      confirmation!.props.onConfirm();
    });
    const saved = JSON.parse((await AsyncStorage.getItem(STATE_KEY))!);
    expect(saved.activeWorkout).toBeNull();
    expect(saved.history).toHaveLength(3);
    expect(
      saved.history.find(({ id }: WorkoutSession) => id === active.id),
    ).toMatchObject({
      finishedAt: minute + 42_000,
      exercises: [
        expect.objectContaining({
          sets: [
            expect.objectContaining({
              weight: '20',
              reps: '8',
              otherSideReps: '10',
            }),
          ],
        }),
      ],
    });
    expect(reps()?.right).toMatchObject({ baseline: 6, value: 10, delta: 4 });
    expect(reps()?.left).toMatchObject({ baseline: 8, value: 8, delta: 0 });
    expect(view.root.findByType(TrainingVolume).props.totalVolume).toBe(640);
    expect(reps()?.right.points.map(({ time }) => time)).toEqual([
      prior.finishedAt,
      minute + 42_000,
    ]);
  } finally {
    if (view!)
      await act(async () => {
        view.unmount();
      });
    clock.mockRestore();
    await AsyncStorage.clear();
  }
}, 15_000);

it('keeps an unentered load distinct from an explicit zero in the live gym', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  await AsyncStorage.setItem(HOME_DESIGN_KEY, 'raw');
  const state = JSON.parse(
    JSON.stringify(
      require('../../scripts/visual-web-fixture.json').syntheticState,
    ),
  );
  const exercise = state.activeWorkout.exercises[0];
  exercise.sets = [
    { id: 'live-1', weight: '60', reps: '6', completedAt: Date.now() - 60000 },
    { id: 'live-2', weight: '', reps: '6' },
  ];
  state.activeWorkout.startedAt = Date.now() - 120000;
  await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));
  let view: ReturnType<typeof create>;
  await act(async () => {
    view = create(
      <AppThemeProvider storage={AsyncStorage}>
        <App />
      </AppThemeProvider>,
    );
  });
  try {
    await act(async () => view.root.findByType(Dock).props.onChange('workout'));
    const active = () => view.root.findByType(RawGym);
    expect(active().props.value.weight).toBe('');
    expect(
      active().findAllByProps({ testID: 'raw-set-value' })[0].props.children,
    ).toBe('—');
    expect(view.root.findByType(GymFooter).props.disabled).toBe(true);
    await act(async () =>
      active()
        .findAll(isPressable)
        .find((b: any) => b.props.accessibilityLabel === 'Decrease weight')
        .props.onPress(),
    );
    expect(active().props.value.weight).toBe('0');
    expect(view.root.findByType(GymFooter).props.disabled).toBe(false);
  } finally {
    await act(async () => view.unmount());
  }
});

it('previews a completed Raw set without writing and reopens only on confirmation', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  await AsyncStorage.setItem(HOME_DESIGN_KEY, 'raw');
  const state = JSON.parse(
    JSON.stringify(
      require('../../scripts/visual-web-fixture.json').syntheticState,
    ),
  );
  const active = state.activeWorkout;
  active.startedAt = Date.now() - 120000;
  const completedAt = Date.now() - 10000;
  const rows = (active.exercises[0].sets = [
    { id: 'draft', weight: '49', reps: '8', entered: true },
    {
      id: 'logged',
      weight: '20.46165665',
      reps: '10',
      completedAt,
      plannedRestAfterSeconds: 90,
    },
  ]);
  active.restEndsAt = completedAt + 90000;
  active.restTrackingSetId = 'logged';
  await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));
  let view: ReturnType<typeof create>;
  await act(async () => {
    view = create(
      <AppThemeProvider storage={AsyncStorage}>
        <App />
      </AppThemeProvider>,
    );
  });
  try {
    await act(async () => view.root.findByType(Dock).props.onChange('workout'));
    const gym = () => view.root.findByType(RawGym);
    const open = () =>
      act(async () =>
        gym()
          .findAll(isPressable)
          .find(
            (b: any) =>
              b.props.accessibilityHint &&
              b.props.accessibilityLabel?.includes('Working'),
          )
          .props.onPress(),
      );
    const review = () => gym().findByType(Confirmation).props;
    const before = await AsyncStorage.getItem(STATE_KEY);
    await open();
    expect(review().title).toBe('Working set 2');
    expect(review().message).toContain('10');
    expect(review().confirmLabel).toBe('Reopen set');
    await act(async () => review().onCancel());
    expect(await AsyncStorage.getItem(STATE_KEY)).toBe(before);
    expect(gym().props.active).toBe(0);
    await open();
    await act(async () => review().onConfirm());
    expect(gym().props.active).toBe(1);
    expect(gym().props.value).toEqual({ weight: '20.46165665', reps: '10' });
    const saved = JSON.parse(
      (await AsyncStorage.getItem(STATE_KEY))!,
    ).activeWorkout;
    expect(saved.restEndsAt).toBeUndefined();
    expect(saved.exercises[0].sets).toEqual([
      rows[0],
      { id: 'logged', weight: '20.46165665', reps: '10', entered: true },
    ]);
  } finally {
    await act(async () => view.unmount());
    await AsyncStorage.clear();
  }
}, 15000);

it('edits the live list by gesture, protects recorded rows and undoes only a matching plan', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  await AsyncStorage.setItem(HOME_DESIGN_KEY, 'raw');
  const state = JSON.parse(
    JSON.stringify(
      require('../../scripts/visual-web-fixture.json').syntheticState,
    ),
  );
  const active = state.activeWorkout;
  active.startedAt = Date.now() - 120000;
  const completedAt = Date.now() - 3000;
  active.restEndsAt = completedAt + 90000;
  active.restTrackingSetId = 'locked';
  active.exercises[0].sets = [
    {
      id: 'locked',
      type: 'warmup',
      weight: '18',
      reps: '7',
      completedAt,
      plannedRestAfterSeconds: 90,
    },
    { id: 'a', weight: '20.46165665', reps: '8' },
    { id: 'b', weight: '42', reps: '9' },
    { id: 'c', weight: '33', reps: '7' },
  ];
  await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));
  let view: ReturnType<typeof create>;
  await act(async () => {
    view = create(
      <AppThemeProvider storage={AsyncStorage}>
        <App />
      </AppThemeProvider>,
    );
  });
  try {
    await act(async () => view.root.findByType(Dock).props.onChange('workout'));
    const gym = () => view.root.findByType(RawGym);
    const rows = () => gym().props.session.exercises[0].sets;
    const row = (i: number) => gym().findAllByType(LiveSetRow)[i];
    const action = (name: string) =>
      gym()
        .findAll(isPressable)
        .find((b: any) => b.props.accessibilityLabel === name);
    const undo = () => act(async () => action('Undo').props.onPress());
    const gesture = (i: number, axis: number) =>
      row(i).find(
        (n: any) => n.props.gesture?.gestures && typeof n.type !== 'string',
      ).props.gesture.gestures[axis].handlers;
    const swipe = (i: number, translationX: number, ok = true) =>
      act(async () => {
        const g = gesture(i, 0);
        g.onUpdate({ translationX });
        g.onEnd({ translationX }, ok);
        g.onFinalize();
      });
    const before = rows();
    expect(row(0).props.onDelete).toBeUndefined();
    expect(row(1).props.canMove(0)).toBe(false);
    await swipe(0, -95);
    await swipe(1, 53);
    await swipe(1, 90, false);
    expect(rows()).toEqual(before);
    expect(gym().findAllByType(Confirmation)).toHaveLength(0);
    await swipe(1, 80);
    expect(rows().map((r: any) => r.weight)).toEqual([
      '18',
      '20.46165665',
      '20.46165665',
      '20.46165665',
    ]);
    expect(rows()[0]).toEqual(before[0]);
    // The added Undo action must not split the completed/total ratio.
    expect(
      gym()
        .findAllByType(Text)
        .some((node: any) =>
          Array.isArray(node.props.children)
            ? node.props.children.includes('\u202f/\u202f')
            : false,
        ),
    ).toBe(true);
    await undo();
    expect(rows()).toEqual(before);
    await swipe(2, -90);
    const dialog = () => gym().findByType(Confirmation).props;
    expect(dialog().destructive).toBe(true);
    expect(rows()).toEqual(before);
    await act(async () => dialog().onCancel());
    expect(rows()).toEqual(before);
    const drag = gesture(1, 1);
    await act(async () =>
      row(1)
        .findAll((n: any) => n.props.onLayout)[0]
        .props.onLayout({ nativeEvent: { layout: { height: 48 } } }),
    );
    await act(async () => drag.onStart({}));
    expect(gym().props.editingList).toBe(true);
    expect(action('Remove set 1')).toBeUndefined();
    expect(view.root.findAllByType(GymFooter)).toHaveLength(0);
    await act(async () => {
      drag.onUpdate({ translationY: 56 });
      drag.onEnd({}, true);
      drag.onFinalize();
    });
    expect(rows().map((r: any) => r.id)).toEqual(['locked', 'b', 'a', 'c']);
    expect(gym().props.active).toBe(2);
    await undo();
    expect(gym().props.active).toBe(1);
    await swipe(1, -80);
    await act(async () => dialog().onConfirm());
    expect(rows().map((r: any) => r.id)).toEqual(['locked', 'b', 'c']);
    await undo();
    expect(rows()).toEqual(before);
    await act(async () => gym().props.endEditing());
    await swipe(0, 80);
    expect(rows()[1].reps).toBe('7');
    await act(async () =>
      gym().props.update((s: WorkoutSession) => ({
        ...s,
        exercises: s.exercises.map((e) => ({
          ...e,
          sets: e.sets.map((r) => (r.id === 'b' ? { ...r, weight: '72' } : r)),
        })),
      })),
    );
    expect(action('Undo')).toBeUndefined();
    expect(rows()[2].weight).toBe('72');
    // A destructive confirmation must never follow an obsolete row index.
    await swipe(2, -90);
    const staleConfirm = dialog().onConfirm;
    await act(async () =>
      gym().props.update((s: WorkoutSession) => ({
        ...s,
        exercises: s.exercises.map((e) => ({
          ...e,
          sets: e.sets.map((r) => (r.id === 'b' ? { ...r, reps: '11' } : r)),
        })),
      })),
    );
    expect(gym().findAllByType(Confirmation)).toHaveLength(0);
    const revised = rows();
    await act(async () => staleConfirm());
    expect(rows()).toEqual(revised);
    const stored = JSON.parse(
      (await AsyncStorage.getItem(STATE_KEY))!,
    ).activeWorkout;
    expect(stored.restTrackingSetId).toBe('locked');
    expect(stored.restEndsAt).toBe(active.restEndsAt);
    expect(stored.exercises[0].sets[0]).toEqual(before[0]);
  } finally {
    await act(async () => view.unmount());
    await AsyncStorage.clear();
  }
}, 20000);

it.each(['plan', 'empty'])(
  'keeps the Gym %s catalogue and commits only confirmed prescriptions',
  async (route) => {
    await AsyncStorage.clear();
    await completeOnboardingForTest();
    await AsyncStorage.setItem(HOME_DESIGN_KEY, 'raw');
    const bench = exerciseLibrary.find((x) => x.id === 'barbell-bench-press')!;
    const second = exerciseLibrary.find((x) => x.id === 'seated-cable-row')!;
    const gyms = {
      selectedId: 'a',
      profiles: ['a', 'b'].map((id, i) => ({
        id,
        name: id,
        settings: {},
        equipment: [],
        weights: { [bench.id]: { kg: i ? 5 : 1.25 } },
      })),
    };
    const template = { id: 'mine', name: 'Upper', exerciseIds: [bench.id] };
    await AsyncStorage.setItem(
      STATE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        history: [],
        templates: [template],
        gyms,
        activeWorkout: null,
      }),
    );
    let view: ReturnType<typeof create>;
    await act(async () => {
      view = create(
        <AppThemeProvider storage={AsyncStorage}>
          <App />
        </AppThemeProvider>,
      );
    });
    const press = async (label: string) =>
      act(async () => {
        const match =
          view.root
            .findAllByType(AppButton)
            .find((b: any) => b.props.title === label) ??
          view.root
            .findAll(isPressable)
            .find((b: any) => b.props.accessibilityLabel === label);
        if (!match || match.props.disabled) throw Error(label);
        match.props.onPress();
      });
    const workout = () =>
      view.root.findByType(Workout).props.session as WorkoutSession | undefined;
    const catalog = () =>
      view.root
        .findAllByType(ExerciseLibrary)
        .find((x: any) => x.props.visible);
    const plan = () => view.root.findByType(RawSetPlan);
    const row = (i: number) => plan().findAllByType(WorkoutListRow)[i].props;
    const tapRow = async (i: number) => act(async () => row(i).onPress());
    const entry = () => view.root.findByType(SetEntrySheet).props;
    const saveWeight = async (weight: string) =>
      act(async () => entry().onSave({ weight, reps: '10' }, 'working'));
    const select = async (item: typeof bench) =>
      act(async () => catalog().props.onAdd(item));
    const draft = route === 'plan';
    try {
      await act(async () =>
        view.root.findByType(Dock).props.onChange('workout'),
      );
      await press('Start without a plan');
      await press(draft ? 'Build first' : 'Start now');
      await press('Add exercise');
      const original = catalog();
      const header = () => catalog().findByType(RawLibraryHeader).props;
      await act(async () => header().openFilter('muscle'));
      const wheel = () => view.root.findByType(AppPicker).props;
      const chest = wheel().columns[0].indexOf('Chest');
      expect(chest).toBeGreaterThan(0);
      await act(async () => wheel().onChange(0, chest));
      await act(async () =>
        view.root.findByType(WheelPickerSheet).props.onConfirm(),
      );
      const filter = header().filters.muscle;
      expect(filter).toBeTruthy();
      await act(async () => header().search('bench'));
      await select(bench);
      await tapRow(0);
      expect(entry().weightStep).toBe(1.25);
      await saveWeight('30');
      await act(async () => row(0).onCopy());
      await press('Rest · Working set');
      const seconds = wheel().columns[0].indexOf('01:45');
      expect(seconds).toBeGreaterThan(0);
      await act(async () => wheel().onChange(0, seconds));
      await press('Save');
      if (draft) {
        await act(async () => {
          await plan()
            .findByType(GymPicker)
            .props.controls.change({ select: 'b' });
        });
        await tapRow(1);
        expect(entry().weightStep).toBe(5);
        await act(async () => entry().onCancel());
      } else {
        expect(plan().findAllByType(GymPicker)).toHaveLength(0);
        expect(workout()?.exercises).toHaveLength(0);
      }
      await press('Add Exercise');
      expect(catalog() === original).toBe(true);
      expect(header().query).toBe('bench');
      expect(header().filters.muscle).toBe(filter);
      expect(catalog().props.selectedIds).toEqual([bench.id]);
      await act(async () => header().reset());
      await select(second);
      await press('Cancel');
      expect(catalog().props.selectedIds).toEqual([bench.id]);
      await select(second);
      await press('Add Exercise');
      expect(catalog().props.selectedIds).toEqual([bench.id, second.id]);
      await press('Done · 2');
      const composition = () => view.root.findByType(TemplateComposition).props;
      const rows = () => compositionRows(composition().draft);
      const open = async (i: number) =>
        act(async () => composition().edit(rows()[i]));
      const exercises = () =>
        draft
          ? composition().draft.exerciseIds.map(
              (id: string) =>
                composition().draft.plannedExercises.find(
                  (e: any) => e.exerciseId === id,
                ).plannedSets,
            )
          : workout()!.exercises.map((e) => e.sets);
      const first = exercises()[0];
      const verify = (
        exercise: WorkoutSession['exercises'][number]['sets'],
      ) => {
        expect(exercise).toHaveLength(3);
        for (const set of exercise) {
          expect(set).toMatchObject({
            weight: '30',
            reps: '10',
            plannedWeight: true,
            plannedReps: true,
          });
          expect(set.completedAt).toBeUndefined();
          expect(set.entered).toBeUndefined();
        }
      };
      verify(first);
      await act(async () =>
        draft
          ? composition().move({
              exerciseId: rows()[0].id,
              targetIndex: 1,
              order: rows().map((x) => x.id),
            })
          : row(0).onMove(1),
      );
      expect(exercises()[1]).toEqual(first);
      if (draft) {
        await open(1);
        await tapRow(0);
        await saveWeight('40');
        await act(async () => plan().props.onClose());
        expect(exercises()[1]).toEqual(first);
        await open(0);
        await press('Warm-up');
        await press('Update Exercise');
        expect(exercises()[0][0].type).toBe('warmup');
        await act(async () => composition().remove(rows()[0]));
        expect(exercises()).toEqual([first]);
        expect(workout()).toBeFalsy();
        await press('Start Workout');
      }
      const active = workout()!;
      expect(active.gym?.id).toBe(draft ? 'b' : 'a');
      const savedBench = active.exercises.find(
        (x) => x.libraryId === bench.id,
      )!;
      verify(savedBench.sets);
      expect(savedBench.plannedRestSeconds).toBe(105);
      expect(active.setTypeRestSeconds?.working).toBeUndefined();
      const saved = JSON.parse((await AsyncStorage.getItem(STATE_KEY))!);
      expect(saved.templates).toContainEqual(expect.objectContaining(template));
      expect(saved.history).toEqual([]);
      expect(saved.gyms.profiles).toEqual(gyms.profiles);
    } finally {
      await act(async () => view.unmount());
    }
  },
  30000,
);

it('requires explicit confirmation on a saved workout and preserves the list on cancel', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  await AsyncStorage.setItem(HOME_DESIGN_KEY, 'raw');
  let view: ReturnType<typeof create>;
  await act(async () => {
    view = create(
      <AppThemeProvider storage={AsyncStorage}>
        <App />
      </AppThemeProvider>,
    );
  });
  try {
    await act(async () => view.root.findByType(Dock).props.onChange('workout'));
    const gym = () => view.root.findByType(Workout);
    const play = async () =>
      act(async () =>
        gym()
          .findAll(isPressable)
          .find((b: any) => b.props.accessibilityLabel === 'Start Upper Body')
          .props.onPress(),
      );
    const dialog = () =>
      gym()
        .findAllByType(Confirmation)
        .find((x: any) => x.props.visible).props;
    await play();
    expect(gym().props.session).toBeFalsy();
    expect(dialog().confirmLabel).toBe('Yes, start');
    await act(async () => dialog().onCancel());
    expect(gym().props.session).toBeFalsy();
    await play();
    await act(async () => dialog().onConfirm());
    expect(gym().props.session.name).toBe('Upper Body');
  } finally {
    await act(async () => view!.unmount());
  }
});

it('opens both Gym program paths, previews without writing, assigns, archives and starts the displayed slot', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  await AsyncStorage.setItem(HOME_DESIGN_KEY, 'raw');
  let view!: ReturnType<typeof create>;
  const button = (label: string) =>
    view.root
      .findAllByType(AppButton)
      .find((b: any) => b.props.title === label);
  async function press(label: string) {
    const b = button(label);
    if (!b || b.props.disabled)
      throw Error(
        'Missing enabled ' +
          label +
          ' in ' +
          view.root
            .findAllByType(AppButton)
            .map((n: any) => n.props.title)
            .join(', '),
      );
    await act(async () => {
      await b.props.onPress();
    });
  }
  await act(async () => {
    view = create(
      <AppThemeProvider storage={AsyncStorage}>
        <App />
      </AppThemeProvider>,
    );
  });
  try {
    await act(async () => view.root.findByType(Dock).props.onChange('workout'));
    const gym = () => view.root.findByType(Workout).props.gymProgram;
    expect(gym().assignment).toBeNull();
    await press('Choose plan');
    await press('Find a program');
    await press('Review your program');
    expect(gym().assignment).toBeNull();
    await press('Cancel');
    await press('Review your program');
    await press('Assign program');
    expect(gym().assignment?.id).toBeTruthy();
    const planned = gym().assignment.templates;
    const planToggle = () =>
      view.root
        .findAllByType(AppButton)
        .find(
          (n: any) =>
            n.props.icon === 'calendar-outline' &&
            n.props.expanded !== undefined,
        );
    expect(planToggle()?.props.value).toBe(String(planned.length));
    expect(planToggle()?.props.expanded).toBe(false);
    const plays = () =>
      view.root
        .findAll(isPressable)
        .filter((n: any) => n.props.accessibilityLabel?.startsWith('Start '))
        .length;
    const savedCount = plays();
    await act(async () => planToggle().props.onPress());
    expect(plays()).toBe(savedCount + planned.length);
    await act(async () => planToggle().props.onPress());
    expect(plays()).toBe(savedCount);
    await press('Customize');
    await press('Archive program');
    const dialog = view.root
      .findAllByType(Confirmation)
      .find((n: any) => n.props.visible);
    await act(async () => {
      await dialog.props.onConfirm();
    });
    expect(gym().assignment).toBeNull();
    await press('Find a program');
    await press('Review your program');
    await press('Assign program');
    const id = gym().assignment.id;
    await press('Start from plan');
    expect(
      view.root.findByType(Workout).props.session.programSlot.assignmentId,
    ).toBe(id);
  } finally {
    await act(async () => view.unmount());
  }
}, 30000);
