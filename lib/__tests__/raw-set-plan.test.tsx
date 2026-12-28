import { AppPicker } from '../../components/AppPicker';
import { useState } from 'react';
import { View } from 'react-native';
import { LocalizedModal } from '../../components/LayoutDirection';
import { AppButton } from '../../components/AppButton';
import { RestSecondsInput } from '../../components/RestSecondsInput';
import { RawSetPlan } from '../../components/RawSetPlan';
import { WorkoutListRow } from '../../components/WorkoutListRow';
import { isPressable } from './pressable';
import { startWorkout } from '../workout-engine';
import { exerciseLibrary } from '../exercise-library';
import { changePlan, commitPlan, reopenGymSet } from '../raw-set-plan';
import type { WorkoutSession } from '../workout-model';
const { act, create } = jest.requireActual('react-test-renderer');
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
jest.mock('expo-font', () => ({ loadAsync: jest.fn(async () => {}) }));
jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(async () => {}) }));
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
  BlurTargetView: jest.requireActual('react-native').View,
}));

let view: ReturnType<typeof create>;
const fixture = () => {
  const exerciseIds = ['barbell-bench-press', 'barbell-bench-press'];
  const s = startWorkout(
    { id: 'demo', name: 'Demo', exerciseIds },
    exerciseLibrary,
  );
  s.exercises[0].sets[0].weight = '40';
  s.exercises[0].sets[0].reps = '8';
  return s;
};
it('keeps logged sets, failure, drop segments, warmups and unmatched sides intact', () => {
  const s = fixture(),
    e = s.exercises[0];
  const base = { weight: '20', reps: '10' };
  e.sets.push(
    { ...base, id: 'warm', type: 'warmup' },
    { ...base, id: 'done', completedAt: 1 },
    { ...base, id: 'failed', performedToFailure: true },
    {
      ...base,
      id: 'drop',
      dropSegments: [{ id: 'd', weight: '10', reps: '5' }],
    },
    { ...base, id: 'side', otherSideReps: '8' },
  );
  const next = changePlan(s, { kind: 'copy', index: 0 })!;
  expect(next.sets.slice(3)).toEqual(e.sets.slice(3));
  expect(next.sets[1]).toMatchObject({
    weight: '40',
    reps: '8',
    entered: true,
  });
  expect(e.sets[1].weight).toBe('');
  expect(changePlan(s, { kind: 'move', index: 1, to: 5 })).toBeUndefined();
  expect(changePlan(s, { kind: 'remove', index: 4 })).toBeUndefined();
  const withTimer = { ...s, restEndsAt: 123 };
  const applied = commitPlan(withTimer, s.id, e, next);
  expect(applied.restEndsAt).toBe(123);
  expect(applied.exercises[1]).toBe(s.exercises[1]);
  applied.exercises[0] = {
    ...next,
    sets: next.sets.map((set) => ({ ...set, completedAt: 2 })),
  };
  expect(commitPlan(applied, s.id, next, e)).toBe(applied);
  expect(commitPlan(s, 'other', e, next)).toBe(s);
});
it('copies both sides to working rows above and below the source', () => {
  const s = fixture(),
    e = s.exercises[0];
  e.sets.forEach((set) => {
    set.otherSideReps = '7';
  });
  e.sets[1] = { ...e.sets[1], weight: '25', reps: '12', otherSideReps: '11' };
  const next = changePlan(s, { kind: 'copy', index: 1 })!;
  expect(next.sets.map((x) => x.id)).toEqual(e.sets.map((x) => x.id));
  for (const set of next.sets)
    expect(set).toMatchObject({
      weight: '25',
      reps: '12',
      otherSideReps: '11',
    });
});
it('moves the prescription with its alternative and never removes the last set', () => {
  const s = fixture(),
    e = s.exercises[0];
  e.originalPrescription = {
    sets: [{ weight: '1' }, { weight: '2' }, { weight: '3' }],
  };
  const moved = changePlan(s, { kind: 'move', index: 0, to: 2 })!;
  expect(moved.originalPrescription?.sets.map((x) => x.weight)).toEqual([
    '2',
    '3',
    '1',
  ]);
  expect(moved.sets[2]).toBe(e.sets[0]);
  e.sets = e.sets.slice(0, 1);
  expect(changePlan(s, { kind: 'remove', index: 0 })).toBeUndefined();
});
const session = (): WorkoutSession =>
  view.root.findByType(RawSetPlan).props.session;
