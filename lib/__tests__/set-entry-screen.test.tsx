import { PlateChainSheet } from '../../components/PlateChainSheet';
import { WeightRuler } from '../../components/WeightRuler';
import { WeightUnitsProvider } from '../../components/WeightUnitsProvider';
import { useState } from 'react';
import { Modal, StyleSheet, Switch, TextInput } from 'react-native';
import { SetEntrySheet } from '../../components/SetEntrySheet';
import { AppPicker } from '../../components/AppPicker';
import { Edge } from '../../components/LiquidFeedback';
import { radius } from '../theme';
import {
  LocalizedModal,
  LocalizedText,
} from '../../components/LayoutDirection';
import { AppButton } from '../../components/AppButton';
import { Workout } from '../../components/Workout';
import { AppThemeProvider } from '../../components/AppThemeProvider';
import { isPressable } from './pressable';
import { startWorkout, toggleSet } from '../workout-engine';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('expo', () => ({
  ...jest.requireActual('expo'),
  requireOptionalNativeModule: () => null,
}));
jest.mock('../workout-snapshot-id', () => ({
  createWorkoutSnapshotId: () => jest.requireActual('node:crypto').randomUUID(),
}));
jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(async () => {}),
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
const button = (v: any, label: string) =>
  v.root
    .findAll(isPressable)
    .find((n: any) => n.props.accessibilityLabel === label);
const field = (v: any, label: string) =>
  v.root
    .findAllByType(TextInput)
    .find((n: any) => n.props.accessibilityLabel === label);
const save = (v: any) =>
  v.root
    .findAllByType(AppButton)
    .find((n: any) => n.props.accessibilityLabel === 'Save set values');

it('previews Repeat, cancels the proposal and undoes only a confirmed draft', () => {
  const seed = startWorkout(
    { id: 'bench', name: 'Bench', exerciseIds: ['barbell-bench-press'] },
    exerciseLibrary,
    1000,
  );
  Object.assign(seed.exercises[0].sets[0], { weight: '40', reps: '8' });
  const started = toggleSet(seed, 0, 0, 2000).session;
  function Harness() {
    const [session, update] = useState(started);
    return (
      <Workout
        session={session}
        history={[]}
        update={update}
        finish={() => {}}
        busy={false}
      />
    );
  }
  let view: any;
  act(() => {
    view = create(<Harness />);
  });
  const findAction = (match: (title: string) => boolean) =>
    view.root
      .findAllByType(AppButton)
      .find(
        (node: any) =>
          typeof node.props.title === 'string' && match(node.props.title),
      );
  const sets = () =>
    view.root.findByType(Workout).props.session.exercises[0].sets;
  try {
    const original = sets()[1];
    act(() =>
      findAction((title) => title.startsWith('Repeat ')).props.onPress(),
    );
    expect(sets()[1]).toBe(original);
    act(() => findAction((title) => title === 'Cancel').props.onPress());
    expect(sets()[1]).toBe(original);
    act(() =>
      findAction((title) => title.startsWith('Repeat ')).props.onPress(),
    );
    act(() => findAction((title) => title === 'Apply').props.onPress());
    expect(sets()[1]).toMatchObject({ weight: '40', reps: '8', entered: true });
    expect(sets()[1].completedAt).toBeUndefined();
    act(() => findAction((title) => title === 'Undo repeat').props.onPress());
    expect(sets()[1]).toEqual(original);
    expect(sets()[0]).toEqual(started.exercises[0].sets[0]);

    act(() =>
      findAction((title) => title.startsWith('Repeat ')).props.onPress(),
    );
    act(() => findAction((title) => title === 'Apply').props.onPress());
    const record = findAction((title) => title === 'Save set').props.onPress;
    act(() => record());
    const completed = sets()[1];
    expect(completed.completedAt).toEqual(expect.any(Number));
    act(() => record());
    expect(sets()[1]).toEqual(completed);
  } finally {
    act(() => view.unmount());
  }
});

function render(extra = {}) {
  let v: any;
  act(() => {
    v = create(
      <SetEntrySheet
        set={{ id: 's', weight: '63.75', reps: '9' }}
        setNumber={3}
        libraryId="barbell-bench-press"
        onCancel={() => {}}
        onSave={() => {}}
        {...extra}
      />,
    );
  });
  return v;
}
it('records a drop and the failure marker together when saving the workout editor', () => {
  const seed = startWorkout(
    { id: 'bench', name: 'Bench', exerciseIds: ['barbell-bench-press'] },
    exerciseLibrary,
  );
  Object.assign(seed.exercises[0].sets[0], {
    type: 'working',
    weight: '60',
    reps: '8',
  });
  function Harness() {
    const [session, update] = useState(seed);
    return (
      <Workout
        session={session}
        history={[]}
        update={update}
        finish={() => {}}
        busy={false}
      />
    );
  }
  let view: any;
  act(() => {
    view = create(<Harness />);
  });
  const addDrop = () =>
    view.root
      .findAllByType(AppButton)
      .find((node: any) => node.props.title === 'Add drop');
  try {
    act(() => button(view, 'Edit set 1 weight').props.onPress());
    act(() => addDrop().props.onPress());
    expect(save(view).props.disabled).toBe(true);
    const sheet = view.root.findByType(SetEntrySheet);
    const inputs = sheet.findAllByType(TextInput);
    act(() => {
      inputs.at(-2).props.onChangeText('45');
      inputs.at(-1).props.onChangeText('6');
      sheet.findByType(Switch).props.onValueChange(true);
    });
    expect(save(view).props.disabled).toBe(false);
    act(() => save(view).props.onPress());
    const { session } = view.root.findByType(Workout).props;
    expect(session.exercises[0].sets[0]).toMatchObject({
      type: 'working',
      completedAt: expect.any(Number),
      performedToFailure: true,
      dropSegments: [{ id: expect.any(String), weight: '45', reps: '6' }],
    });
    expect(session.exercises[0].sets[1].completedAt).toBeUndefined();
  } finally {
    act(() => view.unmount());
  }
});

it('creates an ordered superset in Workout and advances without logging the next exercise', () => {
  const seed = startWorkout(
    {
      id: 'pair',
      name: 'Pair',
      exerciseIds: ['barbell-bench-press', 'barbell-back-squat'],
    },
    exerciseLibrary,
  );
  for (const exercise of seed.exercises) exercise.sets[0].weight = '30';
  function Harness() {
    const [session, update] = useState(seed);
    return (
      <Workout
        session={session}
        history={[]}
        update={update}
        finish={() => {}}
        busy={false}
      />
    );
  }
  let view: any;
  act(() => {
    view = create(<Harness />);
  });
  const session = () => view.root.findByType(Workout).props.session;
  const pressTitle = (title: string) =>
    act(() =>
      view.root
        .findAllByType(AppButton)
        .find((node: any) => node.props.title === title)
        .props.onPress(),
    );
  try {
    pressTitle('Supersets');
    pressTitle('Add superset');
    pressTitle('Barbell Back Squat');
    pressTitle('Barbell Bench Press');
    act(() =>
      field(view, 'Rest between rounds (seconds)').props.onChangeText('65'),
    );
    pressTitle('Done');
    expect(session().currentExerciseIndex).toBe(1);
    expect(session().supersets[0]).toEqual({
      exerciseIds: [seed.exercises[1].id, seed.exercises[0].id],
      memberRestSeconds: 0,
      roundRestSeconds: 65,
    });
    act(() => button(view, 'Complete set 1').props.onPress());
    expect(session().currentExerciseIndex).toBe(0);
    expect(session().exercises[0].sets[0].completedAt).toBeUndefined();
    expect(session().restEndsAt).toBeUndefined();
    act(() => button(view, 'Complete set 1').props.onPress());
    expect(session().currentExerciseIndex).toBe(1);
    expect(
      session().restEndsAt - session().exercises[0].sets[0].completedAt,
    ).toBe(65_000);
  } finally {
    act(() => view.unmount());
  }
});

