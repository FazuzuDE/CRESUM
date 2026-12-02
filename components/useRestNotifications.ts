import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { workoutExerciseLabel } from '@/lib/i18n/catalog';
import type { AppLocale } from '@/lib/i18n/registry';
import { RestDisplay } from '@/lib/rest-display';
import { renderRestDisplay } from '@/lib/rest-display-native';
import {
  REST_NOTIFICATION_PREFIX,
  RestNotifications,
  type RestDeadline,
} from '@/lib/rest-notifications';
import {
  isSetComplete,
  type WorkoutExercise,
  type WorkoutSession,
} from '@/lib/workout-model';

const channel = 'workout-rest';
type Notifications = typeof import('expo-notifications');
type ActiveRest = RestDeadline & {
  exercise?: Pick<WorkoutExercise, 'libraryId' | 'name'>;
};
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

export function useRestNotifications(
  title: string,
  displayTitle: string,
  nextExerciseLabel: string,
  locale: AppLocale,
) {
  const supported = Platform.OS === 'ios' || Platform.OS === 'android';
  const [canEnable, setCanEnable] = useState(false);
  const [display] = useState(() => new RestDisplay(renderRestDisplay));
  const state = useRef({
    rest: undefined as ActiveRest | null | undefined,
    title,
    displayTitle,
    nextExerciseLabel,
    locale,
    granted: undefined as boolean | undefined,
    querying: false,
  });
  const sync = useCallback(() => {
    const { rest, title, displayTitle, granted, nextExerciseLabel, locale } =
      state.current;
    if (rest === undefined || granted === undefined) return;
    void scheduler?.reconcile(rest, title, granted);

    const deadline = rest?.restEndsAt;
    const exercise = rest?.exercise;
    void display.reconcile(
      granted && deadline !== undefined
        ? {
            deadline,
            title: displayTitle,
            nextExercise: exercise
              ? [
                  nextExerciseLabel,
                  Array.from(workoutExerciseLabel(locale, exercise))
                    .slice(0, 120)
                    .join(''),
                ].join(' · ')
              : undefined,
          }
        : null,
    );
  }, [display]);
  const refresh = useCallback(
    async (request = false) => {
      if (!supported || state.current.querying) return;
      state.current.querying = true;
      try {
        const api = await getNativeNotifications();
        if (Platform.OS === 'android')
          await api.setNotificationChannelAsync(channel, {
            name: state.current.title,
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
    state.current.displayTitle = displayTitle;
    state.current.nextExerciseLabel = nextExerciseLabel;
    state.current.locale = locale;
    if (state.current.granted !== undefined) updatePermission();
  }, [title, displayTitle, nextExerciseLabel, locale, updatePermission]);

  useEffect(() => {
    if (!supported) return;
    updatePermission();
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') updatePermission();
    });
    return () => {
      subscription.remove();
      display.dispose();
    };
  }, [updatePermission, supported, display]);

  const onCommitted = useCallback(
    (session: WorkoutSession | null) => {
      const previous = state.current.rest;
      const current = session?.exercises[session.currentExerciseIndex];
      const exercise = current?.sets.some((set) => !isSetComplete(set))
        ? current
        : undefined;
      const rest =
        session?.restEndsAt === undefined
          ? null
          : { id: session.id, restEndsAt: session.restEndsAt, exercise };
      if (
        previous !== undefined &&
        previous?.id === rest?.id &&
        previous?.restEndsAt === rest?.restEndsAt &&
        previous?.exercise?.libraryId === rest?.exercise?.libraryId &&
        previous?.exercise?.name === rest?.exercise?.name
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
