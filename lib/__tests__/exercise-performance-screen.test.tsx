import { isPressable } from './pressable';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ReactElement } from 'react';
import { VolumeTrendChart } from '../../components/VolumeTrendChart';
import { EstimatedOneRepMaxBars } from '../../components/EstimatedOneRepMaxBars';
import { ExercisePerformance } from '../../components/ExercisePerformance';
import { WorkoutHistory } from '../../components/WorkoutHistory';
import { Dock } from '../../components/Dock';
import { AppButton } from '../../components/AppButton';
import {
  AppThemeProvider,
  THEME_PREFERENCE_KEY,
} from '../../components/AppThemeProvider';
import { appPalettes, type AppPalette } from '../theme';
import { MuscleProgress } from '../../components/MuscleProgress';
import { MuscleSegments } from '../../components/MusclePageControls';
import App from '../../app/index';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WorkoutSession } from '../workout-model';

const { act, create } = jest.requireActual('react-test-renderer');
const render = (element: ReactElement) => {
  let view!: ReturnType<typeof create>;
  act(() => {
    view = create(element);
  });
  return view;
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

const at = (day: number) => new Date(2026, 8, day, 12).getTime();
const now = at(23);
const workout = (
  id: string,
  day: number,
  libraryId: string,
  name: string,
  weight: string,
): WorkoutSession => ({
  id,
  templateId: 'template',
  name: `${id} workout`,
  startedAt: at(day) - 3_600_000,
  finishedAt: at(day),
  currentExerciseIndex: 0,
  restDurationSeconds: 90,
  exercises: [
    {
      id: `${id}-exercise`,
      libraryId,
      name,
      muscle: 'Saved',
      sets: [
        { id: `${id}-set`, weight, reps: '8', completedAt: at(day) - 1 },
        { id: `${id}-planned`, weight: '95', reps: '5' },
      ],
    },
  ],
});

it('uses the same Progress period after loading history without filtering the archive', async () => {
  const history = [workout('saved', 22, 'bench', 'Saved Bench', '65')];
  await AsyncStorage.clear();
  await AsyncStorage.setItem(
    'fitflow_state_v1',
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history,
      templates: [],
    }),
  );
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });
  act(() => view.root.findByType(Dock).props.onChange('progress'));
  expect(view.root.findByType(ExercisePerformance).props.period).toBe('1M');
  press(view, 'Progress period ALL');
  expect(view.root.findByType(ExercisePerformance).props.period).toBe('ALL');
  expect(view.root.findByType(WorkoutHistory).props.history).toEqual(history);
  press(view, 'Muscles');
  const muscles = view.root.findByType(MuscleProgress);
  expect(muscles.props.history).toEqual(history);
  expect(
    view.root.findByProps({ testID: 'progress-muscle-pane' }).props
      .pointerEvents,
  ).toBe('auto');
  expect(
    muscles
      .findAll(isPressable)
      .some((node: { props: { accessibilityLabel?: string } }) =>
        ['Muscles', 'Overview'].includes(node.props.accessibilityLabel ?? ''),
      ),
  ).toBe(false);
  const period = () => muscles.findByType(MuscleSegments);
  act(() => period().props.onChange('4w'));
  act(() => view.root.findByType(Dock).props.onChange('profile'));
  expect(muscles.props.active).toBe(false);
  act(() => view.root.findByType(Dock).props.onChange('progress'));
  expect(view.root.findByType(MuscleProgress)).toBe(muscles);
  expect(muscles.props.active).toBe(true);
  expect(period().props.value).toBe('4w');
  const back = muscles
    .findAll(isPressable)
    .find(
      (node: { props: { testID?: string } }) =>
        node.props.testID === 'progress-muscle-back',
    );
  act(() => back!.props.onPress());
  expect(
    view.root.findByProps({ testID: 'progress-muscle-pane' }).props
      .pointerEvents,
  ).toBe('none');
  expect(view.root.findByType(ExercisePerformance).props.period).toBe('ALL');
  act(() => view.unmount());
});

