import { useMemo, useRef, useState } from 'react';
import { View, Pressable } from 'react-native';
import { spacing, radius } from '@/lib/theme';
import { programDayLabel, programTitle } from '@/lib/i18n/program';
import { catalogLabel } from '@/lib/i18n/catalog';
import { formatDate, formatNumber } from '@/lib/i18n/format';
import { presentAppError } from '@/lib/i18n/errors';
import type { WorkoutSession } from '@/lib/workout-model';
import { findExercise } from '@/lib/exercise-library';
import { createWorkoutSnapshotId } from '@/lib/workout-snapshot-id';
import { programEligibilityIssue } from '@/lib/training-programs/eligibility';
import {
  localDate,
  addCalendarDays,
  projectProgramWeek,
} from '@/lib/training-programs/schedule';
import type { ProgramDefinition } from '@/lib/training-programs/model';
import {
  nextGymScheduleStart,
  gymCover,
  gymMinutes,
  gymPrograms,
  peakMinutes,
  matchGymPrograms,
  proposeGymWeek,
} from '@/lib/training-programs/gym-launch';
import {
  LaunchCover,
  launchStyles,
  type GymProgramActions,
  type LaunchRoute,
} from './GymLaunch';
import { AppScrollView } from './AppScrollView';
import { AppButton } from './AppButton';
import { useAppColors } from './AppThemeProvider';
import { useRawFace, RawWordmark } from './RawPerformance';
import { Confirmation } from './Confirmation';
import { CoverThumbnail } from './WorkoutCover';
import { useLocalization } from './LocalizationProvider';
import { ProgramTimedActivities } from './StarterProgramReview';
import {
  DirectionalIcon as Icon,
  LocalizedText as Text,
} from './LayoutDirection';
type Route = LaunchRoute | 'review';
type Props = {
  initial: LaunchRoute;
  program: GymProgramActions;
  history: WorkoutSession[];
  busy: boolean;
  close: () => void;
  advanced?: () => void;
  sharing?: () => void;
};
export function GymPrograms({
  initial,
  program,
  history,
  busy,
  close,
  advanced,
  sharing,
}: Props) {
  const { assignment: a, answers } = program;
  const { t, locale } = useLocalization(),
    s = launchStyles(),
    c = useAppColors(),
    face = useRawFace(true);
  const [stack, navigate] = useState<Route[]>([initial]);
  const route = stack[stack.length - 1];
  const [goal, chooseGoal] = useState<
    'get_stronger' | 'build_muscle' | 'general_fitness'
  >(
    answers.goal === 'build_muscle' || answers.goal === 'general_fitness'
      ? answers.goal
      : 'get_stronger',
  );
  const [count, frequency] = useState(3),
    [minutes, budget] = useState(60);
  const [draft, setDraft] = useState<{
    p: ProgramDefinition;
    offsets: number[];
    id: string;
    start: string;
  }>();
  const [expanded, expand] = useState<string>();
  const [confirm, ask] = useState<'archive' | 'replace'>();
  const [saving, save] = useState(false),
    [error, fail] = useState('');
  const locked = useRef(false);
  const blocked = busy || !program.ready || saving;
  const today = localDate();
  const programs = useMemo(
    () => gymPrograms(answers.experience ?? 'beginner'),
    [answers.experience],
  );
  const show = (r: Route) => {
    fail('');
    expand(undefined);
    navigate([...stack, r]);
  };
  const back = () => {
    if (locked.current) return;
    fail('');
    expand(undefined);
    if (stack.length === 1) close();
    else navigate(stack.slice(0, -1));
  };
  const review = (p: ProgramDefinition) => {
    setDraft({
      p,
      offsets: p.schedule[0].map((x) => x.offset),
      id: createWorkoutSnapshotId(),
      start: route === 'week' && a ? nextGymScheduleStart(a, today) : today,
    });
    show('review');
  };
  const proposal = useMemo(() => {
    if (route !== 'review' || !draft) return;
    try {
      return {
        value: proposeGymWeek(draft.p, draft.offsets, draft.start, draft.id),
      };
    } catch (problem) {
      return { problem };
    }
  }, [draft, route]);
  const submit = async (remove = false) => {
    if (locked.current || blocked || (!remove && !proposal?.value)) return;
    locked.current = true;
    save(true);
    fail('');
    try {
      const ok = remove
        ? await program.archive()
        : await program.assign(proposal!.value!);
      if (ok) close();
      else fail(t('error.programSave'));
    } catch {
      fail(t('error.programSave'));
    } finally {
      locked.current = false;
      save(false);
      ask(undefined);
    }
  };
  const date = (
    day: string,
    opts: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    },
  ) => formatDate(locale, new Date(day + 'T12:00:00').getTime(), opts);
  const duration = (n: number) =>
    formatNumber(locale, n, {
      style: 'unit',
      unit: 'minute',
      unitDisplay: 'short',
    });
  const summary = (p: ProgramDefinition) =>
    t('onboarding.weeklyCount', { count: p.schedule[0].length }) +
    ' · ≈ ' +
    duration(peakMinutes(p));
  const options = <T extends number | string>(
    title: string,
    values: T[],
    selected: T,
    label: (v: T) => string,
    select: (v: T) => void,
  ) => (
    <View style={s.buttons}>
      <Text style={[s.heading, face]}>{title}</Text>
      <View style={[s.pair, { flexWrap: 'wrap' }]}>
        {values.map((v) => (
          <View
            key={String(v)}
            style={{ flexGrow: 1, flexBasis: spacing.xxxl + spacing.xl }}
          >
            <AppButton
              paired
              title={label(v)}
              selected={v === selected}
              secondary={v !== selected}
              disabled={blocked}
              onPress={() => select(v)}
            />
          </View>
        ))}
      </View>
    </View>
  );
  const preview = route === 'review';
  const current = preview ? proposal?.value : a;
  const p = preview ? draft?.p : a?.program;
  const week = current
    ? projectProgramWeek(
        current,
        preview ? [] : history,
        preview ? current.startDate : today,
      )
    : undefined;
  const start = preview ? draft?.start : week?.days[0].date;
  const eligibility = programEligibilityIssue(answers);
  const choices =
    route === 'match' ? matchGymPrograms(programs, goal, count, minutes) : [];
  const match = choices[0];
  const mismatch =
    match &&
    (match.schedule[0].length !== count || peakMinutes(match) > minutes);
  const header = {
    week: 'onboarding.weeklySchedule',
    match: 'onboarding.findProgram',
    catalog: 'launch.choose',
    review: 'onboarding.review',
  } as const;
  return (
    <AppScrollView
      key={route}
      dockAware
      hideScrollReturn
      contentContainerStyle={s.body}
      workoutFooter={
        preview || route === 'week' || route === 'match' ? (
          <View style={s.buttons}>
            {error ? (
              <Text accessibilityRole="alert" style={s.meta}>
                {error}
              </Text>
            ) : null}
            {preview ? (
              <AppButton
                title={saving ? t('onboarding.saving') : t('launch.assign')}
                disabled={blocked || !!eligibility || !proposal?.value}
                onPress={() => (a ? ask('replace') : submit())}
              />
            ) : route === 'match' ? (
              <AppButton
                showIcon
                icon="arrow-forward"
                title={t('onboarding.review')}
                disabled={!match || blocked}
                onPress={() => match && review(match)}
              />
            ) : (
              <AppButton
                secondary
                title={t('common.done')}
                disabled={saving}
                onPress={close}
              />
            )}
            {preview ? (
              <AppButton
                presentation="text"
                title={t('common.cancel')}
                disabled={saving}
                onPress={back}
              />
            ) : null}
          </View>
        ) : undefined
      }
    >
      <View style={s.row}>
        <RawWordmark />
        <AppButton
          presentation="text"
          swipeBack
          showIcon
          icon="chevron-back"
          title={t('library.back')}
          disabled={saving}
          onPress={back}
        />
      </View>
      <Text accessibilityRole="header" style={[s.title, face]}>
        {t(header[route])}
      </Text>
      {route === 'catalog' ? (
        <>
          <Text style={s.meta}>{t('onboarding.scheduleFlexible')}</Text>
          <AppButton
            outlined
            title={t('onboarding.findProgram')}
            showIcon
            icon="sparkles-outline"
            disabled={blocked}
            onPress={() => show('match')}
          />
          {programs.map((item) => (
            <Pressable
              accessibilityRole="button"
              key={item.id}
              disabled={blocked}
              onPress={() => review(item)}
            >
              <LaunchCover
                cover={gymCover(item.goal)}
                flag={summary(item)}
                title={programTitle(t, locale, item)}
                detail={item.days
                  .map((d) => programDayLabel(t, d.key, d.name))
                  .join(' · ')}
              />
            </Pressable>
          ))}
          {!a && sharing ? (
            <AppButton
              secondary
              title={t('sharing.library')}
              onPress={sharing}
            />
          ) : null}
        </>
      ) : route === 'match' ? (
        <>
          <Text style={s.meta}>{t('onboarding.findProgramHelp')}</Text>
          {options<typeof goal>(
            t('onboarding.goalQuestion'),
            ['get_stronger', 'build_muscle', 'general_fitness'],
            goal,
            (v) => t(`sharing.goal.${v}`),
            chooseGoal,
          )}
          {options(
            t('onboarding.frequency'),
            [2, 3, 4],
            count,
            (n) => formatNumber(locale, n),
            frequency,
          )}
          {options(
            t('launch.duration'),
            [45, 60, 75],
            minutes,
            duration,
            budget,
          )}
          {match ? (
            <>
              <Text style={s.meta}>{t('onboarding.review')}</Text>
              <Text style={[s.name, face]}>
                {programTitle(t, locale, match)}
              </Text>
              <Text style={s.meta}>{summary(match)}</Text>
              {mismatch ? (
                <Text accessibilityRole="alert" style={s.meta}>
                  {match.schedule[0].length !== count
                    ? t('onboarding.frequencyHelp')
                    : null}
                  {peakMinutes(match) > minutes
                    ? ' ≈ ' +
                      duration(peakMinutes(match)) +
                      ' > ' +
                      duration(minutes)
                    : null}
                </Text>
              ) : null}
            </>
          ) : (
            <Text style={s.meta}>{t('error.programMissing')}</Text>
          )}
        </>
      ) : p && start ? (
        <>
          <LaunchCover
            cover={gymCover(p.goal)}
            flag={t('gym.plan')}
            title={programTitle(t, locale, p)}
            detail={summary(p)}
          />
          <Text style={[s.heading, face]}>
            {date(start, { day: 'numeric', month: 'short' })} –{' '}
            {date(addCalendarDays(start, 6), {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </Text>
          <View style={[s.inline, { gap: spacing.xxs }]}>
            {Array.from({ length: 7 }, (_, i) => {
              const iso = addCalendarDays(start, i),
                selected = preview
                  ? !!draft?.offsets.includes(i)
                  : !!week?.days[i].slot;
              const color = selected ? c.background : c.textPrimary;
              return (
                <Pressable
                  key={iso}
                  accessibilityLabel={date(iso, { dateStyle: 'full' })}
                  accessibilityState={{
                    selected,
                    disabled: !preview || blocked,
                  }}
                  accessibilityRole={preview ? 'button' : 'text'}
                  disabled={!preview || blocked}
                  style={[
                    s.fill,
                    {
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: 56,
                      borderRadius: radius.sm,
                      backgroundColor: selected ? c.primary : c.surfaceSubtle,
                    },
                  ]}
                  onPress={() => {
                    if (!draft) return;
                    setDraft({
                      ...draft,
                      offsets: selected
                        ? draft.offsets.filter((n) => n !== i)
                        : [...draft.offsets, i],
                    });
                    expand(undefined);
                    fail('');
                  }}
                >
                  <Text style={[s.meta, { color }]}>
                    {date(iso, { weekday: 'short' })}
                  </Text>
                  <Text style={[s.name, face, { color }]}>
                    {date(iso, { day: 'numeric' })}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {proposal?.problem ? (
            <Text accessibilityRole="alert" style={s.meta}>
              {presentAppError(t, proposal.problem, 'error.programSchedule')}
            </Text>
          ) : null}
          {week?.slots.map((slot) => {
            const day = p.days.find((x) => x.key === slot.dayKey)!;
            const open = expanded === slot.date;
            return (
              <View key={slot.date}>
                <Pressable
                  style={s.listRow}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: open }}
                  onPress={() => expand(open ? undefined : slot.date)}
                >
                  <CoverThumbnail coverId={gymCover(p.goal, day.key)} />
                  <View style={s.fill}>
                    <Text
                      style={[
                        s.meta,
                        {
                          color:
                            slot === week.nextSlot
                              ? c.primary
                              : c.textSecondary,
                        },
                      ]}
                    >
                      {date(slot.date)}
                      {slot.completedWorkoutIds.length
                        ? ' · ' + t('plan.completed')
                        : slot.missed
                          ? ' · ' + t('plan.missed')
                          : ''}
                    </Text>
                    <Text style={[s.name, face]}>
                      {programDayLabel(t, day.key, day.name)}
                    </Text>
                    <Text style={s.meta}>
                      {t('editor.exercises', { count: day.movements.length })} ·
                      ≈ {duration(gymMinutes(p, day.key))}
                    </Text>
                  </View>
                  <Icon
                    name={open ? 'chevron-up' : 'chevron-forward'}
                    size={18}
                    color={c.textSecondary}
                  />
                </Pressable>
                {open ? (
                  <View style={s.buttons}>
                    {day.movements.map((m, i) => (
                      <Text key={i} style={s.meta}>
                        {t(
                          m.perSide
                            ? 'onboarding.movementPerSide'
                            : 'onboarding.movement',
                          {
                            name: catalogLabel(
                              locale,
                              'exercise',
                              m.exerciseId,
                              findExercise(m.exerciseId)?.name ?? m.exerciseId,
                            ),
                            sets: m.sets,
                            min: m.repMin,
                            max: m.repMax,
                            restMin: m.restMin,
                            restMax: m.restMax,
                          },
                        )}
                      </Text>
                    ))}
                    <ProgramTimedActivities
                      hold={day.hold}
                      cardio={
                        week.days.find((d) => d.date === slot.date)?.cardio[0]
                      }
                    />
                  </View>
                ) : null}
              </View>
            );
          })}
          {preview ? (
            <>
              <Text style={s.meta}>
                {t('onboarding.summary', {
                  count: p.schedule[0].length,
                  date: date(week?.slots[0]?.date ?? start),
                })}
              </Text>
              {a ? (
                <Text style={s.meta}>{t('plan.archiveConfirm')}</Text>
              ) : null}
              {eligibility ? (
                <Text accessibilityRole="alert" style={s.meta}>
                  {presentAppError(t, eligibility, 'error.programProposal')}
                </Text>
              ) : null}
              <Text style={s.meta}>{t('onboarding.attribution')}</Text>
            </>
          ) : (
            <>
              <AppButton
                presentation="settings"
                title={t('onboarding.configureSchedule')}
                detail={week?.slots
                  .map((sl) => date(sl.date, { weekday: 'short' }))
                  .join(' · ')}
                onPress={() => review(p)}
                disabled={blocked}
              />
              <AppButton
                presentation="settings"
                title={t('launch.choose')}
                disabled={blocked}
                onPress={() => show('catalog')}
              />
              {advanced ? (
                <AppButton
                  secondary
                  title={t('workout.planSettings')}
                  disabled={blocked}
                  onPress={advanced}
                />
              ) : null}
              <AppButton
                title={t('plan.archiveAction')}
                destructive
                opensConfirmation
                presentation="text"
                disabled={blocked}
                onPress={() => ask('archive')}
              />
            </>
          )}
        </>
      ) : null}
      {confirm ? (
        <Confirmation
          visible
          busy={saving}
          title={t(
            confirm === 'archive' ? 'plan.archiveAction' : 'launch.assign',
          )}
          message={t('plan.archiveConfirm')}
          confirmLabel={t(
            confirm === 'archive' ? 'plan.archiveAction' : 'launch.assign',
          )}
          cancelLabel={t('common.cancel')}
          onConfirm={() => submit(confirm === 'archive')}
          onCancel={() => ask(undefined)}
        />
      ) : null}
    </AppScrollView>
  );
}
