import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text, StyleSheet } from 'react-native';
import { WidgetBoard } from '../../components/WidgetBoard';
import { AppButton } from '../../components/AppButton';
import { ProgressScrollView } from '../../components/ProgressScrollView';
import {
  AppThemeProvider,
  THEME_PREFERENCE_KEY,
} from '../../components/AppThemeProvider';
import { HOME_DESIGN_KEY } from '../../components/useHomeDesign';
import { HOME_LAYOUT_KEY, HomeLayoutRepository } from '../home-layout';
import {
  PROGRESS_LAYOUT_KEY,
  PROGRESS_WIDGET_LAYOUT,
  parseLayout,
} from '../widget-layout';
import { isPressable } from './pressable';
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
jest.mock('react-native-gesture-handler', () => ({
  ...jest.requireActual('react-native-gesture-handler'),
  GestureDetector: jest.requireActual('react-native').View,
}));
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));
beforeEach(async () => {
  await AsyncStorage.clear();
});
afterEach(() => jest.restoreAllMocks());
const legacy = JSON.stringify({
  version: 1,
  density: 'compact',
  widgets: [
    { id: 'week', visible: false },
    { id: 'primary', visible: false },
  ],
});
it('upgrades legacy settings only on save and keeps start/resume available', async () => {
  await AsyncStorage.setItem(HOME_LAYOUT_KEY, legacy);
  const repo = new HomeLayoutRepository(AsyncStorage);
  const next = await repo.load();
  expect(next.widgets.slice(0, 2)).toEqual([
    { id: 'week', visible: false },
    { id: 'primary', visible: true },
  ]);
  expect(next.density).toBe('compact');
  expect(await AsyncStorage.getItem(HOME_LAYOUT_KEY)).toBe(legacy);
  await repo.save(next);
  expect(await repo.load()).toEqual(next);
});
it('normalizes unsupported sizes and spaces, rejects unknown versions', () => {
  const data = {
    version: 2,
    density: 'regular',
    widgets: [{ id: 'records', visible: true, size: 'large', spaceBefore: 3 }],
  };
  expect(parseLayout(data, PROGRESS_WIDGET_LAYOUT).widgets[0]).toEqual({
    id: 'records',
    visible: true,
  });
  expect(() =>
    parseLayout({ ...data, version: 3 }, PROGRESS_WIDGET_LAYOUT),
  ).toThrow();
});
it.each([
  ['light', 'original'],
  ['dark', 'original'],
  ['light', 'bca'],
])('edits Progress independently in %s %s', async (mode, design) => {
  await AsyncStorage.multiSet([
    [HOME_LAYOUT_KEY, legacy],
    [THEME_PREFERENCE_KEY, mode],
    [HOME_DESIGN_KEY, design],
  ]);
  let view: any;
  const render = async () =>
    act(async () => {
      view = create(
        <AppThemeProvider storage={AsyncStorage}>
          <ProgressScrollView
            editable
            sections={[
              'overview',
              ...PROGRESS_WIDGET_LAYOUT.map((x) => x.id),
            ].map((id) => ({ id, label: id, content: <Text>{id}</Text> }))}
          />
        </AppThemeProvider>,
      );
    });
  await render();
  const tap = async (title: string) =>
    act(async () => {
      view.root
        .findAllByType(AppButton)
        .find((n: any) => n.props.title === title)
        .props.onPress();
    });
  const choose = async (label: string) =>
    act(async () => {
      view.root
        .findAll(isPressable)
        .find((n: any) => n.props.accessibilityLabel === label)
        .props.onPress();
    });
  await tap('Customize Progress');
  await choose('volume · 2×2');
  await tap('Cancel');
  expect(await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY)).toBeNull();
  await tap('Customize Progress');
  const handle = (testID: string) => view.root.findAllByProps({ testID })[0];
  function measure(id: string, y: number) {
    let n = handle('move-' + id);
    while (!n.props.onLayout) n = n.parent;
    n.props.onLayout({
      nativeEvent: { layout: { x: 0, y, width: 300, height: 100 } },
    });
  }
  measure('volume', 100);
  measure('wrapped', 0);
  const event = (y: number) => ({ nativeEvent: { pageX: 100, pageY: y } });
  // Moving within the same destination cell updates only the visual position,
  // not the editor tree. Crossing into another cell previews a new order.
  const move = () => handle('move-volume').props;
  await act(async () => move().onResponderGrant(event(150)));
  const before = move().onResponderMove;
  await act(async () => before(event(146)));
  expect(move().onResponderMove).toBe(before);
  await act(async () => move().onResponderMove(event(50)));
  expect(move().onResponderMove).not.toBe(before);
  await act(async () => move().onResponderTerminate());
  // A stale release after cancellation must neither reorder nor persist.
  await act(async () => move().onResponderRelease(event(50)));
  expect(await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY)).toBeNull();

  const drag = async (id: string, pageY: number) => {
    await act(async () => handle(id).props.onResponderGrant(event(150)));
    await act(async () => handle(id).props.onResponderMove(event(pageY)));
    await act(async () => handle(id).props.onResponderRelease(event(pageY)));
  };
  await drag('resize-volume', 250);
  await drag('move-volume', 50);
  await choose('volume · Space before widget 1');
  jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk'));
  await tap('Save layout');
  expect(await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY)).toBeNull();
  await tap('Save layout');
  const saved = JSON.parse((await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY))!);
  expect(saved.widgets[0]).toEqual({
    id: 'volume',
    visible: true,
    size: 'large',
    spaceBefore: 1,
  });
  expect(await AsyncStorage.getItem(HOME_LAYOUT_KEY)).toBe(legacy);
  await act(async () => view.unmount());
  await render();
  expect(
    view.root.findAll((n: any) => n.props.testID?.startsWith('widget-'))[0]
      .props.testID,
  ).toBe('widget-volume');
  const volume = () => handle('widget-volume').findAll(isPressable)[0];
  await act(async () => volume().props.onLongPress());
  await choose('volume · 1×4');
  expect(
    JSON.parse((await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY))!).widgets[0]
      .size,
  ).toBe('column');
  await act(async () => volume().props.onLongPress());
  await tap('Cancel');
  await tap('Customize Progress');
  await tap('Add widgets');
  await choose('Add · Total volume');
  await tap('Duplicate');
  await tap('Save layout');
  await act(async () => view.unmount());
  await render();
  expect(handle('widget-metric-1')).toBeTruthy();
  expect(handle('widget-metric-2')).toBeTruthy();
  const first = () => handle('widget-metric-1').findAll(isPressable)[0];
  await act(async () => first().props.onPress());
  expect(first().props.accessibilityState.expanded).toBe(true);
  await act(async () => first().props.onLongPress());
  await tap('Delete');
  await tap('Save layout');
  expect(handle('widget-metric-1')).toBeUndefined();
  expect(handle('widget-metric-2')).toBeTruthy();
  expect(await AsyncStorage.getItem(HOME_LAYOUT_KEY)).toBe(legacy);
  await act(async () => view.unmount());
});

