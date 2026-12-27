import { WorkoutListRow } from '../../components/WorkoutListRow';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet, TextInput } from 'react-native';
import { GestureDetector, type PanGesture } from 'react-native-gesture-handler';
import { PlateChainSheet } from '../../components/PlateChainSheet';
import { PlateStack } from '../../components/PlateStack';
import { AppButton } from '../../components/AppButton';
import { isPressable } from './pressable';
import { readTemplate, templateKey } from '../plate-chain';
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
}));

let view: ReturnType<typeof create>;
const apply = jest.fn(),
  close = jest.fn();
const press = (label: string) =>
  act(() => {
    const target =
      view.root
        .findAll(isPressable)
        .find((n: any) => n.props.accessibilityLabel === label) ??
      view.root
        .findAllByType(AppButton)
        .find((n: any) => n.props.title === label);
    if (!target || target.props.disabled) throw new Error(label);
    target.props.onPress();
  });
const stack = () => view.root.findByType(PlateStack).props;
beforeEach(async () => {
  await AsyncStorage.clear();
  apply.mockClear();
  close.mockClear();
  await act(async () => {
    view = create(
      <PlateChainSheet
        exerciseId="bench"
        name="Bench"
        onApply={apply}
        onClose={close}
      />,
    );
  });
});
afterEach(() => {
  act(() => view.unmount());
});
it('keeps new ranges isolated until both saves and never summons a text keyboard', async () => {
  press('By steps');
  expect(stack().marks.at(-1)).toBe(5000);
  press('Add range');
  expect(view.root.findAllByType(TextInput)).toHaveLength(0);
  press('To');
  press('Increase weight');
  press('Add · Step');
  press('Decrease weight');
  press('Close');
  expect(stack().marks.at(-1)).toBe(5000);
  expect(close).not.toHaveBeenCalled();
  press('Add range');
  press('To');
  press('Increase weight');
  press('Add · Step');
  press('Decrease weight');
  press('Add range');
  expect(stack().marks.slice(9, 14)).toEqual([5000, 5500, 6000, 6400, 6795]);
  expect(stack().marks.at(-1)).toBe(10100);
  press('Extra weight');
  press('Increase weight');
  press('Save');
  expect(stack().extra).toBe(500);
  expect(apply).not.toHaveBeenCalled();
  await act(async () => {
    press('Save');
  });
  expect(apply).toHaveBeenCalledTimes(1);
  expect(apply.mock.calls[0][0].slice(9, 14)).toEqual([
    5500, 6000, 6500, 6900, 7295,
  ]);
  const saved = await readTemplate(AsyncStorage, templateKey('bench', 'kg'));
  expect(saved).toMatchObject({
    kind: 'steps',
    extra: 500,
    ranges: [{ steps: [500, 400] }, { steps: [500, 400, 395] }],
  });
});
it('previews the same levels in manual modes and edits a single mark without shifting its neighbors', () => {
  press('By steps');
  press('Manual');
  press('Increments');
  const initial = stack().marks;
  press('Edit · Increments');
  press('Add increment');
  press('Undo');
  press('Save');
  expect(stack().marks).toEqual(initial);
  press('Plate weights');
  act(() => stack().edit(1));
  press('Increase weight');
  press('Save');
  expect(stack().marks.slice(0, 3)).toEqual([900, 1405, 1800]);
  expect(apply).not.toHaveBeenCalled();
});
it('sets the second endpoint and extra load exactly using the built-in pad', () => {
  press('By steps');
  press('Add range');
  press('To');
  const keypad = () =>
    act(() =>
      view.root
        .findAll(isPressable)
        .find((node: any) => node.props.children?.props?.children === 'Keypad')
        .props.onPress(),
    );
  keypad();
  for (const digit of '120') press(digit);
  press('Add range');
  expect(stack().marks.at(-1)).toBe(12000);
  press('Extra weight');
  keypad();
  for (const digit of '2.31') press(digit);
  press('Save');
  expect(stack().extra).toBe(231);
  press('Extra weight');
  press('Decrease weight');
  press('Close');
  expect(stack().extra).toBe(231);
  expect(apply).not.toHaveBeenCalled();
});

