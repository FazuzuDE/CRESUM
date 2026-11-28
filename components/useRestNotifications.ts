import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import {
  REST_NOTIFICATION_PREFIX,
  RestNotifications,
  type RestDeadline,
} from '@/lib/rest-notifications';

const channel = 'workout-rest';
type Notifications = typeof import('expo-notifications');
let loading: Promise<Notifications> | undefined;
let scheduler: RestNotifications | undefined;

function getNativeNotifications() {
  loading ??= import('expo-notifications').then((api) => {
    api.setNotificationHandler({
      handleNotification: async ({ request }) => {
        const show = !request.identifier.startsWith(REST_NOTIFICATION_PREFIX);
        return {
          shouldShowBanner: show,
          shouldShowList: show,
          shouldPlaySound: show,
          shouldSetBadge: show,
        };
      },
    });
    scheduler = new RestNotifications({
      list: async () =>
        (await api.getAllScheduledNotificationsAsync()).map(
          ({ identifier, content }) => ({ identifier, title: content.title }),
        ),
      cancel: api.cancelScheduledNotificationAsync,
      schedule: async (identifier, deadline, title) => {
        await api.scheduleNotificationAsync({
          identifier,
          content: { title, sound: 'default' },
          trigger: {
            type: api.SchedulableTriggerInputTypes.DATE,
            date: deadline,
            ...(Platform.OS === 'android' ? { channelId: channel } : {}),
          },
        });
      },
    });
    return api;
  });
  return loading;
}

export function useRestNotifications(title: string, channelName: string) {
  const supported = Platform.OS === 'ios' || Platform.OS === 'android';
  const [canEnable, setCanEnable] = useState(false);
  const state = useRef({
    rest: undefined as RestDeadline | null | undefined,
    title,
    channelName,
    granted: undefined as boolean | undefined,
    querying: false,
  });
  const sync = useCallback(() => {
    const { rest, title, granted } = state.current;
    if (rest !== undefined && granted !== undefined)
      void scheduler?.reconcile(rest, title, granted);
  }, []);
  const refresh = useCallback(
    async (request = false) => {
      if (!supported || state.current.querying) return;
      state.current.querying = true;
      try {
        const api = await getNativeNotifications();
        if (Platform.OS === 'android')
          await api.setNotificationChannelAsync(channel, {
            name: state.current.channelName,
            importance: api.AndroidImportance.DEFAULT,
            sound: 'default',
          });
        const value = request
          ? await api.requestPermissionsAsync({
              ios: { allowAlert: true, allowSound: true },
            })
          : await api.getPermissionsAsync();
        const allowed =
          value.granted ||
          value.ios?.status === api.IosAuthorizationStatus.PROVISIONAL ||
          value.ios?.status === api.IosAuthorizationStatus.EPHEMERAL;
        state.current.granted = allowed;
        sync();
        return !allowed && value.canAskAgain;
      } catch {
        return false;
      } finally {
        state.current.querying = false;
      }
    },
    [supported, sync],
  );

  const updatePermission = useCallback(
    (request = false) => {
      void refresh(request).then((offer) => {
        if (offer !== undefined) setCanEnable(offer);
      });
    },
    [refresh],
  );

  useEffect(() => {
    state.current.title = title;
    state.current.channelName = channelName;
    if (state.current.granted !== undefined) updatePermission();
  }, [title, channelName, updatePermission]);

  useEffect(() => {
    if (!supported) return;
    updatePermission();
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') updatePermission();
    });
    return () => subscription.remove();
  }, [updatePermission, supported]);

  const onCommitted = useCallback(
    (session: RestDeadline | null) => {
      const previous = state.current.rest;
      const rest =
        session?.restEndsAt === undefined
          ? null
          : { id: session.id, restEndsAt: session.restEndsAt };
      if (
        previous !== undefined &&
        previous?.id === rest?.id &&
        previous?.restEndsAt === rest?.restEndsAt
      )
        return;
      state.current.rest = rest;
      sync();
    },
    [sync],
  );
  return {
    onCommitted,
    enable: canEnable ? () => updatePermission(true) : undefined,
  };
}
