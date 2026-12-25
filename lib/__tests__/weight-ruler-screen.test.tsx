import { useState } from 'react';
import { AppState, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { RulerArea, WeightRuler } from '../../components/WeightRuler';
const { act, create } = jest.requireActual('react-test-renderer');
const mockClick = jest.fn();
jest.mock('../../components/useWheelClick', () => ({
  useWheelClick: () => mockClick,
}));
jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(async () => {}) }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
const original = AppState.currentState;
let view: ReturnType<typeof create>;
const changed = jest.fn(),
  active = jest.fn();
function Harness() {
  const [n, set] = useState(12.4);
  return (
    <RulerArea>
      <WeightRuler
        position={n}
        minimum={0}
        maximum={100}
        accessibilityValue={{ now: n / 20 }}
        onSet={(x) => {
          set(x);
          changed(x);
        }}
        onActive={active}
      />
    </RulerArea>
  );
}
const props = () =>
  view.root.findAllByType(View).find((v: any) => v.props.onResponderGrant)
    .props;
const touch = (x: number, time: number) => ({
  nativeEvent: { pageX: x, locationX: x, timestamp: time },
});
beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  AppState.currentState = 'active';
  act(() => {
    view = create(<Harness />);
  });
});
afterEach(() => {
  act(() => view.unmount());
  AppState.currentState = original;
  jest.useRealTimers();
});
function fling() {
  act(() => props().onResponderGrant(touch(150, 0)));
  act(() => props().onResponderMove(touch(70, 25)));
  act(() => props().onResponderRelease(touch(70, 30)));
}
it('plays only for a changed division and settles on the projected value', () => {
  expect(mockClick).not.toHaveBeenCalled();
  fling();
  expect(changed).toHaveBeenCalledTimes(1);
  expect(active).toHaveBeenLastCalledWith(true);
  expect(mockClick).toHaveBeenCalledTimes(1);
  expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
  act(() => jest.advanceTimersByTime(550));
  expect(changed).toHaveBeenLastCalledWith(45);
  expect(active).toHaveBeenLastCalledWith(false);
  expect((Haptics.selectionAsync as jest.Mock).mock.calls.length).toBeLessThan(
    changed.mock.calls.length,
  );
});
it('restores precise input on cancellation and stops coasting before another control acts', () => {
  act(() => props().onResponderGrant(touch(150, 0)));
  act(() => props().onResponderMove(touch(100, 50)));
  act(() => props().onResponderTerminate());
  expect(changed).toHaveBeenLastCalledWith(12.4);
  fling();
  act(() =>
    view.root.findAllByType(View)[0].props.onStartShouldSetResponderCapture(),
  );
  changed.mockClear();
  mockClick.mockClear();
  act(() => jest.advanceTimersByTime(550));
  expect(changed).not.toHaveBeenCalled();
  expect(mockClick).not.toHaveBeenCalled();
});
it('cancels the outstanding frame on dismissal', () => {
  fling();
  act(() => view.unmount());
  changed.mockClear();
  mockClick.mockClear();
  act(() => jest.advanceTimersByTime(550));
  expect(changed).not.toHaveBeenCalled();
  expect(mockClick).not.toHaveBeenCalled();
});
