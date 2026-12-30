import { isPressable } from './pressable';
import { expectReadableText } from './text-contrast';
import { Personalization } from '../../components/Personalization';
import { SlidingSelection } from '../../components/SlidingSelection';
import { HOME_DESIGN_KEY } from '../../components/useHomeDesign';
import { BrandHeaderBackdrop } from '../../components/BrandHeader';
import { BrandWordmark } from '../../components/BrandWordmark';
import {
  AppThemeProvider,
  THEME_PREFERENCE_KEY,
} from '../../components/AppThemeProvider';
import { appPalettes, palettes } from '../theme';
import { Path } from 'react-native-svg';
import { GlassMaterial } from '../../components/GlassMaterial';
import { SharingHub } from '../../components/workout-sharing/SharingHub';
import { startWorkout, updateSet, toggleSet } from '../workout-engine';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
import { ExerciseLibrary } from '../../components/ExerciseLibrary';
import { Confirmation } from '../../components/Confirmation';
import { PROGRAM_KEY } from '../training-programs/repository';
import App from '../../app/index';
import { AppButton } from '../../components/AppButton';
import { Dock } from '../../components/Dock';
import { Onboarding } from '../../components/Onboarding';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { completeOnboardingForTest } from './onboarding-fixture';
import { ONBOARDING_KEY } from '../onboarding-repository';
import { STATE_KEY } from '../workout-repository';
import { Appearance, Image, StyleSheet, Text, TextInput } from 'react-native';
import { ExerciseCharacterPicker } from '../../components/ExerciseCharacterPicker';
const { act, create } = jest.requireActual('react-test-renderer');

jest.unmock('react-native/Libraries/Utilities/useColorScheme');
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
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(async () => {}),
  NotificationFeedbackType: { Success: 'success' },
}));

const button = (view: ReturnType<typeof create>, title: string) =>
  view.root.findAllByType(AppButton).find((n: any) => n.props.title === title);
const mount = async () => {
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });
  return view;
};
beforeEach(async () => {
  await AsyncStorage.clear();
});

const backToProfile = (view: any) =>
  button(view, 'Back to Profile') ??
  view.root.findAll(
    (node: any) =>
      isPressable(node) && node.props.accessibilityLabel === 'Back to Profile',
  )[0];

it('follows device appearance live and persists a forced theme from Profile', async () => {
  let deviceScheme: 'light' | 'dark' = 'light';
  let notify: () => void = () => {};
  const getScheme = jest
    .spyOn(Appearance, 'getColorScheme')
    .mockImplementation(() => deviceScheme);
  const listen = jest
    .spyOn(Appearance, 'addChangeListener')
    .mockImplementation((listener) => {
      notify = () => listener({ colorScheme: deviceScheme });
      return { remove: () => {} };
    });
  const setScheme = jest
    .spyOn(Appearance, 'setColorScheme')
    .mockImplementation(() => {});
  let view: ReturnType<typeof create> | undefined;
  const start = async () => {
    await act(async () => {
      view = create(
        <AppThemeProvider storage={AsyncStorage}>
          <App />
        </AppThemeProvider>,
      );
    });
  };
  const wordmarkColor = () =>
    view!.root.findAllByType(BrandWordmark)[0].findByType(Path).props.stroke;
  const pick = async (label: string) => {
    await act(async () => button(view, label).props.onPress());
  };

  try {
    await completeOnboardingForTest();
    await start();
    expect(wordmarkColor()).toBe(palettes.light.textPrimary);
    await act(async () => {
      deviceScheme = 'dark';
      notify();
    });
    expect(wordmarkColor()).toBe(palettes.dark.textPrimary);

    await act(async () =>
      view!.root.findByType(Dock).props.onChange('profile'),
    );
    await pick('Appearance');
    expect(button(view, 'System').props.selected).toBe(true);
    await pick('Dark');
    expect(button(view, 'Dark').props.selected).toBe(true);
    expect(setScheme).toHaveBeenLastCalledWith('dark');
    await act(async () => {
      deviceScheme = 'light';
      notify();
    });
    expect(wordmarkColor()).toBe(palettes.dark.textPrimary);
    expect(await AsyncStorage.getItem(THEME_PREFERENCE_KEY)).toBe('dark');

    await act(async () => view!.unmount());
    await start();
    expect(wordmarkColor()).toBe(palettes.dark.textPrimary);
    await act(async () =>
      view!.root.findByType(Dock).props.onChange('profile'),
    );
    await pick('Appearance');
    await pick('Light');
    expect(wordmarkColor()).toBe(palettes.light.textPrimary);
    expect(setScheme).toHaveBeenLastCalledWith('light');
    await pick('System');
    expect(setScheme).toHaveBeenLastCalledWith('auto');
    await act(async () => {
      deviceScheme = 'dark';
      notify();
    });
    expect(wordmarkColor()).toBe(palettes.dark.textPrimary);
  } finally {
    if (view) await act(async () => view!.unmount());
    getScheme.mockRestore();
    listen.mockRestore();
    setScheme.mockRestore();
  }
});

