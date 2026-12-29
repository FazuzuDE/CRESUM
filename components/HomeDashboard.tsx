import { CoverThumbnail } from './WorkoutCover';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { workoutCompletionDay } from '@/lib/workout-time';
import type { DeloadWeek } from '@/lib/training-programs/deload';
import type { SessionEffortControls } from './SessionEffortEditor';
import { useWeightUnits } from './WeightUnitsProvider';
import {
  createThemedStyles,
  useAppColors,
  useAppTheme,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import { ExerciseStatistics } from './ExerciseStatistics';
import { RawHero, RawWordmark, useRawFace } from './RawPerformance';
import { HomeRouteHero, type HomeHeroState } from './HomeRouteHero';
import type { HomeDesign } from './useHomeDesign';
import {
  previousPlanSet,
  routeComparison,
  routeWeekCounts,
} from '@/lib/home-route';
import { HomeCalendar } from './HomeCalendar';
import { isMetric, type MetricId } from '@/lib/widget-metrics';
import {
  type LayoutRectangle,
  ActivityIndicator,
  AppState,
  BackHandler,
  Pressable,
  useWindowDimensions,
  View,
} from 'react-native';
import { metricTitle, PlanArtwork } from './MetricWidget';
import { HomeLayoutEditor } from './HomeLayoutEditor';
import { useHomeLayout } from './useHomeLayout';
import {
  defaultHomeLayout,
  type HomeLayout,
  type HomeWidgetId,
} from '@/lib/home-layout';
import { HomeDragGrid } from './HomeDragGrid';
import { useProgramScroll } from './useProgramScroll';
import { TrainingProgramWeek } from './TrainingProgramWeek';
import { ProgramArchive } from './ProgramArchive';
import { validPlannedSets } from '@/lib/planned-exercise';
import { ExerciseArtwork } from './ExerciseArtwork';
import { useExerciseCharacter } from './ExerciseCharacterProvider';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import { ScreenModal } from './ScreenModal';
import { WorkoutHistory } from './WorkoutHistory';
import { TemplateEditor } from './TemplateEditor';
import type { TemplateDraft } from '@/lib/workout-templates';
import type { TemplateMutationResult } from '@/lib/workout-store';
import { completedSetCount } from '@/lib/workout-engine';
import { isPriorWorkout } from '@/lib/set-entry';
import { volume } from '@/lib/workout-metrics';
import { localDate } from '@/lib/training-programs/schedule';
import type { ProgramPhase } from '@/lib/training-programs/model';
import type { ProgramAssignment } from '@/lib/training-programs/assignment';
import type { ProjectedProgramSlot } from '@/lib/training-programs/schedule';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppScrollView } from './AppScrollView';
import { useEffect, useMemo, useRef, useState } from 'react';