it('preserves exact off-grid values through mode changes and cancels without committing', () => {
  const commit = jest.fn(),
    cancel = jest.fn(),
    v = render({ onSave: commit, onCancel: cancel });
  try {
    const picker = v.root.findByType(AppPicker);
    expect(picker.props.columns[0][picker.props.selected[0]]).toBe('63.75');
    act(() => button(v, 'Use keypad')!.props.onPress());
    expect(field(v, 'Exact weight in kilograms')!.props.value).toBe('63.75');
    act(() =>
      field(v, 'Exact weight in kilograms')!.props.onChangeText('61,25'),
    );
    act(() => button(v, 'Use wheel')!.props.onPress());
    expect(v.root.findByType(AppPicker).props.columns[0]).toContain('61.25');
    expect(commit).not.toHaveBeenCalled();
    act(() => v.root.findByType(Modal).props.onRequestClose());
    expect(cancel).toHaveBeenCalledTimes(1);
  } finally {
    act(() => v.unmount());
  }
});
it('blocks invalid values without discarding the keypad draft and saves valid values only', () => {
  const commit = jest.fn(),
    v = render({ onSave: commit });
  try {
    act(() => button(v, 'Use keypad')!.props.onPress());
    act(() => field(v, 'Exact repetitions')!.props.onChangeText('0'));
    expect(save(v).props.disabled).toBe(true);
    act(() => button(v, 'Use wheel')!.props.onPress());
    expect(field(v, 'Exact repetitions')!.props.value).toBe('0');
    act(() => field(v, 'Exact repetitions')!.props.onChangeText('12'));
    act(() => save(v).props.onPress());
    expect(commit).toHaveBeenCalledWith({ weight: '63.75', reps: '12' });
  } finally {
    act(() => v.unmount());
  }
});

it('sets a draft classification and uses the workout rest settings on completion', () => {
  const seed = startWorkout(defaultTemplates[0], exerciseLibrary);
  seed.exercises[0].sets[0].weight = '60';
  seed.restEndsAt = Date.now() + 20_000;
  function Harness() {
    const [session, setSession] = useState(seed);
    return (
      <Workout
        session={session}
        history={[]}
        update={setSession}
        finish={() => {}}
        busy={false}
      />
    );
  }
  let view: any;
  act(() => {
    view = create(<Harness />);
  });
  const session = () => view.root.findByType(Workout).props.session;
  const pressTitle = (title: string) =>
    act(() =>
      view.root
        .findAllByType(AppButton)
        .find((node: any) => node.props.title === title)
        .props.onPress(),
    );
  try {
    pressTitle('Rest by set type');
    act(() =>
      field(view, 'Rest after warm-up (seconds)').props.onChangeText('0'),
    );
    act(() =>
      field(view, 'Rest after working set (seconds)').props.onChangeText('90'),
    );
    pressTitle('Done');
    expect(session().setTypeRestSeconds).toEqual({ warmup: 0, working: 90 });
    expect(session().restEndsAt).toBe(seed.restEndsAt);
    act(() => button(view, 'Edit set 1 weight').props.onPress());
    act(() => button(view, 'Warm-up').props.onPress());
    expect(session().exercises[0].sets[0].type).toBeUndefined();
    act(() => save(view).props.onPress());
    expect(session().exercises[0].sets[0].type).toBe('warmup');
    act(() => button(view, 'Complete set 1').props.onPress());
    expect(session().exercises[0].sets[0].completedAt).toEqual(
      expect.any(Number),
    );
    expect(session().restEndsAt).toBeUndefined();
  } finally {
    act(() => view.unmount());
  }
});
it('retains independent left/right repetitions and disables save while busy', () => {
  const v = render({
    set: { id: 's', weight: '20', reps: '9', otherSideReps: '7' },
    busy: true,
  });
  try {
    expect(v.root.findByType(AppPicker).props.columns).toHaveLength(3);
    expect(save(v).props.disabled).toBe(true);
  } finally {
    act(() => v.unmount());
  }
});

it('blocks Save and mode changes until a native wheel selection settles', () => {
  const commit = jest.fn(),
    v = render({ onSave: commit });
  try {
    act(() => v.root.findByType(AppPicker).props.onInteractionChange(true));
    expect(save(v).props.disabled).toBe(true);
    act(() => button(v, 'Use keypad')!.props.onPress());
    expect(v.root.findAllByType(TextInput)).toHaveLength(0);
    act(() => save(v).props.onPress());
    expect(commit).not.toHaveBeenCalled();
    act(() => v.root.findByType(AppPicker).props.onChange(0, 25));
    act(() => v.root.findByType(AppPicker).props.onInteractionChange(false));
    act(() => save(v).props.onPress());
    expect(commit).toHaveBeenCalledWith({ weight: '62.5', reps: '9' });
  } finally {
    act(() => v.unmount());
  }
});
it('opens from actual workout rows, discards Cancel, and saves without rest or completion mutations', () => {
  const seed = startWorkout(defaultTemplates[0], exerciseLibrary, 1000);
  seed.exercises[0].sets[0].weight = '60';
  seed.restEndsAt = Date.now() + 60000;
  function Harness() {
    const [session, setSession] = useState(seed);
    return (
      <Workout
        session={session}
        history={[]}
        update={setSession}
        finish={() => {}}
        busy={false}
      />
    );
  }
  let v: any;
  act(() => {
    v = create(<Harness />);
  });
  try {
    act(() => button(v, 'Edit set 1 weight')!.props.onPress());
    act(() => button(v, 'Increase weight')!.props.onPress());
    expect(v.root.findByType(Workout).props.session).toEqual(seed);
    act(() => button(v, 'Cancel set editing')!.props.onPress());
    expect(v.root.findByType(Workout).props.session).toEqual(seed);
    act(() => button(v, 'Edit set 1 repetitions')!.props.onPress());
    act(() => button(v, 'Increase weight')!.props.onPress());
    act(() => save(v).props.onPress());
    const next = v.root.findByType(Workout).props.session;
    expect(next.exercises[0].sets[0].weight).toBe('62.5');
    expect(next.exercises[0].sets[0].completedAt).toBeUndefined();
    expect(next.restEndsAt).toBe(seed.restEndsAt);
  } finally {
    act(() => v.unmount());
  }
});