it('adds another named scale, changes the ordering and edits one recipe without overwriting the other', async () => {
  const rename = (name: string) =>
    act(() => view.root.findByType(TextInput).props.onChangeText(name));
  const rows = () => view.root.findAllByType(WorkoutListRow);
  const save = async () =>
    act(async () => {
      press('Save');
    });
  const reopen = async () =>
    act(async () => {
      view.update(
        <PlateChainSheet
          key={apply.mock.calls.length}
          exerciseId="bench"
          name="Bench"
          onApply={apply}
          onClose={close}
        />,
      );
    });
  press('By steps');
  rename('A');
  await save();
  await reopen();
  expect(rows()).toHaveLength(1);
  press('Add');
  press('By steps');
  rename('B');
  press('Extra weight');
  press('Increase weight');
  press('Save');
  await save();
  await reopen();
  expect(rows()).toHaveLength(2);
  expect(rows()[0].props.label).toContain('B');
  await act(async () => rows()[0].props.onMove(1));
  expect(rows()[1].props.selected).toBe(true);
  act(() => rows()[1].props.onPress());
  expect(stack().extra).toBe(500);
  press('Edit');
  rename('Updated');
  await save();
  await reopen();
  expect(rows()[1].props.label).toContain('Updated');
  act(() => rows()[0].props.onPress());
  expect(stack().extra).toBe(0);
  await act(async () => {
    press('Select');
  });
  expect(apply.mock.calls.at(-1)[0][0]).toBe(900);
});

it('shows the same selectable plates and cycle deviations in both views and remembers corrections', async () => {
  press('By steps');
  press('Grid');
  press('Plate weights 2 · 14 kg · +5');
  press('Increase weight');
  press('Save');
  expect(stack().marks.slice(0, 3)).toEqual([900, 1405, 1800]);
  expect([...stack().exceptions]).toEqual([1, 2]);
  press('Grid');
  press('Stack');
  await act(async () => {
    press('Save');
  });
  const stored = await readTemplate(AsyncStorage, templateKey('bench', 'kg'));
  expect(stored).toMatchObject({
    kind: 'steps',
    ranges: [{ low: 900, high: 5000, steps: [500, 400] }],
  });
  if (stored?.kind === 'steps') expect(stored.ranges[0].marks?.[1]).toBe(1405);
});
it('keeps precision edits local while reading help, switching tabs and cancelling', async () => {
  const fixed = jest.fn();
  await act(async () =>
    view.update(
      <PlateChainSheet
        key="fixed"
        exerciseId="barbell-bench-press"
        name="Bench"
        fixed={{ weight: '27', step: 5, apply: fixed }}
        onApply={apply}
        onClose={close}
      />,
    ),
  );
  press('Increase weight');
  press('Weight step · More details');
  press('Close');
  press('Uneven steps');
  press('Even steps');
  expect(fixed).not.toHaveBeenCalled();
  press('Close');
  expect(close).toHaveBeenCalledTimes(1);
  expect(fixed).not.toHaveBeenCalled();
  press('Save');
  expect(fixed).toHaveBeenCalledWith(5.05);
  expect(apply).not.toHaveBeenCalled();
});

function sheetPan(): PanGesture {
  const match = view.root
    .findAllByType(GestureDetector)
    .map((node: any) => node.props.gesture)
    .find((gesture: PanGesture) => gesture?.config?.activeOffsetYEnd === 8);
  if (!match) throw new Error('Missing vertical sheet gesture');
  return match;
}

const screen = () => (
  <PlateChainSheet
    exerciseId="bench"
    name="Bench"
    onApply={apply}
    onClose={close}
  />
);

function offset() {
  act(() => view.update(screen()));
  const sheet = view.root.findAll(
    (node: any) => node.props.testID === 'plate-chain-sheet',
  )[0];
  return StyleSheet.flatten(sheet.props.style).transform;
}

