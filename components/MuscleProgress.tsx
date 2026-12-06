import { useWeightUnits } from './WeightUnitsProvider';
import { createThemedStyles } from '@/components/AppThemeProvider';
import { LocalizedText as Text } from '@/components/LayoutDirection';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import {
  GestureStateManager,
  PointerType,
  usePanGesture,
} from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { AppButton } from './AppButton';
import { BackSwipeBoundary } from './BackSwipe';
import { AppScrollView } from './AppScrollView';
import { GlassCard } from './GlassCard';
import { MuscleMap } from './MuscleMap';
import { RetainedProgressPane } from './RetainedProgressPane';
import { MuscleExerciseDiscovery } from './MuscleExerciseDiscovery';
import { MuscleGuide, MuscleRole } from './MuscleGuide';
import { MuscleSetCatalog } from './MuscleSetCatalog';
import { MuscleFunction } from './MuscleFunction';
import { ExerciseTechnique } from './ExerciseTechnique';
import { MuscleDisclosure, MuscleSegments } from './MusclePageControls';
import {
  projectMuscleParticipation,
  type MusclePeriod,
  type ParticipationSet,
} from '@/lib/muscle-participation';
import { regionalRolesForGroup } from '@/lib/exercise-muscle-roles';
import type { MuscleId } from '@/lib/exercise-taxonomy';
import type { LibraryExercise, WorkoutSession } from '@/lib/workout-model';
import { spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
import {
  groupsForArea,
  muscleAreaIds,
  type MuscleArea,
} from '@/lib/muscle-exercise-discovery';
import { workoutExerciseLabel } from '@/lib/i18n/catalog';
import { formatEntryNumber, formatWorkoutTime } from '@/lib/i18n/format';

export function MuscleProgress({
  active = true,
  navigationReset = 0,
  history,
  activeWorkout,
  now,
  onOverview,
}: {
  active?: boolean;
  navigationReset?: number;
  history: WorkoutSession[];
  activeWorkout?: WorkoutSession;
  now: number;
  onOverview: () => void;
}) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { recordedWeight } = useWeightUnits();
  const [period, setPeriod] = useState<MusclePeriod>('7d');
  const [selected, setSelected] = useState<MuscleId>();
  const [showSets, setShowSets] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [area, setArea] = useState<MuscleArea>('upper');
  const [group, setGroup] = useState<string>();
  const [discovery, setDiscovery] = useState<{
    navigationReset: number;
    initialMuscle?: MuscleId;
  }>();
  const discover =
    discovery?.navigationReset === navigationReset ? discovery : undefined;
  const [example, setExample] = useState<LibraryExercise>();
  const [expandedHistory, setExpandedHistory] = useState<string>();
  const rootActive = active && !discover && !example;
  const native = Platform.OS === 'ios' || Platform.OS === 'android';
  const scrollY = useSharedValue(0);
  const trackingDismiss = useSharedValue(false);
  const dismissAction = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => {
    dismissAction.current = rootActive ? onOverview : undefined;
    return () => {
      dismissAction.current = undefined;
    };
  }, [rootActive, onOverview]);
  const dismiss = () => dismissAction.current?.();
  const swipeDown = usePanGesture({
    enabled: native && rootActive,
    maxPointers: 1,
    activeOffsetY: 24,
    failOffsetY: -10,
    failOffsetX: [-18, 18],
    onBegin: ({ handlerTag, pointerType, numberOfPointers }) => {
      'worklet';
      // Reaching the top during an ordinary scroll must not close the page.
      const canDismiss =
        pointerType === PointerType.TOUCH &&
        numberOfPointers === 1 &&
        scrollY.get() <= 1;
      trackingDismiss.set(canDismiss);
      if (!canDismiss) GestureStateManager.fail(handlerTag);
    },
    onTouchesDown: ({ numberOfTouches, handlerTag }) => {
      'worklet';
      if (numberOfTouches > 1) {
        trackingDismiss.set(false);
        GestureStateManager.fail(handlerTag);
      }
    },
    onDeactivate: ({ canceled, translationX, translationY, velocityY }) => {
      'worklet';
      if (!trackingDismiss.get()) return;
      trackingDismiss.set(false);
      if (
        !canceled &&
        scrollY.get() <= 1 &&
        translationY >= 2 * Math.abs(translationX) &&
        (translationY >= 80 || (translationY >= 40 && velocityY >= 600))
      ) {
        scheduleOnRN(dismiss);
      }
    },
    onFinalize: () => {
      'worklet';
      trackingDismiss.set(false);
    },
  });
  const data = useMemo(
    () => projectMuscleParticipation(history, activeWorkout, period, now),
    [history, activeWorkout, period, now],
  );
  const exerciseLabel = ({ libraryId, exerciseName }: ParticipationSet) =>
    workoutExerciseLabel(locale, { libraryId, name: exerciseName });
  const muscle = data.muscles.find((item) => item.id === selected);
  const context =
    period === 'workout'
      ? t(
          activeWorkout &&
            activeWorkout.finishedAt === undefined &&
            Number.isFinite(activeWorkout.startedAt) &&
            activeWorkout.startedAt >= 0 &&
            activeWorkout.startedAt <= now
            ? 'muscle.current'
            : 'muscle.latest',
        )
      : t(period === '7d' ? 'muscle.lastSeven' : 'muscle.lastFour');
  const closeDiscovery = useCallback(() => setDiscovery(undefined), []);
  useEffect(() => {
    if (!active || discover) return;
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        onOverview();
        return true;
      },
    );
    return () => subscription.remove();
  }, [active, discover, onOverview]);
  const openDiscovery = (initialMuscle?: MuscleId) =>
    setDiscovery({ navigationReset, initialMuscle });
  function select(id?: MuscleId) {
    setSelected(id);
    setShowSets(false);
    setExpandedHistory(undefined);
  }
  function selectFromMap(id: MuscleId) {
    if (selected === id) {
      select();
      return;
    }
    for (const nextArea of muscleAreaIds) {
      const match = groupsForArea(nextArea).find(({ muscles }) =>
        muscles.includes(id),
      );
      if (!match) continue;
      setArea(nextArea);
      setGroup(match.label);
      setCatalogOpen(true);
      select(id);
      return;
    }
  }
  const detail = muscle ? (
    <View style={s.detail}>
      <View style={s.detailAtlas}>
        <MuscleMap
          muscles={data.mapMuscles.filter(({ id }) => id === muscle.id)}
          regional={regionalRolesForGroup(data.regional, muscle.id)}
          selected={muscle.id}
          fullWidth
        />
      </View>
      <MuscleFunction id={muscle.id} onExample={setExample} />
      <Text style={s.heading} accessibilityRole="header">
        {t('muscle.periodHistory')}
      </Text>
      {Array.from(new Set(muscle.sets.map((set) => set.libraryId))).map(
        (id) => {
          const sets = muscle.sets.filter((set) => set.libraryId === id);
          const isOpen = expandedHistory === id;
          return (
            <GlassCard key={id} style={s.card}>
              <MuscleDisclosure
                label={exerciseLabel(sets[0])}
                expanded={isOpen}
                onPress={() => setExpandedHistory(isOpen ? undefined : id)}
              />
              <Text style={s.note}>
                {t('muscle.counts', {
                  primary: sets.filter((set) => set.role === 'primary').length,
                  secondary: sets.filter((set) => set.role === 'secondary')
                    .length,
                })}
              </Text>
            </GlassCard>
          );
        },
      )}
      {!muscle.sets.length ? (
        <>
          <Text style={s.body}>{t('muscle.noSets')}</Text>
          <AppButton
            title={t('muscle.discover')}
            onPress={() => openDiscovery(muscle.id)}
          />
        </>
      ) : (
        <AppButton
          title={t(showSets ? 'muscle.hideSets' : 'muscle.showSets')}
          secondary
          onPress={() => {
            setShowSets(!showSets);
            setExpandedHistory(undefined);
          }}
        />
      )}
      {showSets || expandedHistory
        ? muscle.sets
            .filter((set) => showSets || set.libraryId === expandedHistory)
            .map((set, index) => (
              <GlassCard
                key={`${set.workoutId}:${set.exerciseId}:${set.setId}:${index}`}
              >
                <View style={s.card}>
                  <Text style={s.heading}>{exerciseLabel(set)}</Text>
                  <Text style={s.body}>
                    {set.workoutName} ·{' '}
                    {formatWorkoutTime(locale, set.date, set.time, {})}
                  </Text>
                  <Text style={s.body}>
                    {t('muscle.setRole', {
                      index: set.setNumber,
                      role: t(
                        set.role === 'primary'
                          ? 'muscle.primary'
                          : 'muscle.secondary',
                      ),
                    })}
                  </Text>
                  <Text style={s.body}>
                    {t('muscle.logged', {
                      ...recordedWeight(set.weight || '—'),
                      reps:
                        set.otherSideReps !== undefined
                          ? t('progress.bilateral', {
                              reps: formatEntryNumber(locale, set.reps || '—'),
                              other: formatEntryNumber(
                                locale,
                                set.otherSideReps,
                              ),
                            })
                          : formatEntryNumber(locale, set.reps || '—'),
                    })}
                  </Text>
                </View>
              </GlassCard>
            ))
        : null}
    </View>
  ) : null;
  return (
    <BackSwipeBoundary isolate active={active} style={s.page}>
      <RetainedProgressPane
        gesture={native ? swipeDown : undefined}
        active={active && !discover}
        behind={active && !!discover}
      >
        <AppScrollView
          branded
          dockAware
          back={{
            onPress: onOverview,
            disabled: !active || !!discover,
            testID: 'progress-muscle-back',
          }}
          contentContainerStyle={s.content}
          simultaneousVerticalPan={native && rootActive ? swipeDown : undefined}
          onScroll={({ nativeEvent }) =>
            scrollY.set(nativeEvent.contentOffset.y)
          }
        >
          <Text style={s.title} accessibilityRole="header">
            {t('muscle.map')}
          </Text>
          <GlassCard style={s.card}>
            <Text style={s.count}>
              {t('muscle.completed', { count: data.totalSets })}
            </Text>
            <MuscleSegments
              largeText
              options={{
                workout: t('muscle.workout'),
                '7d': t('muscle.seven'),
                '4w': t('muscle.four'),
              }}
              value={period}
              onChange={(id) => {
                setPeriod(id);
                select();
              }}
            />
            {data.workoutName ? (
              <Text style={s.body}>{data.workoutName}</Text>
            ) : null}
            <MuscleMap
              muscles={data.mapMuscles}
              regional={data.regional}
              selected={selected}
              onSelect={selectFromMap}
              largeLabels
            />
            <View style={s.legend}>
              <MuscleRole role="primary" />
              <MuscleRole role="secondary" />
            </View>
            {data.totalSets === 0 ? (
              <Text style={s.note}>{t('muscle.empty')}</Text>
            ) : null}
            {data.unmappedSets > 0 ? (
              <Text style={s.note}>
                {t('muscle.unmapped', { count: data.unmappedSets })}
              </Text>
            ) : null}
            <MuscleDisclosure
              label={t('muscle.readMap')}
              expanded={guideOpen}
              onPress={() => setGuideOpen(!guideOpen)}
            />
            {guideOpen ? <MuscleGuide /> : null}
            <MuscleDisclosure
              label={t('muscle.setsByMuscle')}
              expanded={catalogOpen}
              onPress={() => {
                setCatalogOpen(!catalogOpen);
                if (catalogOpen) select();
              }}
            />
            {catalogOpen ? (
              <MuscleSetCatalog
                muscles={data.muscles}
                period={context}
                area={area}
                group={group}
                selected={selected}
                detail={detail}
                onBrowse={(nextArea, nextGroup) => {
                  setArea(nextArea);
                  setGroup(nextGroup);
                  select();
                }}
                onSelect={(id) => select(selected === id ? undefined : id)}
              />
            ) : null}
          </GlassCard>
          <AppButton
            title={t('muscle.discover')}
            onPress={() => openDiscovery()}
          />
        </AppScrollView>
      </RetainedProgressPane>
      {discover ? (
        <View style={StyleSheet.absoluteFill}>
          <MuscleExerciseDiscovery
            active={active}
            initialMuscle={discover.initialMuscle}
            onBack={closeDiscovery}
            history={history}
            now={now}
          />
        </View>
      ) : null}
      {active && example ? (
        <ExerciseTechnique
          exercise={example}
          history={history}
          now={now}
          onClose={() => setExample(undefined)}
        />
      ) : null}
    </BackSwipeBoundary>
  );
}
const useStyles = createThemedStyles((colors) => ({
  page: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  title: { ...typography.largeTitle, color: colors.textPrimary },
  heading: { ...typography.headline, color: colors.textPrimary },
  body: { ...typography.subheadline, color: colors.textSecondary },
  note: { ...typography.subheadline, color: colors.textSecondary },
  card: { gap: spacing.sm },
  count: {
    ...typography.subheadline,
    alignSelf: 'flex-start',
    color: colors.textSecondary,
    backgroundColor: colors.surfaceSubtle,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderRadius: spacing.xs,
  },
  detail: { gap: spacing.sm, paddingVertical: spacing.sm },
  detailAtlas: { marginHorizontal: spacing.md },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
