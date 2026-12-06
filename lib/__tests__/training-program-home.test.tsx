import { HomeDashboard } from '../../components/HomeDashboard';
import { WorkoutHistory } from '../../components/WorkoutHistory';
import type { WorkoutSession } from '../workout-model';
import { AppButton } from '../../components/AppButton';
import { TrainingProgramWeek } from '../../components/TrainingProgramWeek';
import { makeAssignment } from '../training-programs/assignment';
import { selectProgram } from '../training-programs/selectors';
import { startWorkout } from '../workout-engine';
import { exerciseLibrary } from '../exercise-library';
const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);
const a = makeAssignment(
  selectProgram('get_stronger', 'beginner')!,
  'home-1',
  '2026-10-11',
);
beforeEach(() => {
  jest.useFakeTimers().setSystemTime(new Date(2026, 9, 11, 12));
});
afterEach(() => jest.useRealTimers());
const render = async (
  active = false,
  templates = a.templates,
  history: WorkoutSession[] = [],
  assignment = a,
  includeEditors = false,
) => {
  let view!: ReturnType<typeof create>;
  const start = jest.fn();
  const resume = jest.fn();
  await act(async () => {
    view = create(
      <HomeDashboard
        history={history}
        busy={false}
        createTemplate={jest.fn()}
        activeWorkout={
          active ? startWorkout(a.templates[0], exerciseLibrary) : null
        }
        onResume={resume}
        startTemplate={() => {}}
        templates={templates}
        assignment={assignment}
        startProgramSlot={start}
        onOpenProfile={() => {}}
        savePhases={includeEditors ? async () => true : undefined}
        saveDeloadWeek={includeEditors ? async () => true : undefined}
      />,
    );
  });
  return { view, start, resume };
};
it('shows accepted weeks separately from actual statistics and starts only a chosen slot', async () => {
  const { view, start } = await render();
  expect(JSON.stringify(view.toJSON())).toContain(a.program.name);
  const button = view.root
    .findAllByType(AppButton)
    .find((b: { props: { title: string } }) =>
      b.props.title.startsWith('Start '),
    );
  expect(button).toBeDefined();
  act(() => button.props.onPress());
  expect(start.mock.calls[0][0].context.assignmentId).toBe(a.id);
  expect(start.mock.calls[0][1].id).toMatch(/^program-home-1-/);
  act(() => view.unmount());
});

it('shows the current phase and starts the chosen workout with its prescribed targets', async () => {
  const phase = {
    id: 'phase-1',
    name: 'Volume block',
    goal: 'build_muscle' as const,
    instructions: 'Leave two repetitions in reserve.',
    startWeekIndex: 0,
    weekCount: 1,
    targets: [
      {
        dayKey: 'A',
        exerciseId: 'goblet-squat',
        sets: 4,
        repMin: 9,
        repMax: 12,
      },
    ],
  };
  const assignment = makeAssignment(
    { ...a.program, phases: [phase] },
    a.id,
    a.startDate,
  );
  const { view, start } = await render(
    false,
    assignment.templates,
    [],
    assignment,
  );
  const schedule = view.root
    .findAllByType(AppButton)
    .find(
      (item: { props: { title: string } }) =>
        item.props.title === 'Weekly schedule',
    );
  await act(async () => schedule.props.onPress());
  const text = JSON.stringify(view.toJSON());
  expect(text).toContain(phase.name);
  expect(text).toContain(phase.instructions);
  const button = view.root
    .findByType(TrainingProgramWeek)
    .findAllByType(AppButton)
    .find((item: { props: { title: string } }) =>
      item.props.title.startsWith('Start '),
    );
  act(() => button.props.onPress());
  expect(start.mock.calls[0][0].context.phase).toMatchObject({
    name: phase.name,
    goal: phase.goal,
  });
  expect(start.mock.calls[0][1].plannedExercises[0]).toMatchObject({
    sets: 4,
    target: { repMin: 9, repMax: 12 },
  });
  act(() => view.unmount());
});
it('renders both plan editors without duplicate keys and resumes from the schedule', async () => {
  const consoleError = jest.spyOn(console, 'error');
  const { view, resume, start } = await render(true, a.templates, [], a, true);
  try {
    const schedule = view.root
      .findAllByType(AppButton)
      .find(
        (button: { props: { title: string } }) =>
          button.props.title === 'Weekly schedule',
      );
    await act(async () => schedule.props.onPress());
    const plan = view.root.findByType(TrainingProgramWeek);
    const buttons = plan.findAllByType(AppButton);
    const titles = buttons.map(
      (button: { props: { title: string } }) => button.props.title,
    );
    expect(titles).toEqual(
      expect.arrayContaining(['Program phases', 'Deload week']),
    );
    expect(consoleError.mock.calls.flat().join(' ')).not.toMatch(
      /two children with the same key/i,
    );
    const resumeButton = buttons.find(
      (button: { props: { title: string } }) =>
        button.props.title === 'Resume active workout',
    );
    act(() => resumeButton.props.onPress());
    expect(resume).toHaveBeenCalledTimes(1);
    expect(start).not.toHaveBeenCalled();
    expect(view.root.findAllByType(TrainingProgramWeek)).toHaveLength(0);
  } finally {
    act(() => view.unmount());
    consoleError.mockRestore();
  }
});

