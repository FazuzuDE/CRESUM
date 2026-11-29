import { SharingHub } from '../../components/workout-sharing/SharingHub';
import App from '../../app/index';
import { ProfileSettings } from '../../components/ProfileSettings';
import { Personalization } from '../../components/Personalization';
import { AppButton } from '../../components/AppButton';
import { Text, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { completeOnboardingForTest } from './onboarding-fixture';
import {
  createLocalBackup,
  parseLocalBackup,
  RESTORE_JOURNAL_KEY,
} from '../local-backup';
import { ONBOARDING_KEY } from '../onboarding-repository';
import { shareBackupFile } from '../backup-files';
const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('../backup-files', () => ({
  shareBackupFile: jest.fn(async () => {}),
  pickBackupFile: jest.fn(),
}));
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
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);
let mockIncomingLink: ((event: { url: string }) => void) | undefined;
jest.mock('expo-linking', () => ({
  ...jest.requireActual('expo-linking'),
  getInitialURL: async () => null,
  addEventListener: (
    _event: string,
    listener: (event: { url: string }) => void,
  ) => {
    mockIncomingLink = listener;
    return { remove: () => {} };
  },
}));
beforeEach(async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
});
it('exports a validated file through actual App/Profile without changing saved data', async () => {
  let view: any;
  await act(async () => {
    view = create(<App />);
  });
  const before = await AsyncStorage.getItem('fitflow_state_v1');
  await act(async () => {
    view.root.findByType(ProfileSettings).props.backup.onExport();
  });
  const mock = jest.mocked(shareBackupFile);
  expect(mock).toHaveBeenCalled();
  expect(
    (await parseLocalBackup(mock.mock.calls.at(-1)![0])).summary.routines,
  ).toBe(3);
  expect(await AsyncStorage.getItem('fitflow_state_v1')).toBe(before);
  act(() => view.unmount());
});
it('blocks a restore during a profile write and retains the draft if saving fails', async () => {
  let view: any;
  await act(async () => {
    view = create(<App />);
  });
  const profile = view.root.findByType(ProfileSettings);
  const restore = profile.props.backup.onRestore;
  const backup = await parseLocalBackup(await createLocalBackup(AsyncStorage));
  const before = await AsyncStorage.getItem(ONBOARDING_KEY);
  const setter = jest.mocked(AsyncStorage.setItem);
  const original = setter.getMockImplementation()!;
  let reject!: (reason: Error) => void;
  const pending = new Promise<void>((_, rejectSave) => {
    reject = rejectSave;
  });
  setter.mockImplementation(async (key, value) => {
    if (key === ONBOARDING_KEY) await pending;
    return original(key, value);
  });
  try {
    act(() => profile.props.onPersonalize());
    const personalization = view.root.findByType(Personalization);
    const name = personalization
      .findAllByType(TextInput)
      .find((node: any) => node.props.accessibilityLabel === 'Your name');
    act(() => name.props.onChangeText('Unsaved name'));
    act(() =>
      personalization
        .findAllByType(AppButton)
        .find((node: any) => node.props.title === 'Save changes')
        .props.onPress(),
    );
    await act(async () => {
      restore(backup);
      reject(Error('disk full'));
      await Promise.resolve();
    });
    expect(await AsyncStorage.getItem(RESTORE_JOURNAL_KEY)).toBeNull();
    expect(await AsyncStorage.getItem(ONBOARDING_KEY)).toBe(before);
    expect(name.props.value).toBe('Unsaved name');
    expect(
      personalization
        .findAllByType(Text)
        .some((node: any) =>
          String(node.props.children).includes('could not be saved'),
        ),
    ).toBe(true);
  } finally {
    setter.mockImplementation(original);
    act(() => view.unmount());
  }
});

it('queues an incoming plan while restore is running and opens it only after reload', async () => {
  const before = {
    enabled: process.env.EXPO_PUBLIC_SHARING_ENABLED,
    host: process.env.EXPO_PUBLIC_SHARING_HOST,
    url: process.env.EXPO_PUBLIC_SUPABASE_URL,
    key: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
  process.env.EXPO_PUBLIC_SHARING_ENABLED = 'true';
  process.env.EXPO_PUBLIC_SHARING_HOST = 'plans.example.test';
  process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://api.example.test';
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'test-key';
  const originalFetch = global.fetch;
  global.fetch = jest.fn(async () => ({
    ok: true,
    text: async () =>
      JSON.stringify({
        origin: {
          publicationId: '550e8400-e29b-41d4-a716-446655440000',
          version: 1,
        },
        plan: {
          schemaVersion: 1,
          title: 'Incoming',
          exercises: [{ exerciseId: 'barbell-bench-press', sets: 2 }],
        },
      }),
  })) as never;
  let view: any;
  const setter = jest.mocked(AsyncStorage.setItem);
  const original = setter.getMockImplementation()!;
  let release: () => void = () => {};
  const pending = new Promise<void>((r) => {
    release = r;
  });
  let blocked = false;
  try {
    await act(async () => {
      view = create(<App />);
    });
    const backup = await parseLocalBackup(
      await createLocalBackup(AsyncStorage),
    );
    setter.mockImplementation(async (k, v) => {
      if (k === RESTORE_JOURNAL_KEY && !blocked) {
        blocked = true;
        await pending;
      }
      return original(k, v);
    });
    await act(async () => {
      view.root.findByType(ProfileSettings).props.backup.onRestore(backup);
      await Promise.resolve();
    });
    expect(blocked).toBe(true);
    await act(async () => {
      mockIncomingLink?.({
        url: 'https://plans.example.test/shared?token=' + 'a'.repeat(64),
      });
    });
    expect(view.root.findAllByType(SharingHub)).toHaveLength(0);
    await act(async () => {
      release();
      await Promise.resolve();
    });
    expect(view.root.findAllByType(SharingHub)).toHaveLength(1);
  } finally {
    release();
    setter.mockImplementation(original);
    if (view) await act(async () => view.unmount());
    global.fetch = originalFetch;
    for (const [key, value] of Object.entries({
      EXPO_PUBLIC_SHARING_ENABLED: before.enabled,
      EXPO_PUBLIC_SHARING_HOST: before.host,
      EXPO_PUBLIC_SUPABASE_URL: before.url,
      EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: before.key,
    })) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