it.each([
  ['light', 'light', 'original'],
  ['dark', 'dark', 'original'],
  ['limeTempo', 'light', 'bca'],
] as const)(
  'preserves Profile units and exercise character in %s',
  async (palette, mode, design) => {
    await AsyncStorage.multiSet([
      [THEME_PREFERENCE_KEY, mode],
      [HOME_DESIGN_KEY, design],
      [
        ONBOARDING_KEY,
        JSON.stringify({
          version: 1,
          status: 'completed',
          step: 'complete',
          answers: {
            displayName: 'Alex',
            artworkModel: 'male',
            bodyWeightKg: '80',
            weightPreference: 'kg',
          },
        }),
      ],
    ]);
    let view: ReturnType<typeof create> | undefined;
    const mountProfile = async () => {
      await act(async () => {
        view = create(
          <AppThemeProvider storage={AsyncStorage}>
            <App />
          </AppThemeProvider>,
        );
      });
      await act(async () =>
        view!.root.findByType(Dock).props.onChange('profile'),
      );
    };
    const close = async () => {
      if (view) await act(async () => view!.unmount());
      view = undefined;
    };
    const press = async (label: string) =>
      act(async () => button(view!, label).props.onPress());
    const back = async () =>
      act(async () => backToProfile(view).props.onPress());
    const option = (label: string) =>
      view!.root
        .findByType(Personalization)
        .findAll(isPressable)
        .find(
          (node: { props: { accessibilityLabel?: string } }) =>
            node.props.accessibilityLabel === label,
        );
    const profileAnswers = async () =>
      JSON.parse((await AsyncStorage.getItem(ONBOARDING_KEY))!).answers;

    try {
      await mountProfile();
      await press('Personalization');
      expect(option('kg').props.accessibilityState.selected).toBe(true);
      await act(async () => option('Pounds').props.onPress());
      expect(option('Pounds').props.accessibilityState.selected).toBe(true);
      const selection = view!.root
        .findByType(Personalization)
        .findByType(SlidingSelection);
      expect(selection.props.color).toBe(appPalettes[palette].primaryTint);
      expectReadableText(
        StyleSheet.flatten(option('Pounds').findByType(Text).props.style).color,
        selection.props.color,
      );

      await back();
      expect((await profileAnswers()).weightPreference).toBe('kg');
      await press('Personalization');
      expect(option('kg').props.accessibilityState.selected).toBe(true);
      await act(async () => option('Pounds').props.onPress());
      await press('Save changes');

      expect(view!.root.findAllByType(Personalization)).toHaveLength(0);
      expect(view!.root.findByType(Dock).props.active).toBe('profile');
      expect(await profileAnswers()).toMatchObject({
        bodyWeightKg: '80',
        weightPreference: 'lb',
      });
      await press('Exercise character');
      expect(button(view!, 'Male').props.selected).toBe(true);
      await press('Female');
      expect(button(view!, 'Female').props.selected).toBe(true);
      await back();

      await close();
      await mountProfile();
      await press('Personalization');
      expect(option('Pounds').props.accessibilityState.selected).toBe(true);
      await back();
      await press('Exercise character');
      expect(button(view!, 'Female').props.selected).toBe(true);
      expect(await profileAnswers()).toMatchObject({
        artworkModel: 'female',
        bodyWeightKg: '80',
        weightPreference: 'lb',
      });
    } finally {
      await close();
    }
  },
  15_000,
);

