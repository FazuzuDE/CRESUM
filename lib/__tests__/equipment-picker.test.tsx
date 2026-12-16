import { ScreenModal } from '../../components/ScreenModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TextInput, StyleSheet } from 'react-native';
import { ExerciseEquipmentCatalog } from '../../components/ExerciseEquipmentCatalog';
import {
  AppThemeProvider,
  THEME_PREFERENCE_KEY,
} from '../../components/AppThemeProvider';
import { HOME_DESIGN_KEY } from '../../components/useHomeDesign';
import {
  equipmentGroups,
  equipmentGroup,
  exerciseEquipmentCatalog,
} from '../exercise-equipment-catalog';
import { searchEquipment } from '../i18n/search/engine';
import { searchAliases } from '../i18n/search/aliases';
import { catalogs } from '../i18n/messages';
import { localeRegistry, type AppLocale } from '../i18n/registry';
import { isPressable } from './pressable';
const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

it('indexes every locale and attachment alias independently of the current UI', () => {
  expect(new Set(exerciseEquipmentCatalog.map(equipmentGroup))).toEqual(
    new Set(equipmentGroups),
  );
  for (const locale of Object.keys(localeRegistry) as AppLocale[]) {
    const item = exerciseEquipmentCatalog.find((x) => x.id === 'rope')!;
    expect(searchEquipment(searchAliases[locale].equipment.rope[0])).toContain(
      item,
    );
    expect(
      searchEquipment(
        String(catalogs[locale]['catalog.equipment.dumbbell']),
      ).some((x) => x.id === 'dumbbell'),
    ).toBe(true);
  }
  expect(searchEquipment('косичка').map((x) => x.id)).toContain('rope');
  expect(searchEquipment('гантельки').map((x) => x.id)).toContain('dumbbell');
  expect(searchEquipment('not-an-equipment-999')).toHaveLength(0);
});

it.each([
  ['light', 'original'],
  ['dark', 'original'],
  ['light', 'bca'],
])(
  'synchronizes both grids, saves and discards edits in %s %s',
  async (mode, design) => {
    await AsyncStorage.clear();
    await AsyncStorage.multiSet([
      [THEME_PREFERENCE_KEY, mode],
      [HOME_DESIGN_KEY, design],
    ]);
    let view: any;
    await act(async () => {
      view = create(
        <AppThemeProvider storage={AsyncStorage}>
          <ExerciseEquipmentCatalog exerciseId="machine-hip-thrust" />
        </AppThemeProvider>,
      );
    });
    const find = (id: string) =>
      view.root
        .findAll(isPressable)
        .find(
          (n: any) =>
            n.props.testID === id || n.props.accessibilityLabel === id,
        );
    const tap = async (id: string) => act(async () => find(id).props.onPress());
    const key = 'cresum:exercise-equipment:machine-hip-thrust';
    try {
      await tap('Equipment catalog');
      expect(view.root.findByType(ScreenModal).props.allowSwipeDismissal).toBe(
        true,
      );
      expect(find('required-hip-thrust-machine')).toBeDefined();
      const measure = view.root.findAll(
        (node: any) =>
          node.props.testID === 'equipment-grid-measure' &&
          typeof node.props.onLayout === 'function',
      )[0];
      for (const [contentWidth, tileWidth] of [
        [288, 69],
        [358, 86],
        [398, 96],
      ]) {
        await act(async () =>
          measure.props.onLayout({
            nativeEvent: { layout: { width: contentWidth } },
          }),
        );
        for (const id of ['catalog-rope', 'required-hip-thrust-machine']) {
          const styles = StyleSheet.flatten(
            find(id).props.style({ pressed: false }),
          );
          expect(styles.width).toBe(tileWidth);
          expect(styles.width * 4 + 3 * 4).toBeLessThanOrEqual(contentWidth);
          expect(styles.width * 5 + 4 * 4).toBeGreaterThan(contentWidth);
        }
      }
      await tap('Cardio');
      expect(find('catalog-treadmill-machine')).toBeDefined();
      expect(find('catalog-rope')).toBeUndefined();
      expect(find('required-hip-thrust-machine')).toBeDefined();
      await tap('All');
      await tap('catalog-rope');
      expect(find('required-rope').props.accessibilityState.checked).toBe(true);
      await tap('required-rope');
      expect(find('catalog-rope').props.accessibilityState.checked).toBe(false);
      await act(async () =>
        view.root.findByType(TextInput).props.onChangeText('косичка'),
      );
      expect(find('catalog-dumbbell')).toBeUndefined();
      expect(find('required-hip-thrust-machine')).toBeDefined();
      await tap('catalog-rope');
      jest
        .spyOn(AsyncStorage, 'setItem')
        .mockRejectedValueOnce(new Error('disk'));
      await tap('Save');
      expect(find('required-rope')).toBeDefined();
      expect(await AsyncStorage.getItem(key)).toBeNull();
      await tap('Save');
      expect(JSON.parse((await AsyncStorage.getItem(key))!)).toContain('rope');
      await tap('Equipment catalog');
      await tap('catalog-rope');
      expect(find('required-rope')).toBeUndefined();
      await act(async () =>
        view.root.findByType(ScreenModal).props.onRequestClose(),
      );
      expect(JSON.parse((await AsyncStorage.getItem(key))!)).toContain('rope');
    } finally {
      jest.restoreAllMocks();
      await act(async () => view.unmount());
    }
  },
);
