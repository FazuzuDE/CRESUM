import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import { spacing, typography } from '@/lib/theme';
import { restSecondsForExercise } from '@/lib/workout-engine';
import type { SetType, WorkoutSession } from '@/lib/workout-model';
import { duration } from '@/lib/workout-time';
import { AppButton } from './AppButton';
import { ContentScrollView } from './ContentScrollView';
import { GlassDialog } from './GlassDialog';
import { DirectionalIcon, LocalizedText as Text } from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { parseOptionalRest, RestSecondsInput } from './RestSecondsInput';
import { AppPicker } from './AppPicker';
import { RawWordmark, useRawFace } from './RawPerformance';
import { createThemedStyles, useAppColors } from './AppThemeProvider';

const pointerMode = { enabled: 'auto', disabled: 'none' } as const;
const times = Array.from({ length: 3600 / 15 + 1 }, (_, i) => i * 15);
const timeLabels = times.map((n) => duration(n * 1000));

// Preserve exact typed or inherited values as a stop throughout this edit.
function restOptions(seconds: number) {
  if (seconds % 15 === 0)
    return { initial: seconds, values: times, labels: timeLabels };
  const values = [...times];
  values.splice(Math.ceil(seconds / 15), 0, seconds);
  return {
    initial: seconds,
    values,
    labels: values.map((n) => duration(n * 1000)),
  };
}