it('opens the wheel with an unset weight and requires an explicit choice', () => {
  const onSave = jest.fn();
  const v = render({ set: { id: 's', weight: '', reps: '10' }, onSave });
  try {
    const picker = () => v.root.findByType(AppPicker);
    expect(picker().props.columns[0][picker().props.selected[0]]).toBe('—');
    expect(save(v).props.disabled).toBe(true);
    act(() =>
      picker().props.onChange(0, picker().props.columns[0].indexOf('62.5')),
    );
    act(() => save(v).props.onPress());
    expect(onSave).toHaveBeenCalledWith({ weight: '62.5', reps: '10' });
  } finally {
    act(() => v.unmount());
  }
});

it('uses the prior set as a suggestion and records only through the explicit action', () => {
  const seed = startWorkout(defaultTemplates[0], exerciseLibrary);
  const exercise = seed.exercises[0];
  const prior = {
    ...seed,
    id: 'previous-session',
    finishedAt: seed.startedAt - 100,
    exercises: [
      {
        ...exercise,
        sets: [
          { ...exercise.sets[0], weight: '60', reps: '10', completedAt: 20 },
        ],
      },
    ],
  };
  function Harness() {
    const [session, setSession] = useState(seed);
    return (
      <Workout
        session={session}
        history={[prior]}
        update={setSession}
        finish={() => {}}
        busy={false}
      />
    );
  }
  let v: any;
  act(() => {
    v = create(<Harness />);
  });
  try {
    expect(button(v, 'Edit set 1 weight')!.props.accessibilityValue.text).toBe(
      '60',
    );
    expect(
      v.root.findByType(Workout).props.session.exercises[0].sets[0].completedAt,
    ).toBeUndefined();
    act(() => button(v, 'Complete set 1')!.props.onPress());
    expect(
      v.root.findByType(Workout).props.session.exercises[0].sets[0],
    ).toMatchObject({
      weight: '60',
      reps: '10',
      completedAt: expect.any(Number),
    });
  } finally {
    act(() => v.unmount());
  }
});

it('keeps declared plan values ahead of previously recorded values', () => {
  const seed = startWorkout(
    {
      id: 'plan',
      name: 'Plan',
      exerciseIds: ['barbell-bench-press'],
      plannedExercises: [
        {
          exerciseId: 'barbell-bench-press',
          sets: 1,
          plannedSets: [{ id: 'p1', weight: '70', reps: '8' }],
        },
      ],
    },
    exerciseLibrary,
    1000,
  );
  const exercise = seed.exercises[0];
  const prior = {
    ...seed,
    id: 'prior',
    startedAt: 100,
    finishedAt: 200,
    exercises: [
      {
        ...exercise,
        sets: [
          { ...exercise.sets[0], weight: '60', reps: '10', completedAt: 150 },
        ],
      },
    ],
  };
  function Harness() {
    const [session, update] = useState(seed);
    return (
      <Workout
        session={session}
        history={[prior]}
        update={update}
        finish={() => {}}
        busy={false}
      />
    );
  }
  let v: any;
  act(() => {
    v = create(<Harness />);
  });
  try {
    expect(button(v, 'Edit set 1 weight')!.props.accessibilityValue.text).toBe(
      '70',
    );
    expect(
      button(v, 'Edit set 1 repetitions')!.props.accessibilityValue.text,
    ).toBe('8');
    act(() => button(v, 'Complete set 1')!.props.onPress());
    expect(
      v.root.findByType(Workout).props.session.exercises[0].sets[0],
    ).toMatchObject({
      weight: '70',
      reps: '8',
      completedAt: expect.any(Number),
    });
  } finally {
    act(() => v.unmount());
  }
});

it('keeps the exact weight and every row index when rolling away and back', () => {
  const v = render({ set: { id: 's', weight: '62,75', reps: '8' } });
  try {
    const picker = () => v.root.findByType(AppPicker);
    const before = picker().props.columns[0];
    const exact = before.indexOf('62.75');
    act(() => picker().props.onChange(0, before.indexOf('65')));
    expect(picker().props.columns[0]).toEqual(before);
    act(() => picker().props.onChange(0, exact));
    expect(picker().props.selected[0]).toBe(exact);
  } finally {
    act(() => v.unmount());
  }
});

it('copies the previous bilateral set and requires confirmation before applying it', () => {
  const onApply = jest.fn();
  const view = render({
    set: { id: 's', weight: '', reps: '', otherSideReps: '' },
    previous: { id: 'prior', weight: '20', reps: '10', otherSideReps: '8' },
    incomplete: [
      { id: 's', index: 3 },
      { id: 'next', index: 4 },
    ],
    onApply,
  });
  const action = (title: string) =>
    view.root
      .findAllByType(AppButton)
      .find((node: any) => node.props.title === title);
  try {
    act(() => action('Copy previous set')!.props.onPress());
    act(() => action('Apply to incomplete sets')!.props.onPress());
    expect(JSON.stringify(view.toJSON())).toContain('20 kg × 10 / 8');
    expect(onApply).not.toHaveBeenCalled();
    act(() => action('Cancel')!.props.onPress());
    expect(onApply).not.toHaveBeenCalled();
    act(() => action('Apply to incomplete sets')!.props.onPress());
    act(() => action('Apply')!.props.onPress());
    expect(onApply).toHaveBeenCalledWith(['s', 'next'], {
      weight: '20',
      reps: '10',
      otherSideReps: '8',
    });
  } finally {
    act(() => view.unmount());
  }
});

it('keeps the Raw step aligned after exact typing, a wheel boundary and button adjustments', () => {
  const v = render({
    weightStep: 0.35,
    set: { id: 's', weight: '27', reps: '8' },
  });
  const picker = () => v.root.findByType(AppPicker).props;
  const selected = () => picker().columns[0][picker().selected[0]];
  try {
    act(() => button(v, 'Increase weight')!.props.onPress());
    expect(selected()).toBe('27.35');
    act(() => button(v, 'Use keypad')!.props.onPress());
    act(() =>
      field(v, 'Exact weight in kilograms')!.props.onChangeText('27,11'),
    );
    act(() => button(v, 'Use wheel')!.props.onPress());
    expect(picker().columns[0][picker().selected[0] + 1]).toBe('27.46');
    const end = picker().columns[0].at(-1);
    act(() => picker().onChange(0, picker().columns[0].length - 1));
    expect(selected()).toBe(end);
    expect(picker().selected[0]).toBeLessThan(picker().columns[0].length - 1);
    act(() => button(v, 'Decrease weight')!.props.onPress());
    expect(selected()).toBe('96.76');
  } finally {
    act(() => v.unmount());
  }
});

