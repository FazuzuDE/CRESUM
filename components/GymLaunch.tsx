import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import type { OnboardingAnswers } from '@/lib/onboarding';
import type { ProgramAssignment } from '@/lib/training-programs/assignment';
import type { LibraryExercise, WorkoutSession } from '@/lib/workout-model';
import {
  gymCover,
  gymMinutes,
  nextGymWeek,
} from '@/lib/training-programs/gym-launch';
import { localDate } from '@/lib/training-programs/schedule';
import { recentExerciseIds } from '@/lib/library-discovery';
import { findExercise } from '@/lib/exercise-library';
import { catalogLabel, exerciseMuscleLabel } from '@/lib/i18n/catalog';
import { programDayLabel, programTitle } from '@/lib/i18n/program';
import { formatDate, formatNumber } from '@/lib/i18n/format';
import { spacing, typography, radius, rawColors } from '@/lib/theme';
import { useAppColors, createThemedStyles } from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';
import {
  DirectionalIcon as Icon,
  LocalizedText as Text,
} from './LayoutDirection';
import { RawWordmark, useRawFace } from './RawPerformance';
import { AppButton } from './AppButton';
import { useWeightUnits } from './WeightUnitsProvider';
import { WorkoutCover } from './WorkoutCover';
import { GlassDialog } from './GlassDialog';
import { ContentScrollView } from './ContentScrollView';
import { PlanArtwork } from './MetricWidget';
import { WorkoutDraft, type StartPrepared } from './PreWorkoutPlan';

