import { useState } from 'react';
import { Keyboard, View } from 'react-native';
import { createThemedStyles } from './AppThemeProvider';
import { AppButton } from './AppButton';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import { catalogLabel } from '@/lib/i18n/catalog';
import {
  formatDate,
  formatEntryNumber,
  normalizeDecimalInput,
} from '@/lib/i18n/format';
import { radius, spacing, typography } from '@/lib/theme';
import { storedWeight } from '@/lib/weight-units';
import type { ProgramAssignment } from '@/lib/training-programs/assignment';
import type { ProgramExerciseOrder } from '@/lib/training-programs/exercise-order';
import {
  deloadTargets,
  deloadWeekFor,
  isDeloadChange,
  type DeloadWeek,
} from '@/lib/training-programs/deload';
import {
  addCalendarDays,
  projectProgramWeek,
  templateForProgramSlot,
} from '@/lib/training-programs/schedule';
import type { WorkoutSession, WorkoutTemplate } from '@/lib/workout-model';

interface Props {
  assignment: ProgramAssignment;
  exerciseOrders?: readonly ProgramExerciseOrder[];
  history: readonly WorkoutSession[];
  activeWorkout: WorkoutSession | null;
  templates: WorkoutTemplate[];
  today: string;
  plans?: readonly DeloadWeek[];
  busy: boolean;
  onSave: (plan: DeloadWeek) => Promise<boolean>;
}

export function DeloadWeekEditor(props: Props) {
  const { t } = useLocalization();
  const [date, setDate] = useState<string>();
  if (!date)
    return (
      <AppButton
        title={t('deload.title')}
        secondary
        presentation="settings"
        icon="fitness-outline"
        onPress={() => setDate(props.today)}
      />
    );
  return (
    <DeloadWeekForm
      key={date}
      {...props}
      date={date}
      changeWeek={(offset) => {
        const week = projectProgramWeek(props.assignment, props.history, date);
        setDate(addCalendarDays(week.days[0].date, offset * 7));
      }}
      close={() => setDate(undefined)}
    />
  );
}