it('chooses female during welcome, keeps it through back and relaunch', async () => {
  const view = await mount();
  await act(async () =>
    view.root.findByType(TextInput).props.onChangeText('Ihor'),
  );
  await act(async () => button(view, 'Continue').props.onPress());
  const artwork = view.root
    .findByType(ExerciseCharacterPicker)
    .findByType(Image);
  expect(artwork.props.resizeMode).toBe('contain');
  expect(StyleSheet.flatten(artwork.props.style)).toMatchObject({
    width: '100%',
    height: '100%',
  });
  expect(button(view, 'Female')).toBeDefined();
  expect(button(view, 'Continue').props.disabled).toBe(true);
  await act(async () => button(view, 'Female').props.onPress());
  expect(
    JSON.parse((await AsyncStorage.getItem(ONBOARDING_KEY))!).answers
      .artworkModel,
  ).toBe('female');
  await act(async () => button(view, 'Continue').props.onPress());
  expect(view.root.findByType(Onboarding).props.state.step).toBe('profile');
  await act(async () =>
    view.root
      .findAll(
        (item: { props: { onPress?: unknown } }) =>
          typeof item.props.onPress === 'function',
      )
      .find(
        (item: { props: { accessibilityLabel?: string } }) =>
          item.props.accessibilityLabel === 'Back',
      )
      .props.onPress(),
  );
  expect(button(view, 'Female').props.selected).toBe(true);
  await act(async () => view.unmount());
  const reopened = await mount();
  expect(button(reopened, 'Female').props.selected).toBe(true);
  await act(async () => reopened.unmount());
});

function expectCharacterHighlight(
  view: ReturnType<typeof create>,
  selected: 'male' | 'female',
) {
  for (const model of ['male', 'female']) {
    const half = view.root.findAllByProps({
      testID: 'exercise-character-visual-state',
      nativeID: model,
    })[0];
    const style = StyleSheet.flatten(half.props.style);
    if (model === selected) {
      expect(style.borderWidth).toBeUndefined();
      expect(style.backgroundColor).toBeUndefined();
    } else {
      expect(style.backgroundColor).toBeDefined();
      expect(style.borderWidth).toBeUndefined();
    }
  }
}

it('changes the Profile preference without modifying workouts and restores it on restart', async () => {
  await completeOnboardingForTest();
  const active = toggleSet(
    updateSet(startWorkout(defaultTemplates[0], exerciseLibrary, 1000), 0, 0, {
      weight: '32.5',
      reps: '8',
    }),
    0,
    0,
    1500,
  ).session;
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: active,
      history: [],
      templates: defaultTemplates,
    }),
  );
  const view = await mount();
  act(() => view.root.findByType(Dock).props.onChange('profile'));
  act(() => button(view, 'Exercise character').props.onPress());
  const workouts = await AsyncStorage.getItem(STATE_KEY);
  expect(button(view, 'Male').props.selected).toBe(true);
  expectCharacterHighlight(view, 'male');
  const profileArtwork = view.root
    .findByType(ExerciseCharacterPicker)
    .findByType(Image);
  const layout = view.root.findAllByProps({
    testID: 'exercise-character-preview-space',
  })[0];
  const frame = () =>
    StyleSheet.flatten(
      view.root.findAllByProps({
        testID: 'exercise-character-preview-frame',
      })[0].props.style,
    );
  act(() =>
    layout.props.onLayout({
      nativeEvent: { layout: { width: 290, height: 280 } },
    }),
  );
  expect(frame()).toMatchObject({ width: 210, height: 280 });
  act(() =>
    layout.props.onLayout({
      nativeEvent: { layout: { width: 320, height: 480 } },
    }),
  );
  expect(frame()).toMatchObject({ width: 320, height: 320 / 0.75 });
  const page = view.root.findAllByProps({
    testID: 'profile-character-page',
  })[0];
  expect(
    page
      .findAllByProps({ accessibilityRole: 'header' })
      .filter((node: { type: unknown }) => node.type === 'Text'),
  ).toHaveLength(1);
  expect(JSON.stringify(view.toJSON())).not.toContain(
    'You can change this anytime in Profile.',
  );
  expect(profileArtwork.props.resizeMode).toBe('contain');
  expect(StyleSheet.flatten(profileArtwork.props.style)).toMatchObject({
    width: '100%',
    height: '100%',
  });

  await act(async () => button(view, 'Female').props.onPress());
  expect(button(view, 'Female').props.selected).toBe(true);
  expectCharacterHighlight(view, 'female');
  expect(await AsyncStorage.getItem(STATE_KEY)).toBe(workouts);
  await act(async () => view.unmount());
  const reopened = await mount();
  act(() => reopened.root.findByType(Dock).props.onChange('profile'));
  act(() => button(reopened, 'Exercise character').props.onPress());
  expect(button(reopened, 'Female').props.selected).toBe(true);
  await act(async () => button(reopened, 'Male').props.onPress());
  expect(
    JSON.parse((await AsyncStorage.getItem(ONBOARDING_KEY))!).answers
      .artworkModel,
  ).toBe('male');
  await act(async () => reopened.unmount());
});