import { AppButton } from './AppButton';
import { WidgetBoard, type Tile } from './WidgetBoard';
import type { DashboardGridItem } from './DashboardGrid';
import { GlassCard } from './GlassCard';
import {
  HOME_WIDGET_LAYOUT,
  projectHomeDashboard,
  shouldShowLatestWorkout,
  projectHomeProgram,
  templateDetails,
  type HomeTemplateDetails,
} from '@/lib/home-dashboard';
import type { WorkoutSession, WorkoutTemplate } from '@/lib/workout-model';
import { radius, tempoColors, spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
import {
  formatWorkoutCompletion,
  formatDate,
  formatNumber,
} from '@/lib/i18n/format';
import { catalogLabel, workoutExerciseLabel } from '@/lib/i18n/catalog';
import {
  programDayLabel,
  programTitle,
  workoutTemplateLabel,
} from '@/lib/i18n/program';
import {
  exerciseEquipmentKey,
  parseExerciseEquipment,
} from '@/lib/exercise-equipment-catalog';
import { findExercise } from '@/lib/exercise-library';
import type { Translate } from '@/lib/i18n/messages';
import type { AppLocale } from '@/lib/i18n/registry';

function templatePresentation(
  details: HomeTemplateDetails,
  t: Translate,
  locale: AppLocale,
) {
  const unavailable =
    details.template.exerciseIds.length - details.availableCount;
  return {
    count: unavailable
      ? t('home.availability', {
          available: details.stationCount ?? details.availableCount,
          unavailable,
        })
      : t('home.exercises', {
          count: details.stationCount ?? details.availableCount,
        }),
    preview: details.template.exerciseIds
      .flatMap((id, index) => {
        const group = details.template.plannedExercises?.find(
          (e) => e.exerciseId === id,
        )?.exerciseGroup;
        if (group) {
          const first = details.template.exerciseIds.findIndex(
            (other) =>
              details.template.plannedExercises?.find(
                (e) => e.exerciseId === other,
              )?.exerciseGroup?.id === group.id,
          );
          return first === index ? [group.name] : [];
        }
        const exercise = findExercise(id);
        return exercise
          ? [catalogLabel(locale, 'exercise', exercise.id, exercise.name)]
          : [];
      })
      .slice(0, 3)
      .join(' · '),
  };
}

type HomeProps = {
  design?: HomeDesign;
  onStartEmpty?: () => void;
  displayName?: string;
  assignment?: ProgramAssignment | null;
  archivedPrograms?: readonly ProgramAssignment[];
  assignmentsByTemplate?: ReadonlyMap<string, string>;
  changeProgramArchive?: (
    id: string,
    operation: 'archive' | 'restore',
  ) => Promise<boolean>;
  exerciseOrders?: readonly import('@/lib/training-programs/exercise-order').ProgramExerciseOrder[];
  deloadWeeks?: readonly DeloadWeek[];
  savePhases?: (
    assignment: ProgramAssignment,
    phases: ProgramPhase[],
  ) => Promise<boolean>;
  saveDeloadWeek?: (week: DeloadWeek) => Promise<boolean>;
  startProgramSlot?: (
    slot: ProjectedProgramSlot,
    template: WorkoutTemplate,
  ) => void;
  history: WorkoutSession[];
  effortControls?: SessionEffortControls;
  activeWorkout: WorkoutSession | null;
  onResume: () => void;
  startTemplate: (template: WorkoutTemplate) => void;
  templates: WorkoutTemplate[];
  onOpenProfile?: () => void;
  onOpenProgress?: () => void;
  createTemplate?: (draft: TemplateDraft) => Promise<TemplateMutationResult>;
  busy?: boolean;
};

function PrimaryWorkoutWidget({
  state,
  onPreview,
  onAction,
  disabled,
}: {
  state: HomeHeroState;
  onPreview?: () => void;
  onAction: () => void;
  disabled: boolean;
}) {
  const colors = useAppColors();
  const s = useStyles();
  const { t } = useLocalization();
  const { width, fontScale } = useWindowDimensions();
  const { model } = useExerciseCharacter();
  const machine =
    state.equipmentId && width >= 350 && fontScale < 1.3
      ? state.equipmentId
      : undefined;
  const showArt =
    state.imageKey &&
    width >= 350 &&
    fontScale < 1.3 &&
    resolveExerciseArtwork(state.imageKey, 'start', model);
  return (
    <GlassCard style={s.hero}>
      <View style={s.heroTop}>
        <View style={s.badge}>
          <Ionicons name="barbell-outline" size={16} color={colors.primary} />
          <Text style={s.badgeText}>{state.badge}</Text>
        </View>
      </View>
      <View style={s.heroBody}>
        <View style={s.templateCopy}>
          {state.context ? <Text style={s.sub}>{state.context}</Text> : null}
          <Text style={s.heroTitle} accessibilityRole="header">
            {state.title}
          </Text>
          {state.meta ? <Text style={s.meta}>{state.meta}</Text> : null}
          {state.preview ? <Text style={s.sub}>{state.preview}</Text> : null}
        </View>
        {machine ? (
          <PlanArtwork exercise={machine} size={112} />
        ) : showArt && state.imageKey ? (
          <ExerciseArtwork imageKey={state.imageKey} size={112} />
        ) : null}
      </View>
      {state.progress !== undefined ? (
        <View style={s.progressTrack}>
          <View style={[s.progressFill, { flex: state.progress }]} />
          <View style={{ flex: 1 - state.progress }} />
        </View>
      ) : null}
      {onPreview ? (
        <AppButton
          title={t('plan.title')}
          secondary
          presentation="text"
          disabled={disabled}
          onPress={onPreview}
        />
      ) : null}
      <AppButton
        title={state.action}
        accessibilityLabel={state.action}
        disabled={disabled}
        onPress={onAction}
      />
    </GlassCard>
  );
}

export function shouldStackHomeSummary(
  availableWidth: number,
  fontScale: number,
  labels: string[],
  values: string[],
): boolean {
  // Keep numbers intact. Units can wrap at normal word boundaries.
  const labelWidth =
    Math.max(...labels.map((label) => label.length)) *
    typography.footnote.fontSize *
    0.62;
  const valueWidth =
    Math.max(...values.map((value) => value.length)) *
    typography.title1.fontSize *
    0.62;
  const minTileWidth = Math.max(
    152,
    Math.max(labelWidth, valueWidth) * fontScale + spacing.md * 2,
  );
  return fontScale >= 1.3 || availableWidth < minTileWidth * 2 + spacing.sm;
}

function TrainingSummaryWidget({
  totalVolume,
  completedCount,
  onOpen,
}: {
  totalVolume: number;
  completedCount: number;
  onOpen?: () => void;
}) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { width, fontScale } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState<number>();
  const available = measuredWidth ?? width - spacing.md * 2;
  const workouts = formatNumber(locale, completedCount);
  const { mass } = useWeightUnits();
  const volumeParams = mass(totalVolume);
  const volumeLabel = t('home.kilograms', volumeParams);
  const workoutsLabel = t('stats.workouts');
  const totalLabel = t('home.totalVolume');
  const stacked = shouldStackHomeSummary(
    available,
    fontScale,
    [workoutsLabel, totalLabel],
    [workouts, volumeParams.value, ...volumeLabel.split(/\s+/u)],
  );
  const tileStyle = stacked ? s.statCard : { ...s.statCard, ...s.statColumn };
  return (
    <View
      testID="home-summary"
      style={s.summary}
      onLayout={({ nativeEvent }) => setMeasuredWidth(nativeEvent.layout.width)}
    >
      <View style={s.heroTop}>
        <Text accessibilityRole="header" style={s.section}>
          {t('home.fourWeeks')}
        </Text>
        {onOpen ? (
          <AppButton
            title={t('nav.progress')}
            secondary
            presentation="text"
            onPress={onOpen}
          />
        ) : null}
      </View>
      {completedCount ? (
        <View
          testID="home-summary-tiles"
          style={[s.statPair, stacked && s.statStack]}
        >
          <GlassCard style={tileStyle}>
            <Text style={s.sub}>{workoutsLabel}</Text>
            <Text testID="home-summary-count" style={s.metric}>
              {workouts}
            </Text>
          </GlassCard>
          <GlassCard style={tileStyle}>
            <Text style={s.sub}>{totalLabel}</Text>
            <Text testID="home-summary-volume" style={s.metric}>
              {volumeLabel}
            </Text>
          </GlassCard>
        </View>
      ) : (
        <GlassCard>
          <Text style={s.sub}>{t('history.empty')}</Text>
        </GlassCard>
      )}
    </View>
  );
}