function DeloadWeekForm({
  assignment,
  exerciseOrders,
  history,
  activeWorkout,
  templates,
  plans,
  today,
  date,
  busy,
  onSave,
  changeWeek,
  close,
}: Props & {
  date: string;
  changeWeek: (offset: number) => void;
  close: () => void;
}) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { unit, label, entry } = useWeightUnits();
  const week = projectProgramWeek(assignment, history, date);
  const current = projectProgramWeek(assignment, history, today);
  const existing = deloadWeekFor(plans, assignment.id, week.weekIndex);
  const active = activeWorkout?.programSlot;
  const editableSlots = week.slots.filter(
    (slot) =>
      slot.date >= today &&
      !slot.completedWorkoutIds.length &&
      !(active?.assignmentId === assignment.id && active.date === slot.date),
  );
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [error, setError] = useState(false);
  const [clearing, setClearing] = useState(false);
  const dateLabel = (value: string) =>
    formatDate(locale, new Date(`${value}T12:00:00`).getTime());

  const sessions = editableSlots.map((slot) => {
    const saved = existing?.sessions.find(
      (session) => session.slotIndex === slot.context.slotIndex,
    );
    let targets: ReturnType<typeof deloadTargets> | undefined;
    try {
      targets = deloadTargets(
        templateForProgramSlot(assignment, templates, slot, exerciseOrders),
      );
    } catch {
      return { slot, rows: [], changes: [], conflict: true };
    }
    const matches =
      saved?.date === slot.date && saved.templateId === slot.templateId;
    const key = (exerciseId: string, field: string) =>
      `${slot.context.slotIndex}:${exerciseId}:${field}`;
    const matchesTarget = (
      item: (typeof targets)[number],
      target: (typeof targets)[number],
    ) =>
      item.exerciseId === target.exerciseId &&
      item.baselineSets === target.baselineSets &&
      item.baselineWeight === target.baselineWeight;
    const conflict = Boolean(
      saved &&
      (!matches ||
        saved.changes.some(
          (item) => !targets.some((target) => matchesTarget(item, target)),
        )),
    );
    const rows = targets.map((target) => {
      const previous = matches
        ? saved?.changes.find((item) => matchesTarget(item, target))
        : undefined;
      const setsKey = key(target.exerciseId, 'sets');
      const weightKey = key(target.exerciseId, `weight:${unit}`);
      const sets =
        inputs[setsKey] ??
        (previous?.sets === undefined
          ? ''
          : formatEntryNumber(locale, String(previous.sets)));
      const weight =
        inputs[weightKey] ??
        (previous?.weight === undefined ? '' : entry(previous.weight));
      const enteredSets = normalizeDecimalInput(sets);
      const enteredWeight = normalizeDecimalInput(weight);
      const changed = Boolean(sets.trim() || weight.trim());
      const change = {
        ...target,
        ...(sets.trim()
          ? {
              sets:
                enteredSets && /^\d+$/.test(enteredSets)
                  ? Number(enteredSets)
                  : NaN,
            }
          : {}),
        ...(weight.trim()
          ? {
              weight:
                enteredWeight === null
                  ? ''
                  : inputs[weightKey] === undefined &&
                      previous?.weight !== undefined
                    ? previous.weight
                    : storedWeight(enteredWeight, unit),
            }
          : {}),
      };
      const accepted = isDeloadChange(change);
      return {
        target,
        sets,
        weight,
        setsKey,
        weightKey,
        change: accepted ? change : undefined,
        valid: !changed || accepted,
      };
    });
    return {
      slot,
      rows,
      changes: rows.flatMap(({ change }) => (change ? [change] : [])),
      conflict,
    };
  });
  const visibleSessions = sessions.filter(({ rows }) => rows.length);
  const conflicts = sessions.some(({ conflict }) => conflict);
  const valid = visibleSessions.every(({ rows }) =>
    rows.every((row) => row.valid),
  );

  const changes = sessions.flatMap(({ slot, changes }) =>
    changes.length
      ? [
          {
            slotIndex: slot.context.slotIndex,
            date: slot.date,
            templateId: slot.templateId,
            changes,
          },
        ]
      : [],
  );
  const retained =
    existing?.sessions.filter(
      (session) =>
        !editableSlots.some(
          (slot) => slot.context.slotIndex === session.slotIndex,
        ),
    ) ?? [];
  const update = (key: string, value: string) => {
    setError(false);
    setClearing(false);
    setInputs((previous) => ({ ...previous, [key]: value }));
  };
  const save = async (remove = false) => {
    Keyboard.dismiss();
    const saved = await onSave({
      assignmentId: assignment.id,
      weekIndex: week.weekIndex,
      sessions: remove ? [] : [...retained, ...changes],
    });
    if (saved) close();
    else setError(true);
  };
  const first = week.days[0].date;
  const last = week.days[week.days.length - 1].date;
  const setsLabel = t('deload.sets');
  const weightLabel = `${t('deload.load')} · ${label}`;
  return (
    <View style={s.form}>
      <Text accessibilityRole="header" style={s.heading}>
        {t('deload.title')}
      </Text>
      <Text style={s.body}>{t('deload.reason')}</Text>
      <Text style={s.heading}>
        {dateLabel(first)} – {dateLabel(last)}
      </Text>
      <AppButton
        secondary
        disabled={busy || week.weekIndex <= current.weekIndex}
        title={t('deload.previous')}
        onPress={() => changeWeek(-1)}
      />
      <AppButton
        secondary
        disabled={busy}
        title={t('deload.next')}
        onPress={() => changeWeek(1)}
      />
      {conflicts ? (
        <Text accessibilityRole="alert" style={s.body}>
          {t('deload.conflict')}
        </Text>
      ) : null}
      {!visibleSessions.length ? (
        <Text style={s.body}>{t('deload.empty')}</Text>
      ) : null}
      {visibleSessions.map(({ slot, rows }) => (
        <View key={slot.date} style={s.form}>
          <Text style={s.heading}>{dateLabel(slot.date)}</Text>
          {rows.map(({ target, sets, weight, setsKey, weightKey }) => {
            const exercise = catalogLabel(
              locale,
              'exercise',
              target.exerciseId,
              target.exerciseId,
            );
            const normalSets = formatEntryNumber(
              locale,
              String(target.baselineSets),
            );
            return (
              <View key={target.exerciseId} style={s.row}>
                <Text style={s.heading}>{exercise}</Text>
                {target.baselineSets > 1 ? (
                  <>
                    <Text style={s.body}>
                      {setsLabel} · {normalSets}
                    </Text>
                    <TextInput
                      style={s.input}
                      accessibilityLabel={`${exercise} · ${setsLabel}`}
                      value={sets}
                      placeholder={normalSets}
                      onChangeText={(value) => update(setsKey, value)}
                      keyboardType="number-pad"
                      maxLength={2}
                      editable={!busy}
                    />
                  </>
                ) : null}
                {target.baselineWeight !== undefined ? (
                  <>
                    <Text style={s.body}>
                      {weightLabel} · {entry(target.baselineWeight)}
                    </Text>
                    <TextInput
                      style={s.input}
                      accessibilityLabel={`${exercise} · ${weightLabel}`}
                      value={weight}
                      placeholder={entry(target.baselineWeight)}
                      onChangeText={(value) => update(weightKey, value)}
                      keyboardType="decimal-pad"
                      maxLength={20}
                      editable={!busy}
                    />
                  </>
                ) : null}
              </View>
            );
          })}
        </View>
      ))}
      {!valid ? (
        <Text accessibilityRole="alert" style={s.body}>
          {t('deload.invalid')}
        </Text>
      ) : null}
      {error ? (
        <Text accessibilityRole="alert" style={s.body}>
          {t('error.workoutOperation')}
        </Text>
      ) : null}
      <AppButton
        title={t('profile.savePersonalization')}
        disabled={busy || !valid || !changes.length}
        onPress={() => void save()}
      />
      {existing && week.weekIndex >= current.weekIndex ? (
        <AppButton
          title={t('deload.remove')}
          opensConfirmation={!clearing}
          destructive
          disabled={busy}
          onPress={() => (clearing ? void save(true) : setClearing(true))}
        />
      ) : null}
      {clearing ? (
        <Text accessibilityRole="alert" style={s.body}>
          {t('deload.removeConfirm')}
        </Text>
      ) : null}
      <AppButton
        secondary
        title={t('common.cancel')}
        disabled={busy}
        onPress={close}
      />
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  form: { gap: spacing.sm },
  row: { gap: spacing.xs, paddingVertical: spacing.sm },
  heading: { ...typography.headline, color: colors.textPrimary },
  body: { ...typography.subheadline, color: colors.textSecondary },
  input: {
    ...typography.body,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: radius.md,
    borderColor: colors.separator,
    paddingHorizontal: spacing.sm,
    color: colors.textPrimary,
  },
}));
