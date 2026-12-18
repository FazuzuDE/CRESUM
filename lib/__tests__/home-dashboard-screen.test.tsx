import { PROGRESS_LAYOUT_KEY } from '../widget-layout';
import { WorkoutHistory } from '../../components/WorkoutHistory';
import App from '../../app/index';
import { AppButton } from '../../components/AppButton';
import { AppScrollView } from '../../components/AppScrollView';
import {
  AppThemeProvider,
  THEME_PREFERENCE_KEY,
} from '../../components/AppThemeProvider';
import { TrainingProgramWeek } from '../../components/TrainingProgramWeek';
import { HOME_DESIGN_KEY } from '../../components/useHomeDesign';
import { defaultHomeLayout, HOME_LAYOUT_KEY } from '../home-layout';
import { makeAssignment } from '../training-programs/assignment';
import { PROGRAM_KEY } from '../training-programs/repository';
import { localDate } from '../training-programs/schedule';
import { starterProgram } from '../training-programs/selectors';
import { expectReadableText } from './text-contrast';
import { Dock } from '../../components/Dock';
import { GlassCard } from '../../components/GlassCard';
import { shouldStackHomeSummary } from '../../components/HomeDashboard';
import { DashboardGrid } from '../../components/DashboardGrid';
import { Workout } from '../../components/Workout';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
import { startWorkout } from '../workout-engine';
import type { WorkoutSession } from '../workout-model';
import { STATE_KEY } from '../workout-repository';
import { isPressable } from './pressable';
import { completeOnboardingForTest } from './onboarding-fixture';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { appPalettes, colors, spacing } from '../theme';
import { shouldShowLatestWorkout } from '../home-dashboard';

const { act, create } = jest.requireActual('react-test-renderer');

beforeEach(() => jest.spyOn(Date, 'now').mockReturnValue(1_700_000_200_000));
afterEach(() => jest.restoreAllMocks());

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(async () => {}),
  NotificationFeedbackType: { Success: 'success' },
}));

const renderApp = async () => {
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });
  return view;
};
type RenderedNode = string | number | { children?: RenderedNode[] } | null;
const flattenText = (node: RenderedNode): string => {
  if (node === null) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  return (node.children ?? []).map(flattenText).join('');
};
const visibleText = (view: ReturnType<typeof create>) =>
  flattenText(view.toJSON());
const button = (view: ReturnType<typeof create>, title: string) =>
  view.root
    .findAllByType(AppButton)
    .find((node: { props: { title: string } }) => node.props.title === title);

const completed = (
  id: string,
  name: string,
  finishedAt: number,
  weight: string,
  reps: string,
): WorkoutSession => ({
  id,
  templateId: 'upper',
  name,
  startedAt: finishedAt - 60_000,
  finishedAt,
  currentExerciseIndex: 0,
  restDurationSeconds: 90,
  exercises: [
    {
      id: `${id}-exercise`,
      libraryId: 'barbell-bench-press',
      name: 'Barbell Bench Press',
      muscle: 'Chest',
      sets: [
        {
          id: `${id}-set`,
          weight,
          reps,
          completedAt: finishedAt - 1000,
        },
      ],
    },
  ],
});

it('renders the established Home modules in stable grid order', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  const view = await renderApp();
  const grid = view.root.findByType(DashboardGrid);
  expect(grid.props.items.map((item: { id: string }) => item.id)).toEqual([
    'week',
    'primary',
    'summary',
    'latest',
    'templates',
  ]);
  expect(
    grid.props.items.every((item: { size: string }) => item.size === 'medium'),
  ).toBe(true);
  expect(visibleText(view)).toContain('Tuesday, November 14');
  expect(visibleText(view)).toContain('TRAIN. TRACK. GROW.');
  expect(visibleText(view)).toContain('Your week');
  await act(async () => view.unmount());
});