it('keeps Resume primary when a workout is active', async () => {
  const { view, resume, start } = await render(true);
  const button = view.root
    .findAllByType(AppButton)
    .find((b: { props: { title: string } }) =>
      b.props.title.startsWith('Resume '),
    );
  expect(button).toBeDefined();
  act(() => button.props.onPress());
  expect(resume).toHaveBeenCalledTimes(1);
  expect(
    view.root
      .findAllByType(AppButton)
      .some((b: { props: { title: string } }) =>
        b.props.title.startsWith('Start planned workout'),
      ),
  ).toBe(false);
  expect(start).not.toHaveBeenCalled();
  act(() => view.unmount());
});
it('offers review instead of recreating a deleted program routine', async () => {
  const { view } = await render(false, []);
  expect(JSON.stringify(view.toJSON())).toContain('Review workouts in Profile');
  expect(
    view.root
      .findAllByType(AppButton)
      .some((b: { props: { title: string } }) =>
        b.props.title.startsWith('Start planned workout'),
      ),
  ).toBe(false);
  act(() => view.unmount());
});

it('shows the next planned day on a rest day without a planned start action', async () => {
  jest.setSystemTime(new Date(2026, 9, 12, 12));
  const { view, start } = await render();
  expect(JSON.stringify(view.toJSON())).toContain('October 13');
  expect(
    view.root
      .findAllByType(AppButton)
      .some((b: { props: { title: string } }) =>
        b.props.title.startsWith('Start '),
      ),
  ).toBe(false);
  expect(start).not.toHaveBeenCalled();
  act(() => view.unmount());
});

it('opens the saved workout itself after completing today’s scheduled session', async () => {
  const workout = startWorkout(a.templates[0], exerciseLibrary);
  workout.programSlot = {
    assignmentId: a.id,
    weekIndex: 0,
    slotIndex: 0,
    date: '2026-10-11',
    phase: {
      id: 'archive',
      name: 'Saved phase',
      goal: 'get_stronger',
      instructions: 'Saved phase instructions',
    },
  };
  workout.finishedAt = Date.now();
  const set = workout.exercises[0].sets[0];
  Object.assign(set, {
    weight: '40',
    reps: '8',
    completedAt: workout.finishedAt,
  });
  const { view, start } = await render(false, a.templates, [workout]);
  const details = view.root
    .findAllByType(AppButton)
    .find(
      (b: { props: { title: string } }) => b.props.title === 'Workout details',
    );
  expect(details).toBeDefined();
  await act(async () => details.props.onPress());
  expect(view.root.findByType(WorkoutHistory).props.initialWorkoutId).toBe(
    workout.id,
  );
  expect(JSON.stringify(view.toJSON())).toContain('Saved phase instructions');
  expect(start).not.toHaveBeenCalled();
  act(() => view.unmount());
});