export function RawSetRestControls({
  session,
  busy,
  update,
  preference,
  showDuration,
  compactType,
}: {
  session: WorkoutSession;
  busy: boolean;
  update: (transform: (current: WorkoutSession) => WorkoutSession) => void;
  preference?: number;
  showDuration?: boolean;
  compactType?: SetType;
}) {
  const { t, locale } = useLocalization();
  const s = useStyles();
  const colors = useAppColors();
  const face = useRawFace(true);
  const [moving, setMoving] = useState(false);
  const exercise = session.exercises[session.currentExerciseIndex];
  const [draft, setDraft] = useState<{
    type: SetType;
    original?: number;
    value: string;
    manual: boolean;
    options: ReturnType<typeof restOptions>;
  }>();
  const labels = {
    warmup: t('workout.warmupRest'),
    working: t('workout.workingRest'),
  };
  const display = (value: number) => formatEntryNumber(locale, String(value));
  const row = (type: SetType) => {
    const original = session.setTypeRestSeconds?.[type];
    const fallback = restSecondsForExercise(
      session,
      exercise,
      preference,
      type,
    );
    const effectiveRest =
      original ??
      (showDuration && type === 'warmup'
        ? session.setTypeRestSeconds?.working
        : undefined) ??
      fallback;
    const open = () =>
      setDraft({
        type,
        original,
        manual: false,
        options: restOptions(effectiveRest),
        value: original === undefined ? '' : display(original),
      });
    if (compactType)
      return (
        <Pressable
          style={{
            flex: 1,
            minHeight: 44,
            flexDirection: 'row',
            gap: 6,
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
          accessibilityRole="button"
          disabled={busy}
          onPress={open}
          accessibilityLabel={labels[type]}
        >
          <DirectionalIcon
            name="time-outline"
            size={18}
            color={colors.primary}
          />
          <Text
            style={{ color: colors.textPrimary, fontSize: 14, flexShrink: 1 }}
          >
            {t('workout.hiitRest')}{' '}
            <Text style={{ fontWeight: '700' }}>
              {duration(effectiveRest * 1000)}
            </Text>
          </Text>
        </Pressable>
      );
    return (
      <AppButton
        title={
          showDuration
            ? [
                t('workout.hiitRest'),
                type === 'warmup' ? t('setPlan.warm') : t('setPlan.work'),
              ].join(' · ')
            : labels[type]
        }
        presentation="settings"
        icon="timer-outline"
        value={
          showDuration
            ? duration(effectiveRest * 1000)
            : original === undefined
              ? '—'
              : formatNumber(locale, original)
        }
        disabled={busy}
        onPress={open}
      />
    );
  };
  const close = () => {
    if (!busy) {
      setMoving(false);
      setDraft(undefined);
    }
  };
  const seconds = parseOptionalRest(draft?.value ?? '');
  const effective = seconds ?? draft?.options.initial ?? 0;
  const stale =
    draft && session.setTypeRestSeconds?.[draft.type] !== draft.original;
  const disabled = busy || moving || seconds === null || !!stale;
  const save = () => {
    if (!draft || disabled || seconds === null) return;
    const { type, original } = draft;
    if (original !== seconds) {
      update((current) => {
        if (
          current.id !== session.id ||
          current.finishedAt !== undefined ||
          current.exercises[current.currentExerciseIndex]?.id !== exercise.id ||
          current.setTypeRestSeconds?.[type] !== original
        )
          return current;
        const values = { ...current.setTypeRestSeconds };
        if (seconds === undefined) delete values[type];
        else values[type] = seconds;
        const next = { ...current };
        if (values.warmup === undefined && values.working === undefined)
          delete next.setTypeRestSeconds;
        else next.setTypeRestSeconds = values;
        return next;
      });
    }
    close();
  };
  const actions = (
    <View style={s.actions}>
      <AppButton
        paired
        title={t('stack.save')}
        disabled={disabled}
        onPress={save}
      />
      <AppButton
        paired
        title={t('common.cancel')}
        secondary
        disabled={busy}
        onPress={close}
      />
    </View>
  );
  return (
    <>
      {!compactType && exercise.sets.some((set) => set.type === 'warmup')
        ? row('warmup')
        : null}
      {row(compactType ?? 'working')}
      {draft ? (
        <GlassDialog onClose={close} avoidKeyboard>
          {draft.manual ? (
            <ContentScrollView
              style={{ flexGrow: 0, flexShrink: 1 }}
              contentContainerStyle={{ gap: spacing.sm }}
              keyboardShouldPersistTaps="handled"
            >
              <RestSecondsInput
                autoFocus
                label={labels[draft.type]}
                value={draft.value}
                onChange={(value) => setDraft({ ...draft, value })}
                disabled={busy}
              />
              {actions}
            </ContentScrollView>
          ) : (
            <>
              <View style={s.brand}>
                <RawWordmark />
              </View>
              <Text accessibilityRole="header" style={[s.title, face]}>
                {labels[draft.type]}
              </Text>
              <View
                style={s.wheel}
                pointerEvents={
                  busy ? pointerMode.disabled : pointerMode.enabled
                }
              >
                <AppPicker
                  flexible
                  emphasized
                  // Web's virtualized list can paint the selected row before
                  // the preceding duration. Mount the bounded list at its offset.
                  inline={Platform.OS === 'web'}
                  columns={[draft.options.labels]}
                  selected={[draft.options.values.indexOf(effective)]}
                  labels={[labels[draft.type]]}
                  onInteractionChange={setMoving}
                  onChange={(_, index) => {
                    const value = display(draft.options.values[index]);
                    setDraft((current) =>
                      current && !current.manual
                        ? { ...current, value }
                        : current,
                    );
                  }}
                />
              </View>
              <Pressable
                testID="rest-manual-entry"
                accessibilityRole="button"
                accessibilityLabel={t('workout.changeRest', {
                  seconds: formatNumber(locale, effective),
                })}
                disabled={busy || moving}
                onPress={() => setDraft({ ...draft, manual: true })}
                style={s.manual}
              >
                <DirectionalIcon
                  accessible={false}
                  name="pencil-outline"
                  size={22}
                  color={colors.textSecondary}
                />
                <Text style={s.seconds}>
                  {formatNumber(locale, effective, {
                    style: 'unit',
                    unit: 'second',
                    unitDisplay: 'long',
                    useGrouping: false,
                  })}
                </Text>
              </Pressable>
              {actions}
            </>
          )}
        </GlassDialog>
      ) : null}
    </>
  );
}

const useStyles = createThemedStyles((colors) => ({
  brand: { alignItems: 'flex-start' },
  title: {
    ...typography.title3,
    textAlign: 'center',
    color: colors.textPrimary,
    textTransform: 'uppercase',
  },
  wheel: {
    height: (typography.statistic.lineHeight + spacing.sm) * 3,
    flexShrink: 1,
    marginHorizontal: spacing.lg,
  },
  manual: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 48,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderColor: colors.separator,
  },
  seconds: { ...typography.title3, flexShrink: 1, color: colors.textSecondary },
  actions: { flexDirection: 'row', gap: spacing.sm },
}));
