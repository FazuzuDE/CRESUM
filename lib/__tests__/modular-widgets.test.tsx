import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text } from 'react-native';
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
  const drag = async (id: string, pageY: number) => {
    const event = (y: number) => ({ nativeEvent: { pageX: 100, pageY: y } });
    await act(async () => handle(id).props.onResponderGrant(event(150)));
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
  await act(async () => view.unmount());
});