const add = jest.fn(),
  remove = jest.fn(),
  edit = jest.fn();
function Screen({
  initial,
  onStart,
}: {
  initial?: WorkoutSession;
  onStart?: () => void;
}) {
  const [machines, setMachines] = useState(false);
  const [s, update] = useState(initial ?? fixture);
  return (
    <RawSetPlan
      session={s}
      busy={false}
      update={update}
      machines={machines}
      setMachines={setMachines}
      onStart={onStart}
      onClose={jest.fn()}
      onEdit={edit}
      onRemove={remove}
      onAdd={add}
      dialog={null}
    />
  );
}
const press = (label: string) =>
  act(() =>
    view.root
      .findAll(isPressable)
      .find((n: any) => n.props.accessibilityLabel === label)
      .props.onPress(),
  );
const row = (i: number) => view.root.findAllByType(WorkoutListRow)[i];
const gesture = (i: number, n: number) =>
  row(i).find(
    (x: any) => x.props.gesture?.gestures && typeof x.type !== 'string',
  ).props.gesture.gestures[n].handlers;
const swipe = (i: number, translationX: number, ok = true) =>
  act(() => {
    const g = gesture(i, 0);
    g.onUpdate({ translationX });
    g.onEnd({ translationX }, ok);
    g.onFinalize();
  });
const drag = (i: number, ok = true) => {
  const g = gesture(i, 1);
  act(() =>
    row(i)
      .findAll((x: any) => x.props.onLayout)[0]
      .props.onLayout({ nativeEvent: { layout: { height: 70 } } }),
  );
  act(() => g.onStart({}));
  act(() => g.onUpdate({ translationY: 80 }));
  act(() => {
    g.onEnd({}, ok);
    g.onFinalize();
  });
};
it('uses the same gesture callbacks for editable sets and distinct machine snapshots', async () => {
  await act(async () => {
    view = create(<Screen />);
  });
  const original = session().exercises[0],
    other = session().exercises[1];
  press(row(0).props.label);
  expect(edit).toHaveBeenCalledWith(original.sets[0].id);
  swipe(0, 80, false);
  expect(session().exercises[0]).toBe(original);
  swipe(0, 80);
  expect(session().exercises[0].sets[2].weight).toBe('40');
  press('Undo');
  expect(session().exercises[0].sets).toEqual(original.sets);
  press('Warm-up');
  expect(session().exercises[0].sets[0].type).toBe('warmup');
  swipe(0, -80);
  expect(session().exercises[0].sets).toHaveLength(4);
  act(() =>
    view.root
      .findAll(isPressable)
      .find((n: any) => n.props.accessibilityLabel === 'Delete')
      .props.onAccessibilityTap(),
  );
  expect(session().exercises[0].sets).toEqual(original.sets);
  press('Undo');
  expect(session().exercises[0].sets).toHaveLength(4);
  drag(0, false);
  expect(session().exercises[0].sets[0].type).toBe('warmup');
  drag(0);
  expect(session().exercises[0].sets[1].type).toBe('warmup');
  press('Choose equipment');
  press('Add equipment');
  expect(add).toHaveBeenCalled();
  drag(0);
  expect(session().exercises[0].id).toBe(other.id);
  expect(session().currentExerciseIndex).toBe(1);
  expect(row(1).props.selected).toBe(true);
  swipe(0, -75);
  act(() =>
    view.root
      .findAll(isPressable)
      .find((n: any) => n.props.accessibilityLabel === 'Delete')
      .props.onAccessibilityTap(),
  );
  expect(remove).toHaveBeenCalledWith([other], expect.any(String));
  act(() => row(0).props.onPress());
  expect(session().currentExerciseIndex).toBe(0);
  act(() => view.unmount());
});