function updateDrag(gesture: PanGesture, event: never) {
  const update = gesture.config.onUpdate;
  if (typeof update !== 'function') throw new Error('Missing drag update');
  update(event);
}

function endDrag(
  gesture: PanGesture,
  values: {
    translationY?: number;
    translationX?: number;
    velocityY?: number;
    canceled?: boolean;
  } = {},
) {
  const event = {
    translationY: 100,
    translationX: 0,
    velocityY: 100,
    canceled: false,
    ...values,
  } as never;
  act(() => {
    updateDrag(gesture, event);
    gesture.config.onDeactivate?.(event);
    gesture.config.onFinalize?.(event);
  });
}

it('follows the header drag and returns to rest when released below the threshold', () => {
  const gesture = sheetPan();
  act(() => {
    gesture.config.onActivate?.({} as never);
    updateDrag(gesture, { translationY: 40 } as never);
  });
  expect(offset()).toEqual([{ translateY: 40 }]);
  endDrag(sheetPan(), { translationY: 40 });
  expect(offset()).toEqual([{ translateY: 0 }]);
  expect(close).not.toHaveBeenCalled();
  expect(apply).not.toHaveBeenCalled();
});

it('rejects upward, diagonal, cancelled and multi-touch drags', () => {
  for (const values of [
    { translationY: -100 },
    { translationY: 80, translationX: 100 },
    { canceled: true },
  ]) {
    const gesture = sheetPan();
    act(() => gesture.config.onActivate?.({} as never));
    endDrag(gesture, values);
    expect(offset()).toEqual([{ translateY: 0 }]);
  }
  const gesture = sheetPan();
  act(() => {
    gesture.config.onActivate?.({} as never);
    updateDrag(gesture, { translationY: 40 } as never);
    gesture.config.onTouchesDown?.({ numberOfTouches: 2 } as never);
  });
  endDrag(gesture);
  expect(offset()).toEqual([{ translateY: 0 }]);
  expect(close).not.toHaveBeenCalled();
  expect(apply).not.toHaveBeenCalled();
});

it.each([{ translationY: 100 }, { translationY: 30, velocityY: 900 }])(
  'closes the root exactly once on a deliberate downward drag',
  (values) => {
    const gesture = sheetPan();
    act(() => gesture.config.onActivate?.({} as never));
    endDrag(gesture, values);
    expect(close).toHaveBeenCalledTimes(1);
    expect(apply).not.toHaveBeenCalled();
  },
);

it('returns from a nested range editor without saving or dismissing the modal', () => {
  press('By steps');
  const before = stack().marks;
  press('Add range');
  press('To');
  press('Increase weight');
  const gesture = sheetPan();
  act(() => gesture.config.onActivate?.({} as never));
  endDrag(gesture);
  expect(offset()).toEqual([{ translateY: 0 }]);
  expect(stack().marks).toEqual(before);
  expect(apply).not.toHaveBeenCalled();
  expect(close).not.toHaveBeenCalled();
});

it('labels the first weight and later increments independently of absolute marks', () => {
  press('By steps');
  press('Manual');
  press('Increments');
  const count = stack().marks.length;
  press('Edit · Increments');
  for (let i = 0; i < count; i++) press('Undo');
  press('Add weight');
  press('Add increment');
  press('Undo');
  press('Undo');
  press('Add weight');
  press('Close');
  press('Plate weights');
  press('Edit · Plate weights');
  press('Add weight');
  expect(apply).not.toHaveBeenCalled();
});

it('removes any step even with a boundary selected and keeps one positive step', () => {
  press('By steps');
  press('Add range');
  press('Add · Step');
  press('Decrease weight');
  press('From');
  press('Delete · Step 2');
  expect(() => press('Step 3')).toThrow();
  press('Step 2');
  press('Delete · Step 1');
  expect(() => press('Delete · Step 1')).toThrow();
  press('Add range');
  expect(stack().marks.slice(10, 13)).toEqual([5500, 5895, 6290]);
  expect(apply).not.toHaveBeenCalled();
});