it('retains the previous character when saving fails and can retry', async () => {
  await completeOnboardingForTest();
  const view = await mount();
  act(() => view.root.findByType(Dock).props.onChange('profile'));
  act(() => button(view, 'Exercise character').props.onPress());
  const original = (AsyncStorage.setItem as jest.Mock).getMockImplementation()!;
  const write = jest.spyOn(AsyncStorage, 'setItem');
  write.mockImplementation(async (key: string, value: string) => {
    if (key === ONBOARDING_KEY) throw new Error('disk full');
    return original(key, value);
  });
  try {
    await act(async () => button(view, 'Female').props.onPress());
    expect(button(view, 'Male').props.selected).toBe(true);
    expect(JSON.stringify(view.toJSON())).toContain(
      'Could not save your character',
    );
    act(() => backToProfile(view).props.onPress());
    await act(async () => button(view, 'Exercise Library').props.onPress());
    await act(async () =>
      view.root.findByType(ExerciseLibrary).props.onClose(),
    );
    act(() => button(view, 'Exercise character').props.onPress());
    expect(button(view, 'Retry character selection').props.disabled).toBe(
      false,
    );
    write.mockImplementation(original);
    await act(async () =>
      button(view, 'Retry character selection').props.onPress(),
    );
    expect(button(view, 'Female').props.selected).toBe(true);
  } finally {
    write.mockImplementation(original);
    await act(async () => view.unmount());
  }
});

it('serializes character changes and keeps personalization closed until saving finishes', async () => {
  await completeOnboardingForTest();
  const view = await mount();
  act(() => view.root.findByType(Dock).props.onChange('profile'));
  act(() => button(view, 'Exercise character').props.onPress());
  const original = (AsyncStorage.setItem as jest.Mock).getMockImplementation()!;
  let release!: () => void;
  const blocked = new Promise<void>((resolve) => {
    release = resolve;
  });
  const write = jest.spyOn(AsyncStorage, 'setItem');
  write.mockImplementation(async (key: string, value: string) => {
    if (key === ONBOARDING_KEY) await blocked;
    return original(key, value);
  });
  try {
    await act(async () => {
      button(view, 'Female').props.onPress();
    });
    expectCharacterHighlight(view, 'female');
    expect(button(view, 'Male').props.disabled).toBe(true);
    act(() => backToProfile(view).props.onPress());
    act(() => button(view, 'Local data').props.onPress());
    expect(button(view, 'Reset local data').props.disabled).toBe(true);
    await act(async () => button(view, 'Reset local data').props.onPress());
    const reset = view.root
      .findAllByType(Confirmation)
      .find((node: any) => node.props.confirmLabel === 'Reset local data');
    await act(async () => reset.props.onConfirm());
    expect(await AsyncStorage.getItem(ONBOARDING_KEY)).not.toBeNull();
    act(() => backToProfile(view).props.onPress());
    await act(async () => {
      button(view, 'Personalization').props.onPress();
    });
    expect(view.root.findAllByType(Onboarding)).toHaveLength(0);
    await act(async () => {
      release();
      await blocked;
    });
    act(() => button(view, 'Exercise character').props.onPress());
    expect(button(view, 'Female').props.selected).toBe(true);
    expect(
      JSON.parse((await AsyncStorage.getItem(ONBOARDING_KEY))!).answers
        .artworkModel,
    ).toBe('female');
  } finally {
    release();
    write.mockImplementation(original);
    await act(async () => view.unmount());
  }
});

it('keeps character selection in Profile when editing personalization', async () => {
  await completeOnboardingForTest();
  const view = await mount();
  act(() => view.root.findByType(Dock).props.onChange('profile'));
  await act(async () => button(view, 'Personalization').props.onPress());
  const name = view.root
    .findAllByType(TextInput)
    .find((n: any) => n.props.accessibilityLabel === 'Your name');
  await act(async () => name.props.onChangeText('Ihor'));
  expect(button(view, 'Female')).toBeUndefined();
  await act(async () => button(view, 'Save changes').props.onPress());
  expect(view.root.findByType(Dock).props.active).toBe('profile');
  expect(view.root.findAllByType(Onboarding)).toHaveLength(0);
  expect(
    JSON.parse((await AsyncStorage.getItem(ONBOARDING_KEY))!).answers
      .displayName,
  ).toBe('Ihor');
  await act(async () => view.unmount());
});