it('preserves the open Progress panes and saved history across appearance changes', async () => {
  const savedWorkout = {
    ...workout('saved', 22, 'bench', 'Saved Bench', '65'),
    name: 'Upper Body',
  };
  await AsyncStorage.clear();
  await AsyncStorage.setItem(THEME_PREFERENCE_KEY, 'light');
  await AsyncStorage.setItem(
    'fitflow_state_v1',
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [savedWorkout],
      templates: [],
    }),
  );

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
  const pane = () => view!.root.findByProps({ testID: 'progress-muscle-pane' });
  const period = () => view!.root.findByType(MuscleSegments);
  const assertPalette = (palette: AppPalette) =>
    expect(StyleSheet.flatten(pane().props.style).backgroundColor).toBe(
      appPalettes[palette].background,
    );
  const checkHistoryDetails = () => {
    const history = view!.root.findByType(WorkoutHistory);
    expect(history.props.history).toEqual([savedWorkout]);
    expect(
      history
        .findAllByType(Text)
        .map((text: { props: { children: unknown } }) => text.props.children),
    ).toContain('Workout details');
  };

  try {
    await mount();
    press(view!, 'Progress');
    press(view!, 'Progress period ALL');
    press(view!, 'Open Upper Body workout details');
    checkHistoryDetails();
    press(view!, 'Muscles');
    act(() => period().props.onChange('4w'));
    assertPalette('light');
    const originalPane = pane();

    for (const [option, palette] of [
      ['Dark', 'dark'],
      ['Lime Tempo', 'limeTempo'],
      ['Original', 'dark'],
      ['Lime Tempo', 'limeTempo'],
    ] as const) {
      press(view!, 'Profile');
      expect(pane().props.accessibilityElementsHidden).toBe(true);
      if (!button(option))
        await act(async () => button('Appearance').props.onPress());
      await act(async () => button(option).props.onPress());
      press(view!, 'Progress');

      assertPalette(palette);
      expect(pane()).toBe(originalPane);
      expect(pane().props.accessibilityElementsHidden).toBe(false);
      expect(period().props.value).toBe('4w');
    }

    const back = pane()
      .findAll(isPressable)
      .find(
        (node: { props: { testID?: string } }) =>
          node.props.testID === 'progress-muscle-back',
      );
    act(() => back.props.onPress());
    expect(pane().props.accessibilityElementsHidden).toBe(true);
    expect(view!.root.findByType(ExercisePerformance).props.period).toBe('ALL');
    checkHistoryDetails();

    await act(async () => view!.unmount());
    view = undefined;
    await mount();
    press(view!, 'Progress');
    press(view!, 'Open Upper Body workout details');
    checkHistoryDetails();
    press(view!, 'Muscles');
    assertPalette('limeTempo');
    expect(pane().props.accessibilityElementsHidden).toBe(false);
  } finally {
    if (view) await act(async () => view!.unmount());
  }
}, 15_000);

const press = (view: ReturnType<typeof create>, label: string) => {
  const node = view.root
    .findAll(isPressable)
    .find(
      (candidate: { props: { accessibilityLabel?: string } }) =>
        candidate.props.accessibilityLabel === label,
    );
  expect(node).toBeDefined();
  act(() => node!.props.onPress());
};
const visibleText = (view: ReturnType<typeof create>) =>
  view.root
    .findAllByType(Text)
    .map((node: { props: { children: string[] | string } }) =>
      Array.isArray(node.props.children)
        ? node.props.children.join('')
        : node.props.children,
    );