it.each([
  ['light', 'light', 'original'],
  ['dark', 'dark', 'original'],
  ['limeTempo', 'light', 'bca'],
  ['raw', 'light', 'raw'],
] as const)(
  'keeps Home widgets, the calendar and the installed schedule usable in %s',
  async (palette, mode, design) => {
    const theme = appPalettes[palette];
    const layout = defaultHomeLayout();
    layout.density = 'compact';
    layout.widgets.reverse();
    layout.widgets.find(({ id }) => id === 'summary')!.visible = false;
    const history = [
      completed('today', 'Morning workout', Date.now(), '60', '8'),
    ];
    const startDate = localDate(new Date(Date.now()));
    const assignment = makeAssignment(
      starterProgram('universal', 'beginner')!,
      'home-theme-program',
      startDate,
    );
    const program = JSON.stringify({ version: 1, assignment, pending: null });
    await AsyncStorage.clear();
    await completeOnboardingForTest();
    await AsyncStorage.multiSet([
      [THEME_PREFERENCE_KEY, mode],
      [HOME_DESIGN_KEY, design],
      [HOME_LAYOUT_KEY, JSON.stringify(layout)],
      [PROGRAM_KEY, program],
      [
        STATE_KEY,
        JSON.stringify({
          schemaVersion: 1,
          activeWorkout: null,
          templates: [...assignment.templates, ...defaultTemplates],
          history,
        }),
      ],
    ]);

    let view!: ReturnType<typeof create>;
    const controls = () => view.root.findAll(isPressable);
    const press = async (label: string) =>
      act(async () =>
        controls()
          .find(
            (node: { props: { accessibilityLabel?: string } }) =>
              node.props.accessibilityLabel === label,
          )
          .props.onPress(),
      );
    const open = async (title: string) =>
      act(async () => button(view, title).props.onPress());

    try {
      await act(async () => {
        view = create(
          <AppThemeProvider storage={AsyncStorage}>
            <App />
          </AppThemeProvider>,
        );
      });
      expect(view.root.findByType(Dock).props.active).toBe('home');
      expect(visibleText(view)).toContain('Your week');
      expect(visibleText(view)).toContain('More templates');
      const grid = view.root.findByType(DashboardGrid);
      expect(grid.props.items.map(({ id }: { id: string }) => id)).toEqual([
        'templates',
        'latest',
        'primary',
        'week',
      ]);
      expect(grid.props.gap).toBe(spacing.sm);
      if (design === 'raw') await press('Customize Home');
      else await open('Customize Home');
      await open('Cancel');
      if (design === 'raw') {
        expect(
          view.root.findAllByProps({ testID: 'home-raw-hero' }).length,
        ).toBeGreaterThan(0);
        expect(
          view.root.findAllByProps({ testID: 'raw-cover' }).length,
        ).toBeGreaterThan(0);
      }
      if (design === 'bca') {
        const hero = view.root.findAllByProps({ testID: 'home-bca-hero' })[0];
        expect(StyleSheet.flatten(hero.props.style).backgroundColor).toBe(
          theme.surface,
        );
      }

      const template = controls().find(
        (node: { props: { accessibilityLabel?: string } }) =>
          node.props.accessibilityLabel === 'Start Upper Body',
      );
      expect(template.props.accessibilityState.disabled).toBe(false);
      expectReadableText(
        StyleSheet.flatten(template.findByType(Text).props.style).color,
        StyleSheet.flatten(template.props.style({ pressed: false }))
          .backgroundColor,
      );

      const markers = view.root
        .findAllByType(View)
        .filter(
          (node: { props: { testID?: string } }) =>
            node.props.testID === 'home-week-marker-fill',
        );
      expect(markers).toHaveLength(7);
      expect(
        markers.filter(
          (node: { props: { style: StyleProp<ViewStyle> } }) =>
            StyleSheet.flatten(node.props.style)?.backgroundColor ===
            theme.primary,
        ),
      ).toHaveLength(1);
      await open(design === 'original' ? 'Month' : 'Calendar');
      expect(visibleText(view)).toContain('Morning workout');
      await press('Close calendar');

      const scheduleButton = button(view, 'Weekly schedule');
      expectReadableText(
        StyleSheet.flatten(scheduleButton.findByType(Text).props.style).color,
        theme.background,
      );
      await open('Weekly schedule');
      const schedule = view.root.findByType(TrainingProgramWeek);
      const schedulePage = view.root
        .findAllByType(AppScrollView)
        .findLast(
          (node: ReturnType<typeof create>['root']) =>
            node.findAllByType(TrainingProgramWeek).length === 1,
        );
      expect(StyleSheet.flatten(schedulePage.props.style).backgroundColor).toBe(
        theme.background,
      );
      const days = schedule
        .findAll(isPressable)
        .filter(
          (node: { props: { accessibilityRole?: string } }) =>
            node.props.accessibilityRole === 'radio',
        );
      expect(days).toHaveLength(3);
      expect(days[0].props.accessibilityState.checked).toBe(true);
      expect(
        button(
          view,
          'Start planned workout · ' + assignment.program.days[0].key,
        ),
      ).toBeDefined();
      await act(async () => days[2].props.onPress());
      expect(days[2].props.accessibilityState.checked).toBe(true);
      expect(days[0].props.accessibilityState.checked).toBe(false);
      expect(
        StyleSheet.flatten(days[2].props.style({ pressed: false }))
          .backgroundColor,
      ).toBe(theme.primaryTint);
      expect(
        view.root
          .findAllByType(AppButton)
          .some((node: { props: { title: string } }) =>
            node.props.title.startsWith('Start planned workout'),
          ),
      ).toBe(false);

      await press('Back');
      expect(view.root.findAllByType(TrainingProgramWeek)).toHaveLength(0);
      expect(button(view, 'Weekly schedule')).toBeDefined();
      expect(await AsyncStorage.getItem(HOME_LAYOUT_KEY)).toBe(
        JSON.stringify(layout),
      );
      expect(await AsyncStorage.getItem(PROGRAM_KEY)).toBe(program);
    } finally {
      if (view) await act(async () => view.unmount());
    }
  },
);

