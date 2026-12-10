import { ProgressMusclePane } from '../../components/ProgressMusclePane';
import { ProgressScrollView } from '../../components/ProgressScrollView';
import { AccessibilityInfo, ScrollView, Text, View } from 'react-native';
import { withTiming } from 'react-native-reanimated';
import { isPressable } from './pressable';
const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
it('shows the arrow only for measured overflow and resets its two-step action after manual dragging', () => {
  let view!: ReturnType<typeof create>;
  act(() => {
    view = create(
      <ProgressScrollView
        sections={[
          { id: 'history', label: 'History', content: <Text>History</Text> },
        ]}
      />,
    );
  });
  try {
    const scroll = view.root.findByType(ScrollView);
    const jump = jest
      .spyOn(scroll.instance, 'scrollTo')
      .mockImplementation(() => {});
    const section = view.root
      .findAllByType(View)
      .find((node: { props: { onLayout?: unknown } }) => node.props.onLayout);
    act(() => section?.props.onLayout({ nativeEvent: { layout: { y: 900 } } }));
    act(() =>
      scroll.props.onLayout({ nativeEvent: { layout: { height: 400 } } }),
    );
    act(() => scroll.props.onContentSizeChange(320, 400));
    expect(view.root.findAll(isPressable)).toHaveLength(0);
    act(() => scroll.props.onContentSizeChange(320, 1800));
    expect(view.root.findAll(isPressable)).not.toHaveLength(0);
    act(() =>
      scroll.props.onScroll({ nativeEvent: { contentOffset: { y: 1200 } } }),
    );
    act(() => view.root.findAll(isPressable)[0].props.onPress());
    expect(jump).toHaveBeenLastCalledWith({ y: 900, animated: true });
    act(() => view.root.findAll(isPressable)[0].props.onPress());
    expect(jump).toHaveBeenLastCalledWith({ y: 0, animated: true });
    act(() => scroll.props.onScrollBeginDrag());
    act(() =>
      scroll.props.onScroll({ nativeEvent: { contentOffset: { y: 1200 } } }),
    );
    act(() => view.root.findAll(isPressable)[0].props.onPress());
    expect(jump).toHaveBeenLastCalledWith({ y: 900, animated: true });
  } finally {
    act(() => view.unmount());
  }
});

it('animates the return by default and switches immediately when Reduce Motion changes', async () => {
  let change!: (enabled: boolean) => void;
  jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockResolvedValue(false);
  jest
    .spyOn(AccessibilityInfo, 'addEventListener')
    .mockImplementation((event, listener) => {
      if ((event as string) === 'reduceMotionChanged')
        change = listener as unknown as (enabled: boolean) => void;
      return { remove: jest.fn() } as unknown as ReturnType<
        typeof AccessibilityInfo.addEventListener
      >;
    });
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(<ProgressScrollView sections={[]} />);
  });
  try {
    const scroll = view.root.findByType(ScrollView);
    const jump = jest
      .spyOn(scroll.instance, 'scrollTo')
      .mockImplementation(() => {});
    act(() =>
      scroll.props.onLayout({ nativeEvent: { layout: { height: 400 } } }),
    );
    act(() => scroll.props.onContentSizeChange(320, 1300));
    act(() =>
      scroll.props.onScroll({ nativeEvent: { contentOffset: { y: 600 } } }),
    );
    act(() => view.root.findAll(isPressable)[0].props.onPress());
    expect(jump).toHaveBeenLastCalledWith({ y: 0, animated: true });
    act(() => change(true));
    act(() => view.root.findAll(isPressable)[0].props.onPress());
    expect(jump).toHaveBeenLastCalledWith({ y: 0, animated: false });
  } finally {
    act(() => view.unmount());
    jest.restoreAllMocks();
  }
});

it('honors live Reduce Motion changes for the retained muscle map', async () => {
  let change!: (enabled: boolean) => void;
  jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockResolvedValue(false);
  const remove = jest.fn();
  jest
    .spyOn(AccessibilityInfo, 'addEventListener')
    .mockImplementation((event, listener) => {
      if (event === 'reduceMotionChanged')
        change = listener as (enabled: boolean) => void;
      return { remove };
    });
  const timing = jest.mocked(withTiming);
  const render = (open: boolean) => (
    <ProgressMusclePane open={open} active={open}>
      <Text testID="retained-muscle-map">Muscle map</Text>
    </ProgressMusclePane>
  );
  let view!: ReturnType<typeof create>;
  try {
    await act(async () => {
      view = create(render(false));
    });
    timing.mockClear();
    act(() => view.update(render(true)));
    expect(timing).toHaveBeenLastCalledWith(1);

    timing.mockClear();
    act(() => change(true));
    act(() => view.update(render(false)));
    expect(timing).not.toHaveBeenCalled();
    expect(
      view.root.findAllByProps({ testID: 'retained-muscle-map' }).length,
    ).toBeGreaterThan(0);
    expect(
      view.root.findAllByProps({ testID: 'progress-muscle-pane' }).at(-1)?.props
        .accessibilityElementsHidden,
    ).toBe(true);

    act(() => change(false));
    timing.mockClear();
    act(() => view.update(render(true)));
    expect(timing).toHaveBeenLastCalledWith(1);
  } finally {
    if (view) act(() => view.unmount());
    timing.mockClear();
    jest.restoreAllMocks();
  }
  expect(remove).toHaveBeenCalledTimes(1);
});