function TrainingWeekWidget({
  preview = false,
  week,
  onOpenCalendar,
  routeSummary,
}: {
  preview?: boolean;
  routeSummary?: string;
  week: ReturnType<typeof projectHomeDashboard>['week'];
  onOpenCalendar: (date?: number) => void;
}) {
  const colors = useAppColors();
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { width } = useWindowDimensions();
  const [rowWidth, setRowWidth] = useState<number>();
  const raw = useAppTheme().palette === 'raw';
  const face = useRawFace(raw);
  const available = rowWidth ?? width - spacing.md * 4;
  const diameter = Math.min(
    44,
    Math.max(
      1,
      Math.floor(
        (available - spacing.xxs * (week.days.length - 1)) / week.days.length,
      ),
    ),
  );
  const circleSize = { width: diameter, height: diameter };
  const innerDiameter = Math.max(1, diameter - spacing.xs);

  if (raw)
    return (
      <View style={{ gap: spacing.sm }}>
        <View style={[s.heroTop, { flexWrap: 'wrap', rowGap: spacing.xxs }]}>
          <Text
            accessibilityRole="header"
            numberOfLines={preview ? 1 : undefined}
            adjustsFontSizeToFit={preview}
            style={[
              s.section,
              { fontSize: 28, lineHeight: 40 },
              face,
              preview && { maxWidth: '68%' },
            ]}
          >
            {t(preview ? 'home.thisWeek' : 'home.week')}
          </Text>
          {preview ? null : (
            <AppButton
              presentation="text"
              secondary
              title={t('calendar.title')}
              accessibilityLabel={t('home.openCalendar')}
              onPress={() => onOpenCalendar()}
            />
          )}
        </View>
        <View
          style={[s.weekDays, { alignSelf: 'stretch' }]}
          testID="home-week-days"
        >
          {week.days.map((day) => {
            const ink = day.isToday ? colors.background : colors.textPrimary;
            return (
              <Pressable
                key={day.timestamp}
                testID="home-week-marker-fill"
                accessibilityRole="button"
                accessibilityLabel={t(
                  day.isToday ? 'home.dayToday' : 'home.day',
                  {
                    date: formatDate(locale, day.timestamp, {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                    }),
                    completed: t('home.completed', {
                      count: day.completedCount,
                    }),
                  },
                )}
                style={[
                  s.weekDay,
                  {
                    paddingVertical: preview ? spacing.xxs : spacing.sm,
                    justifyContent: 'flex-start',
                    gap: spacing.xxs,
                    borderRadius: 10,
                    backgroundColor: day.isToday
                      ? colors.primary
                      : 'transparent',
                  },
                ]}
                onPress={() => onOpenCalendar(day.timestamp)}
              >
                <Text
                  style={[s.dayLabel, { color: ink, fontWeight: '600' }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {formatDate(locale, day.timestamp, { weekday: 'short' })}
                </Text>
                <Text
                  style={[
                    s.dayNumber,
                    { color: ink, fontSize: 19, fontWeight: '700' },
                  ]}
                >
                  {day.dayOfMonth}
                </Text>
                {day.completedCount > 0 ? (
                  <Ionicons name="checkmark" size={16} color={ink} />
                ) : (
                  <View style={{ height: 16 }} />
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  return (
    <GlassCard style={s.weekCard}>
      <View style={s.heroTop}>
        <Text style={s.section} accessibilityRole="header">
          {t('home.week')}
        </Text>
        <AppButton
          title={
            routeSummary === undefined ? t('home.month') : t('calendar.title')
          }
          accessibilityLabel={t('home.openCalendar')}
          secondary
          presentation="text"
          onPress={() => onOpenCalendar()}
        />
      </View>
      {routeSummary !== undefined ? (
        <Text style={s.routeWeekSummary}>{routeSummary}</Text>
      ) : null}
      <View
        testID="home-week-days"
        style={s.weekDays}
        onLayout={({ nativeEvent }) => setRowWidth(nativeEvent.layout.width)}
      >
        {week.days.map((day) => (
          <Pressable
            key={day.timestamp}
            style={s.weekDay}
            accessibilityRole="button"
            onPress={() => onOpenCalendar(day.timestamp)}
            accessibilityLabel={t(day.isToday ? 'home.dayToday' : 'home.day', {
              date: formatDate(locale, day.timestamp, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              }),
              completed: t('home.completed', { count: day.completedCount }),
            })}
          >
            <Text
              style={[s.dayLabel, diameter < 36 && s.compactDayLabel]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {formatDate(locale, day.timestamp, { weekday: 'short' })}
            </Text>
            <View
              testID="home-week-marker"
              style={[s.dayMarker, circleSize, day.isToday && s.todayCircle]}
            >
              <View
                testID="home-week-marker-fill"
                style={[
                  s.dayCircle,
                  day.isToday
                    ? { width: innerDiameter, height: innerDiameter }
                    : circleSize,
                  day.completedCount > 0 && s.completedCircle,
                ]}
              >
                {day.completedCount > 0 ? (
                  <Ionicons name="checkmark" size={20} color={colors.surface} />
                ) : (
                  <Text style={[s.dayNumber, day.isToday && s.todayNumber]}>
                    {day.dayOfMonth}
                  </Text>
                )}
              </View>
            </View>
          </Pressable>
        ))}
      </View>
    </GlassCard>
  );
}

function LatestWorkoutWidget({
  latest,
  onOpen,
}: {
  latest: ReturnType<typeof projectHomeDashboard>['latestWorkout'];
  onOpen: (id: string) => void;
}) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { mass } = useWeightUnits();
  return latest ? (
    <GlassCard style={s.recent}>
      <Text style={s.cardLabel}>{t('home.last')}</Text>
      <Text style={s.recentName}>{latest.session.name}</Text>
      <Text style={s.sub}>
        {formatWorkoutCompletion(locale, latest.session, {
          dateStyle: 'medium',
        })}
      </Text>
      <Text style={s.sub}>{t('home.volume', mass(latest.volume))}</Text>
      <AppButton
        title={t('history.details')}
        onPress={() => onOpen(latest.session.id)}
        secondary
        presentation="text"
      />
    </GlassCard>
  ) : (
    <Text style={s.empty}>{t('home.empty')}</Text>
  );
}

function WorkoutTemplatesWidget({
  templates,
  activeWorkout,
  assignment,
  startTemplate,
}: {
  templates: HomeTemplateDetails[];
  activeWorkout: WorkoutSession | null;
  assignment?: ProgramAssignment | null;
  deloadWeeks?: readonly DeloadWeek[];
  saveDeloadWeek?: (week: DeloadWeek) => Promise<boolean>;
  startTemplate: HomeProps['startTemplate'];
}) {
  const colors = useAppColors();
  const s = useStyles();
  const { t, locale } = useLocalization();
  return (
    <View style={s.templates}>
      <Text style={s.section} accessibilityRole="header">
        {activeWorkout ? t('home.templates') : t('home.moreTemplates')}
      </Text>
      {activeWorkout ? (
        <Text style={s.sub}>{t('home.finishFirst')}</Text>
      ) : null}
      {templates.map((details) => {
        const { template, availableCount } = details;
        const name = workoutTemplateLabel(t, locale, template, assignment);
        const { count, preview } = templatePresentation(details, t, locale);
        const canStart =
          !activeWorkout && (availableCount > 0 || !!template.slots?.length);
        return (
          <GlassCard key={template.id}>
            <View style={s.quick}>
              {template.coverId ? (
                <CoverThumbnail coverId={template.coverId} />
              ) : null}
              <View style={s.templateCopy}>
                <Text style={s.templateName}>{name}</Text>
                <Text style={s.sub}>{count}</Text>
                {preview ? (
                  <Text style={s.sub} accessibilityLabel={preview}>
                    {preview}
                  </Text>
                ) : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('home.startNamed', {
                  name,
                })}
                accessibilityHint={
                  activeWorkout
                    ? t('home.finishHint')
                    : canStart
                      ? undefined
                      : t('home.editTemplate')
                }
                accessibilityState={{ disabled: !canStart }}
                disabled={!canStart}
                onPress={canStart ? () => startTemplate(template) : undefined}
                style={({ pressed }) => [
                  s.templateAction,
                  (pressed || !canStart) && s.pressed,
                ]}
              >
                <Text style={s.templateActionText}>{t('home.start')}</Text>
                <Ionicons
                  name="arrow-forward"
                  size={18}
                  color={colors.primary}
                />
              </Pressable>
            </View>
          </GlassCard>
        );
      })}
    </View>
  );
}

export function HomeDashboard({
  design = 'original',
  onStartEmpty,
  displayName,
  history,
  effortControls,
  activeWorkout,
  onResume,
  startTemplate,
  templates,
  onOpenProfile,
  onOpenProgress,
  createTemplate,
  busy = false,
  assignment,
  archivedPrograms = [],
  assignmentsByTemplate,
  changeProgramArchive,
  exerciseOrders,
  deloadWeeks,
  saveDeloadWeek,
  savePhases,
  startProgramSlot,
}: HomeProps) {
  const colors = useAppColors();
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { mass, recordedWeight } = useWeightUnits();
  const homeLayout = useHomeLayout();
  const raw = design === 'raw';
  const isRoute = raw || design === 'bca';
  const { scheme } = useAppTheme();
  const { width: screenWidth, fontScale: planScale } = useWindowDimensions();
  const artworkSize = Math.min(
    152,
    Math.round(screenWidth * (planScale > 1.3 ? 0.25 : 0.31)),
  );
  const darkRoute = !raw && isRoute && scheme === 'dark';
  const [routeStats, setRouteStats] = useState<{
    exerciseId: string;
    name: string;
  }>();
  const [anchor, setAnchor] = useState<LayoutRectangle>();
  const [focusMetric, setFocusMetric] = useState<HomeWidgetId | MetricId>();
  const [adding, setAdding] = useState(false);
  const [editingLayout, setEditingLayout] = useState(false);
  const [draft, setDraft] = useState<HomeLayout | null>(null);
  const draftRef = useRef<HomeLayout | null>(null);
  const {
    attachRef,
    control: dragScroll,
    dragging,
    onScroll: onHomeScroll,
    onLayout: onHomeScrollLayout,
    onContentSizeChange,
  } = useProgramScroll();
  function beginEditing() {
    if (
      homeLayout.loading ||
      homeLayout.saving ||
      homeLayout.loadError ||
      editingLayout
    )
      return false;
    if (!draftRef.current) {
      const next = {
        ...savedLayout,
        widgets: savedLayout.widgets.map((item) => ({ ...item })),
      };
      draftRef.current = next;
      setDraft(next);
      homeLayout.clearSaveError();
    }
    return true;
  }
  function cancelEditing() {
    if (homeLayout.saving) return;
    draftRef.current = null;
    setDraft(null);
    dragScroll.stop();
  }
  function moveBlock(id: HomeWidgetId, target: HomeWidgetId) {
    const current = draftRef.current;
    if (!current || homeLayout.saving) return;
    const from = current.widgets.findIndex((item) => item.id === id);
    const to = current.widgets.findIndex((item) => item.id === target);
    if (from < 0 || to < 0 || from === to) return;
    const widgets = [...current.widgets];
    widgets.splice(to, 0, widgets.splice(from, 1)[0]);
    const next = { ...current, widgets };
    draftRef.current = next;
    setDraft(next);
  }
  async function saveEditing(layout: HomeLayout) {
    if (await homeLayout.save(layout)) {
      draftRef.current = null;
      setDraft(null);
      setAdding(false);
      setEditingLayout(false);
    }
  }
  useEffect(() => {
    if (!draft) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!homeLayout.saving) {
        draftRef.current = null;
        setDraft(null);
        dragScroll.stop();
      }
      return true;
    });
    return () => back.remove();
  }, [draft, homeLayout.saving, dragScroll]);
  const guardedResume = () => {
    if (!draftRef.current) onResume();
  };
  const guardedStart = (template: WorkoutTemplate) => {
    if (!draftRef.current) startTemplate(template);
  };
  const guardedProfile = onOpenProfile
    ? () => {
        if (!draftRef.current) onOpenProfile();
      }
    : undefined;
  const [now, setNow] = useState(Date.now);
  const [calendarDate, setCalendarDate] = useState<number>();
  const [resultId, setResultId] = useState<string>();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const openResult = (id: string) => {
    if (!draftRef.current) setResultId(id);
  };
  const [gridTop, setGridTop] = useState(0);
  const [rowOffsets, setRowOffsets] = useState<Record<string, number>>({});
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    // A retained tab can resume after midnight without an AppState change.
    const frame = requestAnimationFrame(() => {
      const resumedAt = Date.now();
      setNow((previous) =>
        Math.floor(previous / 60000) === Math.floor(resumedAt / 60000)
          ? previous
          : resumedAt,
      );
    });
    const timer = setInterval(refresh, 60_000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      subscription.remove();
    };
  }, []);
  const dashboardHistory = useMemo(
    () => (isRoute ? history.filter((item) => isPriorWorkout(item)) : history),
    [history, isRoute],
  );
  const data = useMemo(
    () => projectHomeDashboard(dashboardHistory, activeWorkout, templates, now),
    [dashboardHistory, activeWorkout, templates, now],
  );
  const program = useMemo(
    () =>
      projectHomeProgram(assignment, history, templates, now, exerciseOrders),
    [assignment, history, templates, now, exerciseOrders],
  );
  const comparison = useMemo(
    () => (isRoute ? routeComparison(history, now) : undefined),
    [history, isRoute, now],
  );
  const routeWeek = useMemo(
    () =>
      isRoute
        ? routeWeekCounts(
            assignment,
            history,
            data.week.days.map((day) => day.timestamp),
          )
        : undefined,
    [isRoute, assignment, history, data.week.days],
  );
  const routeSummary = routeWeek
    ? [
        `${formatNumber(locale, routeWeek.completed)}/${formatNumber(locale, routeWeek.planned)}`,
        t('plan.completed'),
      ].join(' · ')
    : t('home.workouts', { count: data.week.completedCount });
  const loggedSet = (weight: number, reps: number) =>
    t('progress.loggedSet', {
      ...recordedWeight(weight),
      reps: formatNumber(locale, reps),
    });

  const latestToday =
    data.latestWorkout &&
    workoutCompletionDay(data.latestWorkout.session) ===
      localDate(new Date(now))
      ? data.latestWorkout
      : null;
  const featured = program ? program.details : data.primaryTemplate;
  const template = featured?.template;
  const [pictures, setPictures] = useState<Map<string, string[]>>();
  const previewIds = previewOpen
    ? JSON.stringify(template?.exerciseIds)
    : undefined;
  useEffect(() => {
    if (!previewIds) return;
    let current = true;
    const keys = (JSON.parse(previewIds) as string[]).map(exerciseEquipmentKey);
    void AsyncStorage.multiGet(keys)
      .then((rows) => {
        if (!current) return;
        const saved = new Map<string, string[]>();
        for (const [key, value] of rows) {
          const ids = parseExerciseEquipment(value);
          if (ids) saved.set(key, ids);
        }
        setPictures(saved);
      })
      .catch(() => {
        /* The library defaults remain available offline. */
      });
    return () => {
      current = false;
    };
  }, [previewIds]);
  const exercise = activeWorkout?.exercises[activeWorkout.currentExerciseIndex];
  const equipmentId = activeWorkout
    ? exercise?.libraryId
    : template?.exerciseIds.map(findExercise).find(Boolean)?.id;
  const imageKey = activeWorkout
    ? findExercise(exercise?.libraryId ?? '')?.imageKey
    : template?.exerciseIds.map(findExercise).find(Boolean)?.imageKey;
  const templateName = template
    ? workoutTemplateLabel(t, locale, template, assignment)
    : '';
  const scheduledDay = program?.slot.date.split('-').map(Number);
  const scheduledDate =
    scheduledDay &&
    formatDate(
      locale,
      new Date(
        scheduledDay[0],
        scheduledDay[1] - 1,
        scheduledDay[2],
        12,
      ).getTime(),
      {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      },
    );
  const presentation = featured && templatePresentation(featured, t, locale);
  const startFeatured = () => {
    if (draftRef.current || !template || busy) return;
    if (program) {
      if (program.slot.date === localDate() && startProgramSlot) {
        startProgramSlot(program.slot, template);
      }
    } else {
      guardedStart(template);
    }
  };
  const showResult = !activeWorkout && !program?.isToday ? latestToday : null;
  const openPreview = () => {
    if (!draftRef.current) {
      setPictures(undefined);
      setPreviewOpen(true);
    }
  };
  let hero: HomeHeroState;
  let action: () => void;
  if (activeWorkout) {
    const recorded = completedSetCount(activeWorkout);
    const setCount = activeWorkout.exercises.reduce(
      (total, item) => total + item.sets.length,
      0,
    );
    hero = {
      badge: t('home.inProgress'),
      context: activeWorkout.name,
      title: exercise
        ? workoutExerciseLabel(locale, exercise)
        : activeWorkout.name,
      meta: [
        t('history.completedSets', { count: recorded }),
        t('home.planned', { count: setCount }),
      ].join(' · '),
      progress: setCount ? Math.min(1, recorded / setCount) : undefined,
      imageKey,
      equipmentId,
      action: t('home.resume', { name: activeWorkout.name }),
    };
    action = guardedResume;
  } else if (showResult) {
    hero = {
      badge: t('workout.saved'),
      title: showResult.session.name,
      meta: [
        t('history.completedSets', {
          count: completedSetCount(showResult.session),
        }),
        t('home.volume', mass(volume(showResult.session))),
      ].join(' · '),
      action: t('history.details'),
    };
    action = () => openResult(showResult.session.id);
  } else if (program && !featured) {
    hero = {
      badge: t('plan.planned'),
      title: programTitle(t, locale, assignment!.program),
      context: scheduledDate || undefined,
      meta: t('plan.unavailable'),
      action: t('plan.manage'),
    };
    action = () => guardedProfile?.();
  } else if (featured && presentation) {
    const day = assignment?.program.days.find(
      (item) => item.key === program?.slot.dayKey,
    );
    hero = {
      badge: program ? t('plan.planned') : t('home.quickStart'),
      context:
        assignment && program
          ? [programTitle(t, locale, assignment.program), scheduledDate].join(
              ' · ',
            )
          : t('home.saved'),
      title: day ? programDayLabel(t, day.key, day.name) : templateName,
      meta: [
        presentation.count,
        t('home.planned', { count: featured.plannedSetCount }),
      ].join(' · '),
      preview: program ? undefined : presentation.preview,
      imageKey,
      equipmentId,
      action:
        program && !program.isToday
          ? t('plan.title')
          : t('home.startNamed', { name: templateName }),
    };
    action = program && !program.isToday ? openPreview : startFeatured;
  } else {
    hero = {
      badge: t('home.templates'),
      title: templates.length ? t('home.noAvailable') : t('home.noTemplates'),
      action: t('templates.create'),
    };
    action = () => {
      if (!draftRef.current) setBuilderOpen(true);
    };
  }
  const freshRoute =
    isRoute && !program && !activeWorkout && !history.length && !!onStartEmpty;
  const canPeek =
    !activeWorkout &&
    !showResult &&
    !!template &&
    (!program || program.isToday) &&
    !freshRoute;
  const routeHero = freshRoute
    ? {
        badge: t('home.quickStart'),
        title: t('workout.emptyStart'),
        context: t('workout.startHint'),
        action: t('templates.start'),
      }
    : {
        ...hero,
        title: activeWorkout?.name ?? hero.title,
        context:
          activeWorkout && exercise
            ? workoutExerciseLabel(locale, exercise)
            : hero.context,
      };
  const openCalendar = (date?: number) => {
    if (!draftRef.current) setCalendarDate(date ?? now);
  };
  const routeDefault = (): HomeLayout => {
    const base = defaultHomeLayout();
    base.widgets.unshift(base.widgets.splice(1, 1)[0]);
    base.widgets.forEach((w) => {
      if (w.id === 'summary' || w.id === 'latest') w.visible = false;
    });
    return base;
  };
  const savedLayout =
    isRoute && !homeLayout.customized ? routeDefault() : homeLayout.layout;
  const layout = draft ?? savedLayout;
  const compact = layout.density === 'compact';
  const rawHero = (preview = false) => (
    <RawHero
      preview={preview}
      coverId={
        activeWorkout
          ? activeWorkout.coverId
          : showResult
            ? showResult.session.coverId
            : freshRoute
              ? undefined
              : template?.coverId
      }
      state={{
        ...routeHero,
        action: activeWorkout
          ? t('workout.continue')
          : canPeek
            ? t('templates.start')
            : routeHero.action,
        context: canPeek ? undefined : routeHero.context,
      }}
      onAction={freshRoute ? onStartEmpty! : action}
      onPreview={canPeek ? openPreview : undefined}
      disabled={busy || Boolean(draft)}
      compact={compact}
    />
  );
  const content = {
    primary: raw ? (
      rawHero()
    ) : isRoute ? (
      <HomeRouteHero
        state={routeHero}
        onAction={freshRoute ? onStartEmpty! : action}
        onPreview={canPeek ? openPreview : undefined}
        disabled={busy || Boolean(draft)}
      />
    ) : (
      <PrimaryWorkoutWidget
        state={hero}
        onAction={action}
        disabled={busy || Boolean(draft)}
        onPreview={
          !activeWorkout &&
          !showResult &&
          template &&
          (!program || program.isToday)
            ? openPreview
            : undefined
        }
      />
    ),
    summary: (
      <TrainingSummaryWidget
        totalVolume={data.fourWeeks.totalVolume}
        completedCount={data.fourWeeks.completedCount}
        onOpen={
          onOpenProgress
            ? () => {
                if (!draftRef.current) onOpenProgress();
              }
            : undefined
        }
      />
    ),
    week: (
      <TrainingWeekWidget
        week={data.week}
        routeSummary={isRoute ? routeSummary : undefined}
        onOpenCalendar={openCalendar}
      />
    ),
    latest: shouldShowLatestWorkout(
      data.latestWorkout?.session.id,
      showResult?.session.id,
    ) ? (
      <LatestWorkoutWidget latest={data.latestWorkout} onOpen={openResult} />
    ) : null,
    templates:
      templates.length &&
      (program || showResult || data.otherTemplates.length) ? (
        <WorkoutTemplatesWidget
          templates={
            program || showResult
              ? templates
                  .map(templateDetails)
                  .filter(
                    (item) =>
                      item.template.id !== template?.id || Boolean(showResult),
                  )
              : data.otherTemplates
          }
          activeWorkout={activeWorkout}
          assignment={assignment}
          startTemplate={guardedStart}
        />
      ) : null,
  };
  const mixed = layout.widgets.some(
    (w) => w.visible && (w.spaceBefore || w.size || w.metric),
  );
  const values: Partial<Record<HomeWidgetId, string>> = {
    week: routeSummary,
    summary: t('home.volume', mass(data.fourWeeks.totalVolume)),
    latest: data.latestWorkout?.session.name ?? t('home.empty'),
    templates: t('home.workouts', { count: templates.length }),
  };
  const tiles = Object.fromEntries(
    HOME_WIDGET_LAYOUT.map(({ id }) => [
      id,
      {
        content: content[id],
        label: t(`home.widget.${id}`),
        value: values[id],
      },
    ]),
  ) as Record<HomeWidgetId, Tile>;
  const rowLayout = (id: string, y: number) =>
    setRowOffsets((current) =>
      current[id] === y ? current : { ...current, [id]: y },
    );

  const loadingLayout = homeLayout.loading && !homeLayout.loadError;
  const editDisabled =
    Boolean(draft) ||
    homeLayout.loading ||
    homeLayout.saving ||
    homeLayout.loadError;
  function customize() {
    homeLayout.clearSaveError();
    setFocusMetric(undefined);
    setEditingLayout(true);
  }
  const items: DashboardGridItem[] = layout.widgets.flatMap((layout) => {
    if (isMetric(layout.id)) return [];
    const definition = HOME_WIDGET_LAYOUT.find(({ id }) => id === layout.id)!;
    const widget = layout.visible ? content[layout.id] : null;
    return widget
      ? [{ id: layout.id, size: definition.defaultSize, content: widget }]
      : [];
  });

  return (
    <View
      style={[
        { flex: 1 },
        raw && { backgroundColor: colors.background },
        darkRoute && s.routeBackground,
      ]}
    >
      <AppScrollView
        branded={!raw}
        dockAware
        ref={attachRef}
        scrollEnabled={!dragging}
        onScroll={onHomeScroll}
        onLayout={onHomeScrollLayout}
        onContentSizeChange={onContentSizeChange}
        contentContainerStyle={[s.content, s.homeContent]}
        sectionPositions={Object.entries(rowOffsets).flatMap(([id, y]) => {
          const metric = layout.widgets.find(
            (w) => w.visible && w.id === id,
          )?.metric;
          return metric || items.some((item) => item.id === id)
            ? [
                {
                  id,
                  label: metric ? metricTitle(t, locale, metric) : id,
                  y: gridTop + y,
                },
              ]
            : [];
        })}
      >
        {raw ? (
          <View>
            <View style={s.greetingRow}>
              <View style={{ flex: 1 }}>
                <RawWordmark />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('home.customize')}
                disabled={editDisabled}
                onPress={customize}
                style={s.rawIcon}
              >
                <Ionicons
                  name="grid-outline"
                  size={22}
                  color={colors.textPrimary}
                />
              </Pressable>
              {onOpenProfile ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('home.openProfile')}
                  onPress={guardedProfile}
                  style={s.rawIcon}
                >
                  <Ionicons
                    name="menu-outline"
                    size={26}
                    color={colors.textPrimary}
                  />
                </Pressable>
              ) : null}
            </View>
            <View style={s.greetingRow}>
              <Text
                style={[
                  s.date,
                  {
                    fontSize: 12,
                    letterSpacing: 1.2,
                    textTransform: 'uppercase',
                    fontWeight: '700',
                    flex: 1,
                    color: colors.textPrimary,
                  },
                ]}
              >
                {formatDate(locale, now, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </Text>
              <Pressable
                accessibilityRole="button"
                disabled={editDisabled || !!draft}
                style={{ minHeight: 44, justifyContent: 'center' }}
                onPress={() =>
                  void homeLayout.save({
                    ...layout,
                    density: compact ? 'regular' : 'compact',
                  })
                }
              >
                <Text style={{ ...typography.body, color: colors.accentText }}>
                  {t(compact ? 'home.densityRegular' : 'home.densityCompact')}
                </Text>
              </Pressable>
            </View>
            {homeLayout.saveError ? (
              <Text accessibilityRole="alert" style={s.sub}>
                {t('home.saveError')}
              </Text>
            ) : null}
          </View>
        ) : (
          <View style={[s.header, compact && s.compactHeader]}>
            <View style={s.greetingRow}>
              <View style={s.greetingCopy}>
                <Text style={s.date}>
                  {formatDate(locale, now, {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}
                </Text>
                <Text style={s.title} accessibilityRole="header">
                  {isRoute
                    ? t('home.today')
                    : displayName?.trim()
                      ? t('home.welcomeNamed', { name: displayName.trim() })
                      : history.length
                        ? t('home.welcomeBack')
                        : t('home.welcome')}
                </Text>
              </View>
              {onOpenProfile ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('home.openProfile')}
                  onPress={guardedProfile}
                  style={({ pressed }) => [s.avatar, pressed && s.pressed]}
                >
                  <Ionicons
                    name="person-outline"
                    size={22}
                    color={colors.primary}
                  />
                </Pressable>
              ) : null}
            </View>
          </View>
        )}
        {!raw ? (
          <AppButton
            title={t('home.customize')}
            secondary
            presentation="text"
            disabled={editDisabled}
            onPress={customize}
          />
        ) : null}
        {homeLayout.loadError ? (
          <GlassCard>
            <Text accessibilityRole="alert" style={s.sub}>
              {t('home.loadError')}
            </Text>
            <AppButton
              title={t('home.retry')}
              secondary
              disabled={homeLayout.loading || homeLayout.saving}
              onPress={() => {
                void homeLayout.load();
              }}
            />
            <AppButton
              title={t('home.reset')}
              secondary
              disabled={homeLayout.loading || homeLayout.saving}
              onPress={() => {
                void homeLayout.save(defaultHomeLayout());
              }}
            />
            {homeLayout.saveError ? (
              <Text accessibilityRole="alert" style={s.sub}>
                {t('home.saveError')}
              </Text>
            ) : null}
          </GlassCard>
        ) : null}
        {loadingLayout ? (
          <ActivityIndicator
            color={colors.primary}
            accessibilityLabel={t('common.loading')}
          />
        ) : mixed ? (
          <WidgetBoard
            rawHome={raw}
            data={{ history, now }}
            layout={layout}
            tiles={tiles}
            disabled={
              homeLayout.loading ||
              homeLayout.saving ||
              homeLayout.loadError ||
              editingLayout
            }
            onEdit={(id, bounds) => {
              setAnchor(bounds);
              setFocusMetric(id);
              homeLayout.clearSaveError();
              setEditingLayout(true);
            }}
            onRowLayout={rowLayout}
            onLayout={(e) => setGridTop(e.nativeEvent.layout.y)}
          />
        ) : (
          <HomeDragGrid
            gap={compact ? spacing.sm : spacing.lg}
            items={items}
            editing={Boolean(draft)}
            disabled={
              homeLayout.loading ||
              homeLayout.saving ||
              homeLayout.loadError ||
              editingLayout
            }
            scroll={dragScroll}
            onBegin={beginEditing}
            onInspect={(id) => {
              cancelEditing();
              setAnchor(undefined);
              setFocusMetric(id);
              setEditingLayout(true);
            }}
            onMove={moveBlock}
            onLayout={(event) => setGridTop(event.nativeEvent.layout.y)}
            onRowLayout={rowLayout}
          />
        )}
        {!loadingLayout && comparison ? (
          <GlassCard style={s.routeComparison}>
            <Text accessibilityRole="header" style={s.section}>
              {t('performance.title')}
            </Text>
            <Text style={s.sub}>
              {catalogLabel(
                locale,
                'exercise',
                comparison.exerciseId,
                comparison.name,
              )}
            </Text>
            <Text style={s.sub}>
              {t('workout.last', {
                summary: loggedSet(
                  comparison.previous.weight,
                  comparison.previous.reps,
                ),
              })}
            </Text>
            <Text style={s.routeResult}>
              {loggedSet(comparison.current.weight, comparison.current.reps)}
            </Text>
            <AppButton
              title={t('technique.statistics')}
              presentation="text"
              secondary
              disabled={Boolean(draft)}
              onPress={() => setRouteStats(comparison)}
            />
          </GlassCard>
        ) : null}
        {!loadingLayout && assignment && startProgramSlot ? (
          <AppButton
            title={t('onboarding.weeklySchedule')}
            secondary
            presentation="text"
            disabled={Boolean(draft)}
            onPress={() => setScheduleOpen(true)}
          />
        ) : null}
        {!loadingLayout &&
        changeProgramArchive &&
        (assignment || archivedPrograms.length) ? (
          <AppButton
            title={t('plan.archiveTitle')}
            secondary
            presentation="text"
            disabled={Boolean(draft)}
            onPress={() => setArchiveOpen(true)}
          />
        ) : null}
        {archiveOpen && changeProgramArchive ? (
          <ProgramArchive
            assignment={assignment}
            archived={archivedPrograms}
            activeWorkout={activeWorkout}
            busy={busy}
            change={changeProgramArchive}
            onClose={() => setArchiveOpen(false)}
          />
        ) : null}
        {scheduleOpen && assignment && startProgramSlot ? (
          <ScreenModal
            visible
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => setScheduleOpen(false)}
          >
            <AppScrollView
              branded
              back={{ onPress: () => setScheduleOpen(false) }}
              style={s.scheduleBackground}
              contentContainerStyle={[s.content, s.homeContent]}
              keyboardShouldPersistTaps="handled"
            >
              <TrainingProgramWeek
                assignment={assignment}
                exerciseOrders={exerciseOrders}
                history={history}
                templates={templates}
                active={Boolean(activeWorkout)}
                now={now}
                onStart={(slot, routine) => {
                  if (busy || slot.date > localDate()) return;
                  setScheduleOpen(false);
                  startProgramSlot(slot, routine);
                }}
                onResume={() => {
                  setScheduleOpen(false);
                  guardedResume();
                }}
                onStartUnscheduled={(routine) => {
                  if (busy) return;
                  setScheduleOpen(false);
                  guardedStart(routine);
                }}
                onManage={() => {
                  setScheduleOpen(false);
                  guardedProfile?.();
                }}
                allowFutureStart={false}
                savePhases={savePhases}
                deload={
                  saveDeloadWeek
                    ? {
                        plans: deloadWeeks,
                        activeWorkout,
                        busy: Boolean(busy),
                        save: saveDeloadWeek,
                      }
                    : undefined
                }
              />
            </AppScrollView>
          </ScreenModal>
        ) : null}
        {routeStats ? (
          <ScreenModal
            visible
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => setRouteStats(undefined)}
          >
            <AppScrollView
              branded
              back={{ onPress: () => setRouteStats(undefined) }}
              contentContainerStyle={s.content}
            >
              <Text accessibilityRole="header" style={s.title}>
                {t('technique.statistics')}
              </Text>
              <ExerciseStatistics
                history={history}
                exerciseId={routeStats.exerciseId}
                name={routeStats.name}
                now={now}
              />
            </AppScrollView>
          </ScreenModal>
        ) : null}
        {calendarDate !== undefined ? (
          <HomeCalendar
            history={history}
            now={now}
            initialDate={calendarDate}
            onClose={() => setCalendarDate(undefined)}
          />
        ) : null}
        {previewOpen && template ? (
          <ScreenModal
            visible
            animationType="slide"
            presentationStyle="pageSheet"
            allowSwipeDismissal
            onRequestClose={() => setPreviewOpen(false)}
          >
            <AppScrollView
              branded
              bounces
              decelerationRate="normal"
              directionalLockEnabled
              style={s.scheduleBackground}
              back={{ onPress: () => setPreviewOpen(false) }}
              contentContainerStyle={[s.content, s.homeContent]}
            >
              <Text accessibilityRole="header" style={s.title}>
                {templateName}
              </Text>
              {scheduledDate ? (
                <Text style={s.sub}>{scheduledDate}</Text>
              ) : null}
              {template.exerciseIds.map((id, index) => {
                const item = findExercise(id);
                if (!item) return null;
                const planned = template.plannedExercises?.find(
                  (exercise) => exercise.exerciseId === id,
                );
                const sets = planned?.sets;
                const first = planned?.plannedSets?.[0];
                const weight = first?.weight ?? planned?.weight;
                const reps = first?.reps;
                const previous =
                  isRoute &&
                  !item.measurement?.match(/duration|distance/) &&
                  !item.perSide
                    ? previousPlanSet(history, template.id, item.id, now)
                    : undefined;
                return (
                  <GlassCard key={index} style={s.planRow}>
                    <View style={s.planCopy}>
                      <Text style={s.templateName}>
                        {catalogLabel(locale, 'exercise', item.id, item.name)}
                      </Text>
                      <Text style={s.sub}>
                        {t('home.planned', {
                          count: sets && validPlannedSets(sets) ? sets : 3,
                        })}
                      </Text>
                      {isRoute &&
                      weight !== undefined &&
                      reps !== undefined &&
                      Number.isFinite(Number(weight.replace(',', '.'))) &&
                      Number.isFinite(Number(reps)) ? (
                        <Text style={s.routeResult}>
                          {t('plan.planned')} ·{' '}
                          {loggedSet(
                            Number(weight.replace(',', '.')),
                            Number(reps),
                          )}
                        </Text>
                      ) : null}
                      {isRoute && planned?.target && reps === undefined ? (
                        <Text style={s.sub}>
                          {t(
                            planned.target.perSide
                              ? 'workout.targetPerSide'
                              : 'workout.target',
                            {
                              min: planned.target.repMin,
                              max: planned.target.repMax,
                              restMin:
                                planned.restSeconds ?? planned.target.restMin,
                              restMax:
                                planned.restSeconds ?? planned.target.restMax,
                            },
                          )}
                        </Text>
                      ) : null}
                      {isRoute ? (
                        <Text style={s.sub}>
                          {previous
                            ? t('entry.previous', {
                                summary: loggedSet(
                                  previous.weight,
                                  previous.reps,
                                ),
                              })
                            : t('entry.noPrevious')}
                        </Text>
                      ) : null}
                    </View>
                    <View
                      testID={'plan-art-' + item.id}
                      accessible={false}
                      importantForAccessibility="no-hide-descendants"
                      accessibilityElementsHidden
                    >
                      <PlanArtwork
                        exercise={item.id}
                        size={artworkSize}
                        selection={pictures?.get(exerciseEquipmentKey(item.id))}
                      />
                    </View>
                  </GlassCard>
                );
              })}
              {!activeWorkout && !busy && (!program || program.isToday) ? (
                <AppButton
                  title={t('home.start')}
                  onPress={() => {
                    if (isRoute) setPreviewOpen(false);
                    startFeatured();
                  }}
                />
              ) : null}
            </AppScrollView>
          </ScreenModal>
        ) : null}
        {resultId ? (
          <ScreenModal
            visible
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => setResultId(undefined)}
          >
            <AppScrollView branded contentContainerStyle={s.content}>
              <WorkoutHistory
                history={history}
                initialWorkoutId={resultId}
                assignmentsByTemplate={assignmentsByTemplate}
                effortControls={effortControls}
                onCloseDetails={() => setResultId(undefined)}
              />
            </AppScrollView>
          </ScreenModal>
        ) : null}
        {builderOpen && createTemplate ? (
          <TemplateEditor
            history={history}
            mode="create"
            busy={busy}
            onCancel={() => setBuilderOpen(false)}
            onSave={async (input) => {
              const result = await createTemplate(input);
              if (result.ok) setBuilderOpen(false);
              return result;
            }}
          />
        ) : null}
        {editingLayout ? (
          <HomeLayoutEditor
            data={{ history, now }}
            rawHome={
              raw
                ? {
                    anchor,
                    tiles: {
                      ...tiles,
                      primary: { ...tiles.primary, content: rawHero(true) },
                      week: {
                        ...tiles.week,
                        content: (
                          <TrainingWeekWidget
                            preview
                            week={data.week}
                            onOpenCalendar={openCalendar}
                          />
                        ),
                      },
                    },
                  }
                : undefined
            }
            startAdding={adding}
            focusMetric={focusMetric}
            initial={layout}
            reset={isRoute ? routeDefault : defaultHomeLayout}
            saving={homeLayout.saving}
            error={homeLayout.saveError}
            onClose={() => {
              setAdding(false);
              setEditingLayout(false);
              setFocusMetric(undefined);
            }}
            onSave={saveEditing}
          />
        ) : null}
      </AppScrollView>
      {draft ? (
        <SafeAreaView edges={['top']} style={s.editBar}>
          <Text style={s.sub}>{t('home.editHint')}</Text>
          <View
            style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}
          >
            <AppButton
              title={t('home.cancel')}
              secondary
              presentation="text"
              disabled={homeLayout.saving}
              onPress={cancelEditing}
            />
            <AppButton
              title={homeLayout.saving ? t('home.saving') : t('home.done')}
              presentation="text"
              disabled={homeLayout.saving || dragging}
              onPress={() => {
                const next = draftRef.current;
                if (next) void saveEditing(next);
              }}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('home.addWidgets')}
              disabled={homeLayout.saving || dragging}
              style={s.avatar}
              onPress={() => {
                setFocusMetric(undefined);
                setAdding(true);
                setEditingLayout(true);
              }}
            >
              <Ionicons name="add" size={24} color={colors.primary} />
            </Pressable>
            <AppButton
              title={t('home.order')}
              secondary
              presentation="text"
              disabled={homeLayout.saving || dragging}
              onPress={() => {
                setFocusMetric(undefined);
                setEditingLayout(true);
              }}
            />
          </View>
          {homeLayout.saveError ? (
            <Text accessibilityRole="alert" style={s.sub}>
              {t('home.saveDraftError')}
            </Text>
          ) : null}
        </SafeAreaView>
      ) : null}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  routeBackground: { backgroundColor: tempoColors.background },
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.xs,
    paddingStart: spacing.md,
  },
  planCopy: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
    paddingVertical: spacing.xs,
  },
  scheduleBackground: { backgroundColor: colors.background },
  routeComparison: {
    borderRadius: radius.xl,
    gap: spacing.xs,
    padding: spacing.md,
  },
  routeWeekSummary: { ...typography.subheadline, color: colors.textPrimary },
  routeResult: { ...typography.headline, color: colors.volumeIncrease },
  editBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 2,
    padding: spacing.md,
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  content: { padding: spacing.md, gap: spacing.sm },
  homeContent: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingBottom: spacing.lg,
  },
  header: { gap: spacing.xl, paddingVertical: spacing.sm },
  compactHeader: { gap: spacing.sm, paddingVertical: spacing.xxs },
  rawIcon: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  greetingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  greetingCopy: { flex: 1, gap: spacing.xs },
  avatar: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  date: { ...typography.caption, color: colors.textSecondary },
  title: { ...typography.largeTitle, color: colors.textPrimary },
  hero: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.lg },
  heroBody: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  progressTrack: {
    flexDirection: 'row',
    height: 4,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.primary },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    backgroundColor: colors.primaryTint,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  badgeText: { ...typography.footnote, color: colors.textPrimary },
  heroTitle: { ...typography.title1, color: colors.textPrimary },
  meta: { ...typography.subheadline, color: colors.textSecondary },
  summary: { gap: spacing.xs },
  statPair: { flexDirection: 'row', gap: spacing.sm },
  statStack: { flexDirection: 'column' },
  statCard: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.xxl,
  },
  statColumn: { flex: 1, minWidth: 0 },
  weekCard: { gap: spacing.xs, padding: spacing.md, borderRadius: radius.xxl },
  weekDays: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xxs,
  },
  weekDay: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  dayLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    maxWidth: '100%',
    textAlign: 'center',
  },
  compactDayLabel: { fontSize: 11 },
  dayMarker: {
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircle: {
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayCircle: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  completedCircle: { backgroundColor: colors.primary },
  dayNumber: { ...typography.caption, color: colors.textSecondary },
  todayNumber: { color: colors.accentText },
  metric: {
    ...typography.title1,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  recent: { gap: spacing.xxs },
  recentName: { ...typography.headline, color: colors.textPrimary },
  empty: { ...typography.footnote, color: colors.textSecondary },
  templateCopy: { flex: 1, minWidth: 0, gap: spacing.xxs },
  templates: { gap: spacing.sm },
  templateName: { ...typography.headline, color: colors.textPrimary },
  templateAction: {
    minWidth: 80,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
  },
  templateActionText: { ...typography.caption, color: colors.accentText },
  pressed: { opacity: 0.6 },
  cardLabel: { ...typography.caption, color: colors.textSecondary },
  sub: { ...typography.footnote, color: colors.textSecondary },
  unit: { ...typography.footnote, color: colors.textSecondary },
  quick: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  section: { ...typography.title3, color: colors.textPrimary },
}));