it('shows CRESUM, a prominent template action, and truthful empty training stats', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  const view = await renderApp();

  expect(visibleText(view)).toContain('CRESUM');
  expect(visibleText(view)).not.toContain('FITFLOW CORE');
  expect(visibleText(view)).toContain('No completed workouts yet');
  expect(visibleText(view)).toContain(
    'Finish your first workout to see it here.',
  );
  expect(visibleText(view)).not.toContain('0 kg');
  expect(button(view, 'Start Upper Body')).toBeDefined();
  expect(view.root.findByType(Dock).props.active).toBe('home');

  await act(async () => button(view, 'Start Upper Body')!.props.onPress());
  expect(view.root.findByType(Workout).props.session.templateId).toBe('upper');
  act(() => view.unmount());
});

it('shows factual totals and the latest saved workout even when History is out of order', async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [
        completed('older', 'Older workout', 1_700_000_000_000, '60', '8'),
        completed('newer', 'Latest workout', 1_700_000_100_000, '0', '8'),
      ],
      templates: defaultTemplates,
    }),
  );
  const view = await renderApp();
  const text = visibleText(view);

  expect(
    view.root.findAllByProps({ testID: 'home-summary-count' }).at(-1).props
      .children,
  ).toBe('2');
  expect(text).toContain('480 kg');
  expect(text).toContain('Latest workout');
  expect(text).toContain('0 kg');
  act(() => view.unmount());
});

it('preserves fractional volume in both the total and latest workout summary', async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [
        completed('older', 'Older workout', 1_700_000_000_000, '2.5', '3'),
        completed('latest', 'Latest workout', 1_700_000_100_000, '1.25', '1'),
      ],
      templates: defaultTemplates,
    }),
  );
  const view = await renderApp();
  const text = visibleText(view);

  expect(text).toContain(`${(8.75).toLocaleString()} kg`);
  expect(text).toContain(`${(1.25).toLocaleString()} kg volume`);
  act(() => view.unmount());
});

it('uses a truthful singular summary after the first completed workout', async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [
        completed('first', 'First workout', 1_700_000_000_000, '60', '8'),
      ],
      templates: defaultTemplates,
    }),
  );
  const view = await renderApp();

  expect(
    view.root.findAllByProps({ testID: 'home-summary-count' }).at(-1).props
      .children,
  ).toBe('1');
  expect(visibleText(view)).toContain('Workouts');
  expect(visibleText(view).match(/Last 4 weeks/g)).toHaveLength(1);
  expect(
    view.root
      .findByType(DashboardGrid)
      .props.items.map(({ id }: { id: string }) => id),
  ).not.toContain('latest');
  act(() => view.unmount());
});