describe('ExercisePerformance', () => {
  it('numbers only saved valid completed sets, leaving planned and invalid sets out', () => {
    const saved = workout('recent', 22, 'bench', 'Saved Bench', '60');
    saved.exercises[0].sets.push(
      {
        id: 'invalid-completed',
        weight: 'bad',
        reps: '10',
        completedAt: at(22),
      },
      {
        id: 'second-completed',
        weight: '57.5',
        reps: '9',
        completedAt: at(22),
      },
    );
    const original = JSON.stringify(saved);
    const view = render(
      <ExercisePerformance history={[saved]} period="1M" now={now} />,
    );
    try {
      press(view, 'Choose exercise for logged performance');
      press(view, 'View Saved Bench performance');
      expect(visibleText(view)).not.toContain('57.5 kg × 9');
      press(view, 'View logged sets');
      expect(visibleText(view)).toContain('1');
      expect(visibleText(view)).toContain('2');
      expect(visibleText(view)).not.toContain('3');
      expect(JSON.stringify(view.toJSON())).toContain('60 kg × 8');
      expect(visibleText(view)).toContain('57.5 kg × 9');
      expect(visibleText(view)).not.toContain('95 kg × 5');
      expect(visibleText(view)).not.toContain('bad kg × 10');
      expect(JSON.stringify(saved)).toBe(original);
    } finally {
      act(() => view.unmount());
    }
  });

  it('shows dated estimated 1RM points for the selected exercise and updates with the period', () => {
    const history = [
      workout('older', 3, 'bench', 'Saved Bench', '60'),
      workout('recent', 22, 'barbell-bench-press', 'Renamed Bench', '75'),
    ];
    const view = render(
      <ExercisePerformance history={history} period="ALL" now={now} />,
    );
    press(view, 'Choose exercise for logged performance');
    press(view, 'View Renamed Bench performance');
    expect(visibleText(view)).toContain('Estimated 1RM · per workout');
    expect(JSON.stringify(view.toJSON())).toContain('95.0 kg estimated');
    expect(
      view.root
        .findByType(VolumeTrendChart)
        .props.workouts.map((p: { volume: number }) => p.volume),
    ).toEqual([76, 95]);
    press(view, 'View logged sets');
    expect(visibleText(view)).toContain('75 kg × 8');
    expect(JSON.stringify(view.toJSON())).toContain('60 kg × 8');
    expect(JSON.stringify(view.toJSON())).toContain(
      new Date(at(22)).toLocaleString(),
    );
    act(() =>
      view.update(
        <ExercisePerformance history={history} period="1W" now={now} />,
      ),
    );
    expect(JSON.stringify(view.toJSON())).toContain('95.0 kg estimated');
    expect(
      view.root.findByType(EstimatedOneRepMaxBars).props.workouts,
    ).toHaveLength(1);
    expect(
      view.root.findByType(EstimatedOneRepMaxBars).props.workouts[0].volume,
    ).toBe(95);
    act(() => view.unmount());
  });

  it('keeps the overview compact and exposes every dated estimate in order', () => {
    const history = [17, 18, 19, 22].map((day) =>
      workout(`day-${day}`, day, 'bench', 'Bench', String(day)),
    );
    const view = render(
      <ExercisePerformance history={history} period="ALL" now={now} />,
    );
    press(view, 'Choose exercise for logged performance');
    press(view, 'View Bench performance');
    expect(view.root.findByType(VolumeTrendChart).props.workouts).toHaveLength(
      4,
    );
    press(view, 'View all 4 estimated 1RM points in ALL');
    expect(
      view.root
        .findByType(FlatList)
        .props.data.map((point: { workoutId: string }) => point.workoutId),
    ).toEqual(['day-17', 'day-18', 'day-19', 'day-22']);
    act(() => view.unmount());
  });

  it('distinguishes estimated points from workouts with identical finish times', () => {
    const history = [
      workout('morning', 22, 'bench', 'Bench', '60'),
      workout('evening', 22, 'bench', 'Bench', '75'),
    ];
    const view = render(
      <ExercisePerformance history={history} period="1M" now={now} />,
    );
    press(view, 'Choose exercise for logged performance');
    press(view, 'View Bench performance');
    press(view, 'View all 2 estimated 1RM points in 1M');
    const pointLabels = view.root
      .findAllByType(View)
      .filter(
        (item: { props: { accessible?: boolean } }) => item.props.accessible,
      )
      .map(
        (item: { props: { accessibilityLabel?: string } }) =>
          item.props.accessibilityLabel,
      )
      .filter((label: string | undefined) =>
        label?.startsWith('Estimated 1RM:'),
      );
    expect(pointLabels).toHaveLength(2);
    expect(pointLabels[0]).toContain('evening workout');
    expect(pointLabels[1]).toContain('morning workout');
    act(() => view.unmount());
  });

  it('explains unavailable zero-load estimates while retaining actual logged sets', () => {
    const history = [workout('zero', 3, 'bench', 'Bench', '0')];
    const view = render(
      <ExercisePerformance history={history} period="ALL" now={now} />,
    );
    press(view, 'Choose exercise for logged performance');
    press(view, 'View Bench performance');
    expect(visibleText(view)).toContain(
      'No estimated 1RM data for this exercise in ALL.',
    );
    expect(visibleText(view)).toContain(
      '1RM is unavailable for zero-load sets. External load is not body weight.',
    );
    expect(visibleText(view)).not.toContain('0.0 kg estimated');
    press(view, 'View logged sets');
    expect(visibleText(view)).toContain('0 kg × 8');
    press(view, 'Close logged sets');
    act(() =>
      view.update(
        <ExercisePerformance history={history} period="1W" now={now} />,
      ),
    );
    expect(visibleText(view)).toContain(
      'No estimated 1RM data for this exercise in 1W.',
    );
    expect(visibleText(view)).not.toContain('0.0 kg estimated');
    act(() => view.unmount());
  });

  it('offers only trained exercises, searches saved names, and displays saved valid sets', () => {
    const history = [
      workout('recent', 22, 'unknown-exercise', 'My saved lift', '77,5'),
      workout('old', 3, 'bench', 'Saved Bench', '60'),
    ];
    const view = render(
      <ExercisePerformance history={history} period="1M" now={now} />,
    );

    press(view, 'Choose exercise for logged performance');
    expect(
      view.root
        .findAll(isPressable)
        .map(
          (item: { props: { accessibilityLabel?: string } }) =>
            item.props.accessibilityLabel,
        ),
    ).toContain('View My saved lift performance');
    expect(JSON.stringify(view.toJSON())).not.toContain('Farmer');
    act(() => view.root.findByType(TextInput).props.onChangeText('SAVED LIFT'));
    expect(JSON.stringify(view.toJSON())).not.toContain('Saved Bench');
    press(view, 'View My saved lift performance');
    press(view, 'View logged sets');
    const rendered = JSON.stringify(view.toJSON());
    expect(rendered).toContain('recent workout');
    expect(visibleText(view)).toContain('77.5 kg × 8');
    expect(visibleText(view)).not.toContain('95 kg × 5');
    act(() => view.unmount());
  });

  it('finds a saved identity by cross-language slang without changing its name or sets', () => {
    const history = [
      workout('recent', 22, 'hammer-curl', 'My Hammer Snapshot', '22,5'),
    ];
    const before = JSON.stringify(history);
    const view = render(
      <ExercisePerformance history={history} period="1M" now={now} />,
    );
    press(view, 'Choose exercise for logged performance');
    act(() => view.root.findByType(TextInput).props.onChangeText('молотки'));
    press(view, 'View My Hammer Snapshot performance');
    expect(JSON.stringify(view.toJSON())).toContain('22.5 kg × 8');
    expect(JSON.stringify(history)).toBe(before);
    act(() => view.unmount());
  });

  it('retains selection across period changes and shows an honest empty period', () => {
    const history = [workout('old', 3, 'bench', 'Saved Bench', '60')];
    const view = render(
      <ExercisePerformance history={history} period="1M" now={now} />,
    );
    press(view, 'Choose exercise for logged performance');
    press(view, 'View Saved Bench performance');
    expect(JSON.stringify(view.toJSON())).toContain('60 kg × 8');
    act(() =>
      view.update(
        <ExercisePerformance history={history} period="1W" now={now} />,
      ),
    );
    expect(visibleText(view)).toContain(
      'No logged sets for this exercise in 1W.',
    );
    expect(visibleText(view)).not.toContain('60 kg × 8');
    act(() => view.unmount());
  });

  it('distinguishes no history from no valid completed sets', () => {
    const empty = render(
      <ExercisePerformance history={[]} period="1M" now={now} />,
    );
    expect(JSON.stringify(empty.toJSON())).toContain(
      'Finish a workout to see logged exercise performance.',
    );
    act(() => empty.unmount());

    const invalid = workout('invalid', 22, 'bench', 'Bench', 'bad');
    const view = render(
      <ExercisePerformance history={[invalid]} period="1M" now={now} />,
    );
    expect(JSON.stringify(view.toJSON())).toContain(
      'No valid completed exercise sets yet.',
    );
    act(() => view.unmount());
  });

  it('distinguishes separate saved identities with the same exercise name', () => {
    const history = [
      workout('first', 22, 'unknown-a', 'Same label', '40'),
      workout('second', 21, 'unknown-b', 'Same label', '50'),
    ];
    const view = render(
      <ExercisePerformance history={history} period="1M" now={now} />,
    );
    press(view, 'Choose exercise for logged performance');
    const labels = view.root
      .findAll(isPressable)
      .map(
        (item: { props: { accessibilityLabel?: string } }) =>
          item.props.accessibilityLabel,
      );
    expect(labels).toContain('View Same label (unknown-a) performance');
    expect(labels).toContain('View Same label (unknown-b) performance');
    press(view, 'View Same label (unknown-b) performance');
    expect(visibleText(view)).toContain('Same label (unknown-b)');
    press(view, 'View logged sets');
    expect(visibleText(view)).toContain('50 kg × 8');
    expect(visibleText(view)).not.toContain('40 kg × 8');
    act(() => view.unmount());
  });
});

