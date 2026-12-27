import App from '../../app/index';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { notificationAsync } from 'expo-haptics';
import { Dock } from '../../components/Dock';
import { Workout } from '../../components/Workout';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
import { startWorkout } from '../workout-engine';
import { emptyWorkoutState, STATE_KEY } from '../workout-repository';
import { completeOnboardingForTest } from './onboarding-fixture';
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
it('delivers the existing foreground rest completion feedback once even after leaving Workout', async () => {
  const epoch = Date.now();
  const clock = jest.spyOn(Date, 'now').mockReturnValue(epoch);
  const wait = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));
  const old = AppState.currentState;
  AppState.currentState = 'active';
  const session = {
    ...startWorkout(defaultTemplates[0], exerciseLibrary, epoch),
    restEndsAt: epoch + 30_000,
  };
  let view: ReturnType<typeof create> | undefined;
  try {
    await AsyncStorage.clear();
    await completeOnboardingForTest();
    await AsyncStorage.setItem(
      STATE_KEY,
      JSON.stringify({ ...emptyWorkoutState(), activeWorkout: session }),
    );
    await act(async () => {
      view = create(<App />);
    });
    await act(async () => {
      view!.root.findByType(Dock).props.onChange('workout');
    });
    await act(async () => {
      await wait(400);
    });
    expect(view!.root.findByType(Workout).props.session.restEndsAt).toBe(
      session.restEndsAt,
    );
    await act(async () => {
      view!.root.findByType(Dock).props.onChange('home');
    });
    await act(async () => {
      await wait(600);
    });
    expect(view!.root.findAllByType(Workout)).toHaveLength(0);
    jest.mocked(notificationAsync).mockClear();
    // Keep the real App navigation/observers and advance only the wall clock.
    // Slow CI bootstrap cannot accidentally expire the rest before navigation.
    clock.mockReturnValue(session.restEndsAt + 1);
    await act(async () => {
      await wait(1200);
    });
    expect(notificationAsync).toHaveBeenCalledTimes(1);
    await act(async () => {
      view!.root.findByType(Dock).props.onChange('workout');
    });
    await act(async () => {
      await wait(600);
    });
    expect(notificationAsync).toHaveBeenCalledTimes(1);
    expect(
      JSON.parse((await AsyncStorage.getItem(STATE_KEY))!).activeWorkout
        .restEndsAt,
    ).toBe(session.restEndsAt);
  } finally {
    if (view) await act(async () => view!.unmount());
    AppState.currentState = old;
    clock.mockRestore();
  }
}, 30_000);
