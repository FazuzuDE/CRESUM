import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { useRestNotifications } from '../../components/useRestNotifications';
import { loadRestNotifications } from '../load-rest-notifications';
import { renderRestDisplay } from '../rest-display-native';
import { REST_NOTIFICATION_PREFIX } from '../rest-notifications';
import { exerciseLibrary } from '../workout-catalog';
import { startWorkout } from '../workout-engine';

const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);
jest.mock('../load-rest-notifications', () => ({
  loadRestNotifications: jest.fn(),
}));
jest.mock('../rest-display-native', () => ({
  supportsRestDisplay: () => true,
  renderRestDisplay: jest.fn(async () => {}),
}));

it('persists lock-screen display off without disabling OS rest alerts', async () => {
  jest.replaceProperty(Platform, 'OS', 'ios');
  const pref = 'cresum.workoutDisplay';
  const restEndsAt = Date.now() + 120_000;
  const session = {
    ...startWorkout(
      { id: 'plan', name: 'Plan', exerciseIds: ['barbell-bench-press'] },
      exerciseLibrary,
      Date.now(),
    ),
    restEndsAt,
  };
  const id = REST_NOTIFICATION_PREFIX + session.id + '.' + restEndsAt;
  const scheduled = new Map<string, string>([['other', 'Other alert']]);
  const handler = jest.fn();
  const schedule = jest.fn(
    async ({
      identifier,
      content,
    }: {
      identifier: string;
      content: { title: string };
    }) => {
      scheduled.set(identifier, content.title);
      return identifier;
    },
  );
  const cancel = jest.fn(async (identifier: string) => {
    scheduled.delete(identifier);
  });
  jest.mocked(loadRestNotifications).mockResolvedValue({
    setNotificationHandler: handler,
    getPermissionsAsync: async () => ({ granted: true }),
    getAllScheduledNotificationsAsync: async () =>
      Array.from(scheduled, ([identifier, title]) => ({
        identifier,
        content: { title },
      })),
    scheduleNotificationAsync: schedule,
    cancelScheduledNotificationAsync: cancel,
    SchedulableTriggerInputTypes: { DATE: 'date' },
    IosAuthorizationStatus: {},
  } as unknown as Awaited<ReturnType<typeof loadRestNotifications>>);
  let result!: ReturnType<typeof useRestNotifications>;
  const Probe = () => {
    result = useRestNotifications('en', 'kg');
    return null;
  };
  let view: ReturnType<typeof create> | undefined;
  try {
    await AsyncStorage.clear();
    await act(async () => {
      view = create(<Probe />);
    });
    await act(async () => {
      result.onCommitted(session);
    });
    expect(result.display?.enabled).toBe(true);
    expect(renderRestDisplay).toHaveBeenLastCalledWith(
      expect.objectContaining({ sessionId: session.id }),
    );
    expect(scheduled.has(id)).toBe(true);

    await act(async () => {
      await result.display!.select(false);
    });
    expect(await AsyncStorage.getItem(pref)).toBe('off');
    expect(renderRestDisplay).toHaveBeenLastCalledWith(null);
    expect(scheduled.has(id)).toBe(true);

    await act(async () => {
      view?.unmount();
    });
    await act(async () => {
      view = create(<Probe />);
    });
    await act(async () => {
      result.onCommitted(session);
    });
    expect(result.display?.enabled).toBe(false);
    expect(renderRestDisplay).toHaveBeenLastCalledWith(null);
    expect(schedule).toHaveBeenCalledTimes(1);

    const foreground = handler.mock.calls[0][0].handleNotification;
    await expect(
      foreground({ request: { identifier: id } }),
    ).resolves.toMatchObject({
      shouldShowBanner: false,
      shouldPlaySound: false,
    });
    await expect(
      foreground({ request: { identifier: 'other' } }),
    ).resolves.toMatchObject({ shouldShowBanner: true, shouldPlaySound: true });

    await act(async () => {
      result.onCommitted({ ...session, finishedAt: Date.now() });
    });
    expect(cancel).toHaveBeenCalledWith(id);
    expect(Array.from(scheduled.keys())).toEqual(['other']);
    expect(schedule).toHaveBeenCalledTimes(1);
  } finally {
    await act(async () => {
      view?.unmount();
    });
    jest.restoreAllMocks();
  }
});