it.each(['icon', 'column'] as const)(
  'keeps %s dimensions identical for artwork and a fallback',
  async (size) => {
    let view: any;
    await act(async () => {
      view = create(
        <AppThemeProvider storage={AsyncStorage}>
          <WidgetBoard<string>
            layout={{
              version: 2,
              density: 'regular',
              widgets: [
                {
                  id: 'metric-1',
                  size,
                  visible: true,
                  metric: { kind: 'volume', period: '4W' },
                },
                {
                  id: 'metric-2',
                  size,
                  visible: true,
                  metric: { kind: 'workouts', period: '4W' },
                },
              ],
            }}
            tiles={{}}
            data={{ history: [], now: 0 }}
            disabled={false}
            onEdit={() => {}}
          />
        </AppThemeProvider>,
      );
    });
    const dimensions = (testID: string) => {
      const tile = view.root.findAllByProps({ testID })[0];
      const style = StyleSheet.flatten(
        tile.findAll(isPressable)[0].props.style({ pressed: false }),
      );
      expect(style.width).toBeGreaterThan(0);
      if (size === 'icon') expect(style.width).toEqual(style.height);
      else expect(style.height).toBeGreaterThan(style.width);
      return { width: style.width, height: style.height };
    };
    expect(dimensions('widget-metric-1')).toEqual(
      dimensions('widget-metric-2'),
    );
    await act(async () => view.unmount());
  },
);

it('does not paint the default Progress order before saved preferences arrive', async () => {
  let resolve!: (value: string) => void;
  const delayed = new Promise<string>((done) => {
    resolve = done;
  });
  const read = AsyncStorage.getItem.bind(AsyncStorage);
  jest
    .spyOn(AsyncStorage, 'getItem')
    .mockImplementation((key) =>
      key === PROGRESS_LAYOUT_KEY ? delayed : read(key),
    );
  const sections = PROGRESS_WIDGET_LAYOUT.map(({ id }) => ({
    id,
    label: id,
    content: <Text>{id}</Text>,
  }));
  let view: ReturnType<typeof create>;
  try {
    await act(async () => {
      view = create(<ProgressScrollView editable sections={sections} />);
    });
    expect(view.root.findAllByType(WidgetBoard)).toHaveLength(0);
    await act(async () =>
      resolve(
        JSON.stringify({
          version: 2,
          density: 'compact',
          widgets: [{ id: 'records', visible: true }],
        }),
      ),
    );
    const layout = view.root.findByType(WidgetBoard).props.layout;
    expect(layout.density).toBe('compact');
    expect(layout.widgets[0].id).toBe('records');
  } finally {
    if (view) act(() => view.unmount());
  }
});