it('explains why paired left/right logs have no estimated 1RM', () => {
  const paired = workout(
    'paired',
    22,
    'standing-cable-anti-rotation-press',
    'Standing Cable Anti-rotation Press',
    '10',
  );
  paired.exercises[0].sets[0].otherSideReps = '8';
  const view = render(
    <ExercisePerformance history={[paired]} period="1M" now={now} />,
  );
  act(() =>
    view.root
      .findAll(isPressable)
      .find(
        (node: { props: { accessibilityLabel?: string } }) =>
          node.props.accessibilityLabel ===
          'Choose exercise for logged performance',
      )
      .props.onPress(),
  );
  act(() => press(view, 'View Standing Cable Anti-rotation Press performance'));
  expect(
    view.root
      .findAllByType(Text)
      .map((node: { props: { children: unknown } }) => node.props.children)
      .join(' '),
  ).toContain('1RM is unavailable for paired left/right sets');
  act(() => view.unmount());
});

it('keeps working weight by default and opens the measurement and both calculations from relative strength', () => {
  const saved = workout(
    'recorded',
    22,
    'dumbbell-bench-press',
    'Dumbbell Bench Press',
    '48',
  );
  saved.exercises[0].sets[0].loadSetup = { kind: 'pair', display: 'each' };
  const show = (kg?: number) => (
    <ExercisePerformance
      history={[saved]}
      period="ALL"
      now={now}
      measurements={
        kg ? [{ id: 'measure', recordedAt: saved.startedAt, kg }] : []
      }
    />
  );
  const view = render(show(80));
  press(view, 'Choose exercise for logged performance');
  press(view, 'View Dumbbell Bench Press performance');
  expect(visibleText(view)).not.toContain('0.30×');
  press(view, 'Relative strength');
  expect(visibleText(view)).toEqual(
    expect.arrayContaining(['0.30×', '0.60×', '24 + 24 kg × 8']),
  );
  const tap = (title: string) =>
    act(() => view.root.findByProps({ title }).props.onPress());
  tap('How it’s calculated');
  expect(visibleText(view)).toEqual(
    expect.arrayContaining(['24 kg ÷ 80 kg = 0.30×', '48 kg ÷ 80 kg = 0.60×']),
  );
  tap('Done');
  act(() => view.update(show()));
  expect(visibleText(view).join(' ')).toContain('No valid weigh-in');
  expect(visibleText(view)).not.toContain('0.30×');
  act(() => view.unmount());
});