export type GymProgramActions = {
  assignment: ProgramAssignment | null;
  answers: OnboardingAnswers;
  ready: boolean;
  assign: (proposal: ProgramAssignment) => Promise<boolean>;
  archive: () => Promise<boolean>;
};
export type LaunchRoute = 'catalog' | 'week' | 'match';
export function LaunchCover({
  cover,
  flag,
  title,
  detail,
  children,
}: {
  cover: string;
  flag: string;
  title: string;
  detail?: string;
  children?: ReactNode;
}) {
  const s = launchStyles(),
    face = useRawFace(true),
    c = useAppColors();
  return (
    <View style={s.hero}>
      <WorkoutCover coverId={cover} style={StyleSheet.absoluteFill} />
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: rawColors.background, opacity: 0.5 },
        ]}
      />
      <View style={s.inline}>
        <Icon name="calendar-outline" size={17} color={c.primary} />
        <Text style={s.flag}>{flag}</Text>
      </View>
      <Text style={[s.head, face]}>{title}</Text>
      {detail ? <Text style={s.detail}>{detail}</Text> : null}
      {children}
    </View>
  );
}
export function LaunchCard({
  program,
  history,
  busy,
  start,
  go,
}: {
  program: GymProgramActions;
  history: WorkoutSession[];
  busy: boolean;
  start?: () => void;
  go: (r: LaunchRoute) => void;
}) {
  const s = launchStyles(),
    { t, locale } = useLocalization(),
    { width, fontScale } = useWindowDimensions();
  const a = program.assignment;
  const today = localDate();
  const slot = useMemo(
    () => (a ? nextGymWeek(a, history, today).nextSlot : undefined),
    [a, history, today],
  );
  const day = a?.program.days.find((d) => d.key === slot?.dayKey);
  const disabled = busy || !program.ready;
  const info =
    a && slot && day
      ? [
          programTitle(t, locale, a.program),
          t('onboarding.workoutIndex', { index: slot.context.slotIndex + 1 }) +
            ' / ' +
            formatNumber(
              locale,
              a.program.schedule[
                slot.context.weekIndex % a.program.schedule.length
              ].length,
            ),
        ].join(' · ') +
        '\n' +
        [
          t('editor.exercises', { count: day.movements.length }),
          t('editor.setCount', {
            count: day.movements.reduce((n, m) => n + m.sets, 0),
          }),
          '≈ ' +
            formatNumber(locale, gymMinutes(a.program, day.key), {
              style: 'unit',
              unit: 'minute',
              unitDisplay: 'short',
            }),
        ].join(' · ')
      : t('onboarding.findProgramHelp');
  const pair = width / fontScale >= 360;
  return (
    <LaunchCover
      cover={a ? gymCover(a.program.goal, day?.key) : '02'}
      flag={
        slot
          ? formatDate(locale, new Date(slot.date + 'T12:00:00').getTime(), {
              weekday: 'short',
              day: 'numeric',
              month: 'long',
            })
          : t('gym.plan')
      }
      title={
        day
          ? programDayLabel(t, day.key, day.name)
          : a
            ? programTitle(t, locale, a.program)
            : t('sharing.title')
      }
      detail={a && !day ? t('onboarding.scheduleFlexible') : info}
    >
      <View style={[s.buttons, pair && s.pair]}>
        {a && !slot ? null : (
          <View style={pair && s.fill}>
            <AppButton
              paired
              title={a ? t('workout.startFromPlan') : t('launch.choose')}
              showIcon
              icon={a ? 'play' : 'albums-outline'}
              disabled={disabled || (!!a && !start)}
              onPress={() => (a ? start?.() : go('catalog'))}
            />
          </View>
        )}
        <View style={pair && s.fill}>
          <AppButton
            secondary
            paired
            showIcon
            icon={a ? 'options-outline' : 'sparkles-outline'}
            title={a ? t('home.configureWidget') : t('onboarding.findProgram')}
            onPress={() => go(a ? 'week' : 'match')}
            disabled={disabled}
          />
        </View>
      </View>
    </LaunchCover>
  );
}
export function FreeLaunch({
  history,
  busy,
  now,
  start,
  exerciseRestSeconds,
}: {
  history: WorkoutSession[];
  busy: boolean;
  now?: () => void;
  start?: StartPrepared;
  exerciseRestSeconds?: Readonly<Record<string, number>>;
}) {
  const [route, set] = useState<'sheet' | 'draft'>(),
    s = launchStyles(),
    { t } = useLocalization(),
    face = useRawFace(true);
  const close = () => set(undefined);
  if (!now && !start) return null;
  return (
    <>
      <AppButton
        secondary
        showIcon
        icon="flash-outline"
        title={t('launch.free')}
        disabled={busy}
        onPress={() => set('sheet')}
      />
      {route === 'sheet' ? (
        <GlassDialog bottom opaque onClose={close}>
          <ContentScrollView contentContainerStyle={s.body}>
            <Text accessibilityRole="header" style={[s.head, face]}>
              {t('launch.free')}
            </Text>
            <Text style={s.meta}>{t('slot.note')}</Text>
            {now ? (
              <AppButton
                presentation="settings"
                title={t('launch.now')}
                detail={t('launch.nowHint')}
                icon="play"
                forward
                disabled={busy}
                onPress={() => {
                  close();
                  now();
                }}
              />
            ) : null}
            {start ? (
              <AppButton
                presentation="settings"
                title={t('launch.build')}
                detail={t('launch.buildHint')}
                icon="list-outline"
                forward
                disabled={busy}
                onPress={() => set('draft')}
              />
            ) : null}
            <AppButton secondary title={t('common.cancel')} onPress={close} />
          </ContentScrollView>
        </GlassDialog>
      ) : null}
      {route === 'draft' && start ? (
        <WorkoutDraft
          history={history}
          busy={busy}
          start={start}
          close={close}
          exerciseRestSeconds={exerciseRestSeconds}
        />
      ) : null}
    </>
  );
}
export function QuickGym({
  history,
  session,
  finish,
  elapsed,
  busy,
  back,
  open,
  add,
  discard,
}: {
  history: WorkoutSession[];
  session: WorkoutSession;
  finish: () => void;
  elapsed: string;
  busy: boolean;
  back?: () => void;
  open: () => void;
  add: (exercise: LibraryExercise) => void;
  discard?: () => void;
}) {
  const { t, locale } = useLocalization(),
    s = launchStyles(),
    face = useRawFace(true),
    c = useAppColors();
  const { label } = useWeightUnits();
  const recent = useMemo(
    () =>
      recentExerciseIds(history)
        .flatMap((id) => findExercise(id) ?? [])
        .slice(0, 4),
    [history],
  );
  return (
    <>
      <View style={s.row}>
        <RawWordmark />
        {back ? (
          <AppButton
            presentation="text"
            showIcon
            icon="chevron-back"
            title={t('library.back')}
            onPress={back}
          />
        ) : null}
      </View>
      <Text accessibilityRole="header" style={[s.title, face]}>
        {t('workout.oneOff')}
      </Text>
      <View style={s.hero}>
        <WorkoutCover coverId="01" style={StyleSheet.absoluteFill} />
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: rawColors.background, opacity: 0.6 },
          ]}
        />
        <View style={s.inline}>
          <Icon name="ellipse" color={c.primary} size={12} />
          <Text style={s.flag}>{session.gym?.name ?? t('gym.any')}</Text>
        </View>
        <Text
          style={[s.title, typography.statistic, face]}
          accessibilityLabel={t('workout.elapsed', { time: elapsed })}
        >
          {elapsed}
        </Text>
        <View
          style={[
            s.row,
            {
              borderTopWidth: StyleSheet.hairlineWidth,
              borderColor: c.separator,
              paddingTop: spacing.sm,
            },
          ]}
        >
          {[
            t('muscle.results'),
            t('equipment.configureSets'),
            t('stats.volume'),
          ].map((name, i) => (
            <View key={name} style={s.fill}>
              <Text style={s.detail}>{name}</Text>
              <Text style={[s.name, face]}>
                {formatNumber(locale, 0)}
                {i === 2 ? ' ' + label : ''}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <AppButton
        title={t('workout.addExercise')}
        showIcon
        icon="add"
        disabled={busy}
        onPress={open}
      />
      {recent.length ? (
        <Text style={[s.heading, face]}>{t('library.recent')}</Text>
      ) : null}
      {recent.map((item) => (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          key={item.id}
          onPress={() => add(item)}
          style={s.listRow}
        >
          <PlanArtwork exercise={item.id} size={56} />
          <View style={s.fill}>
            <Text style={[s.name, face]}>
              {catalogLabel(locale, 'exercise', item.id, item.name)}
            </Text>
            <Text style={s.meta}>
              {item.primaryMuscles
                .map((id) => exerciseMuscleLabel(locale, id))
                .join(' · ')}
            </Text>
          </View>
          <Icon name="add-circle-outline" color={c.primary} size={28} />
        </Pressable>
      ))}
      <AppButton
        title={t('workout.finish')}
        secondary
        disabled
        onPress={finish}
      />
      {discard ? (
        <AppButton
          title={t('workout.discard')}
          opensConfirmation
          destructive
          presentation="text"
          disabled={busy}
          onPress={discard}
        />
      ) : null}
    </>
  );
}
export const launchStyles = createThemedStyles((c) => ({
  body: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing.xl },
  hero: {
    overflow: 'hidden',
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
    backgroundColor: rawColors.background,
  },
  flag: {
    ...typography.footnote,
    fontWeight: '700',
    color: c.primary,
    flexShrink: 1,
  },
  head: { ...typography.title1, color: rawColors.textPrimary },
  title: { ...typography.largeTitle, color: c.textPrimary },
  heading: { ...typography.title2, color: c.textPrimary },
  detail: { ...typography.footnote, color: rawColors.textPrimary },
  name: { ...typography.title3, color: c.textPrimary },
  meta: { ...typography.footnote, color: c.textSecondary },
  fill: { flex: 1, minWidth: 0 },
  buttons: { gap: spacing.xs, marginTop: spacing.xs },
  pair: { flexDirection: 'row', gap: spacing.xs, alignItems: 'stretch' },
  inline: { flexDirection: 'row', gap: spacing.xs, alignItems: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: c.separator,
  },
}));
