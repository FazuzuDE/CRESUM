import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { makeMutable, withTiming } from 'react-native-reanimated';
import { LayoutDirectionContext } from '../../components/LayoutDirectionContext';
import { TabScene, useTabNavigation } from '../../components/TabContentMotion';

const { act, create } = jest.requireActual('react-test-renderer');

it.each([
  ['ltr', 24],
  ['rtl', -24],
] as const)(
  'keeps the outgoing scene through the slide in %s and follows Reduce Motion',
  async (direction, forward) => {
    const mockPreference = jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(false);
    let onMotionChange: ((value: boolean) => void) | undefined;
    const mockSubscription = jest
      .spyOn(AccessibilityInfo, 'addEventListener')
      .mockImplementation((event, listener) => {
        if (event === 'reduceMotionChanged')
          onMotionChange = listener as (value: boolean) => void;
        return { remove: jest.fn() };
      });
    let finish: ((finished: boolean) => void) | undefined;
    const timing = jest.mocked(withTiming);
    const mockTiming = timing.mockImplementation((value, _config, callback) => {
      finish = callback;
      return value;
    });
    let navigation: ReturnType<typeof useTabNavigation>;
    function Example() {
      navigation = useTabNavigation('workout');
      return (
        <>
          <TabScene name="workout" {...navigation}>
            <View />
          </TabScene>
          <TabScene name="progress" {...navigation}>
            <View />
          </TabScene>
        </>
      );
    }
    let view!: ReturnType<typeof create>;
    try {
      await act(async () => {
        view = create(
          <LayoutDirectionContext.Provider value={direction}>
            <Example />
          </LayoutDirectionContext.Provider>,
        );
      });
      const scene = (tab: string) =>
        view.root.findAllByProps({ testID: `tab-scene-${tab}` }).at(-1)!;
      act(() => navigation.select('progress', true));
      expect(navigation!.transition).toMatchObject({
        from: 'workout',
        offset: forward,
      });
      expect(scene('workout').props.style.at(-1)).toBe(false);
      expect(scene('workout').props.pointerEvents).toBe('none');
      expect(scene('progress').props.pointerEvents).toBe('auto');
      const staleFinish = finish!;
      act(() => {
        expect(navigation.press('home')).toBe(false);
        expect(navigation.press('home')).toBe(true);
        expect(navigation.press('workout')).toBe(false);
        expect(navigation.press('workout')).toBe(true);
      });
      expect(navigation!.active).toBe('workout');
      act(() => staleFinish(true));
      expect(navigation!.active).toBe('workout');
      expect(navigation!.transition).toMatchObject({
        from: 'home',
        offset: forward,
      });
      act(() => onMotionChange!(true));
      expect(navigation!.transition).toBeUndefined();
      act(() => navigation.select('progress', true));
      expect(navigation!.active).toBe('progress');
      expect(navigation!.transition).toBeUndefined();
    } finally {
      if (view) act(() => view.unmount());
      mockTiming.mockReset();
      mockSubscription.mockRestore();
      mockPreference.mockRestore();
    }
  },
);

it.each([24, -24])(
  'reveals an opaque scene with a fixed header at offset %d',
  (offset) => {
    let view!: ReturnType<typeof create>;
    act(() => {
      view = create(
        <TabScene
          name="progress"
          active="progress"
          transition={{
            id: 1,
            from: 'workout',
            offset,
            progress: makeMutable(0.5),
          }}
        >
          <View />
        </TabScene>,
      );
    });
    try {
      const moving = view.root
        .findAllByType(View)
        .map((node: { props: { style: import('react-native').ViewStyle } }) =>
          StyleSheet.flatten(node.props.style),
        )
        .filter(
          (style: import('react-native').ViewStyle | undefined) =>
            style?.transform,
        );
      expect(moving).toHaveLength(2);
      const clip = moving[0].transform[0].translateX;
      expect(clip * offset).toBeGreaterThan(0);
      expect(moving[0].overflow).toBe('hidden');
      expect(moving[1]).toMatchObject({
        backgroundColor: expect.any(String),
        transform: [{ translateX: -clip }],
      });
      expect(moving[0].opacity).toBeUndefined();
      expect(moving[1].opacity).toBeUndefined();
    } finally {
      act(() => view.unmount());
    }
  },
);