it('uses the plate order in Raw, keeps reps separate and blocks Save until rest', () => {
  const onSave = jest.fn(),
    onCancel = jest.fn();
  const v = render({
    weightStep: [900, 1400, 1800, 2300],
    onScale: jest.fn(),
    onSave,
    onCancel,
    set: { id: 's', weight: '14', reps: '8' },
  });
  const ruler = () => v.root.findByType(WeightRuler).props;
  const picker = () => v.root.findByType(AppPicker).props;
  try {
    expect(ruler().values).toEqual(['9', '14', '18', '23']);
    expect(ruler().accessibilityLabel).toBe('WEIGHT · KG');
    expect(ruler().accessibilityValue).toEqual({
      min: 0,
      max: 3,
      now: 1,
      text: '14',
    });
    const weightSlider = v.root
      .findByType(WeightRuler)
      .findAll((node: any) => node.props.accessibilityRole === 'adjustable')[0];
    expect(weightSlider.props.accessibilityLabel).toBe('WEIGHT · KG');
    expect(weightSlider.props.accessibilityValue).toEqual(
      ruler().accessibilityValue,
    );
    expect(weightSlider.props['aria-valuemin']).toBe(0);
    expect(weightSlider.props['aria-valuemax']).toBe(3);
    expect(weightSlider.props['aria-valuenow']).toBe(1);
    expect(weightSlider.props['aria-valuetext']).toBe('14');
    expect(picker().columns).toHaveLength(1);
    expect(picker().labels).toEqual(['REPETITIONS']);
    act(() => ruler().onActive(true));
    act(() => ruler().onSet(2));
    expect(ruler().accessibilityValue).toEqual({
      min: 0,
      max: 3,
      now: 2,
      text: '18',
    });
    expect(save(v).props.disabled).toBe(true);
    act(() => save(v).props.onPress());
    expect(onSave).not.toHaveBeenCalled();
    act(() => ruler().onActive(false));
    act(() => picker().onChange(0, picker().columns[0].indexOf('10')));
    expect(save(v).props.paired).toBe(true);
    const cancel = v.root
      .findAllByType(AppButton)
      .find((b: any) => b.props.title === 'Cancel');
    expect(cancel.parent).toBe(save(v).parent);
    act(() => save(v).props.onPress());
    expect(onSave).toHaveBeenCalledWith({ weight: '18', reps: '10' });
  } finally {
    act(() => v.unmount());
  }
});
it('keeps keypad hundredths and applies the fixed step from the exact entry', () => {
  const onSave = jest.fn(),
    onCancel = jest.fn();
  const v = render({ weightStep: 0.35, onScale: jest.fn(), onSave, onCancel });
  try {
    act(() => button(v, 'Use keypad').props.onPress());
    expect(v.root.findAllByType(TextInput)).toHaveLength(0);
    for (const k of ['2', '7', '.', '1', '1'])
      act(() => button(v, k).props.onPress());
    act(() => button(v, 'Ruler').props.onPress());
    const ruler = v.root.findByType(WeightRuler).props;
    expect(ruler.values[ruler.position]).toBe('27.11');
    expect(ruler.values[ruler.position + 1]).toBe('27.46');
    act(() => ruler.onSet(ruler.position + 1));
    act(() =>
      v.root
        .findAllByType(AppButton)
        .find((b: any) => b.props.title === 'Cancel')
        .props.onPress(),
    );
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();
  } finally {
    act(() => v.unmount());
  }
});

it('keeps an embedded plan entry in the existing modal and cancels through host Back without saving', () => {
  const cancel = jest.fn();
  const onSave = jest.fn();
  const planHost: { current: (() => void) | null } = {
    current: null,
  };
  const v = render({
    onScale: jest.fn(),
    planHost,
    planWarmNumber: 1,
    set: { id: 'warm', type: 'warmup', weight: '18', reps: '8' },
    onCancel: cancel,
    onSave,
  });
  try {
    expect(v.root.findAllByType(Modal)).toHaveLength(0);
    expect(
      v.root.findAllByProps({ testID: 'raw-plan-entry-panel' }).length,
    ).toBeGreaterThan(0);
    expect(typeof planHost.current).toBe('function');
    act(() => planHost.current?.());
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();
  } finally {
    act(() => v.unmount());
  }
  expect(planHost.current).toBeNull();
});

it.each([
  [320, 640],
  [374, 700],
  [398, 918],
])(
  'restores the selected Raw plan row immediately after keypad at %i × %i',
  (width, height) => {
    const dimensions = jest
      .spyOn(jest.requireActual('react-native'), 'useWindowDimensions')
      .mockReturnValue({ width, height, scale: 1, fontScale: 1 });
    const v = render({
      onScale: jest.fn(),
      planHost: { current: null },
      planWarmNumber: 1,
      set: { id: 'warm', type: 'warmup', weight: '18', reps: '8' },
    });
    try {
      const panel = () =>
        StyleSheet.flatten(
          v.root.findAllByProps({
            testID: 'raw-plan-entry-panel',
          })[0].props.style,
        );
      expect(panel().height).toBe(356);
      expect(save(v).props.confirmMark).toBe(true);
      const card = (name: string) =>
        v.root.findByProps({ testID: 'raw-plan-' + name + '-card' });
      const weight = card('weight');
      const reps = card('reps');
      expect(StyleSheet.flatten(weight.props.style)).toMatchObject({
        backgroundColor: '#292e1c',
        borderWidth: 1.5,
        borderRadius: 14,
      });
      expect(StyleSheet.flatten(reps.props.style)).toMatchObject({
        backgroundColor: '#181917',
        borderWidth: 1,
        borderColor: '#484a40',
      });
      expect(weight.findByType(WeightRuler)).toBeTruthy();
      expect(reps.findByType(AppPicker).props.planCard).toBe(true);
      for (let i = 0; i < 2; i++) {
        const toggle = button(v, 'Use keypad');
        expect(toggle.props.accessibilityRole).toBe('button');
        expect(toggle.props.accessibilityState.expanded).toBe(false);
        act(() => toggle.props.onPress());
        const hide = button(v, 'Hide keyboard');
        expect(hide).toBe(toggle);
        expect(hide.props.accessibilityState.expanded).toBe(true);
        expect(panel().height).toBeLessThan(height);
        act(() => hide.props.onPress());
        expect(panel().height).toBe(356);
        const picker = v.root.findByType(AppPicker).props;
        expect(picker.columns[0][picker.selected[0]]).toBe('8');
        expect(
          picker.columns[0].slice(
            picker.selected[0] - 1,
            picker.selected[0] + 2,
          ),
        ).toEqual(['7', '8', '9']);
        expect(picker.inline).toBe(true);
        expect(
          v.root.findByType(WeightRuler).props.accessibilityValue.text,
        ).toBe('18');
      }
    } finally {
      act(() => v.unmount());
      dimensions.mockRestore();
    }
  },
);

it.each([
  [320, 420, 1, false],
  [374, 700, 1.6, false],
  [398, 918, 1, true],
] as const)(
  'keeps scrolling available at %i × %i with scale %f and bilateral %s',
  (width, height, fontScale, both) => {
    const dimensions = jest
      .spyOn(jest.requireActual('react-native'), 'useWindowDimensions')
      .mockReturnValue({ width, height, fontScale, scale: 1 });
    const v = render({
      onScale: jest.fn(),
      planHost: { current: null },
      planWarmNumber: 1,
      set: {
        id: 's',
        type: 'warmup',
        weight: '18',
        reps: '8',
        ...(both ? { otherSideReps: '7' } : {}),
      },
    });
    try {
      expect(
        v.root.findAllByProps({ testID: 'raw-plan-entry-scroll' }).length,
      ).toBeGreaterThan(0);
      expect(v.root.findByType(AppPicker).props.columns).toHaveLength(
        both ? 2 : 1,
      );
      expect(button(v, 'Cancel set editing')).toBeDefined();
      expect(save(v)).toBeDefined();
    } finally {
      act(() => v.unmount());
      dimensions.mockRestore();
    }
  },
);

