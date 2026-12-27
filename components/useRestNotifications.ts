import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { loadRestNotifications } from '@/lib/load-rest-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { workoutExerciseLabel } from '@/lib/i18n/catalog';
import { createTranslator } from '@/lib/i18n/engine';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import type { AppLocale } from '@/lib/i18n/registry';
import { RestDisplay, type WorkoutDisplayContent } from '@/lib/rest-display';
import {
  renderRestDisplay,
  supportsRestDisplay,
} from '@/lib/rest-display-native';
import {
  REST_NOTIFICATION_PREFIX,
  RestNotifications,
} from '@/lib/rest-notifications';
import { isSetComplete, type WorkoutSession } from '@/lib/workout-model';
import { setNumberInGroup } from '@/lib/exercise-groups';
import { readSetNumbers } from '@/lib/workout-set-extensions';
import { displayWeight, type WeightUnit } from '@/lib/weight-units';
import { restDisplayUrl } from '@/lib/workout-display-links';
import { RestExpiryFeedback } from '@/lib/rest-expiry-feedback';
import { successHaptic } from '@/lib/workout-feedback';

const channel = 'workout-rest';
const displayPreference = 'cresum.workoutDisplay';
type Notifications = typeof import('expo-notifications');
let loading: Promise<Notifications> | undefined;
let scheduler: RestNotifications | undefined;

function getNativeNotifications() {
  loading ??= loadRestNotifications().then((api) => {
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

function workoutDisplay(
  session: WorkoutSession,
  locale: AppLocale,
  unit: WeightUnit,
): WorkoutDisplayContent {
  const t = createTranslator(locale, undefined, unit);
  const { id, startedAt, restEndsAt, currentExerciseIndex } = session;
  const current = session.exercises[currentExerciseIndex];
  const exercise = current
    ? Array.from(workoutExerciseLabel(locale, current)).slice(0, 120).join('')
    : undefined;
  const index = current?.sets.findIndex((set) => !isSetComplete(set)) ?? -1;
  const pending = current?.sets[index];
  let set: string | undefined;
  if (pending && !current?.cardio) {
    set = t('entry.title', {
      index: formatNumber(
        locale,
        setNumberInGroup(session, currentExerciseIndex, index),
      ),
    });
    if (readSetNumbers(pending)) {
      const weight = formatEntryNumber(
        locale,
        displayWeight(pending.weight, unit),
      );
      const reps = formatEntryNumber(locale, pending.reps);
      const summary =
        pending.otherSideReps === undefined
          ? t('entry.singleSummary', { weight, reps })
          : t('entry.bilateralSummary', {
              weight,
              reps,
              other: formatEntryNumber(locale, pending.otherSideReps),
            });
      set = [set, summary].join(' · ');
    }
  }
  return {
    sessionId: id,
    startedAt,
    title: t('nav.workout'),
    exercise,
    set,
    rest:
      restEndsAt === undefined || restEndsAt <= Date.now()
        ? undefined
        : {
            deadline: restEndsAt,
            title: t('workout.restActive'),
            nextExercise:
              exercise && (pending || current?.cardio)
                ? [t('workout.nextExercise'), exercise].join(' · ')
                : undefined,
            extendLabel: t('workout.liveExtendRest'),
            skipLabel: t('workout.skipRest'),
            extendUrl: restDisplayUrl('extend', id, restEndsAt),
            skipUrl: restDisplayUrl('skip', id, restEndsAt),
          },
  };
}

export function useRestNotifications(locale: AppLocale, unit: WeightUnit) {
  const supported = Platform.OS === 'ios' || Platform.OS === 'android';
  const nativeDisplay = supported && supportsRestDisplay();
  const [canEnable, setCanEnable] = useState(false);
  const [expiryFeedback] = useState(
    () => new RestExpiryFeedback(successHaptic),
  );
  const [display] = useState(() => new RestDisplay(renderRestDisplay));
  const [enabled, setEnabled] = useState<boolean>();
  const [saving, setSaving] = useState(false);
  const [displayError, setDisplayError] = useState(false);
  const preferenceWrite = useRef(false);
  const state = useRef({
    session: undefined as WorkoutSession | null | undefined,
    displayKey: undefined as string | undefined,
    enabled: undefined as boolean | undefined,
    locale,
    unit,
    granted: undefined as boolean | undefined,
    querying: false,
  });
  const sync = useCallback(
    (refresh = true) => {
      const snapshot = state.current;
      const { session, granted, locale, unit, enabled } = snapshot;
      if (session === undefined || granted === undefined) return;
      if (refresh) {
        const title = createTranslator(
          locale,
          undefined,
          unit,
        )('workout.restDone');
        void scheduler?.reconcile(session, title, granted);
      }
      if (!nativeDisplay || enabled === undefined) return;
      const content =
        granted && enabled && session && session.finishedAt === undefined
          ? workoutDisplay(session, locale, unit)
          : null;
      const key = JSON.stringify(content);
      if (refresh || key !== snapshot.displayKey) {
        snapshot.displayKey = key;
        void display.reconcile(content);
      }
    },
    [display, nativeDisplay],
  );
  const refresh = useCallback(
    async (request = false) => {
      if (!supported || state.current.querying) return;
      state.current.querying = true;
      try {
        const api = await getNativeNotifications();
        if (Platform.OS === 'android')
          await api.setNotificationChannelAsync(channel, {
            name: createTranslator(state.current.locale)('workout.restDone'),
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
    if (!nativeDisplay) return;
    let active = true;
    void AsyncStorage.getItem(displayPreference).then(
      (saved) => {
        if (active) setEnabled(saved !== 'off');
      },
      () => {
        if (active) {
          setEnabled(false);
          setDisplayError(true);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [nativeDisplay]);

  const setDisplayEnabled = useCallback(async (next: boolean) => {
    if (preferenceWrite.current) return;
    preferenceWrite.current = true;
    setSaving(true);
    setDisplayError(false);
    try {
      await AsyncStorage.setItem(displayPreference, next ? 'on' : 'off');
      setEnabled(next);
    } catch {
      setDisplayError(true);
    } finally {
      preferenceWrite.current = false;
      setSaving(false);
    }
  }, []);

  useEffect(() => {
    state.current.locale = locale;
    state.current.unit = unit;
    state.current.enabled = enabled;
    sync();
  }, [enabled, locale, unit, sync]);

  useEffect(() => {
    expiryFeedback.setForeground(
      AppState.currentState == null || AppState.currentState === 'active',
    );
    const subscription = AppState.addEventListener('change', (next) => {
      expiryFeedback.setForeground(next === 'active');
    });
    return () => {
      subscription.remove();
      expiryFeedback.setForeground(false);
    };
  }, [expiryFeedback]);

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
      expiryFeedback.observe(session);
      const previous = state.current.session;
      state.current.session = session;
      sync(
        previous === undefined ||
          previous?.id !== session?.id ||
          previous?.finishedAt !== session?.finishedAt ||
          previous?.restEndsAt !== session?.restEndsAt,
      );
    },
    [expiryFeedback, sync],
  );
  return {
    onCommitted,
    enable: canEnable ? () => updatePermission(true) : undefined,
    display: nativeDisplay
      ? { enabled, saving, error: displayError, select: setDisplayEnabled }
      : undefined,
  };
}
