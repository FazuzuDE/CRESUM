import App from '../../app/index';
import { ProfileSettings } from '../../components/ProfileSettings';
import { AppButton } from '../../components/AppButton';
import { Dock } from '../../components/Dock';
import { SharingHub } from '../../components/workout-sharing/SharingHub';
import { WorkoutTemplates } from '../../components/WorkoutTemplates';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { completeOnboardingForTest } from './onboarding-fixture';
import { defaultTemplates } from '../workout-catalog';
import { ScrollView, Share, Text, TextInput } from 'react-native';
import { BrandHeader } from '../../components/BrandHeader';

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
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(async () => {}),
  NotificationFeedbackType: { Success: 'success' },
}));

it('shows a truthful Profile and About without fake account or preference controls', async () => {
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(
      <ProfileSettings
        templates={defaultTemplates}
        busy={false}
        version="0.1.5"
        createTemplate={jest.fn()}
        updateTemplate={jest.fn()}
        deleteTemplate={jest.fn()}
      />,
    );
  });

  const text = view.root
    .findAllByType(Text)
    .map((node: { props: { children?: string | string[] } }) =>
      Array.isArray(node.props.children)
        ? node.props.children.join('')
        : String(node.props.children ?? ''),
    )
    .join(' ');
  expect(text).toContain('CRESUM');
  expect(text).toContain('Profile');
  expect(text).toContain('My workouts');
  expect(text).toContain('TRAIN. TRACK. GROW.');
  expect(view.root.findAllByType(BrandHeader)).toHaveLength(1);
  expect(
    view.root.findByType(ScrollView).findAllByType(BrandHeader),
  ).toHaveLength(0);
  const overlay = view.root.findAllByProps({
    testID: 'fixed-header-overlay',
  })[0];
  expect(overlay.props.edges).toEqual(['top']);
  act(() =>
    overlay.props.onLayout({ nativeEvent: { layout: { height: 120 } } }),
  );
  expect(
    view.root.findByType(ScrollView).props.contentContainerStyle,
  ).toMatchObject({ paddingTop: 120 });
  expect(text).not.toContain('Saved workouts');
  expect(text).toContain('Version 0.1.05');
  expect(text).not.toContain('FitFlow');
  expect(text).not.toContain('Local MVP');
  expect(text).not.toContain('Sign in');
  expect(text).not.toContain('Sync now');
  expect(text).not.toContain('Customize Home');
  expect(view.root.findAllByType(WorkoutTemplates)).toHaveLength(0);
  act(() =>
    view.root
      .findAllByType(AppButton)
      .find(
        (b: { props: { title: string } }) => b.props.title === 'My workouts',
      )
      .props.onPress(),
  );
  expect(view.root.findByType(WorkoutTemplates).props.templates).toEqual(
    defaultTemplates,
  );
  expect(
    view.root
      .findAllByType(AppButton)
      .some(
        (button: { props: { title: string } }) =>
          button.props.title === 'Create Workout',
      ),
  ).toBe(true);
  await act(async () => view.unmount());
});

it('keeps the Profile tab and navigation to Home functional', async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });
  act(() => view.root.findByType(Dock).props.onChange('profile'));
  expect(view.root.findByType(Dock).props.active).toBe('profile');
  expect(JSON.stringify(view.toJSON())).toContain('My workouts');
  expect(view.root.findAllByType(WorkoutTemplates)).toHaveLength(0);
  act(() =>
    view.root
      .findAllByType(AppButton)
      .find(
        (b: { props: { title: string } }) => b.props.title === 'My workouts',
      )
      .props.onPress(),
  );
  expect(view.root.findByType(SharingHub)).toBeDefined();
  expect(view.root.findAllByType(WorkoutTemplates)).toHaveLength(0);
  act(() => view.root.findByType(SharingHub).props.onManage());
  expect(view.root.findByType(WorkoutTemplates)).toBeDefined();
  act(() => view.root.findByType(Dock).props.onChange('home'));
  expect(view.root.findByType(Dock).props.active).toBe('home');
  expect(
    view.root.findAllByProps({ testID: 'home-drag-primary' }).length,
  ).toBeGreaterThan(0);
  await act(async () => view.unmount());
});

it('shares only the displayed feedback and preserves the draft on failure or dismissal', async () => {
  const share = jest
    .spyOn(Share, 'share')
    .mockRejectedValueOnce(new Error())
    .mockResolvedValue({
      action: Share.dismissedAction,
      activityType: undefined,
    });
  let view!: ReturnType<typeof create>;
  try {
    await act(async () => {
      view = create(
        <ProfileSettings
          templates={[]}
          busy={false}
          version="0.4.3"
          createTemplate={jest.fn()}
          updateTemplate={jest.fn()}
          deleteTemplate={jest.fn()}
        />,
      );
    });
    const button = (title: string) =>
      view.root
        .findAllByType(AppButton)
        .find((b: { props: { title: string } }) => b.props.title === title);
    act(() => button('Feedback').props.onPress());
    expect(button('Share message').props.disabled).toBe(true);
    act(() => view.root.findByType(TextInput).props.onChangeText('Test draft'));
    expect(share).not.toHaveBeenCalled();
    await act(async () => button('Share message').props.onPress());
    expect(share).toHaveBeenLastCalledWith({ message: 'Test draft' });
    expect(
      view.root.findAllByProps({ accessibilityRole: 'alert' }).length,
    ).toBeGreaterThan(0);
    act(() => button('Include technical details').props.onPress());
    const preview = view.root
      .findAllByType(Text)
      .map((n: { props: { children: unknown } }) => n.props.children)
      .find(
        (s: unknown) =>
          typeof s === 'string' && s.startsWith('CRESUM 0.4.03 · '),
      );
    expect(preview).toBeDefined();
    await act(async () => button('Share message').props.onPress());
    expect(share).toHaveBeenLastCalledWith({
      message: 'Test draft\n\n' + preview,
    });
    expect(view.root.findByType(TextInput).props.value).toBe('Test draft');
  } finally {
    share.mockRestore();
    act(() => view?.unmount());
  }
});
