import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { AppState, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { AppButton } from './AppButton';
import { createThemedStyles } from './AppThemeProvider';
import { GlassCard } from './GlassCard';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import {
  adjustCardioGoal,
  cardioElapsed,
  cardioIntervalProgress,
  isCardioIntervals,
  startCardioIntervals,
  loadCardioTimers,
  saveCardioTimer,
  type CardioTimer,
} from '@/lib/cardio-timer';
import { formatNumber, normalizeInputDigits } from '@/lib/i18n/format';
import { radius, spacing, typography } from '@/lib/theme';
import { workoutClockParts } from '@/lib/workout-time';
import { newestFirstHistory } from '@/lib/workout-history';
import type { WorkoutSession } from '@/lib/workout-model';

export function CardioCountdown({
  sessionId,
  exerciseId,
  goalSeconds,
  now,
  history,
  manual,
}: {
  sessionId: string;
  exerciseId: CardioTimer['exerciseId'];
  goalSeconds: number;
  now: number;
  history: readonly WorkoutSession[];
  manual?: {
    timer: CardioTimer;
    disabled: boolean;
    onChange: (transform: (timer: CardioTimer) => CardioTimer) => void;
  };
}) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const [programTimer, setTimer] = useState<CardioTimer>();
  const timer = manual?.timer ?? programTimer;
  const isManual = Boolean(manual);
  const [previous, setPrevious] = useState<number>();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const pending = useRef(false);
  const [configuring, setConfiguring] = useState(false);
  const [work, setWork] = useState('30');
  const [rest, setRest] = useState('20');
  const [rounds, setRounds] = useState('8');
  const [cues, setCues] = useState(false);
  const seconds = (draft: string) => {
    const digits = normalizeInputDigits(draft).trim();
    return /^\d+$/.test(digits) ? Number(digits) : NaN;
  };
  const config = {
    workSeconds: seconds(work),
    restSeconds: seconds(rest),
    rounds: seconds(rounds),
    cues,
  };
  const intervals = timer && cardioIntervalProgress(timer, now);
  const phase = intervals?.phase;
  const round = intervals?.round;
  const startedAt = timer?.startedAt;
  const cueEnabled = timer?.intervals?.cues;
  const previousPhase = useRef<
    | {
        phase: typeof phase;
        round: typeof round;
        startedAt: typeof startedAt;
      }
    | undefined
  >(undefined);
  useEffect(() => {
    const previous = previousPhase.current;
    previousPhase.current = { phase, round, startedAt };
    if (
      cueEnabled &&
      phase &&
      startedAt !== undefined &&
      previous?.startedAt === startedAt &&
      (previous.phase !== phase || previous.round !== round) &&
      AppState.currentState === 'active'
    )
      void Haptics.selectionAsync().catch(() => {});
  }, [cueEnabled, phase, round, startedAt]);
  useEffect(() => {
    if (isManual) return;
    let active = true;
    loadCardioTimers(AsyncStorage)
      .then((timers) => {
        const saved = timers.get(sessionId);
        if (active)
          setTimer(
            saved?.exerciseId === exerciseId
              ? saved
              : { exerciseId, goalSeconds, elapsedMs: 0 },
          );
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [sessionId, exerciseId, goalSeconds, isManual]);

  useEffect(() => {
    let active = true;
    loadCardioTimers(AsyncStorage)
      .then((timers) => {
        if (!active) return;
        for (const session of newestFirstHistory(history)) {
          const recorded = session.exercises.find(
            ({ cardio }) =>
              cardio?.exerciseId === exerciseId &&
              !cardio.intervals &&
              cardio.elapsedMs > 0,
          )?.cardio;
          if (recorded) {
            setPrevious(recorded.elapsedMs);
            return;
          }
          const stored = timers.get(session.id);
          if (
            stored?.exerciseId === exerciseId &&
            !stored.intervals &&
            session.finishedAt
          ) {
            const elapsed = cardioElapsed(stored, session.finishedAt);
            if (elapsed > 0) {
              setPrevious(elapsed);
              return;
            }
          }
        }
        setPrevious(undefined);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [history, exerciseId]);

  const apply = async (transform: (timer: CardioTimer) => CardioTimer) => {
    if (manual) {
      if (!manual.disabled) manual.onChange(transform);
      return;
    }
    if (!timer) return;
    if (pending.current) return;
    const next = transform(timer);
    pending.current = true;
    setSaving(true);
    setFailed(false);
    try {
      await saveCardioTimer(AsyncStorage, sessionId, next);
      setTimer(next);
    } catch {
      setFailed(true);
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };
  if (!timer && !failed) return null;
  const elapsedMs = timer ? cardioElapsed(timer, now) : 0;
  const remaining = timer ? Math.ceil(timer.goalSeconds - elapsedMs / 1000) : 0;
  const running = timer?.startedAt !== undefined && remaining > 0;
  const canConfigure =
    !timer?.intervals &&
    timer?.startedAt === undefined &&
    timer?.elapsedMs === 0;
  const disabled = saving || manual?.disabled;
  const showConfig = configuring && canConfigure;
  const phaseRemaining = intervals?.remaining ?? remaining;
  const time = (seconds: number) =>
    workoutClockParts(seconds * 1000)
      .map((value, index, parts) =>
        formatNumber(locale, value, {
          minimumIntegerDigits: index === 0 && parts.length === 2 ? 1 : 2,
          useGrouping: false,
        }),
      )
      .join(':');
  return (
    <GlassCard style={s.card}>
      {failed ? (
        <Text accessibilityRole="alert">{t('error.workoutOperation')}</Text>
      ) : null}
      {timer ? (
        <>
          {intervals ? (
            <>
              <Text style={s.previous}>
                {phase === 'done'
                  ? t('common.done')
                  : phase === 'work'
                    ? t('workout.hiitWork')
                    : t('workout.hiitRest')}
              </Text>
              <Text style={s.previous}>
                {t('workout.hiitProgress', {
                  completed: intervals.completed,
                  total: timer.intervals!.rounds,
                })}
              </Text>
            </>
          ) : null}
          <Text
            style={s.time}
            accessibilityLabel={t('workout.remaining', {
              count: phaseRemaining,
            })}
          >
            {time(phaseRemaining)}
          </Text>
          {!intervals && previous !== undefined ? (
            <Text style={s.previous}>
              {t('workout.cardioPrevious')} ·{' '}
              {time(Math.floor(previous / 1000))}
            </Text>
          ) : null}
          {canConfigure && !showConfig ? (
            <AppButton
              title={t('workout.hiit')}
              secondary
              disabled={disabled}
              onPress={() => setConfiguring(true)}
            />
          ) : null}
          {showConfig ? (
            <View style={s.card}>
              {[
                {
                  label: t('workout.hiitSeconds', {
                    phase: t('workout.hiitWork'),
                  }),
                  value: work,
                  change: setWork,
                },
                {
                  label: t('workout.hiitSeconds', {
                    phase: t('workout.hiitRest'),
                  }),
                  value: rest,
                  change: setRest,
                },
                {
                  label: t('workout.hiitRounds'),
                  value: rounds,
                  change: setRounds,
                },
              ].map(({ label, value, change }) => (
                <View key={label} style={s.card}>
                  <Text style={s.previous}>{label}</Text>
                  <TextInput
                    value={value}
                    onChangeText={change}
                    maxLength={4}
                    keyboardType="number-pad"
                    accessibilityLabel={label}
                    editable={!disabled}
                    style={s.input}
                  />
                </View>
              ))}
              <AppButton
                title={t('workout.hiitCues')}
                presentation="choice"
                checked={cues}
                disabled={disabled}
                onPress={() => setCues(!cues)}
              />
              <AppButton
                title={t('workout.cardioStart')}
                disabled={disabled || !isCardioIntervals(config)}
                onPress={() =>
                  void apply((current) =>
                    startCardioIntervals(current, config, Date.now()),
                  )
                }
              />
              <AppButton
                title={t('common.cancel')}
                secondary
                disabled={disabled}
                onPress={() => setConfiguring(false)}
              />
            </View>
          ) : (
            <AppButton
              title={t(
                running
                  ? 'workout.cardioPause'
                  : elapsedMs > 0
                    ? 'workout.cardioResume'
                    : 'workout.cardioStart',
              )}
              disabled={saving || manual?.disabled || remaining === 0}
              onPress={() => {
                const pressedAt = Date.now();
                void apply((current) => {
                  const elapsedMs = cardioElapsed(current, pressedAt);
                  if (elapsedMs >= current.goalSeconds * 1000) return current;
                  return {
                    ...current,
                    elapsedMs,
                    startedAt:
                      current.startedAt === undefined ? pressedAt : undefined,
                  };
                });
              }}
            />
          )}
          {!intervals && !showConfig ? (
            <View style={s.actions}>
              {([-15, 15] as const).map((step) => (
                <View key={step} style={s.action}>
                  <AppButton
                    title={t(step < 0 ? 'workout.minus15' : 'workout.plus15')}
                    secondary
                    disabled={saving || manual?.disabled}
                    onPress={() =>
                      void apply((current) =>
                        adjustCardioGoal(current, step, Date.now()),
                      )
                    }
                  />
                </View>
              ))}
            </View>
          ) : null}
        </>
      ) : null}
    </GlassCard>
  );
}
const useStyles = createThemedStyles((colors) => ({
  card: { gap: spacing.sm },
  time: {
    ...typography.title2,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  previous: { ...typography.footnote, color: colors.textSecondary },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    borderColor: colors.separator,
    borderWidth: 1,
    borderRadius: radius.md,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
  },
}));
