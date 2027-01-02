import { nextGymWeek } from '@/lib/training-programs/gym-launch';
import { TrainingProgramWeek } from '@/components/TrainingProgramWeek';
import { FinishReview } from '@/components/FinishReview';
import { GymSettings, useGymHistory } from '@/components/GymSettings';
import { ExerciseGyms } from '@/components/ExerciseGym';
import type { WeightStep } from '@/lib/plate-chain';
import { clearWorkoutPhotos } from '@/components/WorkoutCover';
import { useRawFace } from '@/components/RawPerformance';
import { AnnualWrapped, wrappedTitle } from '@/components/AnnualWrapped';
import { projectActivityBreakdown } from '@/lib/activity-breakdown';
import {
  SessionEffortEditor,
  type SessionEffortControls,
} from '@/components/SessionEffortEditor';
import { KeyboardControls } from '@/components/KeyboardControls';
import { formatMass } from '@/lib/i18n/measurements';
import { useLocales } from 'expo-localization';
import { Personalization } from '@/components/Personalization';
import {
  WeightUnitsProvider,
  useWeightUnits,
} from '@/components/WeightUnitsProvider';
import { displayWeight, resolveWeightUnit } from '@/lib/weight-units';
import { GlassDialog } from '@/components/GlassDialog';
import { ContentScrollView } from '@/components/ContentScrollView';
import { ScrollReturnTransparency } from '@/components/ScrollReturnButton';
import {
  loadCardioTimers,
  waitForCardioWrites,
  type CardioTimer,
} from '@/lib/cardio-timer';
import {
  createThemedStyles,
  useAppColors,
  useAppTheme,
} from '@/components/AppThemeProvider';
import {
  DirectionalIcon as Ionicons,
  LocalizedText as Text,
} from '@/components/LayoutDirection';
import { ScreenModal } from '@/components/ScreenModal';
import { ExerciseCharacterProvider } from '@/components/ExerciseCharacterProvider';
import type { AssetModel } from '@/lib/exercise-variant-model';
import { AppScrollView } from '@/components/AppScrollView';
import { useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import { SharingHub } from '@/components/workout-sharing/SharingHub';
import { SharingClient, sharingConfig } from '@/lib/workout-sharing/client';
import { parsePlanLink } from '@/lib/workout-sharing/links';
import { WorkoutSyncStatus } from '@/components/HistorySyncPanel';
import { useHistorySync } from '@/components/useHistorySync';
import { useAccount } from '@/components/useAccount';
import type { AccountSectionProps } from '@/components/AccountSection';
import { useBackupArchive } from '@/components/useBackupArchive';
import { automaticBackupDue } from '@/lib/backup-policy';
import { importBackupHistory } from '@/lib/history-import';
import {
  LocalDataGate,
  type RunDataOperation,
} from '@/components/LocalDataGate';
import {
  createLocalBackup,
  restoreLocalBackup,
  type PreparedBackup,
} from '@/lib/local-backup';
import { shareBackupFile } from '@/lib/backup-files';
import { exportWorkoutHistoryCsv } from '@/lib/workout-csv-export';
import { useLocalization } from '@/components/LocalizationProvider';
import { catalogLabel, workoutExerciseLabel } from '@/lib/i18n/catalog';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import { presentAppError } from '@/lib/i18n/errors';
import { AppError } from '@/lib/app-error';
import {
  periodLabel,
  periodDescription,
  fixedEstimateNumber,
} from '@/lib/i18n/progress';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  Pressable,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import workoutStorage from '@/lib/workout-storage';
import { personalNotesRepository } from '@/lib/personal-notes-storage';
import manifest from '../app.json';
import { GlassCard } from '@/components/GlassCard';
import {
  DEFAULT_DOCK_TRANSPARENCY,
  Dock,
  type DockTab,
} from '@/components/Dock';
import { HeaderTransparency } from '@/components/BrandHeader';
import { DEFAULT_GLASS_TRANSPARENCY } from '@/components/GlassMaterial';
import { useGlassTransparency } from '@/components/useGlassTransparency';
import { DockSpace } from '@/components/DockSpace';
import { AppButton } from '@/components/AppButton';
import { DashboardViewport } from '@/components/DashboardViewport';
import { HomeDashboard } from '@/components/HomeDashboard';
import { ProfileSettings } from '@/components/ProfileSettings';
import { Onboarding } from '@/components/Onboarding';
import { Confirmation } from '@/components/Confirmation';
import { duration } from '@/lib/workout-time';
import { Workout, successHaptic } from '@/components/Workout';
import { WorkoutHistory } from '@/components/WorkoutHistory';
import { ExercisePerformance } from '@/components/ExercisePerformance';
import { ProgressScrollView } from '@/components/ProgressScrollView';
import { TrainingVolume } from '@/components/TrainingVolume';
import { BodyWeight, type BodyWeightProps } from '@/components/BodyWeight';
import { MuscleProgress } from '@/components/MuscleProgress';
import {
  TabHeaderMeasure,
  TabScene,
  useTabNavigation,
} from '@/components/TabContentMotion';
import { ProgressMusclePane } from '@/components/ProgressMusclePane';
import { SegmentedControl } from '@/components/SegmentedControl';
import { RetainedProgressPane } from '@/components/RetainedProgressPane';
import { BodyWeightRepository, type BodyWeightEntry } from '@/lib/body-weight';
import { workoutRecap } from '@/lib/workout-recap';
import {
  DEFAULT_PROGRESS_PERIOD,
  PROGRESS_PERIODS,
  type ProgressPeriodId,
  projectPeriodAnalytics,
  progressPeriodStart,
} from '@/lib/progress-periods';
import { extendRest, skipRest, workoutIsComplete } from '@/lib/workout-engine';
import { projectVolumeComparison } from '@/lib/progress-volume-comparison';
import {
  WorkoutSession as Session,
  WorkoutTemplate as Template,
} from '@/lib/workout-model';
import { WorkoutRepository } from '@/lib/workout-repository';
import { useRestNotifications } from '@/components/useRestNotifications';
import {
  isCurrentRestCommand,
  parseWorkoutDisplayLink,
  type WorkoutDisplayLink,
} from '@/lib/workout-display-links';
import { WorkoutStore } from '@/lib/workout-store';
import {
  hasMeaningfulWorkoutData,
  initialOnboardingState,
  type OnboardingState,
} from '@/lib/onboarding';
import { OnboardingRepository } from '@/lib/onboarding-repository';
import { ProgramRepository } from '@/lib/training-programs/repository';
import { ProgramAcceptance } from '@/lib/training-programs/acceptance';
import {
  localDate,
  programOrderTemplate,
  templateForProgramSlot,
  timedActivitiesForWorkout,
  type ProjectedProgramSlot,
} from '@/lib/training-programs/schedule';
import { ScheduleWelcome } from '@/components/ScheduleWelcome';
import type { ProgramPhase } from '@/lib/training-programs/model';
import type { ProgramAssignment } from '@/lib/training-programs/assignment';
import {
  deloadTargets,
  deloadWeekFor,
  projectDeload,
  type DeloadWeek,
} from '@/lib/training-programs/deload';
import { resetLocalData } from '@/lib/local-data-reset';
import { HiddenBuiltInsRepository } from '@/lib/hidden-builtins';
import type { TemplateDraft } from '@/lib/workout-templates';
import { progressTypography, radius, spacing, typography } from '@/lib/theme';

function Stats({
  active,
  visible,
  section,
  onSectionChange,
  overviewKey,
  history,
  activeWorkout,
  measurements,
  effortControls,
  assignmentsByTemplate,
}: {
  active: boolean;
  visible: boolean;
  section: 'overview' | 'muscles';
  onSectionChange: (section: 'overview' | 'muscles') => void;
  overviewKey: number;
  history: Session[];
  activeWorkout?: Session;
  measurements: BodyWeightProps & { updatedAt: number };
  effortControls: SessionEffortControls;
  assignmentsByTemplate: ReadonlyMap<string, string>;
}) {
  const raw = useAppTheme().palette === 'raw';
  const face = useRawFace(raw);
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { unit, recordedWeight } = useWeightUnits();
  const { fontScale } = useWindowDimensions();
  const [period, setPeriod] = useState<ProgressPeriodId>(
    DEFAULT_PROGRESS_PERIOD,
  );
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return;
    const refresh = () => {
      const next = Date.now();
      setNow((previous) =>
        Math.floor(previous / 60_000) === Math.floor(next / 60_000)
          ? previous
          : next,
      );
    };
    // A workout can be saved or synchronized within the current minute.
    // Use the actual clock on entry, history changes and foregrounding;
    // only routine timer ticks may skip an unchanged minute.
    const refreshExact = () => setNow(Date.now());
    refreshExact();
    const timer = setInterval(refresh, 60_000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshExact();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [active, history]);
  const analytics = useMemo(
    () => projectPeriodAnalytics(history, period, now),
    [history, period, now],
  );
  const [storedCardio, setStoredCardio] = useState<{
    history: Session[];
    timers?: ReadonlyMap<string, CardioTimer>;
  }>();
  useEffect(() => {
    if (!active) return;
    let current = true;
    void loadCardioTimers(AsyncStorage).then(
      (timers) => {
        if (current) setStoredCardio({ history, timers });
      },
      () => {
        if (current) setStoredCardio({ history });
      },
    );
    return () => {
      current = false;
    };
  }, [active, history]);
  const cardioCurrent = storedCardio?.history === history;
  const cardioTimers = cardioCurrent ? storedCardio?.timers : undefined;
  const activity = useMemo(
    () => projectActivityBreakdown(analytics.workouts, cardioTimers),
    [analytics.workouts, cardioTimers],
  );
  const records = analytics.estimatedOneRepMaxRecords;
  const comparison = useMemo(
    () => projectVolumeComparison(history, period, now),
    [history, period, now],
  );
  const measurementSeries = useMemo(
    () =>
      measurements.entries
        .filter((m) => m.recordedAt <= Math.max(now, measurements.updatedAt))
        .slice(-7),
    [measurements.entries, now, measurements.updatedAt],
  );
  const latestMeasurement = measurementSeries.at(-1);
  const musclesVisible = visible && section === 'muscles';
  return (
    <View style={s.progressPane}>
      <RetainedProgressPane active={section === 'overview'} behind>
        <ProgressScrollView
          period={period}
          onPeriodChange={setPeriod}
          data={{ history, now }}
          editable
          key={overviewKey}
          contentContainerStyle={[s.content, s.progressContent]}
          sections={[
            {
              id: 'overview',
              label: t('progress.title'),
              content: (
                <View style={{ gap: spacing.md }}>
                  <View style={s.progressHeader}>
                    <View style={s.progressHeading}>
                      <Text
                        style={[
                          s.progressTitle,
                          face,
                          raw && { fontSize: 42, lineHeight: 57 },
                        ]}
                        accessibilityRole="header"
                      >
                        {t('progress.title')}
                      </Text>
                      {raw ? null : (
                        <Text style={s.progressSubtitle}>
                          {t('progress.subtitle')}
                        </Text>
                      )}
                    </View>
                  </View>
                  <SegmentedControl
                    options={[
                      { value: 'overview', label: t('progress.overview') },
                      { value: 'muscles', label: t('progress.muscles') },
                    ]}
                    value={section}
                    onChange={onSectionChange}
                    largeText
                  />
                  <View
                    style={s.periods}
                    accessibilityLabel={t('progress.periodGroup')}
                  >
                    {PROGRESS_PERIODS.map((option) => (
                      <Pressable
                        key={option.id}
                        accessibilityRole="button"
                        accessibilityLabel={t('progress.periodAction', {
                          period: periodLabel(t, option.id),
                        })}
                        accessibilityHint={t('progress.periodHint', {
                          period: periodDescription(t, option.id),
                        })}
                        accessibilityState={{ selected: period === option.id }}
                        onPress={() => setPeriod(option.id)}
                        style={({ pressed }) => [
                          s.periodChip,
                          fontScale > 1.3 && s.periodChipLargeText,
                          pressed && s.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            s.periodText,
                            period === option.id && s.periodSelectedText,
                          ]}
                        >
                          {periodLabel(t, option.id)}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ),
            },
            {
              id: 'wrapped',
              label: wrappedTitle,
              content: <AnnualWrapped history={history} now={now} />,
            },
            {
              id: 'volume',
              value: analytics.workoutVolumes.length
                ? t(
                    'progress.valueKg',
                    formatMass(locale, analytics.totalVolume, unit),
                  )
                : t('volume.noData'),
              trend: analytics.workoutVolumes
                .slice(0, 7)
                .reverse()
                .map((w) => w.volume),
              label: t('progress.trainingVolume'),
              content: (
                <>
                  <TrainingVolume
                    totalVolume={analytics.totalVolume}
                    workoutVolumes={analytics.workoutVolumes}
                    period={period}
                    comparison={comparison}
                    now={now}
                  />
                </>
              ),
            },
            {
              id: 'activity',
              value: t('common.setCount', { count: activity.strengthSets }),
              label: t('activity.title'),
              content: (
                <GlassCard style={s.progressCard}>
                  <Text style={s.progressCardTitle} accessibilityRole="header">
                    {t('activity.title')}
                  </Text>
                  <Text style={s.recordName}>{t('activity.strength')}</Text>
                  <Text style={s.sub}>
                    {t('common.setCount', { count: activity.strengthSets })} ·{' '}
                    {t(
                      'progress.valueKg',
                      formatMass(locale, activity.strengthVolume, unit),
                    )}
                  </Text>
                  <Text style={s.recordName}>{t('activity.cardio')}</Text>
                  <Text style={s.sub}>
                    {cardioTimers
                      ? t('activity.duration', {
                          time: duration(activity.cardioMs),
                        })
                      : cardioCurrent
                        ? t('error.workoutOperation')
                        : t('common.loading')}
                  </Text>
                  {activity.unclassifiedSets > 0 ? (
                    <Text style={s.sub}>
                      {t('activity.unknown', {
                        count: activity.unclassifiedSets,
                      })}
                    </Text>
                  ) : null}
                </GlassCard>
              ),
            },
            {
              id: 'records',
              value: records.length
                ? formatNumber(locale, records.length)
                : t('progress.noRecords'),
              label: t('progress.estimated'),
              content: (
                <>
                  <GlassCard style={s.progressCard}>
                    <Text
                      style={s.progressCardTitle}
                      accessibilityRole="header"
                    >
                      {t('progress.estimated')}
                    </Text>
                    <Text style={s.estimateContext}>
                      {t('progress.estimateContext')}
                    </Text>
                    {analytics.excludedSampleCount > 0 ? (
                      <Text style={s.sub}>{t('progress.excluded')}</Text>
                    ) : null}
                    {records.length === 0 ? (
                      <Text style={s.sub}>{t('progress.noRecords')}</Text>
                    ) : (
                      records.slice(0, 6).map((r, i) => (
                        <View
                          key={r.identityKey}
                          style={[
                            s.history,
                            i === Math.min(records.length, 6) - 1 &&
                              s.lastRecord,
                          ]}
                        >
                          <View style={s.recordCopy}>
                            <Text style={s.recordName}>
                              {workoutExerciseLabel(locale, {
                                libraryId: r.exerciseId,
                                name: r.name,
                              })}
                            </Text>
                            <Text style={s.sub}>
                              {t('progress.loggedSet', {
                                ...recordedWeight(r.weight),
                                reps: formatNumber(locale, r.reps),
                              })}
                            </Text>
                          </View>
                          <View style={s.recordValue}>
                            {i === 0 && (
                              <Text style={s.pr}>{t('progress.topPR')}</Text>
                            )}
                            <Text style={s.value2}>
                              {t('progress.valueKg', {
                                ...formatMass(
                                  locale,
                                  r.estimatedOneRepMax,
                                  unit,
                                  (value) => fixedEstimateNumber(locale, value),
                                ),
                              })}
                            </Text>
                          </View>
                        </View>
                      ))
                    )}
                  </GlassCard>
                </>
              ),
            },
            {
              id: 'performance',
              label: t('performance.title'),
              content: (
                <>
                  <ExercisePerformance
                    measurements={measurements.entries}
                    history={history}
                    period={period}
                    now={now}
                  />
                </>
              ),
            },
            {
              id: 'body-weight',
              value: latestMeasurement
                ? t(
                    'progress.valueKg',
                    formatMass(locale, latestMeasurement.kg, unit),
                  )
                : t('body.empty'),
              trend: measurementSeries
                .filter(
                  (m) =>
                    m.recordedAt >=
                    (progressPeriodStart(
                      period,
                      Math.max(now, measurements.updatedAt),
                    ) ?? 0),
                )
                .map((m) => m.kg),
              label: t('body.title'),
              content: (
                <BodyWeight
                  {...measurements}
                  period={period}
                  now={Math.max(now, measurements.updatedAt)}
                />
              ),
            },
            {
              id: 'history',
              value: t('home.workouts', { count: history.length }),
              label: t('history.title'),
              content: (
                <>
                  <WorkoutHistory
                    history={history}
                    effortControls={effortControls}
                    assignmentsByTemplate={assignmentsByTemplate}
                  />
                </>
              ),
            },
          ]}
        />
      </RetainedProgressPane>
      <ProgressMusclePane open={section === 'muscles'} active={musclesVisible}>
        <MuscleProgress
          active={musclesVisible}
          navigationReset={overviewKey}
          history={history}
          activeWorkout={activeWorkout}
          now={now}
          onOverview={() => onSectionChange('overview')}
        />
      </ProgressMusclePane>
    </View>
  );
}
const DOCK_TRANSPARENCY_KEY = 'cresum.dockTransparency';

export default function App() {
  const account = useAccount();
  const { sharedToken } = useLocalSearchParams<{ sharedToken?: string }>();
  const incoming =
    typeof sharedToken === 'string' && /^[a-f0-9]{64}$/.test(sharedToken)
      ? sharedToken
      : undefined;
  const [pendingSharingToken, setPendingSharingToken] = useState(incoming);
  const [seenRouteToken, setSeenRouteToken] = useState(incoming);
  if (incoming !== seenRouteToken) {
    setSeenRouteToken(incoming);
    if (incoming) setPendingSharingToken(incoming);
  }
  const configuration = useMemo(() => sharingConfig(), []);
  const [workoutDisplayLink, setWorkoutDisplayLink] =
    useState<WorkoutDisplayLink>();
  useEffect(() => {
    let alive = true;
    let receivedLink = false;
    const open = (url: string | null) => {
      if (!alive || !url) return;
      const workout = parseWorkoutDisplayLink(url);
      if (workout) {
        setWorkoutDisplayLink(workout);
      } else if (configuration) {
        const parsed = parsePlanLink(url, configuration.host);
        if (parsed) setPendingSharingToken(parsed.token);
      }
    };
    void Linking.getInitialURL().then(
      (url) => {
        if (!receivedLink) open(url);
      },
      () => {},
    );
    const subscription = Linking.addEventListener('url', ({ url }) => {
      receivedLink = true;
      open(url);
    });
    return () => {
      alive = false;
      subscription.remove();
    };
  }, [configuration]);
  return (
    <LocalDataGate>
      {(run, notice, profile, access) => (
        <AppContent
          account={account}
          incomingSharingToken={pendingSharingToken}
          workoutDisplayLink={workoutDisplayLink}
          consumeSharingToken={() => setPendingSharingToken(undefined)}
          localDataAccess={access}
          runDataOperation={run}
          notice={notice}
          initialTab={profile ? 'profile' : 'home'}
        />
      )}
    </LocalDataGate>
  );
}
function AppContent({
  account,
  runDataOperation,
  notice,
  initialTab,
  incomingSharingToken,
  workoutDisplayLink,
  consumeSharingToken,
  localDataAccess,
}: {
  account: AccountSectionProps;
  runDataOperation: RunDataOperation;
  notice: string;
  initialTab: DockTab;
  incomingSharingToken?: string;
  workoutDisplayLink?: WorkoutDisplayLink;
  consumeSharingToken: () => void;
  localDataAccess: { ready: boolean; isReady: () => boolean };
}) {
  const colors = useAppColors();
  const s = useStyles();
  const localization = useLocalization();
  const { width: screenWidth } = useWindowDimensions();
  const { t, locale } = localization;
  const [onboardingState, setOnboardingState] = useState<OnboardingState>(
    initialOnboardingState,
  );
  const region = useLocales()?.[0]?.regionCode;
  const weightUnit = resolveWeightUnit(
    onboardingState.answers.weightPreference,
    region,
  );
  const restNotifications = useRestNotifications(locale, weightUnit);
  const localBackups = useBackupArchive();
  const [store] = useState(
    () =>
      new WorkoutStore(
        new WorkoutRepository(workoutStorage, restNotifications.onCommitted),
      ),
  );
  const { data, ready, busy, error, pendingSet, personalRecord } =
    useSyncExternalStore(store.subscribe, store.getSnapshot);
  const errorProblems = store.getErrorProblems();
  const workoutWriteError = errorProblems.some(
    (problem) =>
      problem instanceof AppError &&
      (problem.code === 'workout_unsaved' ||
        problem.code === 'workout_load_failed'),
  );

  const workoutError = error
    ? errorProblems.length
      ? errorProblems
          .map((problem) =>
            presentAppError(t, problem, 'error.workoutOperation'),
          )
          .join(' ')
      : t('error.workoutOperation')
    : '';
  const [scheduleWelcome, setScheduleWelcome] = useState<{ saved: boolean }>();
  const [assignment, setAssignment] = useState<ProgramAssignment | null>(null);
  const [archivedPrograms, setArchivedPrograms] = useState<ProgramAssignment[]>(
    [],
  );
  const assignmentsByTemplate = useMemo(
    () =>
      new Map(
        [...archivedPrograms, ...(assignment ? [assignment] : [])].flatMap(
          (program) =>
            program.templates.map(({ id }) => [id, program.id] as const),
        ),
      ),
    [archivedPrograms, assignment],
  );
  const archiveOperation = useRef(false);
  const [deloadReview, setDeloadReview] = useState<{
    slot: ProjectedProgramSlot;
    template: Template;
    snapshot?: DeloadWeek;
    plans?: DeloadWeek[];
    conflict: boolean;
    ordinary: boolean;
    today: string;
  }>();
  const [programError, setProgramError] = useState('');
  const programRecovered = useRef(false);
  const [programReady, setProgramReady] = useState(false);
  const {
    active: tab,
    select: setTab,
    press: pressTab,
    transition,
    headerHeight,
    setHeaderHeight,
  } = useTabNavigation(initialTab);
  const scenes = { active: tab, transition, headerHeight };
  const [tabReselections, setTabReselections] = useState<
    Record<DockTab, number>
  >({
    home: 0,
    workout: 0,
    history: 0,
    progress: 0,
    profile: 0,
  });
  const [progressSection, setProgressSection] = useState<
    'overview' | 'muscles'
  >('overview');
  const [progressVisited, setProgressVisited] = useState(
    initialTab === 'progress',
  );
  if (tab === 'progress' && !progressVisited) setProgressVisited(true);
  const [dockSpace, setDockSpace] = useState(78);
  const { homeDesign } = useAppTheme();
  // View preferences belong to the live session, never to its recorded data.
  const gymHistory = useGymHistory();
  const [gymSet, selectGymSet] = useState<string>();
  const [focusSession, setFocusSession] = useState<string>();
  const [increments, setIncrements] = useState<{
    sessionId: string;
    values: Record<string, WeightStep>;
  }>();
  const activeSessionId = data.activeWorkout?.id;
  const focusedWorkout =
    homeDesign.value === 'raw' &&
    !!activeSessionId &&
    activeSessionId === focusSession &&
    !!data.activeWorkout?.exercises.length;
  const hideDock = focusedWorkout && tab === 'workout';
  const steps =
    increments?.sessionId === activeSessionId ? increments?.values : undefined;
  const dockGlass = useGlassTransparency(
    DOCK_TRANSPARENCY_KEY,
    DEFAULT_DOCK_TRANSPARENCY,
  );
  const notificationGlass = useGlassTransparency(
    'cresum.notificationTransparency',
    DEFAULT_GLASS_TRANSPARENCY,
  );
  const headerGlass = useGlassTransparency(
    'cresum.headerTransparency',
    DEFAULT_GLASS_TRANSPARENCY,
  );
  const [sharingEditing, setSharingEditing] = useState(false);
  const [managePlans, setManagePlans] = useState<(() => void) | undefined>();
  const [planSettings, setPlanSettings] = useState<number>();
  const [sharingOpen, setSharingOpen] = useState(!!incomingSharingToken);
  const [sharingToken, setSharingToken] = useState<string | undefined>(
    incomingSharingToken,
  );
  const [seenSharingToken, setSeenSharingToken] =
    useState(incomingSharingToken);
  if (incomingSharingToken !== seenSharingToken) {
    setSeenSharingToken(incomingSharingToken);
    if (incomingSharingToken) {
      setSharingToken(incomingSharingToken);
      setSharingOpen(true);
    }
  }
  const sharingConfiguration = useMemo(() => sharingConfig(), []);
  const sharingClient = useMemo(
    () =>
      sharingConfiguration
        ? new SharingClient(
            sharingConfiguration.endpoint,
            sharingConfiguration.key,
            sharingConfiguration.host,
            fetch,
            account.snapshot.identity && account.invokeSharedPlan
              ? (method, body) =>
                  account.invokeSharedPlan!(
                    account.snapshot.identity!.id,
                    method,
                    body,
                  )
              : undefined,
          )
        : null,
    [sharingConfiguration, account.snapshot.identity, account.invokeSharedPlan],
  );
  const [bodyWeightRepository] = useState(
    () => new BodyWeightRepository(AsyncStorage),
  );
  const [bodyWeightSnapshot, setBodyWeightSnapshot] = useState(() => ({
    entries: [] as BodyWeightEntry[],
    updatedAt: Date.now(),
  }));
  const bodyWeights = bodyWeightSnapshot.entries;
  const setBodyWeights = useCallback((entries: BodyWeightEntry[]) => {
    setBodyWeightSnapshot({ entries, updatedAt: Date.now() });
  }, []);
  const [bodyWeightBusy, setBodyWeightBusy] = useState(false);
  const bodyWeightErrorRef = useRef('');
  const [bodyWeightError, updateBodyWeightError] = useState('');
  const setBodyWeightError = useCallback((message: string) => {
    bodyWeightErrorRef.current = message;
    updateBodyWeightError(message);
  }, []);
  const [onboardingRepository] = useState(
    () => new OnboardingRepository(AsyncStorage),
  );
  const [hiddenRepository] = useState(
    () => new HiddenBuiltInsRepository(AsyncStorage),
  );
  const [hiddenBuiltInIds, setHiddenBuiltInIds] = useState<string[]>([]);
  const [hiddenReady, setHiddenReady] = useState(false);
  const [hiddenBusy, setHiddenBusy] = useState(false);
  const hiddenErrorRef = useRef('');
  const [hiddenError, updateHiddenError] = useState('');
  const setHiddenError = useCallback((message: string) => {
    hiddenErrorRef.current = message;
    updateHiddenError(message);
  }, []);
  const hiddenWrites = useRef(Promise.resolve());
  const hiddenOperation = useRef(false);
  const hiddenEpoch = useRef(0);
  const [onboardingReady, setOnboardingReady] = useState(false);
  const [characterSaving, setCharacterSaving] = useState(false);
  const [characterError, setCharacterError] = useState(false);
  const [characterAttempt, setCharacterAttempt] = useState<AssetModel>();
  const characterOperation = useRef(false);
  const onboardingErrorRef = useRef('');
  const [onboardingError, updateOnboardingError] = useState('');
  const [onboardingErrorKey, setOnboardingErrorKey] = useState<
    'error.onboardingSave' | 'error.onboardingLoad' | 'onboarding.workoutSaved'
  >('error.onboardingSave');
  const setOnboardingError = useCallback(
    (
      message: string,
      key:
        | 'error.onboardingSave'
        | 'error.onboardingLoad'
        | 'onboarding.workoutSaved' = 'error.onboardingSave',
    ) => {
      onboardingErrorRef.current = message;
      updateOnboardingError(message);
      setOnboardingErrorKey(key);
    },
    [],
  );
  const [onboardingLoadFailed, setOnboardingLoadFailed] = useState(false);
  const [onboardingBypass, setOnboardingBypass] = useState(false);
  const [editingPersonalization, setEditingPersonalization] = useState(false);
  const [savingPersonalization, setSavingPersonalization] = useState(false);
  const personalizationOperation = useRef(false);
  const displayMass = (kg: number) => formatMass(locale, kg, weightUnit);
  const [acceptingProgram, setAcceptingProgram] = useState(false);
  const onboardingWrites = useRef(Promise.resolve());
  const onboardingEpoch = useRef(0);
  const resetInProgress = useRef(false);
  const backupInProgress = useRef(false);
  const [summary, setSummary] = useState<Session | null>(null);
  const recap = summary ? workoutRecap(summary, data.history) : null;
  const [finishId, setFinishId] = useState<string | null>(null);
  const confirmFinish =
    finishId !== null && finishId === data.activeWorkout?.id;
  const [discardSessionId, setDiscardSessionId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [resetError, setResetError] = useState<{ problem: unknown }>();
  useEffect(() => {
    void store.load();
    let mounted = true;
    const epoch = onboardingEpoch.current;
    const visibilityEpoch = hiddenEpoch.current;
    void bodyWeightRepository.load().then(
      (entries) => {
        if (mounted && onboardingEpoch.current === epoch)
          setBodyWeights(entries);
      },
      (problem: Error) => {
        if (mounted && onboardingEpoch.current === epoch)
          setBodyWeightError(problem.message);
      },
    );
    void hiddenRepository
      .load()
      .then(
        (ids) => {
          if (mounted && hiddenEpoch.current === visibilityEpoch)
            setHiddenBuiltInIds(ids);
        },
        () => {
          if (mounted && hiddenEpoch.current === visibilityEpoch)
            setHiddenError(
              'Hidden workout settings are unavailable. All built-ins remain visible.',
            );
        },
      )
      .finally(() => {
        if (mounted && hiddenEpoch.current === visibilityEpoch)
          setHiddenReady(true);
      });
    void onboardingRepository
      .load()
      .then(
        (state) => {
          if (mounted && onboardingEpoch.current === epoch) {
            setOnboardingState(state);
            setOnboardingLoadFailed(false);
            if (
              state.status === 'completed' &&
              state.step === 'complete' &&
              state.answers.bodyWeightKg?.trim()
            ) {
              void bodyWeightRepository
                .record(state.answers.bodyWeightKg, Date.now(), true)
                .then(
                  (entries) => {
                    if (mounted && onboardingEpoch.current === epoch)
                      setBodyWeights(entries);
                  },
                  (problem: Error) => {
                    if (mounted && onboardingEpoch.current === epoch)
                      setBodyWeightError(problem.message);
                  },
                );
            }
          }
        },
        (problem: Error) => {
          if (mounted && onboardingEpoch.current === epoch) {
            setOnboardingError(problem.message, 'error.onboardingLoad');
            setOnboardingLoadFailed(true);
          }
        },
      )
      .finally(() => {
        if (mounted && onboardingEpoch.current === epoch)
          setOnboardingReady(true);
      });
    return () => {
      mounted = false;
    };
  }, [
    store,
    onboardingRepository,
    hiddenRepository,
    bodyWeightRepository,
    setBodyWeights,
    setBodyWeightError,
    setHiddenError,
    setOnboardingError,
  ]);
  const queueOnboardingSave = (
    next: OnboardingState,
    recordBodyDetails = true,
  ): Promise<void> => {
    if (resetInProgress.current)
      return Promise.reject(new Error('Reset in progress.'));
    const write = onboardingWrites.current
      .catch(() => undefined)
      .then(async () => {
        if (
          recordBodyDetails &&
          next.status === 'completed' &&
          next.step === 'complete' &&
          next.answers.bodyWeightKg?.trim()
        ) {
          const entries = await bodyWeightRepository.record(
            next.answers.bodyWeightKg,
            Date.now(),
            true,
          );
          if (!resetInProgress.current) setBodyWeights(entries);
        }
        await onboardingRepository.save(next);
      });
    onboardingWrites.current = write.catch(() => undefined);
    return write;
  };
  const selectArtworkModel = async (model: AssetModel) => {
    if (
      !['male', 'female'].includes(model) ||
      characterOperation.current ||
      !onboardingReady ||
      !programReady ||
      Boolean(programError) ||
      onboardingLoadFailed ||
      onboardingError ||
      resetInProgress.current ||
      backupInProgress.current ||
      !localDataAccess.isReady() ||
      busy ||
      editingPersonalization ||
      acceptingProgram
    )
      return;
    const epoch = onboardingEpoch.current;
    characterOperation.current = true;
    setCharacterAttempt(model);
    setCharacterSaving(true);
    setCharacterError(false);
    const next = {
      ...onboardingState,
      answers: { ...onboardingState.answers, artworkModel: model },
    };
    try {
      await queueOnboardingSave(next, false);
      if (onboardingEpoch.current === epoch) setOnboardingState(next);
    } catch {
      if (onboardingEpoch.current === epoch) setCharacterError(true);
    } finally {
      characterOperation.current = false;
      setCharacterSaving(false);
    }
  };
  /* eslint-disable react-hooks/refs -- Stored saver runs only during awaited acceptance, never during render. */
  const [programAcceptance] = useState(
    () =>
      new ProgramAcceptance(
        new ProgramRepository(AsyncStorage),
        store,
        (next) => queueOnboardingSave(next),
      ),
  );
  /* eslint-enable react-hooks/refs */
  const saveProgramPhases = async (
    expected: ProgramAssignment,
    phases: ProgramPhase[],
  ) => {
    if (resetInProgress.current || !localDataAccess.isReady()) return false;
    const epoch = onboardingEpoch.current;
    const result = await programAcceptance.changePhases(expected, phases);
    if (
      !result.assignment ||
      resetInProgress.current ||
      onboardingEpoch.current !== epoch
    )
      return false;
    setAssignment(result.assignment);
    return true;
  };
  const changeProgramArchive = async (
    id: string,
    operation: 'archive' | 'restore',
  ) => {
    if (
      archiveOperation.current ||
      resetInProgress.current ||
      !localDataAccess.isReady() ||
      !programReady ||
      programError
    )
      return false;
    archiveOperation.current = true;
    const epoch = onboardingEpoch.current;
    try {
      const result = await programAcceptance.changeArchive(id, operation);
      if (
        result.status !== 'accepted' ||
        resetInProgress.current ||
        onboardingEpoch.current !== epoch
      )
        return false;
      setAssignment(result.assignment ?? null);
      setArchivedPrograms(result.archived ?? []);
      setDeloadReview(undefined);
      setScheduleWelcome(undefined);
      return true;
    } finally {
      archiveOperation.current = false;
    }
  };
  const assignGymProgram = async (proposal: ProgramAssignment) => {
    if (
      archiveOperation.current ||
      resetInProgress.current ||
      backupInProgress.current ||
      !localDataAccess.isReady() ||
      !programReady ||
      programError ||
      !onboardingReady ||
      onboardingLoadFailed ||
      personalizationOperation.current ||
      acceptingProgram
    )
      return false;
    archiveOperation.current = true;
    const epoch = onboardingEpoch.current;
    try {
      const result = await programAcceptance.accept(proposal, onboardingState, {
        expected: assignment,
      });
      if (resetInProgress.current || epoch !== onboardingEpoch.current)
        return false;
      if (
        result.status !== 'accepted' ||
        result.assignment?.id !== proposal.id
      ) {
        if (result.status === 'pending')
          setProgramError(t('error.programSave'));
        return false;
      }
      setAssignment(result.assignment);
      setArchivedPrograms(result.archived ?? []);
      setDeloadReview(undefined);
      setScheduleWelcome(undefined);
      return true;
    } finally {
      archiveOperation.current = false;
    }
  };
  const recoverProgram = async () => {
    const epoch = onboardingEpoch.current;
    const result = await programAcceptance.recover();
    if (resetInProgress.current || onboardingEpoch.current !== epoch) return;
    if (result.status === 'accepted' || result.status === 'empty') {
      setAssignment(result.assignment ?? null);
      setArchivedPrograms(result.archived ?? []);
      setProgramError('');
    }
    if (result.status === 'accepted') {
      const next = await onboardingRepository.load();
      if (!resetInProgress.current && onboardingEpoch.current === epoch) {
        setOnboardingState(next);
        setOnboardingError('');
        setOnboardingLoadFailed(false);
      }
    } else if (result.status !== 'empty')
      setProgramError(
        result.error ??
          'Program recovery is pending. Your workouts remain available.',
      );
  };
  useEffect(() => {
    if (ready && onboardingReady && !programRecovered.current) {
      programRecovered.current = true;
      void recoverProgram()
        .catch(() =>
          setProgramError(
            'Program recovery is pending. Your workouts remain available.',
          ),
        )
        .finally(() => setProgramReady(true));
    }
    // Recovery runs once per load, after both repositories are ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, onboardingReady]);
  const closePersonalization = () => {
    if (!personalizationOperation.current) setEditingPersonalization(false);
  };
  const savePersonalization = async (answers: OnboardingState['answers']) => {
    if (personalizationOperation.current) return;
    if (
      !onboardingReady ||
      onboardingLoadFailed ||
      resetInProgress.current ||
      backupInProgress.current ||
      !localDataAccess.isReady()
    ) {
      throw new Error('Profile storage is unavailable.');
    }
    const next = {
      ...onboardingState,
      ...(onboardingState.status === 'completed'
        ? { step: 'complete' as const }
        : {}),
      answers,
    };
    personalizationOperation.current = true;
    setSavingPersonalization(true);
    try {
      await queueOnboardingSave(next, false);
      setOnboardingState(next);
      setEditingPersonalization(false);
    } finally {
      personalizationOperation.current = false;
      setSavingPersonalization(false);
    }
  };
  const saveOnboardingProgress = (next: OnboardingState) => {
    if (resetInProgress.current) return;
    setOnboardingState(next);
    void queueOnboardingSave(next).catch(() => {
      setOnboardingLoadFailed(false);
      setOnboardingError(
        'Onboarding progress could not be saved. Retry before closing the app.',
      );
    });
  };
  const completeOnboarding = async (
    next: OnboardingState,
    proposal?: ProgramAssignment,
  ) => {
    const epoch = onboardingEpoch.current;
    if (proposal) {
      setAcceptingProgram(true);
      const result = await programAcceptance.accept(proposal, next);
      if (result.status !== 'accepted')
        throw Error(result.error ?? 'Program saving is pending. Try again.');
      if (resetInProgress.current || onboardingEpoch.current !== epoch) return;
      setAssignment(result.assignment!);
      setArchivedPrograms(result.archived ?? []);
      setProgramError('');
    } else await queueOnboardingSave(next);
    if (resetInProgress.current || onboardingEpoch.current !== epoch) return;
    setOnboardingError('');
    setOnboardingState(next);
    if (proposal) setScheduleWelcome({ saved: !proposal.scheduleSkipped });
    setAcceptingProgram(false);
    setEditingPersonalization(false);
    setTab('home');
  };
  const createFirstWorkout = async (draft: TemplateDraft) => {
    const result = await store.createTemplate(draft);
    if (result.ok) {
      try {
        await completeOnboarding({
          ...onboardingState,
          status: 'completed',
          step: 'complete',
        });
      } catch {
        // The durable custom workout independently identifies a returning user.
        // Never retry creation to repair the separate onboarding record.
        setOnboardingError(
          'Your workout was saved. Onboarding status could not be saved.',
          'onboarding.workoutSaved',
        );
      }
    }
    return result;
  };
  const showOnboarding =
    onboardingReady &&
    !onboardingBypass &&
    !hasMeaningfulWorkoutData(data) &&
    onboardingState.status !== 'completed';
  const startEmpty = () => {
    if (data.activeWorkout) {
      setTab('workout');
      return;
    }
    try {
      store.startEmpty(t('workout.oneOff'));
      setTab('workout');
    } catch (problem) {
      Alert.alert(
        t('plan.startError'),
        presentAppError(t, problem, 'error.workoutOperation'),
      );
    }
  };
  const archivedTemplateIds = useMemo(
    () =>
      new Set(
        archivedPrograms.flatMap(({ templates }) =>
          templates.map(({ id }) => id),
        ),
      ),
    [archivedPrograms],
  );
  const programTemplateHidden = useCallback(
    (id: string) =>
      archivedTemplateIds.has(id) ||
      (!programReady && id.startsWith('program-')),
    [archivedTemplateIds, programReady],
  );
  const startTemplate = (template: Template) => {
    if (archiveOperation.current || programTemplateHidden(template.id)) return;
    if (data.activeWorkout) {
      setTab('workout');
      return;
    }
    try {
      store.start(template);
      setTab('workout');
    } catch (problem) {
      Alert.alert(
        t('plan.startError'),
        presentAppError(t, problem, 'error.workoutOperation'),
      );
    }
  };
  const beginProgramSlot = (
    slot: ProjectedProgramSlot,
    template: Template,
    snapshot?: DeloadWeek,
  ) => {
    if (archiveOperation.current || programTemplateHidden(template.id)) return;
    if (store.getSnapshot().data.activeWorkout) {
      setTab('workout');
      return;
    }
    if (store.getSnapshot().busy) return;
    try {
      if (snapshot) store.start(template, slot.context, snapshot);
      else store.start(template, slot.context);
      setTab('workout');
    } catch (problem) {
      Alert.alert(
        t('plan.startPlannedError'),
        presentAppError(t, problem, 'error.workoutOperation'),
      );
    }
  };
  const startProgramSlot = (slot: ProjectedProgramSlot, template: Template) => {
    const { assignmentId, weekIndex } = slot.context;
    if (archiveOperation.current || programTemplateHidden(template.id)) return;
    const today = localDate();
    const plans = store.getSnapshot().data.deloadWeeks;
    const plan =
      slot.date >= today
        ? deloadWeekFor(plans, assignmentId, weekIndex)
        : undefined;
    const projected = projectDeload(template, slot.context, plan);
    const ordinary =
      !plan &&
      weekIndex > 0 &&
      Boolean(
        deloadWeekFor(plans, assignmentId, weekIndex - 1) ||
        data.history.some(
          ({ deload }) =>
            deload?.assignmentId === assignmentId &&
            deload.weekIndex === weekIndex - 1,
        ),
      );
    if (
      !data.activeWorkout &&
      (projected.snapshot || projected.conflict || ordinary)
    ) {
      setDeloadReview({ slot, plans, today, ordinary, ...projected });
      return;
    }
    beginProgramSlot(slot, projected.template, projected.snapshot);
  };
  const updateHiddenBuiltIns = async (next: string[]): Promise<boolean> => {
    if (hiddenOperation.current || resetInProgress.current) return false;
    hiddenOperation.current = true;
    const epoch = hiddenEpoch.current;
    setHiddenBusy(true);
    setHiddenError('');
    const write = hiddenRepository.save(next);
    hiddenWrites.current = write.catch(() => undefined);
    try {
      await write;
      if (hiddenEpoch.current === epoch) setHiddenBuiltInIds(next);
      return true;
    } catch {
      if (hiddenEpoch.current === epoch)
        setHiddenError(
          'Hidden workout settings could not be saved. Try again.',
        );
      return false;
    } finally {
      hiddenOperation.current = false;
      setHiddenBusy(false);
    }
  };
  const visibleTemplates = useMemo(
    () =>
      data.templates.filter(
        (template) =>
          !hiddenBuiltInIds.includes(template.id) &&
          !programTemplateHidden(template.id),
      ),
    [data.templates, hiddenBuiltInIds, programTemplateHidden],
  );
  const cloud = useHistorySync(account, store);
  const csvUndoBatch = useMemo(() => {
    if (!data.csvImportBatch) return undefined;
    const ids = new Set(data.csvImportBatch.workoutIds);
    return {
      id: data.csvImportBatch.id,
      legacy: !data.csvImportBatch.localHashes,
      count: data.history.filter(({ id }) => ids.has(id)).length,
    };
  }, [data.csvImportBatch, data.history]);
  const effortControls: SessionEffortControls = {
    disabled: !ready || busy || !!pendingSet || !localDataAccess.ready,
    update: (id, effort) =>
      localDataAccess.isReady()
        ? store.setSessionEffort(id, effort)
        : Promise.resolve(false),
  };
  const recapWorkout = summary
    ? data.history.find(({ id }) => id === summary.id)
    : undefined;

  const finish = async () => {
    if (!confirmFinish || busy) return;
    const completed = await store.finish(finishId);
    if (!completed) return;
    successHaptic();
    setFinishId(null);
    setSummary(completed);
    setProgressSection('overview');
    setTab('progress');
  };
  const backupOperation = (
    backup?: PreparedBackup,
    mode:
      | 'export'
      | 'csv'
      | 'restore'
      | 'import'
      | 'automatic'
      | 'saved' = 'restore',
  ) => {
    if (
      resetInProgress.current ||
      backupInProgress.current ||
      personalizationOperation.current
    )
      return;
    let importedCount = 0;
    runDataOperation(
      async (allowReloadAfterRecovery) => {
        backupInProgress.current = true;
        let releaseCloud: (() => void) | undefined;
        try {
          releaseCloud = await cloud.quiesce(Boolean(backup));
          // LocalDataGate hides writable screens; let already queued work settle.
          await programAcceptance.waitForPendingWrites();
          await localBackups.repository.waitForPendingWrites();
          await onboardingWrites.current;
          await store.waitForPendingWrites();
          await waitForCardioWrites();
          await hiddenWrites.current;
          await bodyWeightRepository.waitForPendingWrites();
          await personalNotesRepository.waitForPendingWrites();
          const snapshot = store.getSnapshot();
          if (
            !snapshot.ready ||
            snapshot.busy ||
            snapshot.error ||
            onboardingErrorRef.current ||
            bodyWeightErrorRef.current ||
            hiddenErrorRef.current ||
            !programReady
          )
            throw new AppError(
              'backup_unsaved',
              'Save or retry your workout changes before using backup and restore.',
            );
          if (mode === 'csv') {
            if (snapshot.data.history.length)
              await shareBackupFile(
                exportWorkoutHistoryCsv(snapshot.data.history),
                t('csv.export'),
                'csv',
              );
            return '';
          }
          if (mode === 'automatic') {
            if (snapshot.data.activeWorkout || !snapshot.data.history.length)
              return '';
            const livePolicy = await localBackups.repository.load();
            const latestCopy = await localBackups.archive.load();
            if (
              !automaticBackupDue(
                livePolicy,
                latestCopy,
                snapshot.data.history.map((w) => w.id),
                Date.now(),
              )
            )
              return '';
            const saved = await localBackups.archive.save(
              await createLocalBackup(workoutStorage),
            );
            localBackups.setCopy(saved);
            return '';
          }
          if (mode === 'saved') {
            const saved = await localBackups.archive.load();
            if (!saved)
              throw new AppError(
                'backup_no_saved',
                'No usable saved copy is available.',
              );
            await shareBackupFile(saved.backup.text, t('backup.shareTitle'));
            return 'Saved local copy opened for export. Choose a destination to keep it outside this app.';
          }
          if (backup) {
            allowReloadAfterRecovery();
            if (mode === 'import') {
              const count = await importBackupHistory(workoutStorage, backup);
              importedCount = count;
              return `${count} workouts imported. Existing history was kept.`;
            }
            await restoreLocalBackup(workoutStorage, backup);
            return 'Backup restored. Local data was replaced with your selected copy.';
          }
          await shareBackupFile(
            await createLocalBackup(workoutStorage),
            t('backup.shareTitle'),
          );
          return 'Backup sharing finished. A copy is kept only if you chose a save destination.';
        } finally {
          releaseCloud?.();
          backupInProgress.current = false;
        }
      },
      !backup,
      (translate) =>
        mode === 'saved'
          ? translate('backup.savedExport')
          : backup
            ? mode === 'import'
              ? translate('backup.imported', { count: importedCount })
              : translate('backup.restored')
            : translate('backup.shared'),
    );
  };
  useEffect(() => {
    if (
      !ready ||
      !programReady ||
      busy ||
      !localBackups.loaded ||
      !localBackups.supported ||
      localBackups.saving ||
      !localBackups.policy.enabled ||
      data.activeWorkout
    )
      return;
    const check = () => {
      if (
        resetInProgress.current ||
        backupInProgress.current ||
        confirmReset ||
        editingPersonalization ||
        acceptingProgram
      )
        return;
      if (AppState.currentState && AppState.currentState !== 'active') return;
      if (
        automaticBackupDue(
          localBackups.policy,
          localBackups.copy,
          data.history.map((w) => w.id),
          Date.now(),
        )
      )
        backupOperation(undefined, 'automatic');
    };
    const initial = setTimeout(check, 0);
    const timer = setInterval(check, 60_000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
      subscription.remove();
    };
    // The operation reads live stores after pending writes; rerun when history or policy changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    ready,
    programReady,
    busy,
    localBackups.loaded,
    localBackups.supported,
    localBackups.saving,
    localBackups.policy,
    localBackups.copy,
    data.history,
    data.activeWorkout,
    confirmReset,
    editingPersonalization,
    acceptingProgram,
  ]);
  const reset = async () => {
    if (
      resetInProgress.current ||
      backupInProgress.current ||
      busy ||
      characterOperation.current
    )
      return;
    resetInProgress.current = true;
    ++onboardingEpoch.current;
    programAcceptance.invalidate();
    ++hiddenEpoch.current;
    setResetBusy(true);
    setResetError(undefined);
    let releaseCloud: (() => void) | undefined;
    try {
      releaseCloud = await cloud.quiesce(true);
      await resetLocalData(workoutStorage, async () => {
        await localization.store?.waitForPendingWrites();
        await programAcceptance.waitForPendingWrites();
        await localBackups.repository.waitForPendingWrites();
        await onboardingWrites.current;
        await store.waitForPendingWrites();
        await waitForCardioWrites();
        await gymHistory.flush();
        await hiddenWrites.current;
        await bodyWeightRepository.waitForPendingWrites();
        await personalNotesRepository.waitForPendingWrites();
      });
      gymHistory.reset();
      selectGymSet(undefined);
      store.resetAfterLocalDataRemoval();
      try {
        clearWorkoutPhotos();
      } catch (problem) {
        setResetError({ problem });
      }
      restNotifications.onCommitted(null);
      await localization.store?.load();
      await localBackups.refresh();
      setOnboardingState(initialOnboardingState);
      setCharacterError(false);
      setCharacterAttempt(undefined);
      setBodyWeights([]);
      setBodyWeightError('');
      setAcceptingProgram(false);
      setAssignment(null);
      setArchivedPrograms([]);
      setScheduleWelcome(undefined);
      setPlanSettings(undefined);
      setProgramError('');
      setHiddenBuiltInIds([]);
      setHiddenError('');
      setHiddenReady(true);
      setOnboardingError('');
      setOnboardingLoadFailed(false);
      setOnboardingBypass(false);
      setEditingPersonalization(false);
      setSummary(null);
      setDiscardSessionId(null);
      setFinishId(null);
      setProgressVisited(false);
      setProgressSection('overview');
      setTab('home');
      setConfirmReset(false);
    } catch (problem) {
      try {
        setBodyWeights(await bodyWeightRepository.load());
        setBodyWeightError('');
      } catch (measurementError) {
        setBodyWeightError(
          measurementError instanceof Error
            ? measurementError.message
            : 'Saved body weight is unavailable.',
        );
      }
      setResetError({ problem });
    } finally {
      releaseCloud?.();
      resetInProgress.current = false;
      setResetBusy(false);
    }
  };
  const showDock =
    ready &&
    onboardingReady &&
    hiddenReady &&
    !showOnboarding &&
    !acceptingProgram;
  const handledDisplayLink = useRef<WorkoutDisplayLink | undefined>(undefined);
  useEffect(() => {
    if (
      !workoutDisplayLink ||
      workoutDisplayLink === handledDisplayLink.current ||
      !showDock ||
      busy ||
      pendingSet ||
      !localDataAccess.isReady()
    )
      return;
    const current = store.getSnapshot();
    if (current.busy || current.pendingSet) return;
    handledDisplayLink.current = workoutDisplayLink;
    const active = current.data.activeWorkout;
    if (!active) return;
    const now = Date.now();
    if (
      workoutDisplayLink.action !== 'open' &&
      isCurrentRestCommand(workoutDisplayLink, active, now)
    ) {
      store.updateWorkout((session) =>
        workoutDisplayLink.action === 'extend'
          ? extendRest(session, 30, now)
          : skipRest(session),
      );
    }
    setTab('workout');
  }, [
    busy,
    localDataAccess,
    pendingSet,
    setTab,
    showDock,
    store,
    workoutDisplayLink,
  ]);
  const showOnboardingPage =
    ready &&
    onboardingReady &&
    hiddenReady &&
    !(onboardingError && showOnboarding) &&
    (showOnboarding || acceptingProgram);
  const focusEdges = ['left', 'right', 'bottom'] as const;
  const gymControls: import('@/components/GymProfilePage').GymProfileControls =
    {
      value: data.gyms,
      disabled: !ready || busy || !!pendingSet || !localDataAccess.ready,
      change: (action) =>
        localDataAccess.isReady()
          ? store.changeGyms(action)
          : Promise.resolve(false),
    };
  const content = (
    <SafeAreaView
      edges={
        hideDock
          ? focusEdges
          : showDock || showOnboardingPage
            ? ['left', 'right']
            : undefined
      }
      style={[s.root, (showOnboarding || acceptingProgram) && s.onboardingRoot]}
    >
      {planSettings && assignment && ready && localDataAccess.ready ? (
        <ScreenModal
          visible
          animationType="slide"
          onRequestClose={() => setPlanSettings(undefined)}
        >
          <AppScrollView
            branded
            back={{ onPress: () => setPlanSettings(undefined) }}
            contentContainerStyle={{ padding: 16 }}
            keyboardShouldPersistTaps="handled"
          >
            <TrainingProgramWeek
              assignment={assignment}
              exerciseOrders={data.programExerciseOrders}
              history={data.history}
              templates={visibleTemplates}
              active={!!data.activeWorkout}
              now={planSettings}
              allowFutureStart={false}
              onStart={(slot, routine) => {
                if (busy || slot.date > localDate()) return;
                setPlanSettings(undefined);
                startProgramSlot(slot, routine);
              }}
              onManage={() => {
                setPlanSettings(undefined);
                setTab('profile');
              }}
              savePhases={saveProgramPhases}
              deload={{
                plans: data.deloadWeeks,
                activeWorkout: data.activeWorkout,
                busy,
                save: (week) => store.changeDeloadWeek(week),
              }}
            />
          </AppScrollView>
        </ScreenModal>
      ) : null}
      {sharingOpen && ready && localDataAccess.ready ? (
        <ScreenModal
          visible
          animationType="slide"
          onRequestClose={() => {
            if (!busy && !sharingEditing) setSharingOpen(false);
          }}
        >
          <SafeAreaView edges={['left', 'right']} style={s.root}>
            <AppScrollView branded contentContainerStyle={{ padding: 16 }}>
              <SharingHub
                key={
                  (account.snapshot.identity?.id ?? 'unsigned') +
                  (sharingToken ?? '')
                }
                templates={visibleTemplates}
                busy={busy || resetBusy}
                client={sharingClient}
                signedIn={
                  account.snapshot.status === 'signed_in' &&
                  !account.snapshot.busy
                }
                initialToken={sharingToken}
                onClose={() => {
                  setSharingOpen(false);
                  setSharingToken(undefined);
                  consumeSharingToken();
                }}
                onEditorChange={setSharingEditing}
                onCreate={(draft) => store.createTemplate(draft)}
                settingsRow={
                  !sharingToken && managePlans ? (
                    <GymSettings
                      settings={gymHistory}
                      templates={visibleTemplates.filter(
                        (plan) =>
                          !assignmentsByTemplate.has(plan.id) && !plan.origin,
                      )}
                      history={data.history}
                      session={data.activeWorkout}
                      selected={gymSet}
                    />
                  ) : null
                }
                onManage={
                  !sharingToken && managePlans
                    ? () => {
                        setSharingOpen(false);
                        managePlans();
                        setManagePlans(undefined);
                      }
                    : undefined
                }
                onUpdate={(id, draft) => store.updateTemplate(id, draft)}
                onImport={(plan, origin, options) => {
                  if (!localDataAccess.isReady())
                    throw new Error('Local data is busy.');
                  return store.importSharedPlan(plan, origin, options);
                }}
                onStart={(template) => {
                  if (!localDataAccess.isReady())
                    throw new Error('Local data is busy.');
                  const before = store.getSnapshot();
                  if (!before.ready || before.busy || before.data.activeWorkout)
                    throw new Error('Workouts are not ready.');
                  store.start(template);
                  if (
                    store.getSnapshot().data.activeWorkout?.templateId !==
                    template.id
                  )
                    throw new Error('Workout did not start.');
                  setTab('workout');
                  setSharingOpen(false);
                  consumeSharingToken();
                }}
                onContinue={() => {
                  setTab('workout');
                  setSharingOpen(false);
                  consumeSharingToken();
                }}
                hasActiveWorkout={!!data.activeWorkout}
              />
            </AppScrollView>
          </SafeAreaView>
        </ScreenModal>
      ) : null}
      {notice ? (
        <SafeAreaView edges={['top']} style={s.notice}>
          <Text accessibilityRole="alert">{notice}</Text>
        </SafeAreaView>
      ) : null}
      <Confirmation
        visible={confirmReset}
        opaque
        title={t('reset.title')}
        message={t('reset.warning')}
        confirmLabel={t('profile.reset')}
        cancelLabel={t('reset.keep')}
        destructive
        busy={resetBusy}
        busyLabel={t('reset.busy')}
        error={
          resetError
            ? presentAppError(t, resetError.problem, 'error.reset')
            : ''
        }
        onConfirm={() => void reset()}
        onCancel={() => {
          if (resetInProgress.current) return;
          setConfirmReset(false);
          setResetError(undefined);
        }}
      />
      {deloadReview ? (
        <GlassDialog
          transparency={notificationGlass.value}
          onClose={() => setDeloadReview(undefined)}
        >
          <ContentScrollView
            style={s.notificationScroll}
            contentContainerStyle={s.notificationContent}
          >
            <Text accessibilityRole="header" style={s.h3}>
              {t(deloadReview.ordinary ? 'deload.ordinary' : 'deload.title')}
            </Text>
            {deloadReview.conflict ? (
              <Text accessibilityRole="alert" style={s.sub}>
                {t('deload.conflict')}
              </Text>
            ) : null}
            {(
              deloadReview.snapshot?.sessions[0].changes ??
              deloadTargets(deloadReview.template)
            ).map((target) => {
              const sets =
                'sets' in target && typeof target.sets === 'number'
                  ? target.sets
                  : undefined;
              const weight =
                'weight' in target && typeof target.weight === 'string'
                  ? target.weight
                  : undefined;
              const number = (value: number) => formatNumber(locale, value);
              const load = (value: string) =>
                `${formatEntryNumber(locale, displayWeight(value, weightUnit))} ${weightUnit === 'kg' ? t('progress.kg') : 'lb'}`;
              return (
                <View key={target.exerciseId}>
                  <Text style={s.h3}>
                    {catalogLabel(
                      locale,
                      'exercise',
                      target.exerciseId,
                      target.exerciseId,
                    )}
                  </Text>
                  <Text style={s.sub}>
                    {t('deload.sets')} · {number(target.baselineSets)}
                    {sets === undefined ? '' : ` → ${number(sets)}`}
                  </Text>
                  {target.baselineWeight === undefined ? null : (
                    <Text style={s.sub}>
                      {t('deload.load')} · {load(target.baselineWeight)}
                      {weight === undefined ? '' : ` → ${load(weight)}`}
                    </Text>
                  )}
                </View>
              );
            })}
            <AppButton
              title={t('templates.start')}
              disabled={busy}
              onPress={() => {
                setDeloadReview(undefined);
                if (
                  store.getSnapshot().data.deloadWeeks !== deloadReview.plans ||
                  assignment?.id !== deloadReview.slot.context.assignmentId ||
                  localDate() !== deloadReview.today
                )
                  return;
                beginProgramSlot(
                  deloadReview.slot,
                  deloadReview.template,
                  deloadReview.snapshot,
                );
              }}
            />
            <AppButton
              title={t('common.cancel')}
              secondary
              onPress={() => setDeloadReview(undefined)}
            />
          </ContentScrollView>
        </GlassDialog>
      ) : null}
      {tab === 'progress' && summary && recap ? (
        <GlassDialog opaque onClose={() => setSummary(null)}>
          <ContentScrollView
            style={s.notificationScroll}
            contentContainerStyle={s.notificationContent}
          >
            <View style={s.recapTitle}>
              <Ionicons
                name="checkmark-circle"
                size={26}
                color={colors.success}
                accessible={false}
              />
              <Text
                accessibilityRole="header"
                style={[
                  s.recapHeading,
                  screenWidth < 350 && typography.headline,
                ]}
              >
                {t('sync.savedHere')}
              </Text>
            </View>
            <WorkoutSyncStatus
              snapshot={cloud.controls.snapshot}
              workoutId={summary.id}
              signedOut={account.snapshot.status === 'signed_out'}
            />
            <Text style={s.h3}>{summary.name}</Text>
            <Text style={s.recapMetrics}>
              {[
                duration(
                  (summary.finishedAt ?? summary.startedAt) - summary.startedAt,
                ),
                t('home.exercises', { count: recap.exercises }),
                t('progress.valueKg', displayMass(recap.totalVolume)),
              ].join(' · ')}
            </Text>
            <Text style={s.sub}>
              {recap.change === undefined
                ? t('volume.noComparison')
                : t('workout.vsSimilar', {
                    change: [
                      t('progress.valueKg', {
                        ...displayMass(recap.change),
                        value:
                          (recap.change > 0 ? '+' : '') +
                          displayMass(recap.change).value,
                      }),
                      ...(recap.fraction !== undefined &&
                      Number.isFinite(recap.fraction)
                        ? [
                            formatNumber(locale, recap.fraction, {
                              style: 'percent',
                              signDisplay: 'exceptZero',
                              maximumFractionDigits: 1,
                            }),
                          ]
                        : []),
                    ].join(' · '),
                  })}
            </Text>
            {recapWorkout ? (
              <SessionEffortEditor
                key={recapWorkout.id}
                effort={recapWorkout.effort}
                disabled={effortControls.disabled}
                initiallyOpen
                save={(effort) =>
                  effortControls.update(recapWorkout.id, effort)
                }
              />
            ) : null}
            <AppButton
              title={t('common.done')}
              onPress={() => setSummary(null)}
            />
          </ContentScrollView>
        </GlassDialog>
      ) : null}
      <Confirmation
        visible={confirmFinish}
        review={
          confirmFinish && data.activeWorkout ? (
            <FinishReview key={finishId} session={data.activeWorkout} />
          ) : undefined
        }
        transparency={notificationGlass.value}
        title={t('workout.finishTitle')}
        message={
          data.activeWorkout && workoutIsComplete(data.activeWorkout)
            ? t('workout.finishFull')
            : t('workout.finishPartial')
        }
        confirmLabel={
          errorProblems.some(
            (problem) =>
              problem instanceof AppError &&
              problem.code === 'workout_save_failed',
          )
            ? t('common.retry')
            : t('workout.finishSave')
        }
        cancelLabel={t('workout.keepTraining')}
        busy={busy}
        error={workoutError}
        onConfirm={() => {
          void finish();
        }}
        onCancel={() => setFinishId(null)}
      />
      <Confirmation
        visible={
          discardSessionId !== null &&
          data.activeWorkout?.id === discardSessionId
        }
        title={t('workout.discardTitle')}
        message={t('workout.discardMessage')}
        confirmLabel={t('workout.discard')}
        cancelLabel={t('workout.keepTraining')}
        destructive
        busy={busy}
        busyLabel={t('workout.discarding')}
        error={workoutError}
        onConfirm={() => {
          if (!discardSessionId) return;
          void store.discard(discardSessionId).then((discarded) => {
            if (!discarded) return;
            setDiscardSessionId(null);
            setTab('home');
          });
        }}
        onCancel={() => {
          if (!busy) setDiscardSessionId(null);
        }}
      />
      {programError ? (
        <SafeAreaView
          edges={['top']}
          style={s.notice}
          accessibilityRole="alert"
        >
          <Text style={s.sub}>{t('plan.recoveryError')}</Text>
          <AppButton
            title={t('plan.retry')}
            disabled={busy || resetBusy}
            onPress={() => void recoverProgram()}
          />
        </SafeAreaView>
      ) : null}
      {error &&
      workoutWriteError &&
      !confirmFinish &&
      discardSessionId === null ? (
        <GlassDialog
          transparency={notificationGlass.value}
          onClose={() => store.cancelSetWrite()}
        >
          <ContentScrollView
            style={s.notificationScroll}
            contentContainerStyle={s.notificationContent}
          >
            {pendingSet ? (
              <Text accessibilityRole="header" style={s.h3}>
                {t('workout.setWriteFailed', { index: pendingSet.index })}
              </Text>
            ) : null}
            <Text accessibilityRole="alert" style={s.sub}>
              {workoutError}
            </Text>
            <AppButton
              title={
                pendingSet ? t('common.retry') : t('workout.retrySaveLoad')
              }
              disabled={busy}
              onPress={() => void store.retry()}
            />
            {pendingSet ? (
              <AppButton
                title={t('workout.keepTraining')}
                secondary
                disabled={busy}
                onPress={() => store.cancelSetWrite()}
              />
            ) : null}
          </ContentScrollView>
        </GlassDialog>
      ) : null}
      {error &&
      !workoutWriteError &&
      !confirmFinish &&
      discardSessionId === null ? (
        <SafeAreaView
          edges={['top']}
          style={s.notice}
          accessibilityRole="alert"
        >
          <Text style={s.sub}>{workoutError}</Text>
          <AppButton
            title={t('workout.retrySaveLoad')}
            disabled={busy}
            onPress={() => void store.retry()}
          />
        </SafeAreaView>
      ) : null}
      {!ready || !onboardingReady || !hiddenReady ? (
        <View style={s.empty}>
          {busy || !onboardingReady || !hiddenReady ? (
            <ActivityIndicator color={colors.primary} />
          ) : null}
          <Text style={s.sub}>
            {busy || !onboardingReady || !hiddenReady
              ? t('onboarding.loading')
              : t('onboarding.savedUnavailable')}
          </Text>
        </View>
      ) : onboardingError && showOnboarding ? (
        <View style={s.empty}>
          <Text style={s.sub} accessibilityRole="alert">
            {t(onboardingErrorKey)}
          </Text>
          <AppButton
            title={t('onboarding.retry')}
            onPress={() => {
              if (onboardingLoadFailed) {
                const epoch = onboardingEpoch.current;
                void onboardingRepository.load().then(
                  (state) => {
                    if (onboardingEpoch.current !== epoch) return;
                    setOnboardingState(state);
                    setOnboardingError('');
                    setOnboardingLoadFailed(false);
                  },
                  (problem: Error) => {
                    if (onboardingEpoch.current === epoch)
                      setOnboardingError(
                        problem.message,
                        'error.onboardingLoad',
                      );
                  },
                );
              } else {
                void queueOnboardingSave(onboardingState).then(
                  () => setOnboardingError(''),
                  () =>
                    setOnboardingError(
                      'Onboarding progress could not be saved. Retry before closing the app.',
                    ),
                );
              }
            }}
          />
          <AppButton
            title={t('onboarding.bypass')}
            secondary
            onPress={() => setOnboardingBypass(true)}
          />
        </View>
      ) : showOnboardingPage ? (
        <Onboarding
          state={onboardingState}
          history={data.history}
          busy={busy}
          onChange={saveOnboardingProgress}
          onComplete={completeOnboarding}
          onCreateWorkout={createFirstWorkout}
          onExit={() => {
            setEditingPersonalization(false);
            setAcceptingProgram(false);
            setTab('home');
          }}
        />
      ) : (
        <DockSpace.Provider value={hideDock ? 0 : dockSpace}>
          {onboardingError ? (
            <SafeAreaView
              edges={['top']}
              style={s.notice}
              accessibilityRole="alert"
            >
              <Text style={s.sub}>{t(onboardingErrorKey)}</Text>
            </SafeAreaView>
          ) : null}
          <DashboardViewport style={s.tabViewport} history={data.history}>
            {homeDesign.value === 'raw' ? null : (
              <TabHeaderMeasure onHeight={setHeaderHeight} />
            )}
            {homeDesign.value === 'raw' ||
            tab === 'home' ||
            transition?.from === 'home' ? (
              <TabScene
                name="home"
                key={`home-${tabReselections.home}`}
                {...scenes}
              >
                <HomeDashboard
                  design={homeDesign.value}
                  onStartEmpty={startEmpty}
                  displayName={onboardingState.answers.displayName}
                  assignment={assignment}
                  archivedPrograms={archivedPrograms}
                  assignmentsByTemplate={assignmentsByTemplate}
                  changeProgramArchive={changeProgramArchive}
                  exerciseOrders={data.programExerciseOrders}
                  startProgramSlot={startProgramSlot}
                  deloadWeeks={data.deloadWeeks}
                  saveDeloadWeek={(week) => store.changeDeloadWeek(week)}
                  savePhases={saveProgramPhases}
                  effortControls={effortControls}
                  history={data.history}
                  activeWorkout={data.activeWorkout}
                  onResume={() => setTab('workout')}
                  templates={visibleTemplates}
                  busy={busy}
                  createTemplate={(draft) => store.createTemplate(draft)}
                  onOpenProgress={() => setTab('progress')}
                  startTemplate={startTemplate}
                  onOpenProfile={() => setTab('profile')}
                />
                {tab === 'home' && scheduleWelcome ? (
                  <ScheduleWelcome
                    saved={scheduleWelcome.saved}
                    onClose={() => setScheduleWelcome(undefined)}
                  />
                ) : null}
              </TabScene>
            ) : null}
            {tab === 'workout' || transition?.from === 'workout' ? (
              <TabScene
                name="workout"
                key={`workout-${tabReselections.workout}`}
                {...scenes}
              >
                <Workout
                  equipmentSettings={gymHistory}
                  gymMode={gymHistory.mode}
                  progressionPlans={gymHistory.plans}
                  selectedGymSet={gymSet}
                  selectGymSet={selectGymSet}
                  focusMode={focusedWorkout}
                  onFocusModeChange={(enabled) =>
                    setFocusSession(enabled ? activeSessionId : undefined)
                  }
                  weightSteps={steps}
                  onStartPrepared={(draft, values) => {
                    if (archiveOperation.current) return;
                    try {
                      const sessionId = store.startPrepared(draft);
                      if (sessionId) setIncrements({ sessionId, values });
                    } catch (problem) {
                      Alert.alert(
                        t('plan.startError'),
                        presentAppError(t, problem, 'error.workoutOperation'),
                      );
                    }
                  }}
                  onWeightStepChange={(key, step) => {
                    if (activeSessionId)
                      setIncrements({
                        sessionId: activeSessionId,
                        values: { ...steps, [key]: step },
                      });
                  }}
                  onHome={() => setTab('home', true)}
                  session={data.activeWorkout}
                  assignmentsByTemplate={assignmentsByTemplate}
                  programOrderTemplate={programOrderTemplate(
                    assignment,
                    data.activeWorkout,
                    visibleTemplates,
                    data.programExerciseOrders,
                  )}
                  saveExerciseOrder={(move, future) => {
                    if (!localDataAccess.isReady())
                      return Promise.resolve(false);
                    const latest = store.getSnapshot().data;
                    const template = future
                      ? programOrderTemplate(
                          assignment,
                          latest.activeWorkout,
                          latest.templates,
                          latest.programExerciseOrders,
                        )
                      : undefined;
                    return future && !template
                      ? Promise.resolve(false)
                      : store.saveExerciseOrder(move, template);
                  }}
                  timedActivities={timedActivitiesForWorkout(
                    assignment,
                    data.activeWorkout,
                  )}
                  history={data.history}
                  templates={visibleTemplates}
                  templateActions={{
                    management: {
                      hidden: data.templates.filter((item) =>
                        hiddenBuiltInIds.includes(item.id),
                      ),
                      visibilityBusy: hiddenBusy || !hiddenReady,
                      visibility: (id, hidden) =>
                        updateHiddenBuiltIns(
                          hidden
                            ? [...new Set([...hiddenBuiltInIds, id])]
                            : hiddenBuiltInIds.filter((entry) => entry !== id),
                        ),
                      remove: (id) => store.deleteTemplate(id),
                      settings: gymHistory,
                      assigned: (id) => assignmentsByTemplate.has(id),
                    },
                    createTemplate: (draft) => store.createTemplate(draft),
                    updateTemplate: (id, draft) =>
                      store.updateTemplate(id, draft),
                  }}
                  onStartTemplate={startTemplate}
                  gymProgram={{
                    assignment,
                    answers: onboardingState.answers,
                    ready:
                      programReady &&
                      onboardingReady &&
                      !onboardingLoadFailed &&
                      !programError,
                    assign: assignGymProgram,
                    archive: () =>
                      assignment
                        ? changeProgramArchive(assignment.id, 'archive')
                        : Promise.resolve(false),
                  }}
                  onPlanSettings={() => {
                    if (assignment) setPlanSettings(Date.now());
                    else {
                      setManagePlans(undefined);
                      setSharingOpen(true);
                    }
                  }}
                  onStartPlan={() => {
                    if (assignment) {
                      try {
                        const slot = nextGymWeek(
                          assignment,
                          data.history,
                          localDate(),
                        ).nextSlot;
                        if (slot) {
                          startProgramSlot(
                            slot,
                            templateForProgramSlot(
                              assignment,
                              visibleTemplates,
                              slot,
                              data.programExerciseOrders,
                            ),
                          );
                          return;
                        }
                      } catch (problem) {
                        Alert.alert(
                          t('plan.startPlannedError'),
                          presentAppError(t, problem, 'error.workoutOperation'),
                        );
                        return;
                      }
                    }
                    setManagePlans(undefined);
                    setSharingOpen(true);
                  }}
                  onStartEmpty={startEmpty}
                  update={(transform) => store.updateWorkout(transform)}
                  recordSet={(transform, marker) =>
                    store.recordSet(transform, marker)
                  }
                  pendingSet={pendingSet}
                  personalRecord={personalRecord}
                  exerciseRestSeconds={data.exerciseRestSeconds}
                  enableRestNotifications={restNotifications.enable}
                  saveExerciseRest={(sessionId, exerciseId, seconds) =>
                    localDataAccess.isReady()
                      ? store.saveExerciseRest(sessionId, exerciseId, seconds)
                      : Promise.resolve(false)
                  }
                  replaceExercise={(
                    sessionId,
                    exerciseId,
                    candidateId,
                    choice,
                  ) =>
                    localDataAccess.isReady()
                      ? store.replaceExercise(
                          sessionId,
                          exerciseId,
                          candidateId,
                          choice,
                        )
                      : Promise.resolve(false)
                  }
                  removeExercises={(id, exerciseIds, save) =>
                    store.removeExercises(id, exerciseIds, save)
                  }
                  appendGroup={(entries, id) =>
                    store.appendEquipmentGroup(entries, id)
                  }
                  finish={() => {
                    setDiscardSessionId(null);
                    setFinishId(data.activeWorkout?.id ?? null);
                  }}
                  discard={() => {
                    if (!data.activeWorkout || busy) return;
                    setFinishId(null);
                    setDiscardSessionId(data.activeWorkout.id);
                  }}
                  busy={busy}
                />
              </TabScene>
            ) : null}
            {homeDesign.value === 'raw' ||
            tab === 'history' ||
            transition?.from === 'history' ? (
              <TabScene
                name="history"
                key={tabReselections.history}
                {...scenes}
              >
                <AppScrollView dockAware contentContainerStyle={s.content}>
                  <WorkoutHistory
                    history={data.history}
                    effortControls={effortControls}
                    assignmentsByTemplate={assignmentsByTemplate}
                  />
                </AppScrollView>
              </TabScene>
            ) : null}
            {progressVisited ? (
              <TabScene name="progress" {...scenes}>
                <Stats
                  active={tab === 'progress'}
                  visible={
                    tab === 'progress' || transition?.from === 'progress'
                  }
                  section={progressSection}
                  overviewKey={tabReselections.progress}
                  onSectionChange={setProgressSection}
                  history={data.history}
                  activeWorkout={data.activeWorkout ?? undefined}
                  effortControls={effortControls}
                  assignmentsByTemplate={assignmentsByTemplate}
                  measurements={{
                    entries: bodyWeights,
                    updatedAt: bodyWeightSnapshot.updatedAt,
                    busy: bodyWeightBusy || resetBusy,
                    error: bodyWeightError,
                    onRecord: async (value) => {
                      if (resetInProgress.current)
                        throw Error('Reset in progress.');
                      const epoch = onboardingEpoch.current;
                      setBodyWeightBusy(true);
                      try {
                        const entries =
                          await bodyWeightRepository.record(value);
                        if (onboardingEpoch.current === epoch) {
                          setBodyWeights(entries);
                          setBodyWeightError('');
                        }
                      } finally {
                        setBodyWeightBusy(false);
                      }
                    },
                    onRetry: () => {
                      const epoch = onboardingEpoch.current;
                      setBodyWeightBusy(true);
                      void (
                        onboardingState.status === 'completed' &&
                        onboardingState.step === 'complete' &&
                        onboardingState.answers.bodyWeightKg?.trim()
                          ? bodyWeightRepository.record(
                              onboardingState.answers.bodyWeightKg,
                              Date.now(),
                              true,
                            )
                          : bodyWeightRepository.load()
                      )
                        .then(
                          (entries) => {
                            if (onboardingEpoch.current === epoch) {
                              setBodyWeights(entries);
                              setBodyWeightError('');
                            }
                          },
                          (problem: Error) => {
                            if (onboardingEpoch.current === epoch)
                              setBodyWeightError(problem.message);
                          },
                        )
                        .finally(() => setBodyWeightBusy(false));
                    },
                  }}
                />
              </TabScene>
            ) : null}
            <TabScene
              name="profile"
              key={`profile-${tabReselections.profile}`}
              {...scenes}
            >
              {editingPersonalization ? (
                <Personalization
                  answers={onboardingState.answers}
                  region={region}
                  busy={savingPersonalization}
                  onClose={closePersonalization}
                  onSave={savePersonalization}
                />
              ) : (
                <ProfileSettings
                  displayName={onboardingState.answers.displayName}
                  homeDesign={homeDesign}
                  workoutDisplay={restNotifications.display}
                  dockTransparency={dockGlass.value}
                  notificationTransparency={notificationGlass}
                  headerOpacity={100 - headerGlass.value}
                  onHeaderOpacityChange={(value) =>
                    headerGlass.preview(100 - value)
                  }
                  onHeaderOpacityCommit={(value) =>
                    headerGlass.commit(100 - value)
                  }
                  onDockTransparencyChange={dockGlass.preview}
                  onDockTransparencyCommit={dockGlass.commit}
                  account={{
                    ...account,
                    sync: account.historyRpc ? cloud.controls : undefined,
                    deleteAccount: account.deleteAccount
                      ? (id) =>
                          account.deleteAccount!(id, async () => {
                            if (
                              resetInProgress.current ||
                              backupInProgress.current
                            )
                              throw new Error(
                                'Finish the current data operation first.',
                              );
                            return cloud.quiesce(true);
                          })
                      : undefined,
                  }}
                  history={data.history}
                  templates={visibleTemplates}
                  gyms={gymControls}
                  busy={busy || hiddenBusy || characterSaving}
                  version={manifest.expo.version}
                  createTemplate={(draft) => store.createTemplate(draft)}
                  updateTemplate={(templateId, draft) =>
                    store.updateTemplate(templateId, draft)
                  }
                  deleteTemplate={(templateId) =>
                    store.deleteTemplate(templateId)
                  }
                  duplicateTemplate={(templateId) =>
                    store.duplicateTemplate(templateId)
                  }
                  startTemplate={startTemplate}
                  onOpenPlans={(onManage) => {
                    setManagePlans(() => onManage);
                    setSharingOpen(true);
                  }}
                  hideBuiltIn={(templateId) =>
                    updateHiddenBuiltIns([...hiddenBuiltInIds, templateId])
                  }
                  restoreBuiltIn={(templateId) =>
                    updateHiddenBuiltIns(
                      hiddenBuiltInIds.filter((id) => id !== templateId),
                    )
                  }
                  hiddenBuiltInIds={hiddenBuiltInIds}
                  hiddenError={hiddenError}
                  hasActiveWorkout={Boolean(data.activeWorkout)}
                  backup={{
                    policy: localBackups.policy,
                    settingsLoaded: localBackups.loaded,
                    settingsBusy: localBackups.saving,
                    settingsError: localBackups.error,
                    automaticSupported: localBackups.supported,
                    lastCopy: localBackups.copy
                      ? {
                          createdAt: localBackups.copy.createdAt,
                          workouts: localBackups.copy.backup.summary.workouts,
                          routines: localBackups.copy.backup.summary.routines,
                        }
                      : undefined,
                    onPolicy: localBackups.savePolicy,
                    onRetrySettings: localBackups.refresh,
                    onImport: (backup) => backupOperation(backup, 'import'),
                    onCsvExport: () => backupOperation(undefined, 'csv'),
                    onCsvImport: (entries) => {
                      if (
                        !localDataAccess.isReady() ||
                        backupInProgress.current ||
                        resetInProgress.current
                      )
                        return Promise.reject(
                          new AppError('backup_busy', 'Local data is busy.'),
                        );
                      return store.appendCsvHistory(entries);
                    },
                    csvUndo: {
                      batch: csvUndoBatch,
                      onPrepare: (batchId) =>
                        store.prepareCsvImportUndo(
                          batchId,
                          () =>
                            localDataAccess.isReady() &&
                            !backupInProgress.current &&
                            !resetInProgress.current,
                        ),
                      onUndo: (batchId, ids) =>
                        store.undoCsvImport(
                          batchId,
                          () =>
                            localDataAccess.isReady() &&
                            !backupInProgress.current &&
                            !resetInProgress.current,
                          ids,
                        ),
                    },
                    onUseSaved: () => backupOperation(undefined, 'saved'),
                    disabled:
                      !ready ||
                      !programReady ||
                      busy ||
                      hiddenBusy ||
                      bodyWeightBusy ||
                      !onboardingReady ||
                      !hiddenReady,
                    hasActiveWorkout: !!data.activeWorkout,
                    onExport: () => backupOperation(undefined, 'export'),
                    onRestore: (backup) => backupOperation(backup, 'restore'),
                  }}
                  onPersonalize={() => {
                    if (!characterOperation.current && !onboardingLoadFailed)
                      setEditingPersonalization(true);
                  }}
                  onResetLocalData={() => {
                    if (characterOperation.current) return;
                    setResetError(undefined);
                    setConfirmReset(true);
                  }}
                />
              )}
            </TabScene>
          </DashboardViewport>
          {!hideDock && (
            <Dock
              active={tab}
              onChange={(next) => {
                if (!pressTab(next)) return;
                if (next === 'profile') {
                  if (personalizationOperation.current) return;
                  closePersonalization();
                }
                if (next === 'progress') setProgressSection('overview');
                setTabReselections((counts) => ({
                  ...counts,
                  [next]: counts[next] + 1,
                }));
              }}
              onHeightChange={setDockSpace}
              transparency={dockGlass.value}
            />
          )}
        </DockSpace.Provider>
      )}
    </SafeAreaView>
  );
  return (
    <ExerciseCharacterProvider
      value={{
        model: onboardingState.answers.artworkModel ?? 'male',
        pendingModel: characterSaving ? characterAttempt : undefined,
        saving: characterSaving,
        error: characterError,
        disabled:
          !programReady ||
          Boolean(programError) ||
          !onboardingReady ||
          onboardingLoadFailed ||
          Boolean(onboardingError) ||
          !localDataAccess.ready ||
          busy ||
          resetBusy ||
          editingPersonalization ||
          acceptingProgram,
        select: selectArtworkModel,
        retry: characterAttempt
          ? () => selectArtworkModel(characterAttempt)
          : undefined,
      }}
    >
      <HeaderTransparency.Provider value={headerGlass.value}>
        <ScrollReturnTransparency.Provider value={dockGlass.value}>
          <WeightUnitsProvider unit={weightUnit}>
            <KeyboardControls
              bottomOverlay={showDock && !hideDock ? dockSpace : 0}
            >
              <ExerciseGyms.Provider value={gymControls}>
                {content}
              </ExerciseGyms.Provider>
            </KeyboardControls>
          </WeightUnitsProvider>
        </ScrollReturnTransparency.Provider>
      </HeaderTransparency.Provider>
    </ExerciseCharacterProvider>
  );
}
const useStyles = createThemedStyles((colors) => ({
  root: { flex: 1, backgroundColor: colors.background },
  onboardingRoot: { backgroundColor: colors.surface },
  progressPane: { flex: 1, overflow: 'hidden' },
  tabViewport: { flex: 1 },
  content: {
    padding: spacing.md,
    gap: spacing.lg,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  notice: { padding: spacing.md, gap: spacing.xs },
  notificationScroll: { flexGrow: 0, flexShrink: 1 },
  notificationContent: { gap: spacing.sm },
  recapTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  recapHeading: { ...typography.title3, color: colors.textPrimary, flex: 1 },
  recapMetrics: { ...typography.subheadline, color: colors.textSecondary },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  title: { ...typography.largeTitle, color: colors.textPrimary },
  sub: { ...typography.footnote, color: colors.textSecondary },
  progressContent: { gap: spacing.md },
  progressHeader: { gap: spacing.sm },
  progressHeading: { gap: spacing.xxs },
  progressTitle: { ...progressTypography.title, color: colors.textEmphasis },
  progressSubtitle: {
    ...progressTypography.explanation,
    color: colors.textSecondary,
  },
  progressCard: { padding: spacing.md, borderRadius: radius.xxl },
  progressCardTitle: {
    ...progressTypography.sectionTitle,
    color: colors.textEmphasis,
  },
  estimateContext: {
    ...typography.footnote,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
    marginBottom: 0,
  },
  periods: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.xxs,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.lg,
  },
  periodChip: {
    flexGrow: 1,
    flexBasis: 44,
    minWidth: 44,
    minHeight: 44,
    paddingVertical: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodText: {
    ...progressTypography.period,
    color: colors.textSecondary,
    width: '100%',
    textAlign: 'center',
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
  },
  periodChipLargeText: { flexBasis: '30%' },
  periodSelectedText: {
    ...progressTypography.selectedPeriod,
    color: colors.primary,
    backgroundColor: colors.primaryTint,
  },
  pressed: { opacity: 0.6 },
  h3: { ...typography.headline, color: colors.textPrimary },
  pr: {
    ...typography.caption,
    color: colors.primary,
    backgroundColor: colors.primaryTint,
    borderRadius: radius.md,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
  },
  recordCopy: { flex: 1, minWidth: 120 },
  recordName: { ...progressTypography.recordName, color: colors.textPrimary },
  recordValue: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginLeft: 'auto',
    flexShrink: 1,
    gap: spacing.xs,
  },
  history: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xxs,
    borderBottomWidth: 1,
    borderBottomColor: colors.separator,
  },
  value2: {
    ...progressTypography.recordValue,
    color: colors.textEmphasis,
    fontVariant: ['tabular-nums'],
  },
  lastRecord: { borderBottomWidth: 0 },
}));