it.each([
  [320, 640, true],
  [374, 700, true],
  [398, 918, false],
] as const)(
  'keeps repetition step captions out of the control pair when narrow (%i)',
  (width, height, below) => {
    const dimensions = jest
      .spyOn(jest.requireActual('react-native'), 'useWindowDimensions')
      .mockReturnValue({ width, height, scale: 1, fontScale: 1 });
    const v = render({
      onScale: jest.fn(),
      planHost: { current: null },
      planWarmNumber: 1,
      set: { id: 'warm', type: 'warmup', weight: '18', reps: '8' },
    });
    try {
      act(() => button(v, 'Set type').props.onPress());
      const minus = button(v, 'Decrease repetitions');
      const plus = button(v, 'Increase repetitions');
      const caption = v.root
        .findAllByType(LocalizedText)
        .find((node: any) => node.props.children === 'Step · 1 rep');
      expect(minus.parent === plus.parent).toBe(true);
      expect(StyleSheet.flatten(minus.props.style)).toMatchObject({
        minWidth: 44,
        minHeight: 44,
      });
      expect(StyleSheet.flatten(plus.props.style)).toMatchObject({
        minWidth: 44,
        minHeight: 44,
      });
      expect(Boolean(caption)).toBe(true);
      expect(minus.parent.findAllByType(LocalizedText).includes(caption)).toBe(
        !below,
      );
      const selectedReps = () => {
        const picker = v.root.findByType(AppPicker).props;
        return picker.columns[0][picker.selected[0]];
      };
      expect(selectedReps()).toBe('8');
      act(() => plus.props.onPress());
      expect(selectedReps()).toBe('9');
      act(() => minus.props.onPress());
      expect(selectedReps()).toBe('8');
    } finally {
      act(() => v.unmount());
      dimensions.mockRestore();
    }
  },
);
it.each([
  [320, 640],
  [374, 700],
  [398, 918],
  [402, 874],
])(
  'opens the compact Raw editor directly in a workout at %i × %i',
  (width, height) => {
    const dimensions = jest
      .spyOn(jest.requireActual('react-native'), 'useWindowDimensions')
      .mockReturnValue({ width, height, scale: 1, fontScale: 1 });
    const onApply = jest.fn(),
      onSave = jest.fn(),
      onCancel = jest.fn();
    const v = render({
      set: { id: 's', weight: '', reps: '6' },
      setNumber: 2,
      previous: { id: 'last', weight: '60', reps: '6' },
      incomplete: [
        { id: 's', index: 2 },
        { id: 'next', index: 3 },
      ],
      quickExerciseName: 'Bench',
      onQuickApply: jest.fn(),
      onApply,
      onSave,
      onCancel,
      onScale: jest.fn(),
      weightStep: 2.5,
    });
    const action = (title: string) =>
      v.root.findAllByType(AppButton).find((b: any) => b.props.title === title);
    const options = () => button(v, 'Set type');
    const secondary = [
      'Copy previous set',
      'Quick text entry',
      'Apply to incomplete sets',
      'Plate calculator',
    ];
    try {
      expect(v.root.findByType(Modal).props.transparent).toBe(true);
      expect(
        StyleSheet.flatten(
          v.root.findByProps({ testID: 'raw-plan-entry-panel' }).props.style,
        ).height,
      ).toBe(320);
      expect(v.root.findAllByType(WeightRuler)).toHaveLength(0);
      expect(button(v, 'Ruler').props.accessibilityState.expanded).toBe(false);
      expect(v.root.findAllByType(AppPicker)).toHaveLength(0);
      const repsValue = () =>
        button(v, 'REPETITIONS').props.accessibilityValue.text;
      expect(repsValue()).toBe('6');
      act(() => button(v, 'Increase repetitions').props.onPress());
      expect(repsValue()).toBe('7');
      act(() => button(v, 'Decrease repetitions').props.onPress());
      expect(repsValue()).toBe('6');
      expect(save(v).props.confirmMark).toBe(true);
      expect(options().props.accessibilityState.expanded).toBe(false);
      for (const title of secondary) expect(action(title)).toBeUndefined();
      act(() => button(v, 'Use keypad').props.onPress());
      for (const k of ['3', '5']) act(() => button(v, k).props.onPress());
      act(() => button(v, 'Hide keyboard').props.onPress());
      const weightValue = () =>
        button(v, 'Ruler').props.accessibilityValue.text;
      expect(v.root.findAllByType(WeightRuler)).toHaveLength(0);
      expect(weightValue()).toBe('35');
      const plus = button(v, 'Increase weight');
      const minus = button(v, 'Decrease weight');
      expect(StyleSheet.flatten(plus.props.style)).toMatchObject({
        minWidth: 44,
        minHeight: 44,
      });
      act(() => plus.props.onPress());
      expect(weightValue()).toBe('37.5');
      act(() => minus.props.onPress());
      expect(weightValue()).toBe('35');
      act(() => button(v, 'Ruler').props.onPress());
      const ruler = () => v.root.findByType(WeightRuler).props;
      expect(ruler().planCard).toBeFalsy();
      expect(
        v.root.findByProps({ testID: 'active-weight-panel' }),
      ).toBeTruthy();
      expect(ruler().accessibilityValue.text).toBe('35');
      act(() => ruler().onActive(true));
      act(() => ruler().onSet(ruler().position + 1));
      expect(save(v).props.disabled).toBe(true);
      act(() => ruler().onActive(false));
      expect(ruler().accessibilityValue.text).toBe('37.5');
      act(() => save(v).props.onPress());
      expect(onSave).not.toHaveBeenCalled();
      expect(v.root.findAllByType(WeightRuler)).toHaveLength(0);
      expect(weightValue()).toBe('37.5');
      act(() => button(v, 'Decrease weight').props.onPress());
      expect(weightValue()).toBe('35');
      expect(repsValue()).toBe('6');
      act(() => button(v, 'REPETITIONS').props.onPress());
      const repsWheel = () => v.root.findByType(AppPicker).props;
      expect(repsWheel().planCard).toBe(true);
      expect(repsWheel().columns[0][repsWheel().selected[0]]).toBe('6');
      // Geometry synchronization is not a real user settlement.
      act(() => repsWheel().onInteractionChange(false));
      expect(v.root.findAllByType(AppPicker)).toHaveLength(1);
      act(() => repsWheel().onInteractionChange(true));
      expect(save(v).props.disabled).toBe(true);
      act(() => repsWheel().onChange(0, repsWheel().selected[0] + 1));
      act(() => {
        repsWheel().onInteractionChange(false);
        repsWheel().onSettled();
      });
      expect(v.root.findAllByType(AppPicker)).toHaveLength(0);
      expect(repsValue()).toBe('7');
      act(() => button(v, 'Decrease repetitions').props.onPress());
      expect(repsValue()).toBe('6');
      act(() => button(v, 'Ruler').props.onPress());
      act(() => ruler().onSet(ruler().position + 1));
      act(() => button(v, 'Close').props.onPress());
      expect(weightValue()).toBe('35');
      act(() => options().props.onPress());
      expect(v.root.findByType(AppPicker).props.inline).toBe(true);
      for (const title of secondary) expect(action(title)).toBeDefined();
      act(() => action('Copy previous set').props.onPress());
      act(() => action('Apply to incomplete sets').props.onPress());
      expect(onApply).not.toHaveBeenCalled();
      act(() => action('Cancel').props.onPress());
      act(() => options().props.onPress());
      expect(v.root.findAllByType(WeightRuler)).toHaveLength(0);
      expect(weightValue()).toBe('60');
      act(() => button(v, 'Cancel set editing').props.onPress());
      expect(onCancel).toHaveBeenCalledTimes(1);
      expect(onSave).not.toHaveBeenCalled();
      expect(onApply).not.toHaveBeenCalled();
    } finally {
      act(() => v.unmount());
      dimensions.mockRestore();
    }
  },
);

