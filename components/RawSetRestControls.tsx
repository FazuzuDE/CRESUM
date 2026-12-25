import { useState } from 'react';
import { View } from 'react-native';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import { spacing } from '@/lib/theme';
import { restSecondsForExercise } from '@/lib/workout-engine';
import type { SetType, WorkoutSession } from '@/lib/workout-model';
import { duration } from '@/lib/workout-time';
import { AppButton } from './AppButton';
import { ContentScrollView } from './ContentScrollView';
import { GlassDialog } from './GlassDialog';
import { LocalizedText as Text } from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { parseOptionalRest, RestSecondsInput } from './RestSecondsInput';
import { useWorkoutStyles } from './workout-styles';

const QUICK_MAX = 900;

export function RawSetRestControls({
  session,
  busy,
  update,
  preference,
}: {
  session: WorkoutSession;
  busy: boolean;
  update: (transform: (current: WorkoutSession) => WorkoutSession) => void;
  preference?: number;
}) {
  const { t, locale } = useLocalization();
  const s = useWorkoutStyles();
  const exercise = session.exercises[session.currentExerciseIndex];
  const [draft, setDraft] = useState<{
    type: SetType;
    original?: number;
    value: string;
  }>();
  const labels = {
    warmup: t('workout.warmupRest'),
    working: t('workout.workingRest'),
  };
  const display = (value: number) => formatEntryNumber(locale, String(value));
  const row = (type: SetType) => {
    const original = session.setTypeRestSeconds?.[type];
    return (
      <AppButton
        title={labels[type]}
        presentation="settings"
        icon="timer-outline"
        value={original === undefined ? '—' : formatNumber(locale, original)}
        disabled={busy}
        onPress={() =>
          setDraft({
            type,
            original,
            value: original === undefined ? '' : display(original),
          })
        }
      />
    );
  };
  const close = () => {
    if (!busy) setDraft(undefined);
  };
  const seconds = parseOptionalRest(draft?.value ?? '');
  const effective =
    seconds ?? restSecondsForExercise(session, exercise, preference);
  const stale =
    draft && session.setTypeRestSeconds?.[draft.type] !== draft.original;
  const disabled = busy || seconds === null || !!stale;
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
  return (
    <>
      {exercise.sets.some((set) => set.type === 'warmup')
        ? row('warmup')
        : null}
      {row('working')}
      {draft ? (
        <GlassDialog onClose={close} avoidKeyboard>
          <ContentScrollView
            style={{ flexGrow: 0, flexShrink: 1 }}
            contentContainerStyle={{ gap: spacing.sm }}
            keyboardShouldPersistTaps="handled"
          >
            <Text
              style={[s.timer, { textAlign: 'center' }]}
              accessibilityLiveRegion="polite"
            >
              {seconds === null ? '—' : duration(effective * 1000)}
            </Text>
            <View style={s.restHeading}>
              <AppButton
                title={t('workout.minus15')}
                secondary
                disabled={disabled || effective <= 0}
                onPress={() =>
                  setDraft({
                    ...draft,
                    value: display(Math.max(0, effective - 15)),
                  })
                }
              />
              <AppButton
                title={t('workout.plus15')}
                secondary
                disabled={disabled || effective >= QUICK_MAX}
                onPress={() =>
                  setDraft({
                    ...draft,
                    value: display(Math.min(QUICK_MAX, effective + 15)),
                  })
                }
              />
            </View>
            <RestSecondsInput
              label={labels[draft.type]}
              value={draft.value}
              onChange={(value) => setDraft({ ...draft, value })}
              disabled={busy}
            />
            <AppButton
              title={t('stack.save')}
              disabled={disabled}
              onPress={save}
            />
            <AppButton
              title={t('common.cancel')}
              secondary
              disabled={busy}
              onPress={close}
            />
          </ContentScrollView>
        </GlassDialog>
      ) : null}
    </>
  );
}
