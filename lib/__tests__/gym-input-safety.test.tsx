import { Keyboard, View } from 'react-native';
import {
  bindGymTouch,
  ExerciseGym,
  ExerciseGyms,
} from '../../components/ExerciseGym';
import { KeyboardControls } from '../../components/KeyboardControls';
import { FloatingGlassButton } from '../../components/ScrollReturnButton';
import { exerciseLibrary } from '../workout-catalog';
import { isPressable } from './pressable';
const { act, create } = jest.requireActual('react-test-renderer');

it('opens a populated gym picker with a native view that passes an HTMLElement check but has no DOM methods', async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'HTMLElement');
  class NativeHost {}
  Object.defineProperty(globalThis, 'HTMLElement', {
    value: NativeHost,
    configurable: true,
  });
  let view: ReturnType<typeof create>;
  try {
    expect(bindGymTouch(new NativeHost(), () => true)).toBeUndefined();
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
      view.root
        .findAll(isPressable)
        .find((b: any) => b.props.accessibilityLabel?.includes('North'))
        .props.onPress();
    });
    expect(
      view.root
        .findAll(isPressable)
        .some((b: any) => b.props.accessibilityLabel === 'North'),
    ).toBe(true);
  } finally {
    if (view) act(() => view.unmount());
    if (original) Object.defineProperty(globalThis, 'HTMLElement', original);
    else Reflect.deleteProperty(globalThis, 'HTMLElement');
  }
});

it('offers dismissal even if the sheet has not delivered a window measurement', async () => {
  const callbacks = new Map<string, (event: unknown) => void>();
  const listen = jest
    .spyOn(Keyboard, 'addListener')
    .mockImplementation((name, fn) => {
      callbacks.set(name, fn as (e: unknown) => void);
      return { remove: () => callbacks.delete(name) } as ReturnType<
        typeof Keyboard.addListener
      >;
    });
  let view: ReturnType<typeof create>;
  try {
    await act(async () => {
      view = create(
        <KeyboardControls>
          <View />
        </KeyboardControls>,
      );
    });
    act(() =>
      callbacks.get('keyboardDidShow')!({
        endCoordinates: { screenY: 240, height: 240 },
      }),
    );
    expect(view.root.findAllByType(FloatingGlassButton)).toHaveLength(1);
    act(() => callbacks.get('keyboardDidHide')!({}));
    expect(view.root.findAllByType(FloatingGlassButton)).toHaveLength(0);
  } finally {
    if (view) act(() => view.unmount());
    listen.mockRestore();
  }
});