it('reveals the direct ruler on demand without replacing exact uneven plate levels', () => {
  const dimensions = jest
    .spyOn(jest.requireActual('react-native'), 'useWindowDimensions')
    .mockReturnValue({ width: 398, height: 918, scale: 1, fontScale: 1 });
  const onSave = jest.fn();
  const v = render({
    set: { id: 's', weight: '14', reps: '8' },
    onScale: jest.fn(),
    weightStep: [900, 1400, 1800, 2300],
    onSave,
  });
  const value = () => button(v, 'Ruler').props.accessibilityValue.text;
  try {
    expect(value()).toBe('14');
    expect(v.root.findAllByType(WeightRuler)).toHaveLength(0);
    act(() => button(v, 'Increase weight').props.onPress());
    expect(value()).toBe('18');
    act(() => button(v, 'Decrease weight').props.onPress());
    expect(value()).toBe('14');
    act(() => button(v, 'Ruler').props.onPress());
    const ruler = () => v.root.findByType(WeightRuler).props;
    expect(ruler().values).toEqual(['9', '14', '18', '23']);
    expect(ruler().accessibilityValue.text).toBe('14');
    act(() => ruler().onActive(true));
    act(() => ruler().onSet(2));
    act(() => ruler().onActive(false));
    expect(ruler().accessibilityValue.text).toBe('18');
    act(() => save(v).props.onPress());
    expect(value()).toBe('18');
    expect(v.root.findAllByType(WeightRuler)).toHaveLength(0);
    act(() => save(v).props.onPress());
    expect(onSave).toHaveBeenCalledWith({ weight: '18', reps: '8' });
  } finally {
    act(() => v.unmount());
    dimensions.mockRestore();
  }
});

it.each(['original', 'bca', 'raw'] as const)(
  'applies the active gym increment in the actual set editor in %s without changing historical or other-variant weights',
  async (design) => {
    const exerciseId = 'machine-shoulder-press';
    const otherId = 'seated-cable-row';
    const firstGym = {
      id: 'a',
      name: 'Gym A',
      equipment: [],
      settings: {},
      weights: { [exerciseId]: { kg: 2.5, lb: 12.5 } },
    };
    const nextGym = {
      id: 'b',
      name: 'Gym B',
      equipment: [],
      settings: {},
      weights: { [exerciseId]: { kg: 7.5, lb: 15 } },
    };
    const storage = {
      getItem: async (key: string) =>
        key === 'cresum.homeDesign.v1' ? design : null,
      setItem: async () => {},
    };
    const check = async (
      gym: typeof firstGym,
      variant: string,
      expected: string,
    ) => {
      const seed = startWorkout(
        { id: 'lead-review', name: 'Synthetic review', exerciseIds: [variant] },
        exerciseLibrary,
        1000,
      );
      seed.gym = gym;
      Object.assign(seed.exercises[0].sets[0], {
        weight: '60',
        reps: '8',
        entered: true,
      });
      const before = JSON.stringify(seed);
      function Harness() {
        const [session, update] = useState(seed);
        return (
          <AppThemeProvider storage={storage}>
            <Workout
              session={session}
              history={[]}
              update={update}
              finish={() => {}}
              busy={false}
              onWeightStepChange={() => {}}
            />
          </AppThemeProvider>
        );
      }
      let v: any;
      await act(async () => {
        v = create(<Harness />);
      });
      try {
        act(() => button(v, 'Edit set 1 weight')!.props.onPress());
        const sheet = v.root.findByType(SetEntrySheet);
        const plus = sheet
          .findAll(isPressable)
          .find(
            (node: any) => node.props.accessibilityLabel === 'Increase weight',
          );
        expect(plus).toBeDefined();
        act(() => plus!.props.onPress());
        expect(save(v).props.disabled).toBe(false);
        act(() => save(v).props.onPress());
        expect(
          v.root.findByType(Workout).props.session.exercises[0].sets[0].weight,
        ).toBe(expected);
        expect(JSON.stringify(seed)).toBe(before);
      } finally {
        act(() => v.unmount());
      }
    };
    await check(firstGym, exerciseId, '62.5');
    await check(nextGym, exerciseId, '67.5');
    await check(firstGym, otherId, '65');
  },
);

it('keeps the active set draft across step editing and discards a ruler drag on backdrop press', () => {
  const dim = jest
    .spyOn(jest.requireActual('react-native'), 'useWindowDimensions')
    .mockReturnValue({ width: 320, height: 640, scale: 1, fontScale: 1 });
  const onSave = jest.fn(),
    onCancel = jest.fn(),
    onStep = jest.fn();
  const v = render({
    set: { id: 's', weight: '55.35', reps: '9' },
    weightStep: 2.5,
    onStep,
    onScale: jest.fn(),
    onSave,
    onCancel,
  });
  try {
    act(() => button(v, 'Ruler').props.onPress());
    expect(v.root.findByType(LocalizedModal).props.swipeBack.disabled).toBe(
      true,
    );
    const ruler = () => v.root.findByType(WeightRuler).props;
    act(() => ruler().onSet(ruler().position - 1));
    expect(ruler().accessibilityValue.text).toBe('52.85');
    act(() => v.root.findByProps({ testID: 'weight-dismiss' }).props.onPress());
    expect(button(v, 'Ruler').props.accessibilityValue.text).toBe('55.35');
    act(() => button(v, 'Set type').props.onPress());
    act(() => button(v, 'Weight step').props.onPress());
    expect(v.root.findByType(PlateChainSheet).props.fixed.weight).toBe('55.35');
    act(() => v.root.findByType(PlateChainSheet).props.fixed.apply(0.35));
    expect(onStep).toHaveBeenCalledWith(0.35);
    expect(onSave).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
    act(() => button(v, 'Set type').props.onPress());
    expect(button(v, 'REPETITIONS').props.accessibilityValue.text).toBe('9');
    expect(button(v, 'Ruler').props.accessibilityValue.text).toBe('55.35');
  } finally {
    act(() => v.unmount());
    dim.mockRestore();
  }
});