const warmRest = 'Rest after warm-up (seconds)';
const workRest = 'Rest after working set (seconds)';
const button = (title: string) =>
  view.root.findAllByType(AppButton).find((n: any) => n.props.title === title)
    .props;
const tap = (title: string) => act(() => button(title).onPress());
const wheel = () => view.root.findByType(AppPicker).props;
const atTime = () => wheel().columns[0][wheel().selected[0]];
const chooseTime = (time: string) => {
  const index = wheel().columns[0].indexOf(time);
  expect(index).toBeGreaterThanOrEqual(0);
  act(() => wheel().onChange(0, index));
};
const manual = () =>
  act(() =>
    view.root
      .findAll(isPressable)
      .find((n: any) => n.props.testID === 'rest-manual-entry')
      .props.onPress(),
  );
const input = () => view.root.findByType(RestSecondsInput).props;
const typeTime = (value: string) => act(() => input().onChange(value));

it('edits one rest type at a time without moving the live deadline or writing on cancel', async () => {
  const initial = fixture();
  initial.restEndsAt = 123456;
  initial.setTypeRestSeconds = { warmup: 60, working: 105 };
  await act(async () => {
    view = create(<Screen initial={initial} />);
  });
  try {
    expect(
      view.root
        .findAllByType(AppButton)
        .some((n: any) => n.props.title === warmRest),
    ).toBe(false);
    press('Warm-up');
    const before = session();
    tap(warmRest);
    chooseTime('00:45');
    expect(atTime()).toBe('00:45');
    tap('Cancel');
    expect(session()).toBe(before);
    tap(warmRest);
    chooseTime('00:00');
    tap('Save');
    expect(session().setTypeRestSeconds).toEqual({ warmup: 0, working: 105 });
    tap(workRest);
    chooseTime('02:00');
    tap('Save');
    expect(session().setTypeRestSeconds).toEqual({ warmup: 0, working: 120 });
    expect(session().restEndsAt).toBe(123456);
    expect(session().exercises).toBe(before.exercises);
  } finally {
    act(() => view.unmount());
  }
});

it('keeps exact overrides, inherited rest and wheel values separate before launch', async () => {
  const initial = fixture(),
    launch = jest.fn();
  initial.exercises[0].plannedRestSeconds = 72;
  await act(async () => {
    view = create(<Screen initial={initial} onStart={launch} />);
  });
  try {
    tap(workRest);
    expect(atTime()).toBe('01:12');
    manual();
    expect(input().value).toBe('');
    typeTime('83');
    tap('Save');
    tap(workRest);
    expect(atTime()).toBe('01:23');
    manual();
    expect(input().value).toBe('83');
    typeTime('3601');
    expect(button('Save').disabled).toBe(true);
    typeTime('٣٦٠٠');
    tap('Save');
    expect(session().setTypeRestSeconds).toEqual({ working: 3600 });
    tap(workRest);
    expect(atTime()).toBe('01:00:00');
    manual();
    expect(input().value).toBe('3600');
    typeTime('');
    tap('Save');
    expect(session().setTypeRestSeconds).toBeUndefined();
    expect(session().restEndsAt).toBeUndefined();
    expect(launch).not.toHaveBeenCalled();
  } finally {
    act(() => view.unmount());
  }
});

