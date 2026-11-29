import { useContext } from 'react';
import { Keyboard, type KeyboardEvent } from 'react-native';
import { KeyboardControls } from '@/components/KeyboardControls';
import { KeyboardModalHost } from '@/components/KeyboardControlsContext';
import { FloatingGlassButton } from '@/components/ScrollReturnButton';

const { act, create } = jest.requireActual('react-test-renderer');

it('shows one keyboard control above the active surface and dismisses the keyboard', async () => {
  const listeners = new Map<string, (event: KeyboardEvent) => void>();
  const subscription = jest
    .spyOn(Keyboard, 'addListener')
    .mockImplementation((name, listener) => {
      listeners.set(name, listener);
      return { remove: () => listeners.delete(name) } as ReturnType<
        typeof Keyboard.addListener
      >;
    });
  const dismiss = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
  function ModalExample() {
    const renderHost = useContext(KeyboardModalHost)!;
    return renderHost({ active: true, children: null });
  }
  let view!: ReturnType<typeof create>;
  const frame = {
    endCoordinates: { screenY: 510, height: 270 },
  } as KeyboardEvent;
  try {
    await act(async () => {
      view = create(<KeyboardControls>{null}</KeyboardControls>, {
        createNodeMock: () => ({
          measureInWindow: (cb: (...args: number[]) => void) =>
            cb(0, 20, 390, 760),
        }),
      });
    });
    expect(view.root.findAllByType(FloatingGlassButton)).toHaveLength(0);
    act(() => listeners.get('keyboardDidShow')!(frame));
    expect(
      view.root.findByType(FloatingGlassButton).props.accessibilityLabel,
    ).toBe('Hide keyboard');
    act(() =>
      view.update(
        <KeyboardControls>
          <ModalExample />
        </KeyboardControls>,
      ),
    );
    expect(view.root.findAllByType(FloatingGlassButton)).toHaveLength(1);
    act(() => view.root.findByType(FloatingGlassButton).props.onPress());
    expect(dismiss).toHaveBeenCalledTimes(1);
    act(() => listeners.get('keyboardDidHide')!(frame));
    expect(view.root.findAllByType(FloatingGlassButton)).toHaveLength(0);
  } finally {
    if (view) act(() => view.unmount());
    subscription.mockRestore();
    dismiss.mockRestore();
  }
});
