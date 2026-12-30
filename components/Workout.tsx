import {
  preferredLoad,
  readyToLog,
  initialEquipment,
  sameLoad,
} from '@/lib/equipment-load';
import type { EquipmentSettings } from './EquipmentControls';
import { SlotPicker } from './WorkoutSlots';
import { slotBoundary } from '@/lib/workout-slot';
import { slotLabel } from '@/lib/i18n/slot-label';
import { SafeAreaView } from 'react-native-safe-area-context';
import { reopenGymSet } from '@/lib/raw-set-plan';
import { GymHeader, GymFooter, RawGym } from './RawGym';
import { gymHistorySet, type GymHistoryMode } from '@/lib/gym-history';
import { LiquidPressable } from '@/components/LiquidFeedback';
import { SlideConfirm } from './SlideConfirm';
import { gymStep, gymPlates, gymSetting } from '@/lib/gym-profiles';
import { NextGymPicker } from './ExerciseGym';
import { createWorkoutSnapshotId } from '@/lib/workout-snapshot-id';
import {
  PlanLauncher,
  PreWorkoutPlan,
  type StartPrepared,
} from './PreWorkoutPlan';
import { WeightStepControls } from './WeightStepControls';
import { PlateChainSheet } from './PlateChainSheet';
import { adjacentLevel, type WeightStep } from '@/lib/plate-chain';
import { duration } from '@/lib/workout-time';
import { CoverThumbnail, CoverPicker, storePhoto } from './WorkoutCover';
import { RawSetPlan } from './RawSetPlan';
import { useRawFace } from './RawPerformance';

import { PersonalRecordBanner } from './PersonalRecordBanner';
import type { PersonalRecordNotice } from '@/lib/personal-record';
import type { SetWriteMarker } from '@/lib/workout-store';
import { CardioCountdown } from './CardioCountdown';
import { cardioExerciseIds, isCardioExerciseId } from '@/lib/cardio-timer';
import { useAppColors, useAppTheme } from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import { ExerciseEquipmentCatalog } from './ExerciseEquipmentCatalog';
import { useWorkoutStyles } from './workout-styles';
import { ExerciseAttachmentBlock } from './ExerciseAttachmentBlock';
import {
  ExerciseRestControls,
  type SaveExerciseRest,
} from './ExerciseRestControls';
import { ExerciseGroupComposer } from './ExerciseGroupComposer';
import { SetTypeRestControls } from './SetTypeRestControls';
import { WorkoutSupersetControls } from './WorkoutSupersetControls';
import { equipmentPolicyFor } from '@/lib/exercise-equipment';
import { projectExerciseGroups, setNumberInGroup } from '@/lib/exercise-groups';
import { useLocalization } from './LocalizationProvider';
import { catalogLabel, workoutExerciseLabel } from '@/lib/i18n/catalog';
import {
  formatEntryNumber,
  formatNumber,
  formatWorkoutCompletion,
} from '@/lib/i18n/format';
import { presentAppError } from '@/lib/i18n/errors';
import { AppScrollView } from './AppScrollView';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  remainingWorkoutEstimate,
  workoutEstimatePlan,
  workoutEstimateSamples,
} from '@/lib/workout-estimate';
import {
  AppState,
  KeyboardAvoidingView,
  useWindowDimensions,
  Platform,
  Pressable,
  View,
} from 'react-native';
import { successHaptic } from '@/lib/workout-feedback';
import { GlassCard } from './GlassCard';
import { AppButton } from './AppButton';
import { Confirmation } from './Confirmation';
import { GlassDialog } from './GlassDialog';
import { ContentScrollView } from './ContentScrollView';
import { ExerciseLibraryAction } from './ExerciseLibraryAction';
import { ExerciseLibrary } from './ExerciseLibrary';
import { ExerciseTechnique } from './ExerciseTechnique';
import { ExerciseArtwork } from './ExerciseArtwork';
import { ProgramTimedActivities } from './StarterProgramReview';
import type {
  CardioGuidance,
  ProgramHold,
} from '@/lib/training-programs/model';
import { useWeightUnits } from './WeightUnitsProvider';
import {
  displayWeight,
  storedWeight,
  type WeightUnit,
} from '@/lib/weight-units';
import type { PlateSetup } from '@/lib/plate-calculator';
import { applyQuickSets } from '@/lib/quick-set-entry';
import type { WorkoutOrderMove } from '@/lib/training-programs/exercise-order';
import { SetEntrySheet } from './SetEntrySheet';
import {
  applySetEntry,
  adjustEntry,
  entryStep,
  confirmSetRepeat,
  entryIsValid,
  normalizedEntry,
  previousExerciseSource,
  proposeSetRepeat,
  suggestSetValues,
  saveSetEntry,
  undoSetRepeat,
  type SetEntryDetails,
  type SetRepeatProposal,
  type SetValues,
} from '@/lib/set-entry';
import {
  canonicalExerciseId,
  exerciseLibrary,
  findExercise,
  isManualWorkoutExercise,
} from '@/lib/exercise-library';
import type {
  LibraryExercise,
  PlannedExercise,
  WorkoutTemplate,
  WorkoutExercise,
  WorkoutSet,
} from '@/lib/workout-model';
import { WorkoutProgram } from './WorkoutProgram';
import { ProgramBaseline } from './ProgramBaseline';
import {
  programAssignmentId,
  projectProgramBaselines,
} from '@/lib/training-programs/baseline';
import { useProgramScroll } from './useProgramScroll';
import {
  addSet,
  appendExercise,
  createExercise,
  completedSetCount,
  canReplaceWorkoutExercise,
  isWorkoutAlternative,
  type replaceWorkoutExercise,
  exerciseIdsMatch,
  hasExerciseProgress,
  hasWorkoutResults,
  extendRest,
  exerciseRestPreference,
  remainingRestSeconds,
  removeSet,
  restartRest,
  setCurrentExercise,
  setWorkoutSetType,
  skipRest,
  startSetAfterRest,
  toggleSet,
  totalSetCount,
  workoutIsComplete,
} from '@/lib/workout-engine';
import { isSetComplete, WorkoutSession } from '@/lib/workout-model';
import { volume } from '@/lib/workout-metrics';
import { spacing } from '@/lib/theme';