it('keeps Resume dominant for an active workout without starting another session', async () => {
  await AsyncStorage.clear();
  const active = startWorkout(defaultTemplates[0], exerciseLibrary, 1000);
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: active,
      history: [],
      templates: defaultTemplates,
    }),
  );
  const view = await renderApp();
  const firstCard = view.root
    .findAllByType(GlassCard)
    .find((card: any) =>
      card
        .findAllByType(AppButton)
        .some((b: any) => b.props.title === 'Resume Upper Body'),
    );

  expect(firstCard.findAllByType(AppButton)[0].props.title).toBe(
    'Resume Upper Body',
  );
  expect(button(view, 'Start Upper Body')).toBeUndefined();
  const secondaryStart = view.root
    .findAll(isPressable)
    .find(
      (node: { props: { accessibilityLabel?: string } }) =>
        node.props.accessibilityLabel === 'Start Push Day',
    );
  expect(secondaryStart?.props.disabled).toBe(true);
  expect(secondaryStart?.props.accessibilityState.disabled).toBe(true);
  expect(secondaryStart?.props.onPress).toBeUndefined();
  expect(visibleText(view)).toContain(
    'Finish your current workout to start another.',
  );
  await act(async () => button(view, 'Resume Upper Body')!.props.onPress());
  expect(view.root.findByType(Workout).props.session.id).toBe(active.id);
  act(() => view.unmount());
});

it('keeps today visually distinct even after completing a workout today', async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [completed('today', 'Today workout', Date.now(), '60', '8')],
      templates: defaultTemplates,
    }),
  );
  const view = await renderApp();
  try {
    const today = view.root
      .findAllByType(View)
      .find(
        (node: {
          props: { accessible?: boolean; accessibilityLabel?: string };
        }) =>
          node.props.accessible &&
          node.props.accessibilityLabel?.endsWith(', today'),
      );
    expect(today).toBeDefined();
    const marker = today
      .findAllByType(View)
      .find(
        (node: { props: { style?: StyleProp<ViewStyle> } }) =>
          StyleSheet.flatten(node.props.style)?.borderColor === colors.primary,
      );
    expect(marker).toBeDefined();
    const style = StyleSheet.flatten(marker.props.style);
    expect(style.borderColor).toBe(colors.primary);
    expect(style.width).toBe(style.height);
    const markers = view.root
      .findAllByType(View)
      .filter(
        (node: { props: { testID?: string } }) =>
          node.props.testID === 'home-week-marker',
      );
    expect(markers.length).toBe(7);
    for (const marker of markers) {
      const size = StyleSheet.flatten(marker.props.style);
      expect(size.width).toBe(size.height);
    }
    const fill = today
      .findAllByProps({ testID: 'home-week-marker-fill' })
      .at(-1);
    const fillStyle = StyleSheet.flatten(fill.props.style);
    expect(fillStyle.width).toBe(fillStyle.height);
    expect(fillStyle.width).toBeLessThan(style.width);
    expect(fillStyle.backgroundColor).toBe(colors.primary);
  } finally {
    await act(async () => view.unmount());
  }
});

it('keeps full long template names accessible in compact secondary actions', async () => {
  await AsyncStorage.clear();
  const longName = 'Full Body Strength and Conditioning Session for Thursday';
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [],
      templates: [
        defaultTemplates[0],
        { id: 'long', name: longName, exerciseIds: ['barbell-bench-press'] },
      ],
    }),
  );
  const view = await renderApp();

  expect(visibleText(view)).toContain(longName);
  const start = view.root
    .findAll(isPressable)
    .find(
      (node: { props: { accessibilityLabel?: string } }) =>
        node.props.accessibilityLabel === `Start ${longName}`,
    );
  expect(start?.props.accessibilityRole).toBe('button');
  expect(
    start
      ?.findAllByType(Text)
      .some((node: { props: { children: string } }) =>
        node.props.children.includes('Start'),
      ),
  ).toBe(true);
  act(() => view.unmount());
});

it('does not claim templates are missing when saved templates have unavailable exercises', async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [],
      templates: [
        {
          id: 'stale',
          name: 'Old template',
          exerciseIds: ['missing-exercise'],
        },
      ],
    }),
  );
  const view = await renderApp();

  expect(visibleText(view)).toContain('No templates with available exercises');
  expect(visibleText(view)).not.toContain('No workout templates available');
  expect(visibleText(view)).toContain('0 available · 1 unavailable');
  const unavailableStart = view.root
    .findAll(isPressable)
    .find(
      (node: { props: { accessibilityLabel?: string } }) =>
        node.props.accessibilityLabel === 'Start Old template',
    );
  expect(unavailableStart?.props.disabled).toBe(true);
  expect(unavailableStart?.props.accessibilityState.disabled).toBe(true);
  expect(unavailableStart?.props.onPress).toBeUndefined();
  act(() => view.unmount());
});