it('uses the saved exercise rest and rejects a stale edit without dropping the other type', async () => {
  const initial = fixture();
  const update = jest.fn();
  const plan = (s: WorkoutSession) => (
    <RawSetPlan
      session={s}
      exerciseRestSeconds={{ [initial.exercises[0].libraryId]: 93 }}
      busy={false}
      update={update}
      machines={false}
      setMachines={jest.fn()}
      onClose={jest.fn()}
      onEdit={edit}
      onRemove={remove}
      onAdd={add}
      dialog={null}
    />
  );
  await act(async () => {
    view = create(plan(initial));
  });
  try {
    tap(workRest);
    expect(atTime()).toBe('01:33');
    chooseTime('01:45');
    const pending = button('Save').onPress;
    const newer = { ...initial, setTypeRestSeconds: { working: 22 } };
    act(() => view.update(plan(newer)));
    expect(button('Save').disabled).toBe(true);
    act(() => pending());
    const apply = update.mock.calls[0][0];
    expect(apply(newer)).toBe(newer);
    expect(
      apply({ ...initial, setTypeRestSeconds: { warmup: 15 } })
        .setTypeRestSeconds,
    ).toEqual({ working: 105, warmup: 15 });
  } finally {
    act(() => view.unmount());
  }
});

it('shows only Save then Cancel below the pencil and waits for wheel settling', async () => {
  const initial = fixture();
  initial.setTypeRestSeconds = { working: 120 };
  await act(async () => {
    view = create(<Screen initial={initial} />);
  });
  try {
    tap(workRest);
    expect(
      wheel().columns[0].slice(
        wheel().selected[0] - 1,
        wheel().selected[0] + 2,
      ),
    ).toEqual(['01:45', '02:00', '02:15']);
    const actions = view.root
      .findAllByType(AppButton)
      .filter((n: any) =>
        ['−15s', '+15s', 'Save', 'Cancel'].includes(n.props.title),
      );
    expect(actions.map((n: any) => n.props.title)).toEqual(['Save', 'Cancel']);
    expect(actions.every((n: any) => n.props.paired)).toBe(true);
    expect(actions[0].parent).toBe(actions[1].parent);
    expect(actions[0].parent.props.style.flexDirection).toBe('row');
    act(() => wheel().onInteractionChange(true));
    expect(button('Save').disabled).toBe(true);
    act(() => wheel().onInteractionChange(false));
    chooseTime('02:15');
    manual();
    expect(input().value).toBe('135');
    typeTime('137');
    tap('Cancel');
    expect(session()).toBe(initial);
  } finally {
    act(() => view.unmount());
  }
});

it('preserves the mounted plan under an inert editor and routes back to the editor first', async () => {
  const initial = fixture();
  const closePlan = jest.fn(),
    closeEntry = jest.fn();
  const plan = (open: boolean) => (
    <RawSetPlan
      session={initial}
      busy={false}
      update={jest.fn()}
      machines={false}
      setMachines={jest.fn()}
      onClose={closePlan}
      onEdit={jest.fn()}
      onAdd={jest.fn()}
      dialog={null}
      entryOverlay={open ? <View testID="test-entry-overlay" /> : undefined}
      onEntryBack={closeEntry}
    />
  );
  await act(async () => {
    view = create(plan(false));
  });
  try {
    const content = () =>
      view.root
        .findAllByType(View)
        .find((node: any) => node.props.testID === 'raw-plan-content');
    const modal = () =>
      view.root
        .findAllByType(LocalizedModal)
        .find((node: any) => node.props.swipeBack && node.props.onRequestClose);
    const exercise = () =>
      view.root
        .findAllByType(View)
        .find((node: any) => node.props.testID === 'raw-plan-exercise');
    const before = content();
    const beforeExercise = exercise();
    expect(beforeExercise).toBeDefined();
    expect(before.props.pointerEvents).toBe('auto');
    act(() => view.update(plan(true)));
    expect(content()).toBe(before);
    expect(exercise()).toBe(beforeExercise);
    expect(content().props.pointerEvents).toBe('none');
    expect(content().props.accessibilityElementsHidden).toBe(true);
    expect(content().props.importantForAccessibility).toBe(
      'no-hide-descendants',
    );
    expect(content().props['aria-hidden']).toBe(true);
    expect(
      view.root.findAllByProps({ testID: 'test-entry-overlay' }).length,
    ).toBeGreaterThan(0);
    act(() => modal().props.onRequestClose());
    expect(closeEntry).toHaveBeenCalledTimes(1);
    expect(closePlan).not.toHaveBeenCalled();
    act(() => view.update(plan(false)));
    expect(content()).toBe(before);
    expect(exercise()).toBe(beforeExercise);
    expect(content().props.pointerEvents).toBe('auto');
    expect(content().props['aria-hidden']).toBe(false);
    act(() => modal().props.onRequestClose());
    expect(closePlan).toHaveBeenCalledTimes(1);
  } finally {
    act(() => view.unmount());
  }
});