it.each([
  [320, 640],
  [374, 700],
  [398, 918],
])(
  'reserves horizontal Back only while the direct ruler is open at %ix%i',
  (width, height) => {
    const dim = jest
      .spyOn(jest.requireActual('react-native'), 'useWindowDimensions')
      .mockReturnValue({ width, height, scale: 1, fontScale: 1 });
    const onCancel = jest.fn(),
      onSave = jest.fn(),
      onStep = jest.fn();
    const v = render({
      set: { id: 's', weight: '55.35', reps: '9' },
      weightStep: 2.5,
      onScale: jest.fn(),
      onStep,
      onSave,
      onCancel,
    });
    const modal = () => v.root.findByType(LocalizedModal).props;
    const ruler = () => v.root.findByType(WeightRuler).props;
    const weight = () => button(v, 'Ruler').props.accessibilityValue.text;
    try {
      expect(modal().swipeBack.disabled).toBe(false);
      act(() => button(v, 'Set type').props.onPress());
      expect(modal().swipeBack.disabled).toBe(false);
      act(() => button(v, 'Set type').props.onPress());
      act(() => button(v, 'Use keypad').props.onPress());
      expect(modal().swipeBack.disabled).toBe(false);
      act(() => button(v, 'Hide keyboard').props.onPress());
      act(() => button(v, 'Ruler').props.onPress());
      expect(modal().swipeBack.disabled).toBe(true);
      act(() => ruler().onActive(true));
      act(() => ruler().onSet(ruler().position + 1));
      expect(ruler().accessibilityValue.text).toBe('57.85');
      expect(save(v).props.disabled).toBe(true);
      act(() => save(v).props.onPress());
      act(() => button(v, 'Increase weight').props.onPress());
      act(() => button(v, 'Weight step').props.onPress());
      expect(v.root.findAllByType(PlateChainSheet)).toHaveLength(0);
      expect(ruler().accessibilityValue.text).toBe('57.85');
      expect(onSave).not.toHaveBeenCalled();
      act(() => ruler().onActive(false));
      act(() => button(v, 'Weight step').props.onPress());
      expect(v.root.findByType(PlateChainSheet).props.fixed.weight).toBe(
        '57.85',
      );
      act(() => v.root.findByType(PlateChainSheet).props.onClose());
      expect(ruler().accessibilityValue.text).toBe('57.85');
      act(() => modal().onRequestClose());
      expect(weight()).toBe('55.35');
      expect(modal().swipeBack.disabled).toBe(false);
      act(() => button(v, 'Ruler').props.onPress());
      act(() => ruler().onActive(true));
      act(() => ruler().onSet(ruler().position - 1));
      act(() => ruler().onActive(false));
      act(() => save(v).props.onPress());
      expect(weight()).toBe('52.85');
      expect(modal().swipeBack.disabled).toBe(false);
      expect(onSave).not.toHaveBeenCalled();
      act(() => modal().swipeBack.onPress());
      expect(onCancel).toHaveBeenCalledTimes(1);
      expect(onStep).not.toHaveBeenCalled();
      expect(onSave).not.toHaveBeenCalled();
    } finally {
      act(() => v.unmount());
      dim.mockRestore();
    }
  },
);

it('opens directly on the gym ruler and preserves off-grid weights across both modes', () => {
  const dimensions = jest
    .spyOn(jest.requireActual('react-native'), 'useWindowDimensions')
    .mockReturnValue({ width: 320, height: 640, scale: 1, fontScale: 1 });
  const onSave = jest.fn(),
    onCancel = jest.fn();
  const v = render({
    set: { id: 's', weight: '14', reps: '8' },
    onScale: jest.fn(),
    weightStep: [900, 1400, 1800, 2300],
    initialField: 'weight',
    onSave,
    onCancel,
  });
  const ruler = () => v.root.findByType(WeightRuler).props;
  const mode = (testID: string) =>
    act(() =>
      v.root
        .findAll(isPressable)
        .find((item: any) => item.props.testID === testID)
        .props.onPress(),
    );
  try {
    // A settled sheet needs a rim, not a full-area light layer that
    // washes the surface into the existing circular stepper fill.
    const panel = v.root.findAllByProps({ testID: 'active-weight-panel' })[0];
    const rim = panel
      .findAllByType(Edge)
      .find((node: any) => node.props.radius === radius.xxl);
    expect(rim.props.enter).not.toBe(true);
    expect(rim.props.rest).not.toBe(false);
    for (const label of ['Increase weight', 'Decrease weight']) {
      const style = StyleSheet.flatten(button(v, label).props.style);
      expect(style).toMatchObject({
        width: 48,
        height: 48,
        borderRadius: radius.pill,
      });
    }
    expect(ruler().values).toEqual(['9', '14', '18', '23']);
    mode('free-load');
    act(() => button(v, 'Increase weight').props.onPress());
    expect(ruler().accessibilityValue.text).toBe('14.05');
    mode('configured-load');
    expect(ruler().values).toEqual(['9', '14', '14.05', '18', '23']);
    expect(ruler().accessibilityValue.text).toBe('14.05');
    act(() => button(v, 'Increase weight').props.onPress());
    expect(ruler().accessibilityValue.text).toBe('18');
    expect(onSave).not.toHaveBeenCalled();
    act(() => save(v).props.onPress());
    expect(onSave).toHaveBeenCalledWith({ weight: '18', reps: '8' });
    expect(onCancel).not.toHaveBeenCalled();
  } finally {
    act(() => v.unmount());
    dimensions.mockRestore();
  }
});

