import { View } from 'react-native';
import { ProfileSettings } from '../../components/ProfileSettings';
import { AppButton } from '../../components/AppButton';
import { HOME_DESIGN_KEY } from '../../components/useHomeDesign';
import {
  AppThemeProvider,
  THEME_PREFERENCE_KEY,
  useAppColors,
  useAppTheme,
} from '../../components/AppThemeProvider';
import { appPalettes } from '../theme';

const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));

it('selects Lime Tempo through Profile Appearance, restores on re-open and reverts', async () => {
  const cache = new Map<string, string>([[THEME_PREFERENCE_KEY, 'light']]);
  const storage = {
    getItem: jest.fn(async (key: string) => cache.get(key) ?? null),
    setItem: jest.fn(async (key: string, val: string) => {
      cache.set(key, val);
    }),
  };
  function Screen() {
    const { homeDesign: design, scheme } = useAppTheme();
    const colors = useAppColors();
    return (
      <View
        testID="app-theme-probe"
        style={{
          backgroundColor: colors.background,
          borderColor: colors.primary,
        }}
        accessibilityLabel={scheme}
      >
        <ProfileSettings
          homeDesign={design}
          templates={[]}
          busy={false}
          createTemplate={jest.fn()}
          updateTemplate={jest.fn()}
          deleteTemplate={jest.fn()}
        />
      </View>
    );
  }
  let view: ReturnType<typeof create>;
  const open = () =>
    act(async () => {
      view = create(
        <AppThemeProvider storage={storage}>
          <Screen />
        </AppThemeProvider>,
      );
    });
  const button = (title: string) =>
    view.root
      .findAllByType(AppButton)
      .find((b: { props: { title: string } }) => b.props.title === title)!;
  const probe = () =>
    view.root.findAllByProps({ testID: 'app-theme-probe' })[0].props;
  await open();
  expect(probe().style.borderColor).toBe(appPalettes.light.primary);
  await act(async () => button('Appearance').props.onPress());
  expect(button('Original').props.selected).toBe(true);
  await act(async () => button('Lime Tempo').props.onPress());
  expect(button('Lime Tempo').props.selected).toBe(true);
  expect(storage.setItem).toHaveBeenCalledWith(HOME_DESIGN_KEY, 'bca');
  expect(probe().style).toEqual({
    backgroundColor: appPalettes.limeTempo.background,
    borderColor: appPalettes.limeTempo.primary,
  });
  expect(probe().accessibilityLabel).toBe('dark');
  await act(async () => view.unmount());
  await open();
  await act(async () => button('Appearance').props.onPress());
  expect(button('Lime Tempo').props.selected).toBe(true);
  storage.setItem.mockRejectedValueOnce(new Error('disk'));
  await act(async () => button('Original').props.onPress());
  expect(button('Lime Tempo').props.selected).toBe(true);
  await act(async () => button('Original').props.onPress());
  await act(async () => button('Raw Performance V2').props.onPress());
  expect(cache.get(HOME_DESIGN_KEY)).toBe('raw');
  await act(async () => view.unmount());
  await open();
  expect(probe().style.backgroundColor).toBe(appPalettes.raw.background);
  await act(async () => button('Appearance').props.onPress());
  expect(button('Raw Performance V2').props.selected).toBe(true);
  const pick = async (label: string) =>
    act(async () => {
      view.root
        .findAllByProps({ accessibilityLabel: label })
        .find((node: { props: { onPress?: () => void } }) => node.props.onPress)
        .props.onPress();
    });
  expect(
    view.root.findAllByProps({ accessibilityLabel: 'Accent color #52E4F6' }),
  ).toHaveLength(0);
  expect(
    view.root.findAllByProps({ accessibilityLabel: 'Buttons #60F3B0' }),
  ).toHaveLength(0);
  await pick('Buttons #FF947C');
  expect(probe().style.borderColor).toBe(appPalettes.raw.primary);
  await pick('Accent color #83B8FF');
  expect(probe().style.borderColor).toBe('#83B8FF');
  await act(async () => view.unmount());
  await open();
  expect(probe().style.borderColor).toBe('#83B8FF');
  expect(JSON.parse(cache.get('cresum.raw.colors.v1')!)).toEqual({
    buttons: '#FF947C',
    accent: '#83B8FF',
  });
  await act(async () => button('Appearance').props.onPress());
  await act(async () => view.unmount());
  cache.set(
    'cresum.raw.colors.v1',
    JSON.stringify({ buttons: '#FF947C', accent: '#52E4F6' }),
  );
  await open();
  expect(probe().style.borderColor).toBe(appPalettes.raw.primary);
  await act(async () => button('Appearance').props.onPress());
  await act(async () => button('Original').props.onPress());
  expect(cache.get(HOME_DESIGN_KEY)).toBe('original');
  expect(cache.get(THEME_PREFERENCE_KEY)).toBe('light');
  expect(probe().style.borderColor).toBe(appPalettes.light.primary);
  expect(button('Original').props.selected).toBe(true);
  await act(async () => view.unmount());
});
