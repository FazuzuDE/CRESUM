import { Keyboard, View } from 'react-native';
import { KeyboardControls } from '../../components/KeyboardControls';
import { FloatingGlassButton } from '../../components/ScrollReturnButton';
const { act, create } = jest.requireActual('react-test-renderer');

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
