import { GestureDetector } from 'react-native-gesture-handler';
import { Platform } from 'react-native';
import {
  bindGymTouch,
  ExerciseGym,
  ExerciseGyms,
  GymRow,
} from '../../components/ExerciseGym';
import { exerciseLibrary } from '../workout-catalog';
import { isPressable } from './pressable';
const { act, create } = jest.requireActual('react-test-renderer');

it('opens a populated gym picker on a native-like host with no DOM event methods', async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'HTMLElement');
  class NativeHost {}
  Object.defineProperty(globalThis, 'HTMLElement', {
    value: NativeHost,
    configurable: true,
  });
  let view: ReturnType<typeof create> | undefined;
  try {
    await act(async () => {
      view = create(
        <ExerciseGyms.Provider
          value={{
            disabled: false,
            change: jest.fn(),
            value: {
              profiles: [
                { id: 'a', name: 'North', settings: {}, equipment: [] },
              ],
              selectedId: 'a',
            },
          }}
        >
          <ExerciseGym
            exercise={exerciseLibrary.find(
              (x) => x.id === 'barbell-bench-press',
            )!}
          />
        </ExerciseGyms.Provider>,
        { createNodeMock: () => new NativeHost() },
      );
    });
    await act(async () => {
      view!.root
        .findAll(isPressable)
        .find((button: any) =>
          button.props.accessibilityLabel?.includes('North'),
        )
        .props.onPress();
    });
    expect(
      view!.root
        .findAll(isPressable)
        .some((button: any) => button.props.accessibilityLabel === 'North'),
    ).toBe(true);
  } finally {
    if (view) act(() => view!.unmount());
    if (original) Object.defineProperty(globalThis, 'HTMLElement', original);
    else Reflect.deleteProperty(globalThis, 'HTMLElement');
  }
});

it('does not attach browser listeners to a native host passing the HTMLElement check', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'HTMLElement');
  class NativeHost {}
  Object.defineProperty(globalThis, 'HTMLElement', {
    value: NativeHost,
    configurable: true,
  });
  try {
    expect(bindGymTouch(new NativeHost(), () => true)).toBeUndefined();
  } finally {
    if (original) Object.defineProperty(globalThis, 'HTMLElement', original);
    else Reflect.deleteProperty(globalThis, 'HTMLElement');
  }
});

it('binds only valid web listeners and removes the identical listener on cleanup', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'HTMLElement');
  const originalPlatform = Object.getOwnPropertyDescriptor(Platform, 'OS')!;
  class WebHost {
    addEventListener = jest.fn();
    removeEventListener = jest.fn();
  }
  Object.defineProperty(globalThis, 'HTMLElement', {
    value: WebHost,
    configurable: true,
  });
  const node = new WebHost();
  let dragging = false;
  try {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });
    expect(bindGymTouch(node, () => dragging)).toBeUndefined();
    expect(node.addEventListener).not.toHaveBeenCalled();
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const partial = new WebHost();
    Object.defineProperty(partial, 'removeEventListener', { value: undefined });
    expect(bindGymTouch(partial, () => dragging)).toBeUndefined();
    expect(partial.addEventListener).not.toHaveBeenCalled();
    const cleanup = bindGymTouch(node, () => dragging);
    expect(node.addEventListener).toHaveBeenCalledWith(
      'touchmove',
      expect.any(Function),
      { passive: false },
    );
    const handler = node.addEventListener.mock.calls[0][1] as (
      event: Partial<TouchEvent>,
    ) => void;
    const preventDefault = jest.fn();
    handler({ cancelable: true, preventDefault });
    expect(preventDefault).not.toHaveBeenCalled();
    dragging = true;
    handler({ cancelable: false, preventDefault });
    expect(preventDefault).not.toHaveBeenCalled();
    handler({ cancelable: true, preventDefault });
    expect(preventDefault).toHaveBeenCalledTimes(1);
    cleanup?.();
    expect(node.removeEventListener).toHaveBeenCalledWith('touchmove', handler);
  } finally {
    Object.defineProperty(Platform, 'OS', originalPlatform);
    if (original) Object.defineProperty(globalThis, 'HTMLElement', original);
    else Reflect.deleteProperty(globalThis, 'HTMLElement');
  }
});

it.each(['web', 'ios', 'android'])(
  'reserves gym reorder for a hold without changing native pan activation on %s',
  async (os) => {
    const original = Object.getOwnPropertyDescriptor(Platform, 'OS')!;
    let view: ReturnType<typeof create> | undefined;
    try {
      Object.defineProperty(Platform, 'OS', { configurable: true, value: os });
      await act(async () => {
        view = create(
          <GymRow
            gym={{ id: 'a', name: 'North', settings: {}, equipment: [] }}
            index={0}
            count={2}
            editing={false}
            selected={false}
            disabled={false}
            revealed={false}
            select={jest.fn()}
            move={jest.fn()}
            remove={jest.fn()}
            onHold={jest.fn()}
            onReveal={jest.fn()}
          />,
        );
      });
      const pan = view!.root
        .findAllByType(GestureDetector)
        .find((node: any) => node.props.gesture)
        .props.gesture.toGestureArray()
        .find(
          (g: { config: { activateAfterLongPress?: number } }) =>
            g.config.activateAfterLongPress === 420,
        );
      expect(pan).toBeDefined();
      // Web normally activates at 15 px, before the timer has run.
      if (os === 'web') expect(pan.config.minDist).toBeGreaterThan(15);
      else expect(pan.config.minDist).toBeUndefined();
    } finally {
      if (view) act(() => view.unmount());
      Object.defineProperty(Platform, 'OS', original);
    }
  },
);