it('reopens only the reviewed row, preserving exact input, other drafts and unrelated rest', () => {
  const s = fixture();
  const e = s.exercises[0];
  const set = (e.sets[1] = {
    ...e.sets[1],
    type: 'warmup',
    weight: '20.46165665',
    reps: '10',
    completedAt: 123,
    plannedRestAfterSeconds: 90,
    observedRestAfterMs: 89000,
  });
  e.sets[2] = {
    ...e.sets[2],
    weight: '80',
    reps: '6',
    completedAt: 456,
    plannedRestAfterSeconds: 60,
  };
  s.restEndsAt = 60456;
  s.restTrackingSetId = e.sets[2].id;
  const next = reopenGymSet(s, s.id, e, 1);
  expect(next.exercises[0].sets[1]).toEqual({
    id: set.id,
    type: 'warmup',
    weight: '20.46165665',
    reps: '10',
    entered: true,
  });
  expect(next.exercises[0].sets[0]).toBe(e.sets[0]);
  expect(next.exercises[0].sets[2]).toBe(e.sets[2]);
  expect(next.exercises[1]).toBe(s.exercises[1]);
  expect(next.restTrackingSetId).toBe(s.restTrackingSetId);
  expect(next.restEndsAt).toBe(s.restEndsAt);
  expect(set.completedAt).toBe(123);
  const own = reopenGymSet(s, s.id, e, 2);
  expect(own.restEndsAt).toBeUndefined();
  expect(own.restTrackingSetId).toBeUndefined();
  expect(own.exercises[0].sets[2].plannedRestAfterSeconds).toBeUndefined();
  expect(reopenGymSet(next, s.id, e, 1)).toBe(next);
  expect(reopenGymSet(s, 'other', e, 1)).toBe(s);
  expect(reopenGymSet(s, s.id, e, 0)).toBe(s);
  for (const changed of [
    { ...s, finishedAt: 567 },
    { ...s, currentExerciseIndex: 1 },
    {
      ...s,
      exercises: [
        { ...e, sets: e.sets.map((row) => ({ ...row, weight: '12' })) },
      ],
    },
  ])
    expect(reopenGymSet(changed, s.id, e, 1)).toBe(changed);
});

it('copies the visible suggestion in either direction without rewriting the source or a recorded set', () => {
  const s = fixture();
  const e = s.exercises[0];
  e.sets = ['a', 'b', 'c', 'd'].map((id, i) => ({
    id,
    weight: '12',
    reps: '7',
    ...(i === 3 ? { completedAt: 1 } : {}),
  }));
  const display = { weight: '20.46165665', reps: '8' };
  const changed = changePlan(s, {
    kind: 'copy',
    index: 1,
    displayed: display,
  })!;
  expect(changed.sets[0]).toMatchObject({ ...display, entered: true });
  expect(changed.sets[2]).toMatchObject({ ...display, entered: true });
  expect(changed.sets[1]).toEqual(e.sets[1]);
  expect(changed.sets[3]).toEqual(e.sets[3]);
  expect(
    changePlan(s, {
      kind: 'copy',
      index: 1,
      displayed: { ...display, reps: '0' },
    }),
  ).toBeUndefined();
});