it('blocks character changes while initial program recovery is still outstanding', async () => {
  await completeOnboardingForTest();
  const original = (AsyncStorage.getItem as jest.Mock).getMockImplementation()!;
  let release!: () => void;
  const blocked = new Promise<void>((resolve) => {
    release = resolve;
  });
  const read = jest.spyOn(AsyncStorage, 'getItem');
  read.mockImplementation(async (key: string) => {
    if (key === PROGRAM_KEY) await blocked;
    return original(key);
  });
  const view = await mount();
  try {
    act(() => view.root.findByType(Dock).props.onChange('profile'));
    act(() => button(view, 'Exercise character').props.onPress());
    expect(button(view, 'Female').props.disabled).toBe(true);
    await act(async () => button(view, 'Female').props.onPress());
    expect(
      JSON.parse((await AsyncStorage.getItem(ONBOARDING_KEY))!).answers
        .artworkModel,
    ).toBeUndefined();
    await act(async () => {
      release();
      await blocked;
    });
    expect(button(view, 'Female').props.disabled).toBe(false);
  } finally {
    release();
    read.mockImplementation(original);
    await act(async () => view.unmount());
  }
});

it('previews dock transparency immediately and restores the committed value on restart', async () => {
  await completeOnboardingForTest();
  const view = await mount();
  const dock = () => view.root.findByType(Dock);
  act(() => dock().props.onChange('profile'));
  expect(
    view.root.findAllByProps({
      accessibilityLabel: 'Bottom menu transparency',
    }),
  ).toHaveLength(0);
  act(() => button(view, 'Appearance').props.onPress());
  const slider = view.root.findAllByProps({
    accessibilityLabel: 'Bottom menu transparency',
  })[0];
  act(() => slider.props.onSlidingStart(66));
  act(() => slider.props.onValueChange(85));
  expect(dock().props.transparency).toBe(85);
  await act(async () => slider.props.onSlidingComplete(85));
  await act(async () => view.unmount());

  const reopened = await mount();
  expect(reopened.root.findByType(Dock).props.transparency).toBe(85);
  await act(async () => reopened.unmount());
});

it('previews and persists header opacity independently of the dock', async () => {
  await completeOnboardingForTest();
  const view = await mount();
  const dock = () => view.root.findByType(Dock);
  const dockTransparency = dock().props.transparency;
  const headerMaterial = (screen: ReturnType<typeof create>) =>
    screen.root.findByType(BrandHeaderBackdrop).findByType(GlassMaterial);
  await act(async () => dock().props.onChange('profile'));
  await act(async () => button(view, 'Appearance').props.onPress());
  const slider = view.root
    .findAllByProps({ accessibilityLabel: 'Header opacity' })
    .find((node: any) => node.props.onSlidingComplete);
  act(() => slider.props.onSlidingStart());
  act(() => slider.props.onValueChange(100));
  expect(headerMaterial(view).props).toMatchObject({
    transparency: 0,
    solid: true,
  });
  act(() => slider.props.onValueChange(75));
  expect(headerMaterial(view).props).toMatchObject({
    transparency: 25,
    solid: false,
  });
  expect(dock().props.transparency).toBe(dockTransparency);
  await act(async () => slider.props.onSlidingComplete(75));
  await act(async () => view.unmount());
  const reopened = await mount();
  const reopenedHeaders = reopened.root.findAllByType(BrandHeaderBackdrop);
  expect(reopenedHeaders.length).toBeGreaterThan(0);
  for (const header of reopenedHeaders) {
    expect(header.findByType(GlassMaterial).props.transparency).toBe(25);
  }
  await act(async () => reopened.unmount());
});

it('opens plan selection and starts a durable empty workout with no saved template', async () => {
  await completeOnboardingForTest();
  const view = await mount();
  act(() => view.root.findByType(Dock).props.onChange('workout'));
  act(() => button(view, 'Start from plan').props.onPress());
  act(() => view.root.findByType(SharingHub).props.onClose());
  act(() => button(view, 'Plan settings').props.onPress());
  expect(view.root.findByType(SharingHub)).toBeDefined();
  act(() => view.root.findByType(SharingHub).props.onClose());
  act(() => button(view, 'Set plan').props.onPress());
  await act(async () => button(view, 'Empty workout').props.onPress());
  expect(button(view, 'Add exercise')).toBeDefined();
  expect(button(view, 'Finish workout').props.disabled).toBe(true);
  const saved = JSON.parse((await AsyncStorage.getItem(STATE_KEY))!);
  expect(saved.activeWorkout.exercises).toEqual([]);
  expect(
    saved.templates.some(
      (template: { id: string }) =>
        template.id === saved.activeWorkout.templateId,
    ),
  ).toBe(false);
  await act(async () => view.unmount());
  const reopened = await mount();
  act(() => reopened.root.findByType(Dock).props.onChange('workout'));
  expect(button(reopened, 'Add exercise')).toBeDefined();
  await act(async () => reopened.unmount());
});
