import { GlassMaterial } from '../../components/GlassMaterial';
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from 'expo-glass-effect';
import { BlurView } from 'expo-blur';
import { Platform, Switch, View } from 'react-native';
import { withTiming } from 'react-native-reanimated';
import {
  Edge,
  LiquidPressable,
  LiquidSwitch,
  MovingRim,
} from '../../components/LiquidFeedback';
import { useLiquidPolicy } from '../../components/LiquidPolicy';
jest.mock('expo-glass-effect', () => ({
  GlassView: 'NativeGlass',
  isGlassEffectAPIAvailable: jest.fn(),
  isLiquidGlassAvailable: jest.fn(),
}));
jest.mock('expo-blur', () => ({ BlurView: 'FallbackBlur' }));

const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('../../components/LiquidPolicy', () => ({
  useLiquidPolicy: jest.fn(),
}));
const policy = jest.mocked(useLiquidPolicy);
beforeEach(() => {
  policy.mockReturnValue({ solid: false, still: false });
  jest.mocked(withTiming).mockClear();
});
it('keeps touch feedback separate from activation and suppresses decoration on solid surfaces', () => {
  const activate = jest.fn(),
    release = jest.fn();
  let tree: ReturnType<typeof create>;
  const button = (
    <LiquidPressable onPress={activate} onPressOut={release}>
      <View />
    </LiquidPressable>
  );
  act(() => {
    tree = create(button);
  });
  const press = tree.root
    .findAllByProps({ onPress: activate })
    .find((node: { props: { onPressIn?: unknown } }) => !!node.props.onPressIn);
  act(() => press.props.onPressIn({}));
  expect(tree.root.findByType(Edge).props.active).toBe(true);
  act(() => press.props.onPressOut({}));
  expect(release).toHaveBeenCalledTimes(1);
  expect(activate).not.toHaveBeenCalled();
  expect(tree.root.findByType(Edge).props.active).toBe(false);
  act(() => press.props.onPress());
  expect(activate).toHaveBeenCalledTimes(1);
  policy.mockReturnValue({ solid: true, still: false });
  act(() => tree.update(<Edge radius={8} band active />));
  expect(tree.toJSON()).toBeNull();
  act(() => tree.unmount());
});
it('snaps wrapped tabs and reduced motion without animating across another row', () => {
  const tab = (x: number, y: number) => (
    <MovingRim radius={10} box={{ x, y, width: 105, height: 45 }} />
  );
  let tree: ReturnType<typeof create>;
  act(() => {
    tree = create(tab(165, 0));
  });
  const timing = jest.mocked(withTiming);
  timing.mockClear();
  act(() => tree.update(tab(5, 45)));
  expect(timing).not.toHaveBeenCalled();
  act(() => tree.update(tab(142, 45)));
  expect(timing).toHaveBeenCalledWith(142, { duration: 210 });
  timing.mockClear();
  policy.mockReturnValue({ solid: false, still: true });
  act(() => tree.update(tab(5, 45)));
  expect(timing).not.toHaveBeenCalled();
  act(() => tree.unmount());
});
it('keeps the native switch controlled and decoration hidden from assistive technology', () => {
  let tree: ReturnType<typeof create>;
  const change = jest.fn();
  act(() => {
    tree = create(<LiquidSwitch value={false} onValueChange={change} />);
  });
  const toggle = tree.root.findByType(Switch);
  act(() => toggle.props.onValueChange(true));
  expect(change).toHaveBeenCalledTimes(1);
  expect(tree.root.findByType(Edge).props.active).toBe(false);
  const light = tree.root.findByType(Edge).findByType(View);
  expect(light.props.pointerEvents).toBe('none');
  expect(light.props.accessibilityElementsHidden).toBe(true);
  act(() => tree.unmount());
});

it.each([
  ['ios', true, true, false, 1, 0],
  ['ios', false, true, false, 0, 1],
  ['ios', true, false, false, 0, 1],
  ['ios', true, true, true, 0, 0],
  ['android', true, true, false, 0, 0],
  ['web', true, true, false, 0, 0],
] as const)(
  'material on %s with API=%s, support=%s and solid=%s',
  (os, api, support, solid, native, blur) => {
    const previous = Platform.OS;
    policy.mockReturnValue({ solid, still: true });
    jest.mocked(isGlassEffectAPIAvailable).mockReturnValue(api);
    jest.mocked(isLiquidGlassAvailable).mockReturnValue(support);
    let tree: ReturnType<typeof create>;
    try {
      Object.defineProperty(Platform, 'OS', { configurable: true, value: os });
      act(() => {
        tree = create(<GlassMaterial borderRadius={10} />);
      });
      expect(tree.root.findAllByType(GlassView)).toHaveLength(native);
      expect(tree.root.findAllByType(BlurView)).toHaveLength(blur);
    } finally {
      Object.defineProperty(Platform, 'OS', {
        configurable: true,
        value: previous,
      });
      act(() => tree?.unmount());
    }
  },
);