it.each([true, false])(
  'uses an exact physical 50 g step in pounds and saves it without conversion drift (direct=%s)',
  (direct) => {
    const dim = jest
      .spyOn(jest.requireActual('react-native'), 'useWindowDimensions')
      .mockReturnValue({ width: 398, height: 918, scale: 1, fontScale: 1 });
    const onCancel = jest.fn(),
      onSave = jest.fn(),
      onStep = jest.fn();
    let v: any;
    function open(weight: string) {
      act(() => {
        v = create(
          <WeightUnitsProvider unit="lb">
            <SetEntrySheet
              set={{ id: 's', weight, reps: '8' }}
              setNumber={1}
              libraryId="barbell-bench-press"
              weightStep={5}
              onScale={jest.fn()}
              onStep={onStep}
              initialField={direct ? 'weight' : undefined}
              onSave={onSave}
              onCancel={onCancel}
            />
          </WeightUnitsProvider>,
        );
      });
      if (!direct) act(() => button(v, 'Ruler').props.onPress());
    }
    const ruler = () => v.root.findByType(WeightRuler).props;
    const mode = (testID: string) =>
      act(() =>
        v.root
          .findAll(isPressable)
          .find((item: any) => item.props.testID === testID)
          .props.onPress(),
      );
    const close = () => act(() => v.unmount());
    try {
      open('20.41165665');
      expect(ruler().accessibilityValue.text).toBe('45');
      mode('free-load');
      expect(
        v.root
          .findAllByType(LocalizedText)
          .some((node: any) => node.props.children === 'Step · 0.05 kg'),
      ).toBe(true);
      act(() => button(v, 'Increase weight').props.onPress());
      expect(ruler().accessibilityValue.text).toBe('45.11');
      mode('configured-load');
      expect(ruler().accessibilityValue.text).toBe('45.11');
      act(() => button(v, 'Weight step').props.onPress());
      expect(v.root.findByType(PlateChainSheet).props.fixed.weight).toBe(
        '20.46165665',
      );
      act(() => v.root.findByType(PlateChainSheet).props.onClose());
      expect(ruler().accessibilityValue.text).toBe('45.11');
      act(() => save(v).props.onPress());
      if (!direct) {
        expect(onSave).not.toHaveBeenCalled();
        expect(button(v, 'Ruler').props.accessibilityValue.text).toBe('45.11');
        act(() => save(v).props.onPress());
      }
      expect(onSave).toHaveBeenLastCalledWith({
        weight: '20.46165665',
        reps: '8',
      });
      close();
      open('20.46165665');
      expect(ruler().accessibilityValue.text).toBe('45.11');
      mode('free-load');
      act(() => ruler().onActive(true));
      act(() => ruler().onSet(ruler().position - 1));
      expect(ruler().accessibilityValue.text).toBe('45');
      mode('configured-load');
      expect(ruler().accessibilityValue.text).toBe('45');
      expect(
        v.root
          .findAll(isPressable)
          .find((item: any) => item.props.testID === 'free-load').props
          .accessibilityState.checked,
      ).toBe(true);
      act(() => ruler().onActive(false));
      act(() => save(v).props.onPress());
      if (!direct) act(() => save(v).props.onPress());
      expect(onSave).toHaveBeenLastCalledWith({
        weight: '20.41165665',
        reps: '8',
      });
      expect(onCancel).not.toHaveBeenCalled();
      expect(onStep).not.toHaveBeenCalled();
    } finally {
      if (v) close();
      dim.mockRestore();
    }
  },
);

it('edits a linked drop chain without committing the draft early', () => {
  const onSave = jest.fn(),
    onCancel = jest.fn();
  const v = render({ initialTool: 'drop', onSave, onCancel });
  const inputs = () => v.root.findAllByType(TextInput);
  const apply = () =>
    v.root.findAllByType(AppButton).find((b: any) => b.props.title === 'Done');
  try {
    expect(inputs()).toHaveLength(4);
    act(() => inputs()[2].props.onChangeText('70'));
    act(() => inputs()[3].props.onChangeText('5'));
    expect(apply().props.disabled).toBe(true);
    act(() => inputs()[2].props.onChangeText('50'));
    expect(apply().props.disabled).toBe(false);
    expect(onSave).not.toHaveBeenCalled();
    act(() => apply().props.onPress());
    expect(onSave).toHaveBeenCalledWith(
      { weight: '63.75', reps: '9' },
      'working',
      { dropSegments: [{ id: expect.any(String), weight: '50', reps: '5' }] },
    );
  } finally {
    act(() => v.unmount());
  }
});
it('offers only explicitly checked destinations for a batch edit', () => {
  const onApply = jest.fn();
  const v = render({
    initialTool: 'copy',
    onApply,
    incomplete: [
      { id: 's', index: 3 },
      { id: 'a', index: 4 },
      { id: 'b', index: 5 },
    ],
  });
  try {
    const options = v.root.findAll(
      (x: any) => isPressable(x) && x.props.accessibilityRole === 'checkbox',
    );
    expect(options).toHaveLength(2);
    act(() => options[0].props.onPress());
    const apply = v.root
      .findAllByType(AppButton)
      .find((x: any) => x.props.title === 'Apply · 1');
    act(() => apply.props.onPress());
    expect(onApply).toHaveBeenCalledWith(['b'], { weight: '63.75', reps: '9' });
  } finally {
    act(() => v.unmount());
  }
});
it('previews only valid quick input and applies it to the eligible IDs', () => {
  const onQuickApply = jest.fn();
  const v = render({
    initialTool: 'quick',
    onQuickApply,
    quickExerciseName: 'Bench',
    incomplete: [
      { id: 'a', index: 2 },
      { id: 'b', index: 4 },
    ],
  });
  try {
    const field = v.root.findByType(TextInput);
    const apply = () =>
      v.root
        .findAllByType(AppButton)
        .find((x: any) => x.props.title === 'Apply');
    act(() => field.props.onChangeText('80 kg 10 8 6'));
    expect(apply().props.disabled).toBe(true);
    act(() => field.props.onChangeText('80 kg 10 8'));
    expect(onQuickApply).not.toHaveBeenCalled();
    act(() => apply().props.onPress());
    expect(onQuickApply).toHaveBeenCalledWith([
      { id: 'a', values: { weight: '80', reps: '10' } },
      { id: 'b', values: { weight: '80', reps: '8' } },
    ]);
  } finally {
    act(() => v.unmount());
  }
});

it('applies the calculated bar and total to the same draft without losing its stages', () => {
  const onSave = jest.fn(),
    onPlateSetup = jest.fn();
  const dropSegments = [{ id: 'one', weight: '45', reps: '7' }];
  const v = render({
    initialTool: 'plates',
    set: { id: 's', type: 'working', weight: '80', reps: '9', dropSegments },
    onSave,
    onPlateSetup,
  });
  try {
    act(() => field(v, 'Target weight (kg)').props.onChangeText('70'));
    const apply = v.root
      .findAllByType(AppButton)
      .find((node: any) => node.props.title === 'Use this weight');
    act(() => apply.props.onPress());
    expect(onPlateSetup).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(
      {
        weight: '70',
        reps: '9',
        loadSetup: { kind: 'bar', bar: '20', perSide: false },
      },
      'working',
      { dropSegments },
    );
  } finally {
    act(() => v.unmount());
  }
});

it('toggles plate pairs, remembers a custom count and applies only on confirmation', () => {
  const onPlateSetup = jest.fn(),
    onSave = jest.fn();
  const v = render({ initialTool: 'plates', onPlateSetup, onSave });
  const name = 'Available pairs of 20 kg plates';
  const chip = () => button(v, name);
  try {
    expect(chip().props.accessibilityState.checked).toBe(true);
    act(() => chip().props.onPress());
    expect(chip().props.accessibilityState.checked).toBe(false);
    act(() => chip().props.onLongPress());
    const quantity = () => field(v, name);
    act(() => quantity().props.onChangeText('٣'));
    const confirm = (title: string) =>
      v.root.findAllByType(AppButton).find((n: any) => n.props.title === title);
    act(() => confirm('Done').props.onPress());
    act(() => chip().props.onPress());
    act(() => chip().props.onPress());
    expect(chip().props.accessibilityValue.now).toBe(3);
    act(() => chip().props.onLongPress());
    act(() => quantity().props.onChangeText('100'));
    expect(confirm('Done').props.disabled).toBe(true);
    act(() => confirm('Cancel').props.onPress());
    expect(chip().props.accessibilityValue.now).toBe(3);
    expect(onPlateSetup).not.toHaveBeenCalled();
    act(() => confirm('Use this weight').props.onPress());
    expect(onPlateSetup.mock.calls[0][0].pairs[1]).toBe('3');
  } finally {
    act(() => v.unmount());
  }
});