export { successHaptic } from '@/lib/workout-feedback';
export function Workout({
  equipmentSettings,
  gymMode = 'ordinal',
  progressionPlans,
  selectedGymSet,
  selectGymSet,
  focusMode = false,
  onFocusModeChange,
  weightSteps,
  onWeightStepChange,
  onStartPrepared,
  session,
  history,
  update,
  recordSet,
  pendingSet,
  personalRecord,
  exerciseRestSeconds,
  saveExerciseRest,
  enableRestNotifications,
  finish,
  discard,
  busy,
  appendGroup,
  removeExercises,
  replaceExercise,
  templates = [],
  onStartTemplate,
  onStartPlan,
  onStartEmpty,
  onHome,
  timedActivities,
  programOrderTemplate,
  assignmentsByTemplate,
  saveExerciseOrder,
}: {
  focusMode?: boolean;
  onFocusModeChange?: (enabled: boolean) => void;
  equipmentSettings?: EquipmentSettings;
  gymMode?: GymHistoryMode;
  progressionPlans?: readonly string[];
  selectedGymSet?: string;
  selectGymSet?: (id: string) => void;
  weightSteps?: Record<string, WeightStep>;
  onStartPrepared?: StartPrepared;
  onWeightStepChange?: (key: string, step: WeightStep) => void;
  session: WorkoutSession | null;
  timedActivities?: { hold?: ProgramHold; cardio?: CardioGuidance };
  programOrderTemplate?: WorkoutTemplate;
  assignmentsByTemplate?: ReadonlyMap<string, string>;
  saveExerciseOrder?: (
    move: WorkoutOrderMove,
    future: boolean,
  ) => Promise<boolean>;
  history: WorkoutSession[];
  update: (transform: (session: WorkoutSession) => WorkoutSession) => void;
  recordSet?: (
    transform: (session: WorkoutSession) => WorkoutSession,
    marker: SetWriteMarker,
  ) => Promise<boolean>;
  pendingSet?: SetWriteMarker | null;
  personalRecord?: PersonalRecordNotice | null;
  exerciseRestSeconds?: Readonly<Record<string, number>>;
  saveExerciseRest?: SaveExerciseRest;
  enableRestNotifications?: () => void;
  finish: () => void;
  discard?: () => void;
  busy: boolean;
  templates?: readonly WorkoutTemplate[];
  onStartTemplate?: (template: WorkoutTemplate) => void;
  onStartPlan?: () => void;
  onStartEmpty?: () => void;
  onHome?: () => void;
  removeExercises?: (
    sessionId: string,
    ids: readonly string[],
    save: boolean,
  ) => Promise<boolean>;
  replaceExercise?: (
    sessionId: string,
    exerciseId: string,
    candidateId: string,
    choice: Parameters<typeof replaceWorkoutExercise>[3],
  ) => Promise<boolean>;
  appendGroup?: (
    entries: readonly PlannedExercise[],
    expectedSessionId: string,
  ) => Promise<boolean>;
}) {
  const colors = useAppColors();
  const { palette } = useAppTheme();
  const raw = palette === 'raw';
  const face = useRawFace(raw);
  const { width, height } = useWindowDimensions();
  const limeTempo = palette === 'limeTempo';
  const s = useWorkoutStyles();
  const { t, locale } = useLocalization();
  const {
    entry: weightText,
    mass,
    unit,
    label: weightLabel,
  } = useWeightUnits();
  const [plateSetups, setPlateSetups] = useState<
    Partial<Record<string, PlateSetup>>
  >({});
  const [listEdit, setListEdit] = useState<{
    sessionId: string;
    exerciseId: string;
    held: boolean;
  }>();
  const [stackFor, openStack] = useState<string>();
  const [slotView, setSlotView] = useState<{
    sessionId: string;
    id?: string;
  }>();
  const [showOverview, setShowOverview] = useState(false);
  const [now, setNow] = useState(Date.now());
  const startedAt = session?.startedAt;
  const assignmentId = programAssignmentId(session, assignmentsByTemplate);
  const sessionId = session?.id;
  const baselines = useMemo(
    () =>
      projectProgramBaselines(
        history,
        assignmentId,
        sessionId,
        startedAt,
        assignmentsByTemplate,
      ),
    [history, assignmentId, sessionId, startedAt, assignmentsByTemplate],
  );
  const estimateSamples = useMemo(
    () =>
      startedAt === undefined
        ? null
        : workoutEstimateSamples(history, startedAt),
    [history, startedAt],
  );
  const estimatePlan = useMemo(
    () =>
      session && estimateSamples
        ? workoutEstimatePlan(session, estimateSamples, exerciseRestSeconds)
        : null,
    [session, estimateSamples, exerciseRestSeconds],
  );
  const activeLibraryId =
    session?.exercises[session.currentExerciseIndex]?.libraryId;
  const prior = useMemo(
    () =>
      session && activeLibraryId
        ? previousExerciseSource(history, activeLibraryId, session)
        : undefined,
    [history, activeLibraryId, session],
  );
  const priorExercise = prior?.exercise;
  const [expandedSet, setExpandedSet] = useState<string>();
  const [removal, setRemoval] = useState<{
    sessionId: string;
    ids: string[];
    name: string;
    failed?: boolean;
  }>();
  const [planPanel, setPlanPanel] = useState<{
    sessionId: string;
    machines: boolean;
  }>();
  const [addition, configureAddition] = useState<{
    sessionId: string;
    item: WorkoutExercise;
  }>();
  const [picker, setPicker] = useState(false);
  const [alternativePicker, setAlternativePicker] = useState<{
    sessionId: string;
    exerciseId: string;
    candidate?: LibraryExercise;
    failed?: boolean;
  }>();
  const [technique, setTechnique] = useState<LibraryExercise | null>(null);
  const [inputError, setInputError] = useState<unknown>(null);
  const [repeatProposal, setRepeatProposal] = useState<SetRepeatProposal>();
  const [editing, setEditing] = useState<{
    field?: 'weight' | 'reps';
    sessionId: string;
    exerciseId: string;
    setId: string;
  } | null>(null);
  const entryBack = useRef<(() => void) | null>(null);
  const [removeIndex, setRemoveIndex] = useState<{
    exerciseId: string;
    setId: string;
  } | null>(null);
  const [composition, setComposition] = useState<{
    sessionId: string;
    exerciseId: string;
  } | null>(null);
  const {
    attachRef,
    reveal,
    dragging,
    onScroll,
    onLayout,
    onContentSizeChange,
    control: programScroll,
  } = useProgramScroll();
  const deadline = session?.restEndsAt;
  const editedExercise =
    session?.id === editing?.sessionId
      ? session?.exercises.find((e) => e.id === editing?.exerciseId)
      : undefined;
  const editedIndex =
    editedExercise?.sets.findIndex((s) => s.id === editing?.setId) ?? -1;
  const editedSet = editedExercise?.sets[editedIndex];
  const entryOpen = Boolean(
    editedSet &&
    !isSetComplete(editedSet) &&
    session?.exercises[session.currentExerciseIndex]?.id ===
      editing?.exerciseId,
  );
  // Discard the draft immediately when its owning snapshot is no longer active.
  if (editing && !entryOpen) setEditing(null);
  useEffect(() => {
    if (!session?.id) return;
    let foreground =
      AppState.currentState == null || AppState.currentState === 'active';
    const refresh = () => {
      setNow(Date.now());
    };
    refresh();
    const timer = setInterval(() => {
      if (!foreground) return;
      setNow(Date.now());
    }, 1000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (foreground === (state === 'active')) return;
      foreground = state === 'active';
      refresh();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [session?.id, deadline]);
  if (
    listEdit &&
    (listEdit.sessionId !== session?.id ||
      listEdit.exerciseId !==
        session?.exercises[session.currentExerciseIndex]?.id ||
      showOverview ||
      focusMode ||
      !raw)
  )
    setListEdit(undefined);
  if (!session)
    return (
      <AppScrollView branded dockAware contentContainerStyle={s.content}>
        <Text accessibilityRole="header" style={s.title}>
          {t('nav.workout')}
        </Text>
        <View style={s.workoutEmpty}>
          <View style={s.workoutEmptyIcon}>
            <Ionicons
              name="barbell-outline"
              color={colors.primary}
              size={40}
              accessible={false}
            />
          </View>
          <Text style={[s.heading, s.centerCopy]}>{t('workout.noActive')}</Text>
          <Text style={[s.sub, s.centerCopy]}>
            {onStartEmpty
              ? t('workout.startHint')
              : t('workout.chooseTemplate')}
          </Text>
        </View>
        <View style={s.startActions}>
          {onStartPlan ? (
            <AppButton
              title={t('workout.startFromPlan')}
              disabled={busy}
              onPress={onStartPlan}
            />
          ) : null}
          {raw && onStartPrepared ? (
            <PlanLauncher
              exerciseRestSeconds={exerciseRestSeconds}
              start={onStartPrepared}
              history={history}
              busy={busy}
            />
          ) : null}
          {raw && onStartEmpty ? <NextGymPicker disabled={busy} /> : null}
          {onStartEmpty ? (
            <AppButton
              title={t('workout.emptyStart')}
              outlined
              disabled={busy}
              onPress={onStartEmpty}
            />
          ) : null}
        </View>
        {templates.length && onStartTemplate ? (
          <View style={s.startActions}>
            <Text accessibilityRole="header" style={s.heading}>
              {t('workout.savedTemplates')}
            </Text>
            {templates.map((template) => (
              <View
                style={[
                  s.templateRow,
                  template.coverId
                    ? {
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: spacing.sm,
                      }
                    : undefined,
                ]}
                key={template.id}
              >
                {template.coverId ? (
                  <CoverThumbnail coverId={template.coverId} />
                ) : null}
                <View style={{ flex: 1 }}>
                  <AppButton
                    title={catalogLabel(
                      locale,
                      'template',
                      template.id,
                      template.name,
                    )}
                    presentation="settings"
                    onPress={() => onStartTemplate(template)}
                    disabled={busy}
                  />
                </View>
              </View>
            ))}
          </View>
        ) : null}
      </AppScrollView>
    );
  const gymDetails = (libraryId: string) => {
    const gym = session.gym;
    if (!gym) return null;
    const setting = gymSetting(gym, libraryId);
    const missing =
      findExercise(libraryId)?.equipment.filter(
        (id) => id !== 'bodyweight' && !gym.equipment.includes(id),
      ) ?? [];
    return (
      <>
        {setting ? (
          <Text style={s.previous}>
            {t('gym.setup')} · {setting}
          </Text>
        ) : null}
        {missing.length ? (
          <Text style={s.previous}>
            {t('gym.missing')} ·{' '}
            {missing
              .map((id) => catalogLabel(locale, 'equipment', id, id))
              .join(', ')}
          </Text>
        ) : null}
      </>
    );
  };
  const index = session.currentExerciseIndex;
  const exercise = session.exercises[index];
  const station = projectExerciseGroups(session.exercises).find((g) =>
    g.indices.includes(index),
  );
  const alternatives =
    replaceExercise && exercise && canReplaceWorkoutExercise(session, exercise)
      ? exerciseLibrary.filter((candidate) =>
          isWorkoutAlternative(session, exercise, candidate),
        )
      : [];
  const alternativeOpen =
    alternativePicker?.sessionId === session.id &&
    alternativePicker.exerciseId === exercise?.id;
  const originalExercise = exercise?.alternativeTo
    ? findExercise(exercise.alternativeTo)
    : undefined;
  const focus = raw && focusMode && !!exercise;
  const spacious = focus && width >= 405 && height >= 870;
  // Scope manual increments to the exercise snapshot and display unit.
  const stepKey = JSON.stringify([exercise?.id, unit]);
  const step = exercise
    ? ((raw ? weightSteps?.[stepKey] : undefined) ??
      gymStep(session.gym, exercise.libraryId, unit) ??
      entryStep(exercise.libraryId, unit))
    : 1;
  const stackId = JSON.stringify([session.id, stepKey]);
  const toggleFocus = () => {
    setShowOverview(false);
    onFocusModeChange?.(!focus);
  };
  const nextStation = (station?.indices.at(-1) ?? index) + 1;
  const pending = session.pendingSlots ?? [];
  const requested =
    slotView?.sessionId === session.id
      ? pending.find((item) => item.id === slotView.id)
      : !hasWorkoutResults(session) && index === 0
        ? pending.find((item) => !slotBoundary(item, session.exercises))
        : undefined;
  const upcoming = pending.find(
    (item) => slotBoundary(item, session.exercises) === nextStation,
  );
  const later = () => {
    setSlotView({ sessionId: session.id });
    if (exercise && raw) {
      setShowOverview(false);
      setPlanPanel({ sessionId: session.id, machines: true });
    } else setShowOverview(true);
  };
  const nextAction = () => {
    if (upcoming) setSlotView({ sessionId: session.id, id: upcoming.id });
    else update((current) => setCurrentExercise(current, nextStation));
  };
  const rest = remainingRestSeconds(session, now);
  const elapsed = duration(now - session.startedAt);
  if (requested)
    return (
      <>
        <SafeAreaView edges={['top']}>
          <GymHeader
            session={session}
            elapsed={elapsed}
            picking={requested.id}
            overview={later}
            exercises={later}
          />
        </SafeAreaView>
        <SlotPicker
          key={session.id + ':' + requested.id}
          slot={requested}
          session={session}
          busy={busy || !!pendingSet}
          later={later}
          update={update}
          accepted={() => {
            setShowOverview(false);
            setSlotView({ sessionId: session.id });
          }}
        />
      </>
    );
  const estimate =
    estimatePlan && remainingWorkoutEstimate(session, estimatePlan, now);
  const estimateCaption =
    estimate?.kind === 'range'
      ? t('workout.remainingEstimate', {
          range: (estimate.lowMinutes === estimate.highMinutes
            ? [estimate.highMinutes]
            : [estimate.lowMinutes, estimate.highMinutes]
          )
            .map((minutes) => formatNumber(locale, minutes))
            .join('–'),
        })
      : estimate?.kind === 'unknown'
        ? t('workout.remainingUnknown')
        : null;
  const completed = completedSetCount(session);
  const total = totalSetCount(session);
  const displayedVolume = mass(volume(session));
  const previous = priorExercise?.sets.filter(isSetComplete);
  const gym =
    raw &&
    !focus &&
    !showOverview &&
    !!exercise &&
    !exercise.exerciseGroup &&
    !exercise.cardio &&
    !timedActivities &&
    !!selectGymSet &&
    !!onWeightStepChange &&
    exercise.libraryId !== 'bodyweight-step-up' &&
    (findExercise(exercise.libraryId)?.measurement ?? 'repetitions') ===
      'repetitions' &&
    !exercise.sets.some(
      (row) =>
        row.otherSideReps !== undefined ||
        row.dropSegments ||
        row.performedToFailure,
    );
  const chosen = gym
    ? exercise.sets.findIndex(
        (row) => row.id === selectedGymSet && !isSetComplete(row),
      )
    : -1;
  const nextSet =
    chosen >= 0
      ? chosen
      : (exercise?.sets.findIndex((set) => !isSetComplete(set)) ?? -1);
  const minimal =
    focus &&
    !timedActivities &&
    !showOverview &&
    nextSet >= 0 &&
    !exercise.cardio &&
    !exercise.exerciseGroup;
  const priorSet = (i: number) => {
    if (raw && exercise)
      return gymHistorySet(exercise.sets, i, priorExercise?.sets, gymMode);
    const set = priorExercise?.sets[i];
    return set && isSetComplete(set) ? set : undefined;
  };
  const historicalSet = priorSet(nextSet);
  const editedHistoricalSet = entryOpen ? priorSet(editedIndex) : undefined;
  const comparable = (candidate: WorkoutSet, target: WorkoutSet) =>
    (candidate.type === 'warmup') === (target.type === 'warmup');
  const lastCompleted = (target: WorkoutExercise, setIndex: number) =>
    target.sets
      .slice(0, setIndex)
      .findLast(
        (candidate) =>
          isSetComplete(candidate) &&
          comparable(candidate, target.sets[setIndex]),
      );
  const usablePrior = (candidate?: WorkoutSet) =>
    candidate &&
    exercise &&
    comparable(candidate, exercise.sets[nextSet]) &&
    (candidate.otherSideReps === undefined) ===
      (exercise.sets[nextSet].otherSideReps === undefined) &&
    entryIsValid(candidate, exercise.libraryId)
      ? candidate
      : undefined;
  const defaultLoad = gym
    ? (exercise.loadDefault ??
      preferredLoad(
        exercise.libraryId,
        equipmentSettings?.equipment ?? initialEquipment,
        gymPlates(session.gym, exercise.libraryId, unit)?.bar,
        unit,
      ))
    : undefined;
  const targetLoad = exercise?.sets[nextSet]?.loadSetup;
  const priorRow = usablePrior(historicalSet);
  const historical =
    priorRow &&
    gym &&
    ((targetLoad && !sameLoad(targetLoad, priorRow.loadSetup)) ||
      (!targetLoad &&
        priorRow.loadSetup &&
        !sameLoad(defaultLoad, priorRow.loadSetup)))
      ? undefined
      : priorRow;
  const currentRepeat =
    exercise && nextSet >= 0
      ? usablePrior(lastCompleted(exercise, nextSet))
      : undefined;
  const repeat = currentRepeat ?? historical;
  const repeatSource = currentRepeat ? 'previous-set' : 'history';
  const setValues = (i: number) => {
    const values = suggestSetValues(
      exercise,
      exercise.sets[i],
      i === nextSet ? historical : undefined,
    );
    if (gym) {
      // History supplies the mass. A new row uses this exercise's current
      // display and input mode, while saved evidence always wins.
      const setup =
        !exercise.sets[i].loadSetup &&
        values.loadSetup &&
        defaultLoad &&
        defaultLoad.kind !== 'split' &&
        sameLoad(defaultLoad, values.loadSetup)
          ? defaultLoad
          : (values.loadSetup ??
            (values.otherSideReps === undefined &&
            (!values.weight ||
              (defaultLoad?.kind === 'bar' &&
                exercise.sets[i].plannedWeight &&
                Number(values.weight) >= Number(defaultLoad.bar)))
              ? defaultLoad
              : undefined));
      return {
        ...values,
        ...(setup ? { loadSetup: setup } : {}),
        reps: values.reps || '8',
      };
    }
    return values;
  };
  const repeatSummary = (values: SetValues) =>
    values.otherSideReps === undefined
      ? t('entry.singleSummary', {
          weight: weightText(values.weight),
          reps: formatEntryNumber(locale, values.reps),
        })
      : t('entry.bilateralSummary', {
          weight: weightText(values.weight),
          reps: formatEntryNumber(locale, values.reps),
          other: formatEntryNumber(locale, values.otherSideReps),
        });
  const priorSummary = repeat && repeatSummary(repeat);
  const repeatReview =
    repeatProposal?.sessionId === session.id &&
    repeatProposal.exerciseId === exercise?.id &&
    repeatProposal.setId === exercise?.sets[nextSet]?.id
      ? repeatProposal
      : undefined;
  const repeatReviewSource =
    repeatReview?.source === 'history' ? t('history.title') : t('nav.workout');
  const repeatReviewMessage = `${t('entry.title', { index: nextSet + 1 })} · ${repeatReviewSource}`;
  const toggle = (
    setIndex: number,
    child = index,
    values?: SetValues,
    details?: SetEntryDetails,
  ) => {
    const set = session.exercises[child].sets[setIndex];
    const reopening = gym && isSetComplete(set);
    const transform = (current: WorkoutSession) => {
      if (reopening)
        return reopenGymSet(
          current,
          session.id,
          session.exercises[child],
          setIndex,
        );
      const target = current.exercises[child];
      const currentSet = target?.sets[setIndex];
      if (
        current.id !== session.id ||
        currentSet?.id !== set.id ||
        currentSet.completedAt !== set.completedAt ||
        (values &&
          (JSON.stringify(currentSet.loadSetup) !==
            JSON.stringify(set.loadSetup) ||
            currentSet.weight !== set.weight ||
            currentSet.reps !== set.reps ||
            currentSet.otherSideReps !== set.otherSideReps ||
            currentSet.entered !== set.entered ||
            currentSet.type !== set.type))
      )
        return current;
      const entered = values
        ? saveSetEntry(
            current,
            session.id,
            target.id,
            set.id,
            values,
            false,
            details,
          )
        : current;
      return toggleSet(
        setCurrentExercise(entered, child),
        child,
        setIndex,
        Date.now(),
        exerciseRestPreference(exerciseRestSeconds, target.libraryId),
      ).session;
    };
    const notify = () => {
      setNow(Date.now());
      if (reopening) selectGymSet(set.id);
      if (!isSetComplete(set)) successHaptic();
    };
    try {
      setInputError(null);
      if (recordSet) {
        void recordSet(transform, {
          id: set.id,
          exerciseId: session.exercises[child].id,
          index: setNumberInGroup(session, child, setIndex),
        }).then((recorded) => {
          if (recorded) notify();
        }, setInputError);
      } else {
        update(transform);
        notify();
      }
    } catch (error) {
      setInputError(error);
    }
  };
  const remove = (setIndex: number) =>
    setRemoveIndex({
      exerciseId: exercise.id,
      setId: exercise.sets[setIndex].id,
    });
  const addFromLibrary = (item: LibraryExercise) => {
    if (busy) return;
    if (equipmentPolicyFor(item.id)?.supportsSetGroups) {
      setTechnique(null);
      setPicker(true);
      setComposition({ sessionId: session.id, exerciseId: item.id });
      return;
    }
    if (raw && !isCardioExerciseId(item.id)) {
      if (session.exercises.some((e) => exerciseIdsMatch(e.libraryId, item.id)))
        return;
      setTechnique(null);
      setPicker(true);
      configureAddition({
        sessionId: session.id,
        item: createExercise(item, createWorkoutSnapshotId),
      });
      return;
    }
    update((current) =>
      current.exercises.some((entry) =>
        exerciseIdsMatch(entry.libraryId ?? entry.id, item.id),
      )
        ? current
        : appendExercise(current, item),
    );
  };
  const requestRemoval = (item: LibraryExercise) => {
    if (busy || !removeExercises) return;
    const matches = session.exercises.filter((entry) =>
      exerciseIdsMatch(entry.libraryId ?? entry.id, item.id),
    );
    const ids = matches.map((entry) => entry.id);
    if (!ids.length) return;
    const name = catalogLabel(locale, 'exercise', item.id, item.name);
    setRemoval({ sessionId: session.id, ids, name });
  };
  const applyAlternative = async (
    candidate: LibraryExercise,
    choice: Parameters<typeof replaceWorkoutExercise>[3],
  ) => {
    if (!alternativeOpen || busy || pendingSet) return;
    if (
      await replaceExercise?.(session.id, exercise.id, candidate.id, choice)
    ) {
      setAlternativePicker(undefined);
    } else {
      setAlternativePicker(
        (current) => current && { ...current, failed: true },
      );
    }
  };
  const chooseAlternative = (candidate: LibraryExercise) => {
    if (!alternativeOpen || busy || pendingSet) return;
    if (hasExerciseProgress(exercise)) {
      setAlternativePicker({ ...alternativePicker, candidate, failed: false });
    } else {
      void applyAlternative(candidate, 'untouched');
    }
  };
  const alternativeCandidate = alternativeOpen
    ? alternativePicker.candidate
    : undefined;
  const clearAlternativeChoice = () => {
    if (!busy)
      setAlternativePicker(
        (current) =>
          current && { ...current, candidate: undefined, failed: false },
      );
  };
  const alternativeDialog = alternativeCandidate ? (
    <GlassDialog onClose={clearAlternativeChoice}>
      <ContentScrollView>
        <Text style={s.heading}>
          {catalogLabel(
            locale,
            'exercise',
            alternativeCandidate.id,
            alternativeCandidate.name,
          )}
        </Text>
        <Text style={s.previous}>{t('workout.replaceExerciseWarning')}</Text>
        {alternativePicker?.failed ? (
          <Text accessibilityRole="alert" style={s.error}>
            {t('error.workoutOperation')}
          </Text>
        ) : null}
        {[
          { label: t('common.cancel'), onPress: clearAlternativeChoice },
          {
            label: t('workout.saveAndReplace'),
            onPress: () => void applyAlternative(alternativeCandidate, 'save'),
          },
          {
            label: t('workout.discardAndReplace'),
            onPress: () =>
              void applyAlternative(alternativeCandidate, 'discard'),
          },
        ].map(({ label, onPress }) => (
          <ExerciseLibraryAction
            key={label}
            showIcon={false}
            selected={false}
            toggle={false}
            unavailable={busy || !!pendingSet}
            label={label}
            accessibilityLabel={label}
            onPress={onPress}
          />
        ))}
      </ContentScrollView>
    </GlassDialog>
  ) : undefined;
  const removalHasProgress =
    !!removal &&
    session.exercises.some(
      (entry) => removal.ids.includes(entry.id) && hasExerciseProgress(entry),
    );
  const confirmRemoval = async (save: boolean) => {
    if (!removal || busy || removal.sessionId !== session.id) return;
    if (await removeExercises?.(removal.sessionId, removal.ids, save))
      setRemoval(undefined);
    else setRemoval({ ...removal, failed: true });
  };
  const removalDialog =
    removal?.sessionId === session.id ? (
      <GlassDialog
        onClose={() => {
          if (!busy) setRemoval(undefined);
        }}
      >
        <ContentScrollView>
          <Text style={s.heading}>
            {t('library.removeQuestion', { name: removal.name })}
          </Text>
          {removalHasProgress && (
            <Text style={s.previous}>{t('library.removeWarning')}</Text>
          )}
          {removal.failed && (
            <Text accessibilityRole="alert" style={s.error}>
              {t('error.workoutOperation')}
            </Text>
          )}
          {removalHasProgress && (
            <SlideConfirm
              title={t('library.saveAndRemove')}
              disabled={busy}
              onConfirm={() => void confirmRemoval(true)}
            />
          )}
          <SlideConfirm
            title={
              removalHasProgress
                ? t('library.discardAndRemove')
                : t('templates.delete')
            }
            disabled={busy}
            onConfirm={() => void confirmRemoval(false)}
          />
          <AppButton
            secondary
            swipeBack
            title={t('common.cancel')}
            disabled={busy}
            onPress={() => setRemoval(undefined)}
          />
        </ContentScrollView>
      </GlassDialog>
    ) : null;

  const restPanel = deadline !== undefined && (
    <GlassCard
      style={
        raw
          ? s.rawRest
          : limeTempo
            ? { ...s.restCard, ...s.tempoRestCard }
            : s.restCard
      }
    >
      <View style={[s.restHeading, (limeTempo || raw) && s.tempoRestHeading]}>
        <Text
          style={[s.heading, limeTempo && s.tempoRestLabel]}
          accessibilityRole="header"
        >
          {t(rest > 0 ? 'workout.restActive' : 'workout.restDone')}
        </Text>
        <Text
          accessibilityLabel={t('workout.remaining', { count: rest })}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[s.timer, limeTempo && s.tempoTimer, raw && s.rawTimer, face]}
        >
          {duration(rest * 1000)}
        </Text>
      </View>
      <View style={s.actionRow}>
        <View style={s.action}>
          <AppButton
            title={t('workout.minus15')}
            secondary
            disabled={busy}
            onPress={() => update((current) => extendRest(current, -15))}
          />
        </View>
        <View style={s.action}>
          <AppButton
            title={t('workout.plus15')}
            secondary
            disabled={busy}
            onPress={() => update((current) => extendRest(current, 15))}
          />
        </View>
      </View>
      <View style={s.actionRow}>
        <View style={s.action}>
          <AppButton
            title={t('workout.restart')}
            secondary
            disabled={busy}
            onPress={() => update(restartRest)}
          />
        </View>
        <View style={s.action}>
          <AppButton
            title={t(rest ? 'workout.skipRest' : 'workout.continue')}
            secondary={!raw}
            disabled={busy}
            onPress={() => update(skipRest)}
          />
        </View>
      </View>
      {session.restTrackingSetId !== undefined ? (
        <AppButton
          title={t('workout.startSetAfterRest')}
          disabled={busy}
          onPress={() => update(startSetAfterRest)}
        />
      ) : null}
      {rest > 0 && enableRestNotifications ? (
        <AppButton
          title={t('workout.enableRestNotifications')}
          onPress={enableRestNotifications}
          secondary
        />
      ) : null}
    </GlassCard>
  );
  const replaceControl =
    exercise && alternatives.length ? (
      <AppButton
        title={raw ? t('raw.replace') : t('workout.replaceExercise')}
        accessibilityLabel={t('workout.replaceExercise')}
        presentation={raw ? 'text' : 'settings'}
        secondary={raw}
        disabled={busy || !!pendingSet}
        onPress={() =>
          setAlternativePicker({
            sessionId: session.id,
            exerciseId: exercise.id,
          })
        }
      />
    ) : null;
  const exerciseTools = exercise ? (
    <>
      {gymDetails(exercise.libraryId)}
      {originalExercise ? (
        <Text style={s.previous}>
          {t('workout.originalExercise', {
            name: catalogLabel(
              locale,
              'exercise',
              originalExercise.id,
              originalExercise.name,
            ),
          })}
        </Text>
      ) : null}
      {!raw || exercise.cardio || nextSet < 0 ? replaceControl : null}
      <ExerciseEquipmentCatalog
        key={exercise.libraryId}
        exerciseId={exercise.libraryId}
      />
    </>
  ) : null;
  const setOptions =
    exercise && !exercise.cardio ? (
      <>
        {exercise.target ? (
          <View style={{ gap: spacing.sm }}>
            <Text style={s.previous}>
              {t(
                exercise.target.perSide
                  ? 'workout.targetPerSide'
                  : 'workout.target',
                {
                  min: formatNumber(locale, exercise.target.repMin),
                  max: formatNumber(locale, exercise.target.repMax),
                  restMin: formatNumber(locale, exercise.target.restMin),
                  restMax: formatNumber(locale, exercise.target.restMax),
                },
              )}
            </Text>
            <Text style={s.previous}>{t('workout.warmup')}</Text>
          </View>
        ) : null}
        <ProgramBaseline baselines={baselines} exercise={exercise} />
        {!exercise.cardio ? (
          <ExerciseRestControls
            key={exercise.id}
            session={session}
            exercise={exercise}
            preference={exerciseRestPreference(
              exerciseRestSeconds,
              exercise.libraryId,
            )}
            busy={busy || !!pendingSet}
            update={update}
            save={saveExerciseRest}
          />
        ) : null}
        {exercise.libraryId === 'bodyweight-step-up' ? (
          <Text style={s.previous}>{t('workout.stepUp')}</Text>
        ) : null}
      </>
    ) : null;
  const saveAction =
    raw &&
    exercise &&
    !exercise.cardio &&
    !(exercise.exerciseGroup && station) &&
    nextSet >= 0 ? (
      <AppButton
        forward
        prominent={spacious}
        title={
          pendingSet?.id === exercise.sets[nextSet].id
            ? '!'
            : focus
              ? t('raw.logSet')
              : t('entry.saveSet')
        }
        accessibilityLabel={t('workout.completeNamed', {
          index: nextSet + 1,
        })}
        checked={false}
        disabled={
          dragging ||
          busy ||
          !readyToLog(setValues(nextSet)) ||
          !entryIsValid(setValues(nextSet), exercise.libraryId)
        }
        onPress={() => toggle(nextSet, index, setValues(nextSet))}
      />
    ) : null;
  const programControls = exercise ? (
    <>
      <WorkoutProgram
        key={`${session.id}:${exercise.id}`}
        session={session}
        now={now}
        busy={busy || !!pendingSet}
        update={update}
        scroll={programScroll}
        programOrderTemplate={programOrderTemplate}
        saveExerciseOrder={saveExerciseOrder}
      />
      {!exercise.cardio ? (
        <SetTypeRestControls
          key={session.id}
          session={session}
          busy={busy || !!pendingSet}
          update={update}
        />
      ) : null}
    </>
  ) : null;
  const inPlan = raw && planPanel?.sessionId === session.id;
  const stepControls =
    raw &&
    exercise &&
    !exercise.cardio &&
    !exercise.exerciseGroup &&
    exercise.libraryId !== 'bodyweight-step-up' &&
    onWeightStepChange ? (
      <WeightStepControls step={step} onOpen={() => openStack(stackId)} />
    ) : null;
  const entrySheet =
    entryOpen && editing && editedSet && editedExercise ? (
      <SetEntrySheet
        initialField={editing.field}
        planHost={inPlan ? entryBack : undefined}
        planWarmNumber={
          editedExercise.sets
            .slice(0, editedIndex)
            .filter((row) => row.type === 'warmup').length + 1
        }
        onStep={
          raw &&
          onWeightStepChange &&
          !editedExercise.exerciseGroup &&
          editedExercise.libraryId !== 'bodyweight-step-up' &&
          !inPlan
            ? (value) =>
                onWeightStepChange(
                  JSON.stringify([editedExercise.id, unit]),
                  value,
                )
            : undefined
        }
        onScale={
          raw && onWeightStepChange && !editedExercise.exerciseGroup
            ? (levels) =>
                onWeightStepChange(
                  JSON.stringify([editedExercise.id, unit]),
                  levels,
                )
            : undefined
        }
        weightStep={
          (raw
            ? weightSteps?.[JSON.stringify([editedExercise.id, unit])]
            : undefined) ??
          (!editedExercise.exerciseGroup &&
          editedExercise.libraryId !== 'bodyweight-step-up'
            ? (gymStep(session.gym, editedExercise.libraryId, unit) ??
              (raw ? entryStep(editedExercise.libraryId, unit) : undefined))
            : undefined)
        }
        key={`${editing.sessionId}:${editing.exerciseId}:${editing.setId}`}
        set={
          editedSet.id === exercise.sets[nextSet]?.id
            ? { ...editedSet, ...setValues(nextSet) }
            : editedSet
        }
        setNumber={setNumberInGroup(
          session,
          session.exercises.findIndex((e) => e.id === editedExercise.id),
          editedIndex,
        )}
        libraryId={editedExercise.libraryId}
        plateSetup={
          plateSetups[
            session.gym
              ? JSON.stringify([session.id, editedExercise.libraryId, unit])
              : unit
          ] ?? gymPlates(session.gym, editedExercise.libraryId, unit)
        }
        onPlateSetup={(setup) =>
          setPlateSetups((current) => ({
            ...current,
            [session.gym
              ? JSON.stringify([session.id, editedExercise.libraryId, unit])
              : unit]: setup,
          }))
        }
        previous={
          lastCompleted(editedExercise, editedIndex) ??
          (editedHistoricalSet && comparable(editedHistoricalSet, editedSet)
            ? editedHistoricalSet
            : undefined)
        }
        incomplete={
          inPlan
            ? []
            : editedExercise.sets.flatMap((set, index) =>
                isSetComplete(set) || set.dropSegments || set.performedToFailure
                  ? []
                  : [
                      {
                        id: set.id,
                        index: setNumberInGroup(
                          session,
                          session.exercises.indexOf(editedExercise),
                          index,
                        ),
                      },
                    ],
              )
        }
        quickExerciseName={workoutExerciseLabel(locale, editedExercise)}
        onQuickApply={(changes) => {
          if (busy || pendingSet) return;
          update((current) =>
            applyQuickSets(
              current,
              editing.sessionId,
              editing.exerciseId,
              changes,
            ),
          );
          setEditing(null);
          setInputError(null);
        }}
        onApply={(ids, values) => {
          if (busy) return;
          update((current) =>
            applySetEntry(
              current,
              editing.sessionId,
              editing.exerciseId,
              ids,
              values,
            ),
          );
          setEditing(null);
          setInputError(null);
        }}
        busy={busy}
        onCancel={() => setEditing(null)}
        onSave={(values, type, extensions) => {
          if (busy || pendingSet) return;
          if (inPlan || editing.field) {
            update((current) =>
              saveSetEntry(
                current,
                editing.sessionId,
                editing.exerciseId,
                editing.setId,
                values,
                'always',
                editing.field && type === undefined && !extensions
                  ? undefined
                  : { ...extensions, type },
              ),
            );
            setEditing(null);
            setInputError(null);
            return;
          }
          if (extensions) {
            const child = session.exercises.indexOf(editedExercise);
            toggle(editedIndex, child, values, { ...extensions, type });
            setEditing(null);
            return;
          }
          const plan = normalizedEntry(
            suggestSetValues(editedExercise, editedSet),
          );
          const saveValues =
            !editedExercise.target ||
            plan.weight !== values.weight ||
            plan.reps !== values.reps ||
            plan.otherSideReps !== values.otherSideReps;
          update((current) => {
            const entered = saveValues
              ? saveSetEntry(
                  current,
                  editing.sessionId,
                  editing.exerciseId,
                  editing.setId,
                  values,
                )
              : current;
            return setWorkoutSetType(
              entered,
              editing.sessionId,
              editing.exerciseId,
              editing.setId,
              type,
            );
          });
          setEditing(null);
          setInputError(null);
        }}
      />
    ) : null;
  const renderStandard = () => {
    return (
      <>
        {raw && exercise ? (
          <View style={[s.rawTop, spacious && s.focusTop]}>
            <Pressable
              onPress={onHome}
              disabled={!onHome}
              accessibilityRole="button"
              accessibilityLabel={t('library.back')}
              style={[s.rawBack, focus && s.focusBack]}
            >
              <Ionicons
                name="chevron-back"
                size={23}
                color={colors.textPrimary}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                exercise.cardio ? t('setPlan.choose') : t('setPlan.title')
              }
              style={{
                flex: 1,
                minHeight: 44,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={() =>
                setPlanPanel({
                  sessionId: session.id,
                  machines: !!exercise.cardio,
                })
              }
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.xxs,
                }}
              >
                <Ionicons name="list" color={colors.primary} size={19} />
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={[s.heading, face, { flexShrink: 1 }]}
                >
                  {exercise.cardio
                    ? t('setPlan.choose')
                    : t('equipment.configureSets')}
                </Text>
              </View>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[s.summary, focus && s.focusPosition]}
              >
                {t('raw.exercise')} {formatNumber(locale, index + 1)} /{' '}
                {formatNumber(locale, session.exercises.length)}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: showOverview }}
              accessibilityLabel={
                focus ? t('raw.summary') : t('history.details')
              }
              accessibilityValue={{
                text: t('workout.elapsed', { time: elapsed }),
              }}
              onPress={() => setShowOverview((value) => !value)}
              style={s.rawBack}
            >
              <Text
                style={s.elapsedText}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {focus ? t('raw.summary') : elapsed}
              </Text>
            </Pressable>
            {!focus && onFocusModeChange ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('raw.focus')}
                style={s.rawBack}
                onPress={toggleFocus}
              >
                <Ionicons
                  name="expand-outline"
                  size={22}
                  color={colors.primary}
                />
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {!raw || !exercise || showOverview ? (
          <View>
            <View style={s.header}>
              {raw && exercise && onFocusModeChange ? (
                <AppButton
                  title={t('raw.focus')}
                  checked={focus}
                  presentation="choice"
                  selected={focus}
                  onPress={toggleFocus}
                />
              ) : null}
              {stepControls}
              <View style={s.titleRow}>
                <Text style={s.title} accessibilityRole="header">
                  {session.name}
                </Text>
                <View style={s.elapsed}>
                  <Text
                    style={s.elapsedText}
                    accessibilityLabel={t('workout.elapsed', {
                      time: elapsed,
                    })}
                  >
                    {elapsed}
                  </Text>
                </View>
              </View>
              {(!exercise || raw) && (
                <CoverPicker
                  value={session.coverId}
                  disabled={busy || !!pendingSet}
                  onChange={(preset, uri) => {
                    try {
                      const coverId = uri ? storePhoto(uri).name : preset;
                      update((current) =>
                        current.id === session.id
                          ? { ...current, coverId }
                          : current,
                      );
                      setInputError(null);
                    } catch (problem) {
                      setInputError(problem);
                    }
                  }}
                />
              )}
              {estimateCaption ? (
                <Text style={s.summary}>{estimateCaption}</Text>
              ) : null}
              {session.deload ? (
                <Text style={s.summary}>{t('deload.title')}</Text>
              ) : null}
              {session.gym ? (
                <Text style={s.summary}>{session.gym.name}</Text>
              ) : null}
              <Text style={s.summary}>
                {t('workout.summary', {
                  completed: formatNumber(locale, completed),
                  count: total,
                  volume: displayedVolume.value,
                  weightUnit: displayedVolume.weightUnit,
                })}
              </Text>
            </View>
          </View>
        ) : null}
        {inputError ? (
          <Text accessibilityRole="alert" style={s.error}>
            {presentAppError(t, inputError, 'error.workoutOperation')}
          </Text>
        ) : null}
        {raw && restPanel}
        {exercise && (
          <GlassCard style={raw ? s.rawExercise : s.exerciseCard}>
            {raw ? (
              <View style={{ flexDirection: 'row', gap: 4 }}>
                {session.exercises.map((item, position) => (
                  <View
                    key={item.id}
                    style={[
                      s.rawTrack,
                      {
                        flex: 1,
                        transform: [{ skewX: '-16deg' }],
                        backgroundColor:
                          position === index
                            ? colors.primary
                            : colors.separator,
                      },
                    ]}
                  />
                ))}
              </View>
            ) : null}
            {!raw && programControls}
            {exercise.exerciseGroup && station ? (
              <>
                <Text style={s.heading} accessibilityRole="header">
                  {exercise.exerciseGroup.name}
                </Text>
                {station.indices.map((child, position) => (
                  <View key={session.exercises[child].id}>
                    {position > 0 ? (
                      <Text style={s.previous}>
                        {t('equipment.changeAttachment')}
                      </Text>
                    ) : null}
                    {gymDetails(session.exercises[child].libraryId)}
                    <ExerciseAttachmentBlock
                      pendingSetId={pendingSet?.id}
                      baselines={baselines}
                      restPreference={exerciseRestPreference(
                        exerciseRestSeconds,
                        session.exercises[child].libraryId,
                      )}
                      saveExerciseRest={saveExerciseRest}
                      session={session}
                      index={child}
                      history={history}
                      busy={busy}
                      update={update}
                      onTechnique={setTechnique}
                      onEdit={(value) => {
                        update((current) => setCurrentExercise(current, child));
                        setEditing(value);
                      }}
                      onToggle={(i) => toggle(i, child)}
                      onRemove={(i) =>
                        setRemoveIndex({
                          exerciseId: session.exercises[child].id,
                          setId: session.exercises[child].sets[i].id,
                        })
                      }
                    />
                  </View>
                ))}
              </>
            ) : (
              <>
                {raw && !exercise.cardio && nextSet >= 0 ? (
                  <View style={[s.activeSetHeader, spacious && s.focusHeader]}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('workout.removeNamed', {
                        index: nextSet + 1,
                      })}
                      disabled={busy || exercise.sets.length === 1}
                      onPress={() => remove(nextSet)}
                      style={s.repeatSet}
                    >
                      <Text
                        style={[
                          s.rawColumn,
                          {
                            textTransform: 'uppercase',
                            letterSpacing: 1,
                            fontWeight: '700',
                            color: colors.textPrimary,
                          },
                        ]}
                      >
                        {t('workout.activeSet', {
                          index: nextSet + 1,
                          count: exercise.sets.length,
                        })}
                      </Text>
                    </Pressable>
                    {replaceControl}
                  </View>
                ) : null}
                <View style={s.exerciseHeading}>
                  <Text
                    style={[
                      s.heading,
                      s.exerciseName,
                      raw && s.rawHeading,
                      spacious && s.focusHeading,
                      face,
                    ]}
                    accessibilityRole="header"
                  >
                    {workoutExerciseLabel(locale, exercise)}
                  </Text>
                  {!minimal && findExercise(exercise.libraryId) ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('library.techniqueFor', {
                        name: workoutExerciseLabel(locale, exercise),
                      })}
                      onPress={() =>
                        setTechnique(findExercise(exercise.libraryId) ?? null)
                      }
                      style={[
                        s.techniqueEntry,
                        raw && {
                          width: 44,
                          minHeight: 44,
                          justifyContent: 'center',
                        },
                      ]}
                    >
                      {raw ? (
                        <Ionicons
                          name="information-circle-outline"
                          size={24}
                          color={colors.textSecondary}
                        />
                      ) : (
                        <>
                          <ExerciseArtwork
                            imageKey={
                              findExercise(exercise.libraryId)!.imageKey
                            }
                            size={76}
                          />
                          <Text style={s.techniqueLabel}>
                            {t('library.technique')}
                          </Text>
                        </>
                      )}
                    </Pressable>
                  ) : null}
                </View>
                {!raw || exercise.cardio ? exerciseTools : null}
                {exercise.cardio ? (
                  <CardioCountdown
                    key={exercise.id}
                    sessionId={session.id}
                    exerciseId={exercise.cardio.exerciseId}
                    goalSeconds={exercise.cardio.goalSeconds}
                    now={now}
                    history={history}
                    manual={{
                      timer: exercise.cardio,
                      disabled: busy,
                      onChange: (transform) => {
                        update((current) => {
                          const selected =
                            current.exercises[current.currentExerciseIndex];
                          if (selected?.id !== exercise.id || !selected.cardio)
                            return current;
                          const exercises = [...current.exercises];
                          exercises[current.currentExerciseIndex] = {
                            ...selected,
                            cardio: transform(selected.cardio),
                          };
                          return { ...current, exercises };
                        });
                        setNow(Date.now());
                      },
                    }}
                  />
                ) : (
                  <>
                    {nextSet < 0 ? (
                      <Text style={s.previous}>
                        {previous?.length
                          ? t('workout.last', {
                              summary: previous
                                .map((set) =>
                                  set.otherSideReps === undefined
                                    ? t('entry.singleSummary', {
                                        weight: weightText(set.weight),
                                        reps: formatEntryNumber(
                                          locale,
                                          set.reps,
                                        ),
                                      })
                                    : t('entry.bilateralSummary', {
                                        weight: weightText(set.weight),
                                        reps: formatEntryNumber(
                                          locale,
                                          set.reps,
                                        ),
                                        other: formatEntryNumber(
                                          locale,
                                          set.otherSideReps,
                                        ),
                                      }),
                                )
                                .join(' · '),
                            })
                          : t('workout.first')}
                      </Text>
                    ) : null}
                    {!raw ? setOptions : null}
                    {exercise.sets
                      .flatMap((set, i) => {
                        const row = { set, i, highlight: false };
                        return raw && i === nextSet
                          ? [row, { set, i, highlight: true }]
                          : [row];
                      })
                      .sort(
                        (a, b) =>
                          Number(!b.highlight && b.i === nextSet) -
                          Number(!a.highlight && a.i === nextSet),
                      )
                      .map(({ set, i, highlight }) => {
                        const done = isSetComplete(set);
                        const focused = i === nextSet;
                        const repeatAction =
                          focused &&
                          !highlight &&
                          repeat &&
                          !set.dropSegments &&
                          !set.performedToFailure ? (
                            <View style={s.repeatAction}>
                              <AppButton
                                title={t('entry.repeat', {
                                  summary: priorSummary!,
                                })}
                                secondary
                                presentation="text"
                                disabled={busy || !!pendingSet}
                                onPress={() =>
                                  setRepeatProposal(
                                    proposeSetRepeat(
                                      session,
                                      exercise,
                                      set,
                                      repeat,
                                      repeatSource,
                                    ),
                                  )
                                }
                              />
                            </View>
                          ) : null;
                        const shown = focused ? setValues(i) : set;
                        if (highlight) {
                          const weight = weightText(shown.weight);
                          return (
                            <View
                              key={set.id + '-summary'}
                              style={[
                                s.setRow,
                                s.rawCurrent,
                                spacious && s.focusTable,
                              ]}
                            >
                              <Text
                                style={[s.rawNumber, s.rawIndex, s.focusIndex]}
                              >
                                {String(i + 1).padStart(2, '0')}
                              </Text>
                              <Text style={[s.rawNumber, s.rawLoadColumn]}>
                                {weight
                                  ? formatEntryNumber(locale, weight)
                                  : '—'}
                              </Text>
                              <Text style={[s.rawNumber, s.rawRepsColumn]}>
                                {shown.reps
                                  ? formatEntryNumber(locale, shown.reps)
                                  : '—'}
                              </Text>
                              {shown.otherSideReps !== undefined ? (
                                <Text style={[s.rawNumber, s.flex]}>
                                  {shown.otherSideReps
                                    ? formatEntryNumber(
                                        locale,
                                        shown.otherSideReps,
                                      )
                                    : '—'}
                                </Text>
                              ) : null}
                              <View style={{ width: 44 }} />
                            </View>
                          );
                        }
                        return (
                          <View
                            key={set.id}
                            style={
                              focused
                                ? raw
                                  ? s.rawSet
                                  : s.activeSet
                                : raw
                                  ? [s.rawTableRow, spacious && s.focusTable]
                                  : undefined
                            }
                          >
                            {focused && !raw ? (
                              <>
                                <View style={s.activeSetHeader}>
                                  <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel={t(
                                      'workout.removeNamed',
                                      { index: i + 1 },
                                    )}
                                    disabled={
                                      busy || exercise.sets.length === 1
                                    }
                                    onPress={() => remove(i)}
                                    style={s.repeatSet}
                                  >
                                    <Text style={s.setTitle}>
                                      {t('workout.activeSet', {
                                        index: i + 1,
                                        count: exercise.sets.length,
                                      })}
                                    </Text>
                                  </Pressable>
                                  {repeatAction}
                                </View>
                                <Text style={s.previous}>
                                  {priorSummary
                                    ? t('entry.previous', {
                                        summary: priorSummary,
                                      })
                                    : t('entry.noPrevious')}
                                </Text>
                              </>
                            ) : null}
                            {!done && set.repeatUndo ? (
                              <AppButton
                                title={t('entry.undoRepeat')}
                                secondary
                                presentation="text"
                                disabled={busy || !!pendingSet}
                                onPress={() =>
                                  update((current) =>
                                    undoSetRepeat(
                                      current,
                                      session.id,
                                      exercise.id,
                                      set,
                                    ),
                                  )
                                }
                              />
                            ) : null}
                            {set.type ? (
                              <Text style={s.previous}>
                                {set.type === 'warmup'
                                  ? t('workout.setWarmup')
                                  : t('workout.setWorking')}
                              </Text>
                            ) : null}
                            {set.performedToFailure ? (
                              <Text style={s.previous}>
                                {t('workout.toFailure')}
                              </Text>
                            ) : null}
                            <View
                              style={[s.setRow, raw && focused && s.rawCells]}
                            >
                              {!focused ? (
                                <Pressable
                                  style={({ pressed }) => [
                                    s.target,
                                    raw && s.rawIndex,
                                    pressed && s.dim,
                                  ]}
                                  disabled={busy || exercise.sets.length === 1}
                                  accessibilityLabel={t('workout.removeNamed', {
                                    index: i + 1,
                                  })}
                                  accessibilityHint={t('workout.confirmHint')}
                                  onPress={() => remove(i)}
                                >
                                  <Text
                                    style={[s.setNumber, raw && s.rawIndexText]}
                                  >
                                    {raw
                                      ? String(i + 1).padStart(2, '0')
                                      : i + 1}
                                  </Text>
                                </Pressable>
                              ) : null}
                              {[
                                {
                                  field: 'weight',
                                  value: weightText(shown.weight),
                                  placeholder: '—',
                                  label: raw
                                    ? t('raw.weight')
                                    : t('entry.weightHeading'),
                                },
                                {
                                  field:
                                    set.otherSideReps === undefined
                                      ? 'repetitions'
                                      : 'left repetitions',
                                  value: shown.reps,
                                  label:
                                    set.otherSideReps === undefined
                                      ? raw
                                        ? t('entry.phReps')
                                        : t('entry.repsHeading')
                                      : t('entry.leftHeading'),
                                  placeholder: t(
                                    set.otherSideReps === undefined
                                      ? 'entry.phReps'
                                      : 'entry.phLeft',
                                  ),
                                },
                                ...(set.otherSideReps === undefined
                                  ? []
                                  : [
                                      {
                                        field: 'right repetitions',
                                        value: shown.otherSideReps,
                                        label: t('entry.rightHeading'),
                                        placeholder: t('entry.phRight'),
                                      },
                                    ]),
                              ].map((cell) => {
                                const editor = (
                                  <Pressable
                                    key={cell.field}
                                    accessibilityRole="button"
                                    accessibilityLabel={t(
                                      cell.field === 'weight'
                                        ? 'workout.editWeight'
                                        : cell.field === 'right repetitions'
                                          ? 'workout.editRight'
                                          : cell.field === 'left repetitions'
                                            ? 'workout.editLeft'
                                            : 'workout.editReps',
                                      { index: i + 1 },
                                    )}
                                    accessibilityValue={{
                                      text: cell.value
                                        ? formatEntryNumber(locale, cell.value)
                                        : t('workout.notEntered'),
                                    }}
                                    accessibilityState={{
                                      disabled: done || busy,
                                    }}
                                    disabled={done || busy}
                                    style={[
                                      s.input,
                                      s.valueCell,
                                      done && s.completed,
                                      focused && s.activeSetCell,
                                      raw && focused && s.rawEditor,
                                      raw && !focused && s.rawPlain,
                                      raw &&
                                        !focused &&
                                        cell.field === 'weight' &&
                                        s.rawLoadColumn,
                                      raw &&
                                        !focused &&
                                        cell.field !== 'weight' &&
                                        s.rawRepsColumn,
                                    ]}
                                    onPress={() =>
                                      setEditing({
                                        sessionId: session.id,
                                        exerciseId: exercise.id,
                                        setId: set.id,
                                      })
                                    }
                                  >
                                    {focused ? (
                                      <Text
                                        style={[
                                          s.activeSetLabel,
                                          raw && s.rawLabel,
                                        ]}
                                      >
                                        {cell.label}
                                      </Text>
                                    ) : null}
                                    <Text
                                      testID={
                                        raw && focused
                                          ? 'raw-set-value'
                                          : undefined
                                      }
                                      adjustsFontSizeToFit={raw && focused}
                                      numberOfLines={
                                        raw && focused ? 1 : undefined
                                      }
                                      style={[
                                        s.valueText,
                                        raw &&
                                          !focused && {
                                            fontWeight: '400',
                                            fontSize: 17,
                                            alignSelf: 'flex-start',
                                          },
                                        raw &&
                                          focused &&
                                          cell.value !== '' &&
                                          cell.value !== undefined &&
                                          s.rawValue,
                                        spacious &&
                                          focused &&
                                          !!cell.value &&
                                          s.focusValue,
                                        raw &&
                                          focused &&
                                          !!cell.value &&
                                          cell.value.length >
                                            (width < 370 ? 2 : 3) && {
                                            fontSize: Math.min(
                                              54,
                                              (width *
                                                (shown.otherSideReps ===
                                                undefined
                                                  ? 0.6
                                                  : 0.4)) /
                                                cell.value.length,
                                            ),
                                          },
                                        focused && face,
                                      ]}
                                    >
                                      {cell.value
                                        ? formatEntryNumber(locale, cell.value)
                                        : raw
                                          ? '—'
                                          : cell.placeholder}
                                    </Text>
                                  </Pressable>
                                );
                                if (!raw || !focused) return editor;
                                const simple =
                                  !set.dropSegments &&
                                  !set.performedToFailure &&
                                  shown.otherSideReps === undefined;
                                return (
                                  <View
                                    key={cell.field}
                                    style={[
                                      s.rawCell,
                                      spacious && s.focusCell,
                                      simple &&
                                        cell.field === 'weight' &&
                                        s.rawWeight,
                                    ]}
                                  >
                                    {editor}
                                    {simple ? (
                                      <RawSetAdjustments
                                        field={
                                          cell.field === 'weight'
                                            ? 'weight'
                                            : 'reps'
                                        }
                                        spacious={spacious}
                                        step={step}
                                        libraryId={exercise.libraryId}
                                        unit={unit}
                                        shown={shown}
                                        busy={busy || !!pendingSet}
                                        onChange={(changed) => {
                                          update((current) => {
                                            const target =
                                              current.exercises[index];
                                            if (
                                              current.id !== session.id ||
                                              current.currentExerciseIndex !==
                                                index ||
                                              target?.id !== exercise.id ||
                                              target.sets[i] !== set
                                            )
                                              return current;
                                            return saveSetEntry(
                                              current,
                                              session.id,
                                              exercise.id,
                                              set.id,
                                              changed,
                                            );
                                          });
                                        }}
                                      />
                                    ) : null}
                                  </View>
                                );
                              })}
                              {!focused &&
                              focus &&
                              !done &&
                              !entryIsValid(set, exercise.libraryId) &&
                              pendingSet?.id !== set.id ? (
                                <View style={s.rawEmpty} />
                              ) : !focused ? (
                                <LiquidPressable
                                  accessibilityRole="checkbox"
                                  accessibilityLabel={t(
                                    'workout.completeNamed',
                                    {
                                      index: i + 1,
                                    },
                                  )}
                                  accessibilityState={{
                                    checked: done,
                                    disabled: busy,
                                  }}
                                  disabled={busy}
                                  onPress={() => toggle(i)}
                                  style={({ pressed }) => [
                                    s.target,
                                    s.check,
                                    done && s.checked,
                                    raw && s.rawPlain,
                                    pendingSet?.id === set.id && s.unsavedSet,
                                    (pressed || busy) && s.dim,
                                  ]}
                                >
                                  {raw && done && pendingSet?.id !== set.id ? (
                                    <Ionicons
                                      name="checkmark"
                                      size={20}
                                      color={colors.textPrimary}
                                    />
                                  ) : (
                                    <Text
                                      style={[
                                        s.checkText,
                                        done && s.checkedText,
                                      ]}
                                    >
                                      {pendingSet?.id === set.id
                                        ? '!'
                                        : done
                                          ? '✓'
                                          : '○'}
                                    </Text>
                                  )}
                                </LiquidPressable>
                              ) : null}
                            </View>
                            {raw && focused ? (
                              <>
                                {historical && prior ? (
                                  <Pressable
                                    accessibilityRole="button"
                                    accessibilityState={{
                                      expanded: expandedSet === set.id,
                                    }}
                                    onPress={() =>
                                      setExpandedSet(
                                        expandedSet === set.id
                                          ? undefined
                                          : set.id,
                                      )
                                    }
                                    style={s.rawPrevious}
                                  >
                                    <View style={s.flex}>
                                      <Text style={s.rawPreviousTitle}>
                                        {formatWorkoutCompletion(
                                          locale,
                                          prior.workout,
                                          { day: 'numeric', month: 'short' },
                                        )}
                                        {session.templateId &&
                                        prior.workout.templateId ===
                                          session.templateId
                                          ? ' · ' + t('raw.sameDay')
                                          : ''}
                                      </Text>
                                      <Text style={s.rawPreviousValue}>
                                        {repeatSummary(historical)}
                                      </Text>
                                    </View>
                                    <Ionicons
                                      name={
                                        expandedSet === set.id
                                          ? 'chevron-down'
                                          : 'chevron-forward'
                                      }
                                      size={19}
                                      color={colors.textPrimary}
                                    />
                                  </Pressable>
                                ) : (
                                  <Text style={s.sub}>
                                    {t('entry.noPrevious')}
                                  </Text>
                                )}
                                {historical && expandedSet === set.id ? (
                                  <Text style={s.sub}>
                                    {t('workout.last', {
                                      summary:
                                        previous
                                          ?.map(repeatSummary)
                                          .join(' · ') ?? '',
                                    })}
                                  </Text>
                                ) : null}
                                {!historical || expandedSet === set.id
                                  ? repeatAction
                                  : null}
                                <View
                                  style={[
                                    s.setRow,
                                    s.rawTableRow,
                                    spacious && s.focusTable,
                                  ]}
                                >
                                  <Text style={[s.rawColumn, s.rawIndex]}>
                                    №
                                  </Text>
                                  <Text style={[s.rawColumn, s.rawLoadColumn]}>
                                    {weightLabel.charAt(0).toUpperCase() +
                                      weightLabel.slice(1)}
                                  </Text>
                                  <Text style={[s.rawColumn, s.rawRepsColumn]}>
                                    {set.otherSideReps === undefined
                                      ? t('entry.phReps')
                                      : t('entry.leftHeading')}
                                  </Text>
                                  {set.otherSideReps !== undefined ? (
                                    <Text style={[s.rawColumn, s.flex]}>
                                      {t('entry.rightHeading')}
                                    </Text>
                                  ) : null}
                                  <View style={{ width: 44 }} />
                                </View>
                              </>
                            ) : null}
                            {focused && !raw ? (
                              <AppButton
                                title={
                                  pendingSet?.id === set.id
                                    ? '!'
                                    : t('entry.saveSet')
                                }
                                accessibilityLabel={t('workout.completeNamed', {
                                  index: i + 1,
                                })}
                                checked={false}
                                disabled={
                                  busy ||
                                  !entryIsValid(shown, exercise.libraryId)
                                }
                                onPress={() => toggle(i, index, shown)}
                              />
                            ) : null}
                          </View>
                        );
                      })}
                    {raw && !minimal ? setOptions : null}
                    {raw && !minimal ? exerciseTools : null}
                    {!minimal && (
                      <AppButton
                        title={t('workout.addSet')}
                        secondary
                        disabled={busy}
                        onPress={() =>
                          update((current) => addSet(current, index))
                        }
                      />
                    )}
                  </>
                )}
              </>
            )}
            {raw && !minimal && programControls}
          </GlassCard>
        )}
        {!minimal && timedActivities ? (
          <>
            <ProgramTimedActivities {...timedActivities} />
            {timedActivities.cardio?.activity ? (
              <CardioCountdown
                key={session.id}
                sessionId={session.id}
                exerciseId={cardioExerciseIds[timedActivities.cardio.activity]}
                goalSeconds={timedActivities.cardio.minutes * 60}
                now={now}
                history={history}
              />
            ) : null}
          </>
        ) : null}
        {!raw && restPanel}
        {!minimal && (
          <>
            <View style={s.actionRow}>
              <View style={s.action}>
                <AppButton
                  title={t('workout.addExercise')}
                  secondary
                  disabled={busy}
                  onPress={() => setPicker(true)}
                />
              </View>
              {(!!upcoming || nextStation < session.exercises.length) && (
                <View style={s.action}>
                  <AppButton
                    title={t('workout.nextExercise')}
                    secondary
                    disabled={busy}
                    onPress={nextAction}
                  />
                </View>
              )}
            </View>
            <WorkoutSupersetControls
              key={session.id}
              session={session}
              busy={busy || !!pendingSet}
              update={update}
            />
            <AppButton
              title={
                busy
                  ? t('workout.saving')
                  : workoutIsComplete(session, now)
                    ? t('workout.finishSave')
                    : t('workout.finish')
              }
              disabled={busy || !hasWorkoutResults(session, now)}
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
        )}
      </>
    );
  };
  return (
    <KeyboardAvoidingView
      style={s.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Confirmation
        visible={removeIndex !== null}
        title={t('workout.removeTitle')}
        message={t('workout.removeMessage')}
        destructive
        confirmLabel={t('workout.removeConfirm')}
        cancelLabel={t('workout.keepSet')}
        onCancel={() => setRemoveIndex(null)}
        onConfirm={() => {
          if (removeIndex !== null)
            update((current) => {
              const child = current.exercises.findIndex(
                (e) => e.id === removeIndex.exerciseId,
              );
              const row =
                current.exercises[child]?.sets.findIndex(
                  (s) => s.id === removeIndex.setId,
                ) ?? -1;
              return child >= 0 && row >= 0
                ? removeSet(current, child, row)
                : current;
            });
          setRemoveIndex(null);
        }}
      />
      {repeatReview ? (
        <Confirmation
          visible
          title={t('entry.repeat', {
            summary: repeatSummary(repeatReview.values),
          })}
          message={repeatReviewMessage}
          confirmLabel={t('entry.apply')}
          cancelLabel={t('common.cancel')}
          busy={busy || !!pendingSet}
          onCancel={() => setRepeatProposal(undefined)}
          onConfirm={() => {
            if (busy || pendingSet) return;
            update((current) => confirmSetRepeat(current, repeatReview));
            setRepeatProposal(undefined);
          }}
        />
      ) : null}
      {gym ? (
        <SafeAreaView edges={['top']}>
          <GymHeader
            session={session}
            elapsed={elapsed}
            overview={() => setShowOverview(true)}
            exercises={() =>
              setPlanPanel({ sessionId: session.id, machines: true })
            }
            focus={onFocusModeChange ? toggleFocus : undefined}
          />
        </SafeAreaView>
      ) : null}
      <AppScrollView
        branded
        dockAware
        hideScrollReturn={gym}
        safeAreaEdges={gym ? [] : undefined}
        workoutFooter={
          gym && listEdit ? (
            <AppButton
              title={t('common.done')}
              confirmMark
              disabled={listEdit.held || busy}
              onPress={() => setListEdit(undefined)}
            />
          ) : gym && (nextSet >= 0 || rest > 0) ? (
            <GymFooter
              title={t('entry.saveSet')}
              accessibilityLabel={t('workout.completeNamed', {
                index: nextSet + 1,
              })}
              rest={rest}
              skip={() => update(skipRest)}
              extend={() => update((current) => extendRest(current, 15))}
              disabled={
                dragging ||
                busy ||
                !!pendingSet ||
                nextSet < 0 ||
                !readyToLog(setValues(nextSet)) ||
                !entryIsValid(setValues(nextSet), exercise.libraryId)
              }
              save={() => {
                if (nextSet >= 0) toggle(nextSet, index, setValues(nextSet));
              }}
            />
          ) : (
            saveAction
          )
        }
        focusMode={focus}
        ref={attachRef}
        scrollEnabled={!dragging && !listEdit?.held}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onLayout={onLayout}
        onContentSizeChange={onContentSizeChange}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          s.content,
          raw && { gap: spacing.sm },
          gym && { paddingTop: height <= 740 ? 0 : spacing.xs },
          focus && s.focusContent,
        ]}
      >
        {!gym &&
          pending.map((item) => (
            <AppButton
              key={item.id}
              presentation="settings"
              title={slotLabel(item.intent, locale, t)}
              detail={
                t('slot.choose') +
                ' · ' +
                t('editor.setCount', { count: item.sets })
              }
              icon="time-outline"
              forward
              disabled={busy || !!pendingSet}
              onPress={() =>
                setSlotView({ sessionId: session.id, id: item.id })
              }
            />
          ))}
        {gym ? (
          <>
            {inputError ? (
              <Text accessibilityRole="alert" style={s.error}>
                {presentAppError(t, inputError, 'error.workoutOperation')}
              </Text>
            ) : null}
            <RawGym
              key={JSON.stringify([session.id, exercise.id])}
              editingList={!!listEdit}
              onLift={(held) =>
                setListEdit({
                  sessionId: session.id,
                  exerciseId: exercise.id,
                  held,
                })
              }
              endEditing={() => setListEdit(undefined)}
              reveal={reveal}
              session={session}
              active={nextSet}
              value={
                nextSet >= 0 ? setValues(nextSet) : { weight: '', reps: '' }
              }
              equipmentSettings={equipmentSettings}
              defaultLoad={defaultLoad}
              previous={historical}
              guidanceHistory={
                !assignmentId &&
                progressionPlans?.includes(session.templateId) &&
                templates.some(
                  (plan) => plan.id === session.templateId && !plan.origin,
                )
                  ? history
                  : undefined
              }
              configuredStep={
                weightSteps?.[stepKey] !== undefined ||
                gymStep(session.gym, exercise.libraryId, unit) !== undefined
              }
              guidancePlates={
                plateSetups[
                  JSON.stringify([session.id, exercise.libraryId, unit])
                ] ?? gymPlates(session.gym, exercise.libraryId, unit)
              }
              step={step}
              preference={exerciseRestPreference(
                exerciseRestSeconds,
                exercise.libraryId,
              )}
              busy={busy || !!pendingSet}
              update={update}
              select={selectGymSet}
              reopen={(row) => {
                if (!busy && !pendingSet && isSetComplete(exercise.sets[row]))
                  toggle(row);
              }}
              edit={(field) =>
                setEditing({
                  field,
                  sessionId: session.id,
                  exerciseId: exercise.id,
                  setId: exercise.sets[nextSet].id,
                })
              }
              plan={() =>
                setPlanPanel({ sessionId: session.id, machines: false })
              }
              settings={() => openStack(stackId)}
              technique={
                findExercise(exercise.libraryId)
                  ? () => setTechnique(findExercise(exercise.libraryId) ?? null)
                  : undefined
              }
            />
            {nextSet < 0 ? (
              !!upcoming || nextStation < session.exercises.length ? (
                <AppButton
                  title={t('workout.nextExercise')}
                  disabled={busy}
                  onPress={nextAction}
                />
              ) : (
                <AppButton
                  title={t('workout.finish')}
                  disabled={busy || !hasWorkoutResults(session, now)}
                  onPress={finish}
                />
              )
            ) : null}
            {rest > 0 && nextSet >= 0 ? saveAction : null}
          </>
        ) : (
          renderStandard()
        )}
      </AppScrollView>
      {inPlan &&
      stackFor !== stackId &&
      !picker &&
      (exercise || planPanel.machines) ? (
        <RawSetPlan
          exerciseRestSeconds={exerciseRestSeconds}
          entryOverlay={entrySheet}
          onEntryBack={() => entryBack.current?.()}
          key={session.id}
          session={session}
          update={update}
          busy={busy || !!pendingSet}
          machines={planPanel.machines || !!exercise?.cardio}
          setMachines={(machines) =>
            setPlanPanel({ sessionId: session.id, machines })
          }
          onPickSlot={(id) => {
            setPlanPanel(undefined);
            setSlotView({ sessionId: session.id, id });
          }}
          onClose={() => setPlanPanel(undefined)}
          onEdit={(setId) =>
            setEditing({
              sessionId: session.id,
              exerciseId: exercise.id,
              setId,
            })
          }
          onAdd={() => setPicker(true)}
          stepControls={stepControls}
          dialog={removalDialog}
          onRemove={
            removeExercises
              ? (entries, name) => {
                  const ids = entries.map((item) => item.id);
                  if (entries.some(hasExerciseProgress))
                    setRemoval({ sessionId: session.id, ids, name });
                  else void removeExercises(session.id, ids, false);
                }
              : undefined
          }
        />
      ) : null}
      <ExerciseLibrary
        history={history}
        visible={picker}
        selectedIds={session.exercises.map(
          (exercise) =>
            canonicalExerciseId(exercise.libraryId ?? exercise.id) ??
            exercise.id,
        )}
        onClose={() => setPicker(false)}
        onDone={
          raw
            ? () => {
                setPicker(false);
                setPlanPanel({ sessionId: session.id, machines: true });
              }
            : undefined
        }
        onAdd={addFromLibrary}
        allowCardio
        onRemove={removeExercises ? requestRemoval : undefined}
        actionDialog={picker ? removalDialog : undefined}
        onCloseOverlay={() => {
          setComposition(null);
          configureAddition(undefined);
        }}
        overlay={
          picker && addition?.sessionId === session.id ? (
            <PreWorkoutPlan
              key={addition.item.id}
              busy={busy}
              exerciseRestSeconds={exerciseRestSeconds}
              close={() => configureAddition(undefined)}
              station={{
                initial: addition.item,
                editing: false,
                active: session,
                existing: session.exercises.map((e) => e.libraryId),
                apply: ([entry], steps) => {
                  if (
                    busy ||
                    session.exercises.some((e) =>
                      exerciseIdsMatch(e.libraryId, entry.libraryId),
                    )
                  )
                    return;
                  update((current) =>
                    current.id !== addition.sessionId ||
                    current.exercises.some((e) =>
                      exerciseIdsMatch(e.libraryId, entry.libraryId),
                    )
                      ? current
                      : {
                          ...current,
                          exercises: [...current.exercises, entry],
                        },
                  );
                  for (const [key, step] of Object.entries(
                    steps[JSON.stringify(session.gym?.id ?? null)] ?? {},
                  ))
                    onWeightStepChange?.(key, step);
                  configureAddition(undefined);
                },
              }}
            />
          ) : composition && composition.sessionId === session.id ? (
            <AppScrollView contentContainerStyle={s.content}>
              <ExerciseGroupComposer
                initialExerciseId={composition.exerciseId}
                existingOutsideIds={session.exercises.map((e) => e.libraryId)}
                busy={busy}
                onCancel={() => setComposition(null)}
                onApply={async (entries) => {
                  const saved =
                    (await appendGroup?.(entries, composition.sessionId)) ??
                    false;
                  if (saved) setComposition(null);
                  return saved;
                }}
              />
            </AppScrollView>
          ) : undefined
        }
      />
      {alternativeOpen ? (
        <ExerciseLibrary
          visible
          history={history}
          alternatives={{
            ids: alternatives.map(({ id }) => id),
            busy: busy || !!pendingSet,
            onSelect: chooseAlternative,
          }}
          actionDialog={alternativeDialog}
          inlineFeedback={
            alternativePicker.failed && !alternativeCandidate ? (
              <Text accessibilityRole="alert" style={s.error}>
                {t('error.workoutOperation')}
              </Text>
            ) : undefined
          }
          onClose={() => {
            if (!busy) setAlternativePicker(undefined);
          }}
        />
      ) : null}
      {technique ? (
        <ExerciseTechnique
          key={technique.id}
          exercise={technique}
          actionDialog={removalDialog}
          renderAction={
            removeExercises
              ? (item, name) => {
                  const selected = session.exercises.some((entry) =>
                    exerciseIdsMatch(entry.libraryId ?? entry.id, item.id),
                  );
                  return (
                    <ExerciseLibraryAction
                      techniqueAdd
                      label={t(selected ? 'library.added' : 'library.add')}
                      accessibilityLabel={t(
                        selected ? 'library.removeName' : 'library.addName',
                        { name },
                      )}
                      selected={selected}
                      toggle
                      unavailable={
                        busy ||
                        (!selected &&
                          !isManualWorkoutExercise(item) &&
                          !isCardioExerciseId(item.id))
                      }
                      onPress={() =>
                        selected ? requestRemoval(item) : addFromLibrary(item)
                      }
                    />
                  );
                }
              : undefined
          }
          onClose={() => setTechnique(null)}
        />
      ) : null}
      {raw && stackFor === stackId && exercise && onWeightStepChange ? (
        <PlateChainSheet
          key={stackId}
          fixed={{
            step:
              typeof step === 'number'
                ? step
                : entryStep(exercise.libraryId, unit),
            weight:
              exercise.sets.find((row) => row.type !== 'warmup')?.weight || '',
            apply: (amount) => {
              onWeightStepChange(stepKey, amount);
              openStack(undefined);
            },
          }}
          name={workoutExerciseLabel(locale, exercise)}
          exerciseId={exercise.libraryId}
          initial={typeof step === 'number' ? undefined : step}
          onClose={() => openStack(undefined)}
          onApply={(chain) => {
            onWeightStepChange(stepKey, chain);
            openStack(undefined);
          }}
        />
      ) : null}
      {!inPlan ? entrySheet : null}
      {personalRecord?.sessionId === session.id &&
      session.exercises.some(
        (item) =>
          item.id === personalRecord.exerciseId &&
          item.sets.some(
            (set) => set.id === personalRecord.setId && isSetComplete(set),
          ),
      ) ? (
        <PersonalRecordBanner
          key={JSON.stringify([
            personalRecord.exerciseId,
            personalRecord.setId,
          ])}
          record={personalRecord}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

function RawSetAdjustments({
  spacious,
  field,
  step,
  libraryId,
  unit,
  shown,
  busy,
  onChange,
}: {
  libraryId: string;
  spacious: boolean;
  field: 'weight' | 'reps';
  step: WeightStep;
  unit: WeightUnit;
  shown: SetValues;
  busy: boolean;
  onChange: (values: SetValues) => void;
}) {
  const s = useWorkoutStyles();
  const colors = useAppColors();
  const { t } = useLocalization();
  return (
    <View style={s.setRow}>
      {([-1, 1] as const).map((sign) => {
        const load = field === 'weight';
        const label = load
          ? sign < 0
            ? 'entry.decreaseWeight'
            : 'entry.increaseWeight'
          : sign < 0
            ? 'entry.decreaseReps'
            : 'entry.increaseReps';
        const value = load ? displayWeight(shown.weight, unit) : shown.reps;
        const next =
          !load && !value
            ? '1'
            : load && typeof step !== 'number'
              ? adjacentLevel(step, value || '0', sign)
              : adjustEntry(
                  value || '0',
                  sign,
                  load && typeof step === 'number' ? step : 1,
                  load ? 0 : 1,
                );
        const changed = {
          ...shown,
          [field]: load ? storedWeight(next, unit) : next,
        };
        const disabled =
          busy ||
          (!value && sign < 0) ||
          next === value ||
          !entryIsValid(changed, libraryId);
        return (
          <Pressable
            key={sign}
            accessibilityRole="button"
            accessibilityLabel={t(label)}
            disabled={disabled}
            accessibilityState={{ disabled }}
            style={({ pressed }) => [
              s.rawStep,
              spacious && s.focusStep,
              (pressed || disabled) && s.dim,
            ]}
            onPress={() => {
              if (disabled) return;
              onChange(changed);
            }}
          >
            <Ionicons
              name={sign < 0 ? 'remove' : 'add'}
              size={22}
              color={colors.textPrimary}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