it('opens the full month above the workout and shows actual saved sessions for a selected day', async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      templates: defaultTemplates,
      history: [
        completed('one', 'Morning workout', Date.now() - 1000, '60', '8'),
        completed('two', 'Evening workout', Date.now() - 500, '40', '10'),
      ],
    }),
  );
  const view = await renderApp();
  try {
    expect(button(view, 'Month')).toBeDefined();
    act(() => button(view, 'Month').props.onPress());
    const today = new Date(Date.now()).toLocaleDateString(undefined, {
      dateStyle: 'full',
    });
    const day = view.root
      .findAll(isPressable)
      .find(
        (n: any) =>
          n.props.accessibilityLabel ===
          `${today}: 2 completed workouts, today`,
      );
    expect(day).toBeDefined();
    act(() => day.props.onPress());
    expect(visibleText(view)).toContain('Morning workout');
    expect(visibleText(view)).toContain('Evening workout');
    act(() =>
      view.root
        .findAll(isPressable)
        .find((n: any) => n.props.accessibilityLabel === 'Previous month')
        .props.onPress(),
    );
    expect(visibleText(view)).toContain('No completed workouts on this date.');
    act(() =>
      view.root
        .findAll(isPressable)
        .find((node: any) => node.props.accessibilityLabel === 'Close calendar')
        .props.onPress(),
    );
    expect(button(view, 'Workout details')).toBeDefined();
  } finally {
    await act(async () => view.unmount());
  }
});

it.each([
  [320, 1, '480', 'Total volume', true],
  [390, 1, '480', 'Total volume', false],
  [390, 1.5, '480', 'Общий объём', true],
  [390, 1, '۴۸۰', 'مجموعی وزن', false],
  [390, 1, '987,654.312096', 'Total volume', true],
  [390, 1, '480', 'Long localized label for training volume', true],
] as const)(
  'reflows tiles at %i px, scale %f, value %s and label %s',
  (width, fontScale, value, label, stacked) => {
    expect(
      shouldStackHomeSummary(
        width - 32,
        fontScale,
        ['Workouts', label],
        ['1', value, 'kg'],
      ),
    ).toBe(stacked);
  },
);

it('deduplicates saved results only when both workout IDs match', () => {
  expect(shouldShowLatestWorkout('same-id', 'same-id')).toBe(false);
  expect(shouldShowLatestWorkout('first-id', 'other-id')).toBe(true);
  expect(shouldShowLatestWorkout('same-id', undefined)).toBe(true);
  expect(shouldShowLatestWorkout(undefined, undefined)).toBe(true);
});

it('keeps visited Raw covers and filters alive and reads each dashboard layout once across tab reselections', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  await AsyncStorage.setItem(HOME_DESIGN_KEY, 'raw');
  const get = jest.spyOn(AsyncStorage, 'getItem');
  get.mockClear();
  let view!: ReturnType<typeof create>;
  const press = async (tab: string) =>
    act(async () => view.root.findByType(Dock).props.onChange(tab));
  const cover = () => view.root.findAllByProps({ testID: 'raw-cover' }).at(-1);
  try {
    await act(async () => {
      view = create(
        <AppThemeProvider storage={AsyncStorage}>
          <App />
        </AppThemeProvider>,
      );
    });
    const first = cover();
    expect(first).toBeDefined();
    expect(view.root.findAllByType(WorkoutHistory)).toHaveLength(0);
    await press('history');
    const history = view.root.findByType(WorkoutHistory);
    await press('home');
    expect(cover()).toBe(first);
    await press('history');
    expect(view.root.findByType(WorkoutHistory)).toBe(history);
    await press('history');
    expect(view.root.findByType(WorkoutHistory)).not.toBe(history);
    await press('progress');
    await press('progress');
    await press('home');
    await press('home');
    expect(cover()).not.toBe(first);
    for (const id of [HOME_LAYOUT_KEY, PROGRESS_LAYOUT_KEY])
      expect(get.mock.calls.filter(([key]) => key === id)).toHaveLength(1);
  } finally {
    if (view) await act(async () => view.unmount());
  }
});
