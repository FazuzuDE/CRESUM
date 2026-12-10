import { PersonalNotes } from './PersonalNotes';
import { ProgramPhaseEditor } from './ProgramPhaseEditor';
import type { ProgramPhase } from '@/lib/training-programs/model';
import { DeloadWeekEditor } from './DeloadWeekEditor';
import { deloadWeekFor, type DeloadWeek } from '@/lib/training-programs/deload';
import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  DirectionalIcon,
  LocalizedText as Text,
} from '@/components/LayoutDirection';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { GlassCard } from './GlassCard';
import { AppButton } from './AppButton';
import type { ProgramAssignment } from '@/lib/training-programs/assignment';
import type { ProgramExerciseOrder } from '@/lib/training-programs/exercise-order';
import {
  localDate,
  projectProgramWeek,
  templateForProgramSlot,
  type ProjectedProgramSlot,
} from '@/lib/training-programs/schedule';
import type { WorkoutSession, WorkoutTemplate } from '@/lib/workout-model';
import { radius, spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
import { formatDate } from '@/lib/i18n/format';
import { goalMessage, programDayLabel, programTitle } from '@/lib/i18n/program';
type Props = {
  assignment: ProgramAssignment;
  exerciseOrders?: readonly ProgramExerciseOrder[];
  history: readonly WorkoutSession[];
  templates: WorkoutTemplate[];
  active: boolean;
  allowFutureStart?: boolean;
  now: number;
  onStart: (slot: ProjectedProgramSlot, template: WorkoutTemplate) => void;
  onManage?: () => void;
  onResume?: () => void;
  deload?: {
    plans?: readonly DeloadWeek[];
    activeWorkout: WorkoutSession | null;
    busy: boolean;
    save: (week: DeloadWeek) => Promise<boolean>;
  };
  savePhases?: (
    assignment: ProgramAssignment,
    phases: ProgramPhase[],
  ) => Promise<boolean>;
  onStartUnscheduled?: (template: WorkoutTemplate) => void;
};
export function TrainingProgramWeek({
  assignment,
  exerciseOrders,
  history,
  templates,
  active,
  now,
  onStart,
  allowFutureStart = true,
  onManage,
  onResume,
  onStartUnscheduled,
  savePhases,
  deload,
}: Props) {
  const s = useStyles();
  const colors = useAppColors();
  const { t, locale } = useLocalization();
  const dateLabel = (value: string) =>
    formatDate(locale, new Date(`${value}T00:00:00`).getTime());
  const today = localDate(new Date(now));
  const [selectedSlot, setSelectedSlot] = useState<string>();
  const week = projectProgramWeek(assignment, history, today);
  const slotKey = ({ context }: ProjectedProgramSlot) =>
    `${context.assignmentId}:${context.weekIndex}:${context.slotIndex}`;
  const selected =
    week.slots.find((slot) => slotKey(slot) === selectedSlot) ?? week.nextSlot;
  const title = (
    <View style={s.header}>
      <Text style={s.meta}>{t('plan.title')}</Text>
      <Text style={s.title} accessibilityRole="header">
        {programTitle(t, locale, assignment.program)}
      </Text>
      {!assignment.scheduleSkipped ? (
        <Text style={s.meta}>
          {t('plan.week', {
            week: week.weekIndex + 1,
            workouts: t('plan.workouts', { count: week.slots.length }),
          })}
        </Text>
      ) : null}
    </View>
  );
  const resume =
    active && onResume ? (
      <AppButton title={t('templates.resume')} onPress={onResume} />
    ) : null;
  let template: WorkoutTemplate | undefined;
  let unavailable = '';
  if (selected) {
    try {
      template = templateForProgramSlot(
        assignment,
        templates,
        selected,
        exerciseOrders,
      );
    } catch (error) {
      unavailable = (error as Error).message;
    }
  }
  if (assignment.scheduleSkipped) {
    const first = templates.find(
      (item) => item.id === assignment.templates[0]?.id,
    );
    return (
      <View style={s.page}>
        {title}
        <PersonalNotes key={assignment.id} scope="program" id={assignment.id} />
        {resume}
        {first && !active && onStartUnscheduled ? (
          <AppButton
            title={t('plan.start', {
              key: programDayLabel(
                t,
                assignment.program.days[0].key,
                assignment.program.days[0].name,
              ),
            })}
            onPress={() => onStartUnscheduled(first)}
          />
        ) : null}
        {onManage ? (
          <AppButton title={t('plan.manage')} secondary onPress={onManage} />
        ) : null}
      </View>
    );
  }
  return (
    <View style={s.page}>
      {title}
      <PersonalNotes key={assignment.id} scope="program" id={assignment.id} />
      {week.phase ? (
        <GlassCard style={s.guidance}>
          <Text style={s.name}>{week.phase.name}</Text>
          <Text style={s.meta}>{t(goalMessage[week.phase.goal])}</Text>
          {week.phase.instructions ? (
            <Text style={s.meta}>{week.phase.instructions}</Text>
          ) : null}
        </GlassCard>
      ) : null}
      <GlassCard style={s.schedule}>
        <View accessibilityRole="radiogroup" style={s.days}>
          {week.slots.map((slot) => {
            const day = assignment.program.days.find(
              (item) => item.key === slot.dayKey,
            )!;
            const key = slotKey(slot);
            const isSelected = selected === slot;
            const completed = slot.completedWorkoutIds.length > 0;
            const name = programDayLabel(t, day.key, day.name);
            const date = dateLabel(slot.date);
            const status = completed
              ? t('plan.completed')
              : slot.missed
                ? t('plan.missed')
                : t('plan.planned');
            return (
              <Pressable
                key={key}
                accessibilityRole="radio"
                accessibilityLabel={t('plan.select', {
                  name,
                  date: t('plan.status', { date, status }),
                })}
                accessibilityState={{
                  selected: isSelected,
                  checked: isSelected,
                }}
                onPress={() => setSelectedSlot(key)}
                style={({ pressed }) => [
                  s.row,
                  isSelected && s.selected,
                  pressed && s.pressed,
                ]}
              >
                <View style={s.dayCopy}>
                  <View style={s.dayHeading}>
                    <Text style={s.name}>{name}</Text>
                    <Text style={s.meta}>{date}</Text>
                  </View>
                  <Text style={[s.status, completed && s.completed]}>
                    {status}
                  </Text>
                </View>
                <DirectionalIcon
                  name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                  size={22}
                  color={isSelected ? colors.primary : colors.textSecondary}
                  accessible={false}
                />
              </Pressable>
            );
          })}
        </View>
        {!week.nextSlot ? (
          <Text style={s.name}>{t('plan.complete')}</Text>
        ) : null}
        {deloadWeekFor(deload?.plans, assignment.id, week.weekIndex) ? (
          <Text style={s.meta}>{t('deload.title')}</Text>
        ) : null}
        {assignment.reducedFirstSession && week.weekIndex === 0 ? (
          <Text style={s.meta}>{t('plan.reduced')}</Text>
        ) : null}
        {unavailable ? (
          <Text accessibilityRole="alert" style={s.meta}>
            {t('plan.unavailable')}
          </Text>
        ) : null}
        {resume}
        {!active &&
        template &&
        selected &&
        (allowFutureStart || selected.date <= today) &&
        !selected.completedWorkoutIds.length ? (
          <AppButton
            title={t('plan.start', { key: selected.dayKey })}
            onPress={() => onStart(selected, template)}
          />
        ) : null}
        {unavailable && onManage ? (
          <AppButton title={t('plan.manage')} secondary onPress={onManage} />
        ) : null}
      </GlassCard>
      {assignment.program.cardio.length ? (
        <GlassCard style={s.guidance}>
          <Text style={s.name} accessibilityRole="header">
            {t('plan.cardio')}
          </Text>
          <Text style={s.meta}>
            {t('plan.cardioHelp', {
              minutes: assignment.program.cardio.reduce(
                (n, c) => n + c.minutes,
                0,
              ),
            })}
          </Text>
          {week.days
            .filter((d) => d.cardio.length)
            .map((d) => (
              <Text key={d.date} style={s.meta}>
                {t('plan.cardioDay', {
                  date: dateLabel(d.date),
                  minutes: d.cardio.reduce((n, c) => n + c.minutes, 0),
                })}
              </Text>
            ))}
        </GlassCard>
      ) : null}
      {savePhases || deload ? (
        <GlassCard style={s.editors}>
          {savePhases ? (
            <ProgramPhaseEditor
              key={`phases:${assignment.id}`}
              assignment={assignment}
              nextWeek={week.weekIndex + 1}
              save={savePhases}
            />
          ) : null}
          {deload ? (
            <DeloadWeekEditor
              key={`deload:${assignment.id}`}
              assignment={assignment}
              exerciseOrders={exerciseOrders}
              history={history}
              activeWorkout={deload.activeWorkout}
              templates={templates}
              today={today}
              busy={deload.busy}
              plans={deload.plans}
              onSave={deload.save}
            />
          ) : null}
        </GlassCard>
      ) : null}
      <Text style={s.note}>{t('plan.recovery')}</Text>
    </View>
  );
}
const useStyles = createThemedStyles((colors) => ({
  page: { gap: spacing.md },
  header: { gap: spacing.xxs, paddingHorizontal: spacing.xxs },
  title: { ...typography.title1, color: colors.textPrimary },
  name: { ...typography.headline, color: colors.textPrimary },
  meta: { ...typography.subheadline, color: colors.textSecondary },
  status: { ...typography.footnote, color: colors.textSecondary },
  completed: { color: colors.volumeIncrease },
  schedule: { gap: spacing.sm },
  days: { gap: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    minHeight: 52,
    padding: spacing.sm,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
  },
  dayCopy: { flex: 1, gap: spacing.xxs },
  dayHeading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: spacing.xs,
  },
  selected: { backgroundColor: colors.primaryTint },
  pressed: { opacity: 0.72 },
  guidance: { gap: spacing.xs },
  editors: { gap: spacing.xs, padding: spacing.sm },
  note: {
    ...typography.footnote,
    color: colors.textSecondary,
    paddingHorizontal: spacing.xxs,
  },
}));
