import { act, create } from 'react-test-renderer';
import { Platform } from 'react-native';
import * as motion from 'react-native-reanimated';
import { Confirmation } from '../../components/Confirmation';
import { ContentScrollView } from '../../components/ContentScrollView';
import { LayoutDirectionContext } from '../../components/LayoutDirectionContext';
import { SlideConfirm } from '../../components/SlideConfirm';
import { isPressable } from './pressable';

type Pan = {
  enabled: boolean;
  onBegin(e: { x: number; absoluteX: number }): void;
  onUpdate(e: { absoluteX: number }): void;
  onDeactivate(e: { absoluteX: number; canceled: boolean }): void;
  onFinalize(): void;
};
let mockPan: Pan;
jest.mock('react-native-gesture-handler', () => ({
  ...jest.requireActual('react-native-gesture-handler'),
  GestureDetector: jest.requireActual('react-native').View,
  GestureHandlerRootView: jest.requireActual('react-native').View,
  usePanGesture: (options: Pan) => {
    mockPan = options;
    return jest
      .requireActual('react-native-gesture-handler')
      .usePanGesture(options);
  },
}));

let screen: ReturnType<typeof create>;
const button = (name: string) =>
  screen.root
    .findAll(isPressable)
    .find((node) => node.props.accessibilityLabel === name)!.props;
const layout = () =>
  act(() => {
    button('Reset').onLayout({ nativeEvent: { layout: { width: 300 } } });
  });
function swipe(x: number, absoluteX: number, canceled = false) {
  act(() => {
    const pan = mockPan;
    expect(pan.enabled).toBe(true);
    pan.onBegin({ x, absoluteX: x });
    pan.onUpdate({ absoluteX });
    pan.onDeactivate({ absoluteX, canceled });
    pan.onFinalize();
  });
}
afterEach(() => {
  if (screen) act(() => screen.unmount());
  jest.restoreAllMocks();
});

it.each(['ltr', 'rtl'] as const)(
  'protects the reset dialog until a complete %s slide, including reduced motion',
  async (direction) => {
    const reset = jest.fn(),
      cancel = jest.fn();
    const rtl = direction === 'rtl';
    jest.spyOn(motion, 'useReducedMotion').mockReturnValue(rtl);
    await act(async () => {
      screen = create(
        <LayoutDirectionContext.Provider value={direction}>
          <Confirmation
            visible
            destructive
            title="Reset data?"
            message="Synthetic"
            confirmLabel="Reset"
            cancelLabel="Cancel"
            onConfirm={reset}
            onCancel={cancel}
          />
        </LayoutDirectionContext.Provider>,
      );
    });
    layout();
    const start = rtl ? 274 : 26,
      end = rtl ? 26 : 274;
    swipe(start, 150);
    swipe(start, end, true);
    swipe(150, rtl ? -110 : 410);
    swipe(start, rtl ? 530 : -230);
    expect(reset).not.toHaveBeenCalled();
    swipe(start, end);
    expect(reset).toHaveBeenCalledTimes(1);
    expect(cancel).not.toHaveBeenCalled();
  },
);

it('ignores disabled or unrelated accessibility actions and activates once per deliberate command', async () => {
  const confirm = jest.fn();
  await act(async () => {
    screen = create(
      <SlideConfirm title="Reset" disabled onConfirm={confirm} />,
    );
  });
  layout();
  expect(mockPan.enabled).toBe(false);
  const activate = () =>
    button('Reset').onAccessibilityAction({
      nativeEvent: { actionName: 'activate' },
    });
  activate();
  button('Reset').onAccessibilityTap();
  expect(confirm).not.toHaveBeenCalled();
  act(() => {
    screen.update(<SlideConfirm title="Reset" onConfirm={confirm} />);
  });
  button('Reset').onAccessibilityAction({
    nativeEvent: { actionName: 'increment' },
  });
  expect(confirm).not.toHaveBeenCalled();
  activate();
  expect(confirm).toHaveBeenCalledTimes(1);
  confirm.mockClear();
  button('Reset').onAccessibilityTap();
  expect(confirm).toHaveBeenCalledTimes(1);
});

it('accepts a web keyboard activation once and ignores pointer clicks', async () => {
  const os = Object.getOwnPropertyDescriptor(Platform, 'OS')!;
  const confirm = jest.fn();
  try {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    await act(async () => {
      screen = create(<SlideConfirm title="Reset" onConfirm={confirm} />);
    });
    button('Reset').onPress({ nativeEvent: { detail: 1 } });
    expect(confirm).not.toHaveBeenCalled();
    button('Reset').onPress({ nativeEvent: { detail: 0 } });
    expect(confirm).toHaveBeenCalledTimes(1);
  } finally {
    Object.defineProperty(Platform, 'OS', os);
  }
});

it('passes RTL to the web dialog so the thumb starts on its armed edge', async () => {
  const os = Object.getOwnPropertyDescriptor(Platform, 'OS')!;
  try {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    await act(async () => {
      screen = create(
        <LayoutDirectionContext.Provider value="rtl">
          <Confirmation
            visible
            destructive
            title="Remove?"
            message="Synthetic"
            confirmLabel="Reset"
            cancelLabel="Cancel"
            onConfirm={jest.fn()}
            onCancel={jest.fn()}
          />
        </LayoutDirectionContext.Provider>,
      );
    });
    expect(screen.root.findByType(ContentScrollView).props.dir).toBe('rtl');
  } finally {
    Object.defineProperty(Platform, 'OS', os);
  }
});
