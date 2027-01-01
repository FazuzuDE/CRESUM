import {
  DropSetEditor,
  FailureSwitch,
  SetToolHeading,
  ProtectedSets,
  type SetTool,
} from './DropSetEditor';
import {
  ActiveWeightPicker,
  StepAction,
  type ActiveWeightDraft,
} from './ActiveWeightPicker';
import { Edge } from '@/components/LiquidFeedback';
import { popupInset } from './popupLayout';
import { PlateChainSheet } from './PlateChainSheet';
import {
  adjacentLevel,
  chainOptions,
  type WeightStep,
} from '@/lib/plate-chain';
import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  LocalizedModal as Modal,
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
  DirectionalIcon as Icon,
} from '@/components/LayoutDirection';
import {
  Fragment,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { RulerArea, WeightRuler } from './WeightRuler';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
  entryCard,
  EntryBackdrop,
  EntryCaption,
  EntrySymbol,
} from './RawEntryCard';
import { BlurView } from 'expo-blur';
import { useLiquidPolicy } from './LiquidPolicy';
import { KeyboardGlyph } from './KeyboardGlyph';
import { RawSetKeypad } from './RawSetKeypad';
import * as Haptics from 'expo-haptics';
import { AppPicker } from './AppPicker';
import { AppButton } from './AppButton';
import { useRawFace } from './RawPerformance';
import { SegmentedControl } from './SegmentedControl';
import { QuickSetEditor } from './QuickSetEditor';
import type { QuickSetChange } from '@/lib/quick-set-entry';
import { PlateCalculator } from './PlateCalculator';
import { useWeightUnits } from './WeightUnitsProvider';
import { defaultPlateSetup, type PlateSetup } from '@/lib/plate-calculator';
import { displayWeight, storedWeight } from '@/lib/weight-units';
import { useLocalization } from './LocalizationProvider';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import {
  adjustEntry,
  entryIsValid,
  entryStep,
  normalizedEntry,
  repOptions,
  weightOptions,
  stepWindow,
  type SetValues,
} from '@/lib/set-entry';
import type {
  DropSetSegment,
  SetType,
  WorkoutSet,
  WorkoutSetExtensions,
} from '@/lib/workout-model';
import { findExercise } from '@/lib/exercise-library';
import { createWorkoutSnapshotId } from '@/lib/workout-snapshot-id';
import {
  maxDropSegments,
  readSetExtensions,
} from '@/lib/workout-set-extensions';
import { radius, spacing, typography } from '@/lib/theme';

const AnimatedKeyboardAvoidingView =
  Animated.createAnimatedComponent(KeyboardAvoidingView);

/** Mounted per snapshot; drafts never reach storage before Save. */
export function SetEntrySheet({
  set,
  setNumber,
  initialField,
  initialTool,
  weightStep,
  onStep,
  onScale,
  libraryId,
  previous,
  busy = false,
  onCancel,
  onSave,
  incomplete = [],
  onApply,
  quickExerciseName,
  onQuickApply,
  plateSetup,
  onPlateSetup,
  templatePlan,
  planHost,
  planWarmNumber,
}: {
  set: WorkoutSet;
  setNumber: number;
  initialField?: 'weight' | 'reps';
  initialTool?: SetTool;
  weightStep?: WeightStep;
  onStep?: (value: WeightStep) => void;
  onScale?: (levels: readonly number[]) => void;
  libraryId: string;
  previous?: WorkoutSet;
  busy?: boolean;
  onCancel: () => void;
  onSave: (
    values: SetValues,
    type?: SetType,
    extensions?: WorkoutSetExtensions,
  ) => void;
  incomplete?: readonly { id: string; index: number; previous?: string }[];
  onApply?: (ids: readonly string[], values: SetValues) => void;
  quickExerciseName?: string;
  onQuickApply?: (changes: QuickSetChange[]) => void;
  plateSetup?: PlateSetup;
  onPlateSetup?: (setup: PlateSetup) => void;
  templatePlan?: boolean;
  planHost?: RefObject<(() => void) | null>;
  planWarmNumber?: number;
}) {
  const colors = useAppColors();
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { unit, label, entry: weightText } = useWeightUnits();
  const [sourceWeight, setSourceWeight] = useState(set.weight);
  const [setType, setSetType] = useState<SetType | 'unclassified'>(
    set.type ?? 'unclassified',
  );
  const [draft, setDraft] = useState<SetValues>(() => ({
    ...(set.loadSetup ? { loadSetup: set.loadSetup } : {}),
    weight: displayWeight(set.weight, unit),
    reps: set.reps,
    ...(set.otherSideReps === undefined
      ? {}
      : { otherSideReps: set.otherSideReps }),
  }));
  const [drops, setDrops] = useState(() =>
    (set.dropSegments ?? []).map((segment) => ({
      ...segment,
      weight: displayWeight(segment.weight, unit),
    })),
  );
  const [failure, setFailure] = useState(set.performedToFailure === true);
  const [detailsOpen, setDetailsOpen] = useState(
    !!set.dropSegments?.length || set.performedToFailure === true,
  );
  const [mode, setMode] = useState<'wheel' | 'keypad'>('wheel');
  const [calculatorOpen, setCalculatorOpen] = useState(
    initialTool === 'plates',
  );
  const [editingDrops, openDrops] = useState(
    initialTool === 'drop' || (!!planHost && !!set.dropSegments),
  );
  const [batch] = useState(initialTool === 'copy');
  const [selectedIds, selectIds] = useState(() =>
    incomplete.filter((r) => r.id !== set.id).map((r) => r.id),
  );
  const [quickTargets, setQuickTargets] = useState<
    typeof incomplete | undefined
  >(initialTool === 'quick' ? incomplete : undefined);
  const [confirmation, setConfirmation] = useState<{
    sets: typeof incomplete;
    values: SetValues;
    summary: string;
  }>();
  const [error, setError] = useState(false);
  const [stackOpen, setStackOpen] = useState(false);
  const stackBack = useRef<(() => void) | null>(null);
  const step = weightStep ?? entryStep(libraryId, unit);
  const canonical = (draft: SetValues, originalWeight: string) =>
    normalizedEntry({
      ...draft,
      weight:
        normalizedEntry(draft).weight ===
        normalizedEntry({
          ...draft,
          weight: displayWeight(originalWeight, unit),
        }).weight
          ? originalWeight
          : storedWeight(draft.weight, unit),
    });
  const values = canonical(draft, sourceWeight);
  const valid =
    entryIsValid(values, libraryId) &&
    (set.loadSetup?.kind !== 'split' || values.weight === set.weight);
  const exercise = findExercise(libraryId);
  const repetitions =
    (exercise?.measurement ?? 'repetitions') === 'repetitions';
  const originallyExtended = !!(set.dropSegments || set.performedToFailure);
  const hasExtensions = drops.length > 0 || failure;
  const extended = originallyExtended || hasExtensions;
  const extensions: WorkoutSetExtensions = {
    ...(drops.length
      ? {
          dropSegments: drops.map(({ id, ...entry }): DropSetSegment => ({
            ...canonical(
              entry,
              set.dropSegments?.find((segment) => segment.id === id)?.weight ??
                '',
            ),
            id,
          })),
        }
      : {}),
    ...(failure ? { performedToFailure: true } : {}),
  };
  const extensionsValid =
    !hasExtensions ||
    readSetExtensions(
      { ...values, ...extensions, type: setType },
      exercise,
      false,
    ) !== undefined;
  const canSave = valid && extensionsValid;
  const bilateral = draft.otherSideReps !== undefined;
  const showCalculator =
    repetitions && !bilateral && exercise?.equipment.includes('barbell');
  const canCopy =
    previous &&
    entryIsValid(previous, libraryId) &&
    bilateral === (previous.otherSideReps !== undefined);
  const [wheelActive, setWheelActive] = useState(false);
  const rawRuler =
    !!onScale && repetitions && libraryId !== 'bodyweight-step-up';
  const [rulerActive, setRulerActive] = useState(false);
  const [weightDraft, setWeightDraft] = useState<ActiveWeightDraft | undefined>(
    () =>
      initialField === 'weight'
        ? { display: draft.weight || '0', kilograms: values.weight || '0' }
        : undefined,
  );
  const [editingStep, setEditingStep] = useState(false);
  const directRulerOpen = weightDraft !== undefined;
  const [directRepsOpen, setDirectRepsOpen] = useState(initialField === 'reps');
  const locked = busy || wheelActive || rulerActive;
  const { width, height, fontScale } = useWindowDimensions();
  // Two 44pt controls need the full row at narrow widths. Move only the
  // step caption below the pair, as in the original compact editor.
  const compact = bilateral || width < 375 || fontScale > 1.2;
  // The host controls modal ownership, not the presentation of a Raw set.
  const compactEntry =
    rawRuler &&
    !bilateral &&
    fontScale <= 1.2 &&
    height >= 600 &&
    (!!planHost || width >= 320);
  const directEntry = compactEntry && !planHost;
  // Rotation or text scaling can switch to the expanded fallback mid-drag.
  if (!directEntry && directRulerOpen) setWeightDraft(undefined);
  const scrollEntry = compactEntry
    ? detailsOpen && (directEntry || height < 700)
    : !!planHost && rawRuler;
  const cards = compactEntry && !detailsOpen;
  const directWeightIdle = directEntry;
  const directRepsIdle = directEntry && cards && !directRepsOpen;
  const directIdleCards = directWeightIdle && directRepsIdle;
  const narrowPlan = compactEntry && width < 375;
  const showDetails = !compactEntry || detailsOpen;
  const compactFace = useRawFace(compactEntry);
  const planTitle =
    setType === 'warmup' && planWarmNumber !== undefined
      ? [t('setPlan.warm'), formatNumber(locale, planWarmNumber)].join(' ')
      : t('entry.title', { index: setNumber });
  const keys: Exclude<keyof SetValues, 'loadSetup'>[] = bilateral
    ? ['weight', 'reps', 'otherSideReps']
    : ['weight', 'reps'];
  const labels = bilateral
    ? [
        t('entry.weightHeading'),
        t('entry.leftHeading'),
        t('entry.rightHeading'),
      ]
    : [t('entry.weightHeading'), t('entry.repsHeading')];
  const adjustLabels = {
    weight: { minus: 'entry.decreaseWeight', plus: 'entry.increaseWeight' },
    reps: {
      minus: bilateral ? 'entry.decreaseLeft' : 'entry.decreaseReps',
      plus: bilateral ? 'entry.increaseLeft' : 'entry.increaseReps',
    },
    otherSideReps: {
      minus: 'entry.decreaseRight',
      plus: 'entry.increaseRight',
    },
  } as const;
  const entrySummary = (value: SetValues) =>
    value.otherSideReps === undefined
      ? t('entry.singleSummary', {
          weight: weightText(value.weight),
          reps: formatEntryNumber(locale, value.reps),
        })
      : t('entry.bilateralSummary', {
          weight: weightText(value.weight),
          reps: formatEntryNumber(locale, value.reps),
          other: formatEntryNumber(locale, value.otherSideReps),
        });
  const fixed = typeof weightStep === 'number' ? weightStep : undefined;
  const [columns, setColumns] = useState(() => {
    const initial = normalizedEntry(draft);
    return keys.map((key) => [
      ...(initial[key] ? [] : ['']),
      ...(key === 'weight'
        ? typeof step !== 'number'
          ? chainOptions(step, initial.weight)
          : fixed
            ? stepWindow(initial.weight, fixed)
            : weightOptions(initial.weight, step, unit === 'lb' ? 1100 : 500)
        : repOptions(initial[key]!)),
    ]);
  });
  const displayColumns = useMemo(
    () =>
      columns.map((column) =>
        column.map((value) => (value ? formatEntryNumber(locale, value) : '—')),
      ),
    [columns, locale],
  );
  const selected = keys.map((k, i) =>
    Math.max(0, columns[i].indexOf(draft[k]!.trim().replace(',', '.'))),
  );
  const change = (key: Exclude<keyof SetValues, 'loadSetup'>, value: string) =>
    setDraft((d) => ({ ...d, [key]: value }));
  // Scrolling changes selection only. An explicit exact edit can add an option.
  const retainWheelValues = (values: Partial<SetValues>) =>
    setColumns((current) =>
      current.map((column, index) => {
        const value = values[keys[index]];
        if (value === undefined) return column;
        if (!index && rawRuler && typeof step !== 'number')
          return [...(value ? [] : ['']), ...chainOptions(step, value)];
        if (column.includes(value) && (index || !fixed || value !== '0'))
          return column;
        if (!index && fixed)
          return [...(value ? [] : ['']), ...stepWindow(value, fixed)];
        return [...column, value].sort((a, b) =>
          a === '' ? -1 : b === '' ? 1 : Number(a) - Number(b),
        );
      }),
    );
  const switchMode = (next: 'wheel' | 'keypad') => {
    if (locked) return;
    if (next === 'wheel') {
      const initialized = {
        ...draft,
        weight: draft.weight.trim() ? draft.weight : '0',
        reps: draft.reps.trim() ? draft.reps : '1',
        ...(bilateral
          ? {
              otherSideReps: draft.otherSideReps!.trim()
                ? draft.otherSideReps
                : '1',
            }
          : {}),
      };
      if (!entryIsValid(initialized, libraryId)) {
        setError(true);
        return;
      }
      const normalized = normalizedEntry(draft);
      retainWheelValues(normalized);
      setDraft(normalized);
      Keyboard.dismiss();
    }
    setWeightDraft(undefined);
    setDirectRepsOpen(false);
    setMode(next);
    setError(false);
  };
  const adjust = (key: Exclude<keyof SetValues, 'loadSetup'>, sign: number) => {
    if (locked) return;
    const current = draft[key]!,
      next =
        key === 'weight' && typeof step !== 'number'
          ? adjacentLevel(step, current, sign)
          : adjustEntry(
              current,
              sign,
              key === 'weight' && typeof step === 'number' ? step : 1,
              key === 'weight' ? 0 : 1,
            );
    if (next !== current) {
      if (mode === 'wheel') retainWheelValues({ [key]: next });
      change(key, next);
      void Haptics.selectionAsync?.().catch(() => {});
    }
  };
  const idleStepDisabled = (key: 'weight' | 'reps', sign: number) =>
    locked ||
    !draft[key].trim() ||
    !Number.isFinite(Number(draft[key].replace(',', '.'))) ||
    (sign < 0 &&
      Number(draft[key].replace(',', '.')) <= (key === 'weight' ? 0 : 1)) ||
    (key === 'weight' &&
      typeof step !== 'number' &&
      adjacentLevel(step, draft.weight, sign) === draft.weight);
  const summary = entrySummary(values);
  const pick = (component: number, row: number) => {
    if (busy || !keys[component] || columns[component][row] === undefined)
      return;
    const next = columns[component][row];
    change(keys[component], next);
    if (
      component === 0 &&
      fixed &&
      next &&
      (next === '0' ||
        row >= columns[0].length - 5 ||
        (row < 5 && Number(columns[0][0]) > 0))
    ) {
      setColumns((current) => [stepWindow(next, fixed), ...current.slice(1)]);
    }
  };
  const pickerOffset = rawRuler ? 1 : 0;
  const weightLabel = displayColumns[0][selected[0]];
  const idleControls = (key: 'weight' | 'reps', value: string) => {
    const weight = key === 'weight';
    const color = weight ? colors.primary : colors.textPrimary;
    return (
      <View style={s.idleWeightControls}>
        {([-1, 1] as const).map((sign) => {
          const disabled = idleStepDisabled(key, sign);
          const iconColor = disabled ? colors.textTertiary : color;
          return (
            <Fragment key={sign}>
              {sign === 1 ? (
                <Pressable
                  testID={
                    weight ? 'raw-direct-weight-value' : 'raw-direct-reps-value'
                  }
                  accessibilityRole="button"
                  accessibilityLabel={weight ? t('stack.ruler') : labels[1]}
                  accessibilityValue={{ text: value }}
                  accessibilityState={{ expanded: false, disabled: locked }}
                  disabled={locked}
                  style={s.idleWeightValue}
                  onPress={() => {
                    if (weight) {
                      const display = columns[0][selected[0]] || '0';
                      setWeightDraft({
                        display,
                        kilograms:
                          canonical({ ...draft, weight: display }, sourceWeight)
                            .weight || '0',
                      });
                    }
                    setDirectRepsOpen(!weight);
                  }}
                >
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={[
                      s.rawValue,
                      entryCard.number,
                      compactFace,
                      { color },
                    ]}
                  >
                    {value}
                  </Text>
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t(
                  adjustLabels[key][sign < 0 ? 'minus' : 'plus'],
                )}
                disabled={disabled}
                style={s.idleWeightStep}
                onPress={() => adjust(key, sign)}
              >
                {sign < 0 ? (
                  <Icon name="remove" color={iconColor} size={21} />
                ) : (
                  <Icon name="add" color={iconColor} size={21} />
                )}
              </Pressable>
            </Fragment>
          );
        })}
      </View>
    );
  };
  const modeSwitch = (
    <SegmentedControl
      options={[
        {
          value: 'wheel',
          label: rawRuler ? t('stack.ruler') : t('entry.wheel'),
          accessibilityLabel: rawRuler ? t('stack.ruler') : t('entry.useWheel'),
        },
        {
          value: 'keypad',
          label: t('entry.keypad'),
          accessibilityLabel: t('entry.useKeypad'),
        },
      ]}
      value={mode}
      disabled={locked}
      onChange={switchMode}
    />
  );
  const closeCalculator = () => {
    Keyboard.dismiss();
    setCalculatorOpen(false);
  };
  const closeQuick = () => {
    Keyboard.dismiss();
    setQuickTargets(undefined);
  };
  const closeDrop = () =>
    initialTool === 'drop' || set.dropSegments ? onCancel() : openDrops(false);
  const closePage = editingDrops
    ? closeDrop
    : batch ||
        (quickTargets && initialTool === 'quick') ||
        (calculatorOpen && initialTool === 'plates')
      ? onCancel
      : directRulerOpen
        ? initialField === 'weight'
          ? onCancel
          : () => setWeightDraft(undefined)
        : quickTargets
          ? closeQuick
          : calculatorOpen
            ? closeCalculator
            : confirmation
              ? () => setConfirmation(undefined)
              : onCancel;
  useImperativeHandle(planHost, () => () => {
    if (busy) return;
    if (stackOpen || editingStep) stackBack.current?.();
    else closePage();
  });
  const { solid, still } = useLiquidPolicy();
  const reduceMotion = useReducedMotion() || still;
  const dragOffset = useSharedValue(0);
  const dragStart = useSharedValue(0);
  const dragging = useSharedValue(false);
  useLayoutEffect(() => {
    if (locked || !compactEntry) {
      dragging.set(false);
      cancelAnimation(dragOffset);
      dragOffset.set(0);
    }
  }, [locked, compactEntry, dragging, dragOffset]);
  const dragStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: dragOffset.get() }],
  }));
  const restoreDrag = () => {
    'worklet';
    dragging.set(false);
    dragOffset.set(
      reduceMotion ? 0 : withSpring(0, { duration: 300, dampingRatio: 0.8 }),
    );
  };
  const planPan = usePanGesture({
    enabled: compactEntry && !locked,
    maxPointers: 1,
    activeOffsetY: 8,
    failOffsetY: -8,
    failOffsetX: [-12, 12],
    onActivate: () => {
      'worklet';
      if (locked) return;
      cancelAnimation(dragOffset);
      dragStart.set(dragOffset.get());
      dragging.set(true);
    },
    onUpdate: ({ translationY }) => {
      'worklet';
      if (dragging.get() && !reduceMotion)
        dragOffset.set(Math.max(0, dragStart.get() + translationY));
    },
    onTouchesDown: ({ numberOfTouches }) => {
      'worklet';
      if (numberOfTouches > 1 && dragging.get()) restoreDrag();
    },
    onDeactivate: ({ canceled, translationX, translationY, velocityY }) => {
      'worklet';
      if (!dragging.get()) return;
      const commit =
        !canceled &&
        translationY > Math.abs(translationX) &&
        (translationY > 65 || (translationY > 24 && velocityY > 800));
      if (commit) {
        dragging.set(false);
        dragOffset.set(0);
        scheduleOnRN(closePage);
      } else restoreDrag();
    },
    onFinalize: () => {
      'worklet';
      if (dragging.get()) restoreDrag();
    },
  });
  const openStep = (value?: ActiveWeightDraft) => {
    if (locked) return;
    if (value !== undefined) setWeightDraft(value);
    setEditingStep(true);
  };
  if (editingStep && onStep) {
    const applyStep = (next: WeightStep) => {
      const current = normalizedEntry(draft).weight;
      const options =
        typeof next === 'number'
          ? stepWindow(current, next)
          : chainOptions(next, current);
      setColumns((old) => [
        [...(current ? [] : ['']), ...options],
        ...old.slice(1),
      ]);
      onStep(next);
      setEditingStep(false);
    };
    return (
      <PlateChainSheet
        embeddedBack={planHost ? stackBack : undefined}
        fixed={{
          step: typeof step === 'number' ? step : entryStep(libraryId, unit),
          weight: weightDraft?.kilograms ?? values.weight,
          apply: applyStep,
        }}
        initial={typeof step === 'number' ? undefined : step}
        exerciseId={libraryId}
        name={quickExerciseName ?? t('stack.weightStep')}
        onClose={() => setEditingStep(false)}
        onApply={applyStep}
      />
    );
  }
  if (stackOpen && onScale)
    return (
      <PlateChainSheet
        embeddedBack={planHost ? stackBack : undefined}
        pickWeight
        initial={typeof step === 'number' ? undefined : step}
        exerciseId={libraryId}
        name={quickExerciseName ?? t('stack.templates')}
        onClose={() => setStackOpen(false)}
        onApply={(levels, weight) => {
          if (weight === undefined) return;
          onScale(levels);
          setColumns((current) => [
            chainOptions(levels, weight),
            ...current.slice(1),
          ]);
          change('weight', weight);
          setError(false);
          setStackOpen(false);
        }}
      />
    );
  // Compact entries use the same anchored panel and drag handle on iOS.
  // Leave native page sheets available to expanded standalone editors.
  const bottomSheet =
    editingDrops ||
    batch ||
    initialTool === 'quick' ||
    (initialTool === 'plates' && calculatorOpen) ||
    (rawRuler &&
      (Platform.OS !== 'ios' || !!planHost || directEntry) &&
      !calculatorOpen &&
      !confirmation &&
      !quickTargets);
  const keypadHeight = Math.min(508, Math.max(474, height - 166));
  const panelStyle = [
    s.container,
    !rawRuler && { paddingHorizontal: popupInset(width, spacing.lg) },
    rawRuler && s.rawContainer,
    bottomSheet && s.panel,
    compactEntry && !showDetails
      ? [
          s.compactEntryPanel,
          mode === 'wheel'
            ? directIdleCards
              ? s.compactIdlePanel
              : s.compactRulerPanel
            : {
                height: keypadHeight,
                // Body needs 458pt for all four digit rows and the plate action.
                paddingBottom: Math.min(36, keypadHeight - 458),
              },
          narrowPlan && s.narrowPlan,
        ]
      : s.expandedContainer,
  ];
  const panelBehavior = Platform.OS === 'ios' ? 'padding' : 'height';
  const entryTitle = (
    <View style={[s.titleRow, compactEntry && s.compactTitleRow]}>
      <Text
        accessibilityRole="header"
        style={[
          s.title,
          compactEntry && s.compactTitle,
          compactFace,
          planHost && width < 360 && { fontSize: 22 },
        ]}
      >
        {compactEntry ? planTitle : t('entry.title', { index: setNumber })}
      </Text>
      {planHost &&
      setType !== 'warmup' &&
      repetitions &&
      libraryId !== 'bodyweight-step-up' ? (
        <Pressable
          accessibilityRole="button"
          disabled={locked}
          onPress={() => openDrops(true)}
          style={{
            minHeight: 44,
            maxWidth: '35%',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <Icon name="trending-down-outline" size={18} color={colors.primary} />
          <Text style={{ flexShrink: 1, fontSize: 13, color: colors.primary }}>
            {t('workout.dropName')}
          </Text>
        </Pressable>
      ) : null}
      {compactEntry ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('workout.setType')}
            aria-expanded={detailsOpen}
            accessibilityState={{
              expanded: detailsOpen,
              disabled: locked,
            }}
            disabled={locked}
            style={s.planIcon}
            onPress={() => {
              setWeightDraft(undefined);
              setDirectRepsOpen(false);
              setDetailsOpen((value) => !value);
            }}
          >
            <Icon
              name="options-outline"
              color={colors.textSecondary}
              size={22}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('entry.cancelLabel')}
            disabled={busy}
            style={s.planIcon}
            onPress={onCancel}
          >
            <Icon name="close" color={colors.textPrimary} size={23} />
          </Pressable>
        </>
      ) : !rawRuler ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('entry.cancelLabel')}
          onPress={onCancel}
          style={s.cancel}
        >
          <Text style={s.link}>{t('common.cancel')}</Text>
        </Pressable>
      ) : null}
    </View>
  );
  const header = compactEntry ? (
    <GestureDetector gesture={planPan}>
      <View collapsable={false}>
        <View style={s.planHandleArea}>
          <View style={s.planHandle} />
        </View>
        {entryTitle}
      </View>
    </GestureDetector>
  ) : null;
  // The step belongs directly under the weight in expanded workout entry.
  // Keep the existing plate and calculator order on the plan and other routes.
  const plateTools = (
    <>
      {onScale && libraryId !== 'bodyweight-step-up' ? (
        compactEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('stack.pick')}
            style={[s.planPlateLink, cards && s.cardPlateLink]}
            disabled={locked}
            onPress={() => {
              Keyboard.dismiss();
              setWeightDraft(undefined);
              setDirectRepsOpen(false);
              setStackOpen(true);
            }}
          >
            <EntrySymbol name="stack" color={colors.primary} />
            <Text
              style={[s.link, s.planPlateName, cards && typography.subheadline]}
            >
              {t('stack.pick')}
            </Text>
            <Icon name="chevron-forward" color={colors.primary} size={22} />
          </Pressable>
        ) : (
          <AppButton
            secondary
            title={t('stack.pick')}
            disabled={locked}
            onPress={() => {
              Keyboard.dismiss();
              setStackOpen(true);
            }}
          />
        )
      ) : null}
      {showDetails && showCalculator ? (
        <AppButton
          title={t('plates.title')}
          secondary
          disabled={locked}
          onPress={() => {
            Keyboard.dismiss();
            setCalculatorOpen(true);
          }}
        />
      ) : null}
    </>
  );
  const panelChildren = (
    <>
      {!compactEntry || showDetails ? (
        <EntrySection
          flat={scrollEntry}
          style={s.header}
          contentContainerStyle={[s.headerContent, rawRuler && s.rawHeader]}
          keyboardShouldPersistTaps="handled"
        >
          {!compactEntry ? entryTitle : null}
          {showDetails && (previous || !rawRuler) ? (
            <Text style={s.previous}>
              {previous
                ? t('entry.previous', { summary: entrySummary(previous) })
                : t('entry.noPrevious')}
            </Text>
          ) : null}
          {showDetails && canCopy ? (
            <AppButton
              title={t('entry.copyPrevious')}
              secondary
              disabled={locked}
              onPress={() => {
                const copied = normalizedEntry(previous);
                const next = {
                  ...copied,
                  weight: displayWeight(copied.weight, unit),
                };
                setSourceWeight(copied.weight);
                setDraft(next);
                retainWheelValues(next);
                setError(false);
              }}
            />
          ) : null}
          {showDetails && !templatePlan ? (
            <SegmentedControl
              accessibilityLabel={t('workout.setType')}
              options={[
                {
                  value: 'unclassified',
                  label: t('workout.setUnclassified'),
                },
                { value: 'warmup', label: t('workout.setWarmup') },
                { value: 'working', label: t('workout.setWorking') },
              ]}
              value={setType}
              disabled={locked || drops.length > 0}
              onChange={setSetType}
            />
          ) : null}
          {!rawRuler ? modeSwitch : null}
        </EntrySection>
      ) : null}
      {rawRuler && !compactEntry ? modeSwitch : null}
      <View
        style={[
          s.fields,
          rawRuler && (mode === 'wheel' ? s.rawFields : s.padFields),
          cards &&
            mode === 'wheel' && [
              s.planFields,
              directIdleCards && s.compactIdleFields,
            ],
        ]}
      >
        {!cards ? (
          <View style={s.labels}>
            {labels.map((l) => (
              <Text key={l} style={s.label}>
                {l}
              </Text>
            ))}
          </View>
        ) : null}
        {mode === 'wheel' ? (
          <View
            style={[s.wheel, rawRuler && s.rawRow, cards && entryCard.row]}
            pointerEvents={busy ? 'none' : 'auto'}
            accessibilityElementsHidden={busy}
            importantForAccessibility={busy ? 'no-hide-descendants' : 'auto'}
          >
            {rawRuler ? (
              <View
                testID={cards ? 'raw-plan-weight-card' : undefined}
                style={[
                  s.rawWeight,
                  cards && entryCard.surface,
                  cards && entryCard.active,
                  cards && { borderColor: colors.primary },
                ]}
              >
                {cards ? (
                  <Edge radius={radius.md} active={rulerActive} />
                ) : null}
                {cards ? <EntryCaption weight active /> : null}
                {directWeightIdle ? (
                  idleControls('weight', weightLabel)
                ) : (
                  <>
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={[
                        s.rawValue,
                        cards && [entryCard.number, compactFace, s.cardValue],
                        cards && weightLabel.length > 2 && s.longCardValue,
                      ]}
                    >
                      {weightLabel}
                    </Text>
                    <WeightRuler
                      planCard={cards}
                      position={selected[0]}
                      values={displayColumns[0]}
                      minimum={0}
                      maximum={columns[0].length - 1}
                      accessibilityLabel={labels[0]}
                      accessibilityValue={{
                        min: 0,
                        max: columns[0].length - 1,
                        now: selected[0],
                        text: weightLabel,
                      }}
                      onActive={setRulerActive}
                      onSet={(row) => pick(0, row)}
                    />
                  </>
                )}
              </View>
            ) : null}
            <View
              testID={cards ? 'raw-plan-reps-card' : undefined}
              style={
                rawRuler
                  ? [
                      s.repPicker,
                      { flex: keys.length - 1 },
                      cards && entryCard.surface,
                    ]
                  : s.wheel
              }
            >
              {cards ? <Edge radius={radius.md} active={wheelActive} /> : null}
              {cards ? <EntryCaption weight={false} active={false} /> : null}
              {directRepsIdle ? (
                idleControls('reps', displayColumns[1][selected[1]])
              ) : (
                <AppPicker
                  planCard={cards}
                  flexible
                  // Keep both neighbors mounted through keypad and options
                  // transitions, including entry outside the plan modal.
                  inline={rawRuler && (!!planHost || compactEntry)}
                  emphasized={rawRuler}
                  commitOnSettle={directEntry && cards}
                  onSettled={
                    directEntry && cards
                      ? () => setDirectRepsOpen(false)
                      : undefined
                  }
                  columns={displayColumns.slice(pickerOffset)}
                  selected={selected.slice(pickerOffset)}
                  labels={labels.slice(pickerOffset)}
                  onInteractionChange={setWheelActive}
                  onChange={(component, row) =>
                    pick(component + pickerOffset, row)
                  }
                />
              )}
            </View>
          </View>
        ) : rawRuler ? (
          <RawSetKeypad
            planCards={cards}
            draft={draft}
            fields={keys}
            labels={labels}
            change={change}
            busy={busy}
          />
        ) : (
          <ScrollView keyboardShouldPersistTaps="handled" style={s.keypad}>
            <View style={s.inputs}>
              {keys.map((k) => (
                <TextInput
                  key={k}
                  accessibilityLabel={
                    k === 'weight'
                      ? unit === 'kg'
                        ? t('entry.exactWeight')
                        : t('entry.weightHeading')
                      : k === 'otherSideReps'
                        ? t('entry.exactRight')
                        : bilateral
                          ? t('entry.exactLeft')
                          : t('entry.exactReps')
                  }
                  keyboardType={k === 'weight' ? 'decimal-pad' : 'number-pad'}
                  value={draft[k]}
                  editable={!busy}
                  onChangeText={(value) => change(k, value)}
                  style={s.input}
                  placeholder={k === 'weight' ? '0' : t('entry.phReps')}
                  placeholderTextColor={colors.textTertiary}
                />
              ))}
            </View>
          </ScrollView>
        )}
      </View>
      <EntrySection
        flat={scrollEntry}
        style={s.footer}
        contentContainerStyle={[s.footerContent, rawRuler && s.rawHeader]}
        keyboardShouldPersistTaps="handled"
      >
        {!directEntry ? plateTools : null}
        {showDetails && (!rawRuler || mode === 'wheel') ? (
          <View style={s.adjusters}>
            {keys.map((k) =>
              directEntry && k === 'weight' ? (
                <View key={k} style={s.adjuster}>
                  <StepAction
                    disabled={locked}
                    step={step}
                    onPress={onStep ? () => openStep() : undefined}
                  />
                </View>
              ) : (
                <View key={k} style={s.adjuster}>
                  <View style={s.buttons}>
                    {([-1, 1] as const).map((sign) => (
                      <Fragment key={sign}>
                        {sign === 1 && !compact ? (
                          rawRuler && k === 'weight' && onStep ? (
                            <StepAction
                              disabled={locked}
                              step={step}
                              onPress={() => openStep()}
                            />
                          ) : (
                            <Text style={[s.step, { flex: 1 }]}>
                              {k === 'weight'
                                ? typeof step !== 'number'
                                  ? t('stack.sequence')
                                  : t('entry.stepWeight', {
                                      step: formatNumber(locale, step),
                                    })
                                : t('entry.stepReps')}
                            </Text>
                          )
                        ) : null}
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={t(
                            adjustLabels[k][sign < 0 ? 'minus' : 'plus'],
                          )}
                          disabled={
                            locked ||
                            (k === 'weight' &&
                              typeof step !== 'number' &&
                              adjacentLevel(step, draft.weight, sign) ===
                                draft.weight) ||
                            !draft[k]!.trim() ||
                            !Number.isFinite(
                              Number(draft[k]!.replace(',', '.')),
                            ) ||
                            (sign < 0 &&
                              Number(draft[k]!.replace(',', '.')) <=
                                (k === 'weight' ? 0 : 1))
                          }
                          onPress={() => adjust(k, sign)}
                          style={s.stepButton}
                        >
                          <Text style={s.stepSymbol}>
                            {sign < 0 ? '−' : '+'}
                          </Text>
                        </Pressable>
                      </Fragment>
                    ))}
                  </View>
                  {compact ? (
                    rawRuler && k === 'weight' && onStep ? (
                      <StepAction
                        disabled={locked}
                        step={step}
                        onPress={() => openStep()}
                      />
                    ) : (
                      <Text style={s.step}>
                        {k === 'weight'
                          ? typeof step !== 'number'
                            ? t('stack.sequence')
                            : t('entry.stepWeight', {
                                step: formatNumber(locale, step),
                              })
                          : t('entry.stepReps')}
                      </Text>
                    )
                  ) : null}
                </View>
              ),
            )}
          </View>
        ) : null}
        {directEntry ? plateTools : null}
        {showDetails && !templatePlan && !planHost && repetitions ? (
          <View style={s.extendedFields}>
            {drops.map((segment, index) => {
              const title = t('workout.dropStage', {
                index: formatNumber(locale, index + 1),
              });
              return (
                <View
                  key={segment.id}
                  style={s.extendedFields}
                  accessibilityLabel={title}
                >
                  <Text style={s.previous}>{title}</Text>
                  <View style={s.inputs}>
                    {keys.map((key, field) => (
                      <View key={key} style={s.dropField}>
                        <Text style={s.previous}>{labels[field]}</Text>
                        <TextInput
                          accessibilityLabel={title + ' · ' + labels[field]}
                          editable={!locked}
                          keyboardType={
                            key === 'weight' ? 'decimal-pad' : 'number-pad'
                          }
                          onChangeText={(value) =>
                            setDrops((previous) =>
                              previous.map((item) =>
                                item.id === segment.id
                                  ? { ...item, [key]: value }
                                  : item,
                              ),
                            )
                          }
                          style={[s.input, s.dropInput]}
                          value={segment[key]}
                        />
                      </View>
                    ))}
                  </View>
                  <AppButton
                    title={t('workout.removeDrop', {
                      index: formatNumber(locale, index + 1),
                    })}
                    secondary
                    disabled={locked}
                    onPress={() =>
                      setDrops((previous) =>
                        previous.filter(({ id }) => id !== segment.id),
                      )
                    }
                  />
                </View>
              );
            })}
            {setType === 'working' &&
            Number(values.weight) > 0 &&
            drops.length < maxDropSegments ? (
              <AppButton
                title={t('workout.addDrop')}
                secondary
                disabled={locked}
                onPress={() => {
                  const id = createWorkoutSnapshotId();
                  setDrops((previous) => [
                    ...previous,
                    {
                      id,
                      weight: '',
                      reps: '',
                      ...(bilateral ? { otherSideReps: '' } : {}),
                    },
                  ]);
                }}
              />
            ) : null}
            {drops.length > 0 && valid && !extensionsValid ? (
              <Text accessibilityRole="alert" style={s.error}>
                {t('workout.invalidDrop')}
              </Text>
            ) : null}
            <View style={s.failureRow}>
              <Text style={s.previous}>{t('workout.toFailure')}</Text>
              <FailureSwitch
                accessibilityLabel={t('workout.toFailure')}
                disabled={locked}
                value={failure}
                onValueChange={setFailure}
              />
            </View>
          </View>
        ) : null}
        {error || (!valid && keys.every((key) => draft[key]?.trim())) ? (
          <Text accessibilityRole="alert" style={s.error}>
            {libraryId === 'bodyweight-step-up'
              ? t('entry.errorStepUp')
              : t('entry.errorNumbers')}
          </Text>
        ) : null}
      </EntrySection>
      {showDetails &&
      onQuickApply &&
      quickExerciseName &&
      repetitions &&
      !bilateral &&
      !extended &&
      incomplete.some(({ id }) => id === set.id) ? (
        <AppButton
          title={t('quick.title')}
          secondary
          disabled={locked}
          onPress={() => {
            Keyboard.dismiss();
            setQuickTargets(
              incomplete.slice(incomplete.findIndex(({ id }) => id === set.id)),
            );
          }}
        />
      ) : null}
      {showDetails && onApply && incomplete.length > 1 && !extended ? (
        <AppButton
          title={t('entry.applyIncomplete')}
          secondary
          disabled={locked || !valid}
          onPress={() => {
            Keyboard.dismiss();
            setConfirmation({ sets: [...incomplete], values, summary });
          }}
        />
      ) : null}
    </>
  );
  const actions = (
    <View style={rawRuler ? [s.actions, cards && s.cardActions] : undefined}>
      {compactEntry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            mode === 'wheel' ? t('entry.useKeypad') : t('library.hideKeyboard')
          }
          disabled={locked}
          accessibilityState={{
            expanded: mode === 'keypad',
            disabled: locked,
          }}
          aria-expanded={mode === 'keypad'}
          style={[s.planKeypad, mode === 'keypad' && s.planKeypadOn]}
          onPress={() => switchMode(mode === 'wheel' ? 'keypad' : 'wheel')}
        >
          <KeyboardGlyph
            size={32}
            hide={mode === 'keypad'}
            color={mode === 'keypad' ? colors.background : '#c6c7c1'}
          />
        </Pressable>
      ) : null}
      <AppButton
        paired={rawRuler}
        confirmMark={compactEntry}
        accessibilityLabel={t('entry.saveValues')}
        title={
          rawRuler
            ? t('stack.save')
            : canSave && !extended
              ? t('entry.saveSummary', { summary })
              : t('entry.saveSet')
        }
        disabled={locked || !canSave}
        onPress={() => {
          if (locked || !canSave) return;
          if (extended)
            onSave(
              values,
              setType === 'unclassified' ? undefined : setType,
              extensions,
            );
          else if (setType === 'unclassified') onSave(values);
          else onSave(values, setType);
        }}
      />
      {rawRuler && !compactEntry ? (
        <AppButton
          paired
          secondary
          disabled={busy}
          title={t('common.cancel')}
          accessibilityLabel={t('entry.cancelLabel')}
          onPress={onCancel}
        />
      ) : null}
    </View>
  );
  const panelBody = scrollEntry ? (
    <ScrollView
      testID="raw-plan-entry-scroll"
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.scrollPlan}
    >
      {panelChildren}
      {!compactEntry ? actions : null}
    </ScrollView>
  ) : (
    <>
      {panelChildren}
      {!compactEntry ? actions : null}
    </>
  );
  const entryPanel = compactEntry ? (
    <AnimatedKeyboardAvoidingView
      testID="raw-plan-entry-panel"
      style={[panelStyle, dragStyle]}
      behavior={panelBehavior}
    >
      {cards ? (
        <>
          <EntryBackdrop />
          <Edge radius={radius.xxl} enter rest={false} />
        </>
      ) : null}
      {header}
      {panelBody}
      {actions}
    </AnimatedKeyboardAvoidingView>
  ) : (
    <KeyboardAvoidingView
      testID={planHost ? 'raw-plan-entry-panel' : undefined}
      style={panelStyle}
      behavior={panelBehavior}
    >
      {panelBody}
    </KeyboardAvoidingView>
  );
  const content = (
    <RulerArea
      edges={cards ? ['top', 'left', 'right'] : undefined}
      style={bottomSheet ? s.backdrop : s.root}
      accessibilityViewIsModal={!!planHost}
    >
      {editingDrops ? (
        <DropSetEditor
          libraryId={libraryId}
          number={setNumber}
          set={{ ...set, ...values, ...extensions }}
          plan={!!templatePlan || (!!planHost && !set.performedToFailure)}
          busy={busy}
          close={closeDrop}
          save={onSave}
        />
      ) : batch ? (
        <View
          style={[
            s.panel,
            { paddingHorizontal: 16, paddingBottom: 16, maxHeight: '92%' },
          ]}
        >
          <SetToolHeading
            caption={quickExerciseName}
            title={t('workout.remainingCopy')}
            close={onCancel}
          />
          <Text style={[s.previous, { marginVertical: 10 }]}>
            {t('setPlan.copy')}
          </Text>
          <View
            style={[
              s.titleRow,
              {
                minHeight: 62,
                borderRadius: 14,
                backgroundColor: colors.background,
                paddingHorizontal: 12,
                marginBottom: 8,
              },
            ]}
          >
            <Text
              style={{ color: colors.textPrimary, fontWeight: '700', flex: 1 }}
            >
              {planTitle}
            </Text>
            <Text
              style={[s.link, compactFace, { fontSize: 25, flexShrink: 1 }]}
            >
              {summary}
            </Text>
          </View>
          <ScrollView style={{ flexGrow: 0 }}>
            {incomplete
              .filter((x) => x.id !== set.id)
              .map(({ id, index, previous }) => {
                const checked = selectedIds.includes(id);
                return (
                  <Pressable
                    key={id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                    style={{
                      flexDirection: 'row',
                      gap: 9,
                      alignItems: 'center',
                      borderTopWidth: 1,
                      borderColor: colors.separator,
                      minHeight: 58,
                    }}
                    disabled={busy}
                    onPress={() =>
                      selectIds((ids) =>
                        checked ? ids.filter((x) => x !== id) : [...ids, id],
                      )
                    }
                  >
                    <Icon
                      name={checked ? 'checkbox' : 'square-outline'}
                      size={21}
                      color={colors.primary}
                    />
                    <Text style={{ flex: 1, color: colors.textPrimary }}>
                      {t('entry.title', { index })}
                    </Text>
                    <View
                      style={{
                        maxWidth: '62%',
                        alignItems: 'center',
                        flexDirection: 'row',
                        gap: 4,
                        flexWrap: 'wrap',
                        justifyContent: 'flex-end',
                      }}
                    >
                      {previous ? (
                        <>
                          <Text style={s.previous}>{previous}</Text>
                          <Icon
                            name="chevron-forward"
                            color={colors.textSecondary}
                            size={14}
                          />
                        </>
                      ) : null}
                      <Text
                        style={{ color: colors.textPrimary, fontWeight: '700' }}
                      >
                        {summary}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
          </ScrollView>
          <ProtectedSets />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <AppButton
              paired
              title={t('common.cancel')}
              secondary
              disabled={busy}
              onPress={onCancel}
            />
            <AppButton
              paired
              title={
                t('entry.apply') +
                ' · ' +
                formatNumber(locale, selectedIds.length)
              }
              disabled={busy || !canSave || !selectedIds.length}
              onPress={() => {
                if (!busy && canSave && selectedIds.length)
                  onApply?.(selectedIds, values);
              }}
            />
          </View>
        </View>
      ) : directRulerOpen ? (
        <>
          <Pressable
            testID="weight-dismiss"
            accessible={false}
            style={s.dismiss}
            onPress={closePage}
          />
          <GestureDetector gesture={planPan}>
            <Animated.View
              collapsable={false}
              testID="active-weight-panel"
              style={[s.weightPanel, dragStyle]}
            >
              <EntryBackdrop />
              {/* Keep the glass rim without whitening the settled stepper
                  background into the existing circular button fill. */}
              <Edge radius={radius.xxl} />
              <View style={s.weightHeading}>
                <View style={s.planHandle} />
                <View style={s.titleRow}>
                  <Text
                    accessibilityRole="header"
                    style={[s.title, s.compactTitle, compactFace]}
                  >
                    {t('raw.weight').replace(label.toUpperCase(), label)}
                  </Text>
                  <Pressable
                    style={s.planIcon}
                    accessibilityRole="button"
                    accessibilityLabel={t('library.close')}
                    onPress={closePage}
                  >
                    <Icon name="close" size={23} color={colors.textPrimary} />
                  </Pressable>
                </View>
              </View>
              <ActiveWeightPicker
                initial={weightDraft}
                step={step}
                busy={busy}
                onStep={onStep ? openStep : undefined}
                onCommit={({ display, kilograms }) => {
                  if (initialField === 'weight') {
                    const result = normalizedEntry({
                      ...draft,
                      weight: kilograms,
                    });
                    if (entryIsValid(result, libraryId)) {
                      onSave(result);
                      return;
                    }
                  }
                  retainWheelValues({ weight: display });
                  setSourceWeight(kilograms);
                  change('weight', display);
                  setError(false);
                  setWeightDraft(undefined);
                }}
              />
            </Animated.View>
          </GestureDetector>
        </>
      ) : calculatorOpen ? (
        <PlateCalculator
          key={unit}
          contextLabel={
            initialTool === 'plates'
              ? [quickExerciseName, planTitle].filter(Boolean).join(' · ')
              : undefined
          }
          targetWeight={draft.weight}
          initialSetup={
            initialTool === 'plates' && set.loadSetup?.kind === 'bar'
              ? {
                  ...(plateSetup ?? defaultPlateSetup(unit)),
                  bar: displayWeight(set.loadSetup.bar, unit),
                }
              : plateSetup
          }
          disabled={busy}
          onCancel={initialTool === 'plates' ? onCancel : closeCalculator}
          onApply={(weight, setup) => {
            if (busy) return;
            onPlateSetup?.(setup);
            if (initialTool === 'plates') {
              const candidate = canonical(
                {
                  ...draft,
                  weight,
                  loadSetup: {
                    kind: 'bar',
                    bar: storedWeight(setup.bar, unit),
                    perSide:
                      set.loadSetup?.kind === 'bar' && set.loadSetup.perSide,
                  },
                },
                sourceWeight,
              );
              if (
                entryIsValid(candidate, libraryId) &&
                (!hasExtensions ||
                  readSetExtensions(
                    { ...candidate, ...extensions, type: setType },
                    exercise,
                    false,
                  ))
              ) {
                onSave(candidate, set.type, extended ? extensions : undefined);
                return;
              }
              setDraft({ ...draft, weight, loadSetup: candidate.loadSetup });
              setError(true);
              closeCalculator();
              return;
            }
            retainWheelValues({ weight });
            change('weight', weight);
            setError(false);
            closeCalculator();
          }}
        />
      ) : quickTargets && quickExerciseName && onQuickApply ? (
        <QuickSetEditor
          exercise={{ libraryId, name: quickExerciseName }}
          targets={quickTargets}
          busy={busy}
          onApply={onQuickApply}
          direct={initialTool === 'quick'}
          close={initialTool === 'quick' ? onCancel : closeQuick}
        />
      ) : confirmation ? (
        <ScrollView contentContainerStyle={s.confirmation}>
          <Text style={s.title} accessibilityRole="header">
            {t('entry.applyIncomplete')}
          </Text>
          {confirmation.sets.map(({ id, index }) => (
            <View key={id} style={s.titleRow}>
              <Text>{t('entry.title', { index })}</Text>
              <Text>{confirmation.summary}</Text>
            </View>
          ))}
          <AppButton
            title={t('entry.apply')}
            onPress={() => {
              if (!busy)
                onApply?.(
                  confirmation.sets.map(({ id }) => id),
                  confirmation.values,
                );
            }}
            disabled={busy}
          />
          <AppButton
            title={t('common.cancel')}
            secondary
            onPress={() => setConfirmation(undefined)}
            disabled={busy}
          />
        </ScrollView>
      ) : (
        entryPanel
      )}
    </RulerArea>
  );
  if (planHost) return content;
  const transparent = directEntry || bottomSheet;
  return (
    <Modal
      visible
      transparent={transparent}
      animationType="slide"
      presentationStyle={transparent ? undefined : sheetStyle.page}
      allowSwipeDismissal={!directEntry && !calculatorOpen}
      onRequestClose={closePage}
      swipeBack={{
        onPress: closePage,
        // Only a visible horizontal ruler owns the modal's horizontal drag.
        // The idle, expanded direct editor and keypad retain ordinary Back.
        disabled:
          !editingDrops &&
          !batch &&
          rawRuler &&
          (directRulerOpen || (!directEntry && mode === 'wheel')) &&
          !calculatorOpen &&
          !quickTargets &&
          !confirmation,
      }}
    >
      {directEntry &&
      bottomSheet &&
      !solid &&
      (Platform.OS === 'web' || Platform.OS === 'ios') ? (
        <BlurView
          testID="raw-workout-background-blur"
          pointerEvents="none"
          accessible={false}
          aria-hidden
          style={StyleSheet.absoluteFill}
          intensity={18}
          tint="default"
        />
      ) : null}
      {content}
    </Modal>
  );
}
// Only the outer viewport owns vertical scrolling in expanded Raw entry.
function EntrySection({
  flat,
  ...props
}: React.ComponentProps<typeof ScrollView> & { flat: boolean }) {
  return flat ? (
    <View style={props.contentContainerStyle}>{props.children}</View>
  ) : (
    <ScrollView {...props} />
  );
}
const sheetStyle = { page: 'pageSheet' } as const;
const useStyles = createThemedStyles((colors) => ({
  dismiss: { flex: 1 },
  weightPanel: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    overflow: 'hidden',
    paddingBottom: spacing.lg,
    gap: spacing.xs,
    backgroundColor: colors.surface,
  },
  weightHeading: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.scrim,
  },
  panel: {
    maxHeight: 704,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: spacing.md,
  },
  // A zero flex basis overrides explicit height on React Native Web.
  // Use auto basis and no shrink for the fixed-height compact panel.
  compactEntryPanel: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    paddingTop: 7,
    paddingHorizontal: 18,
    paddingBottom: 36,
    borderTopWidth: 1,
    borderColor: '#44463d',
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    overflow: 'hidden',
    gap: 0,
    justifyContent: 'flex-start',
  },
  // The reference leaves 356 points below the plan. Tighten only the
  // gaps around the controls, keeping the wheel and touch targets intact.
  compactRulerPanel: {
    height: 356,
  },
  // At rest no 3-row wheel needs the additional vertical room.
  compactIdlePanel: { height: 320, paddingBottom: 24 },
  compactIdleFields: { minHeight: 92, maxHeight: 92 },
  narrowPlan: { paddingHorizontal: spacing.sm },
  // Place the top edge at V11's y=654 on a 918pt screen. The extra 12pt
  // below the original cards keep both neighboring wheel values visible.
  planFields: { marginTop: spacing.md, minHeight: 116, maxHeight: 116 },
  cardActions: { marginTop: spacing.sm, gap: 11 },
  cardPlateLink: {
    borderBottomWidth: 1,
    borderBottomColor: colors.separator,
    gap: spacing.xs,
  },
  longCardValue: { marginTop: -13, fontSize: 28, lineHeight: 36 },
  cardValue: { position: 'absolute', top: '50%', marginTop: -8, width: '100%' },
  idleWeightControls: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  idleWeightStep: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  idleWeightValue: {
    flex: 1,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
  },
  scrollPlan: { flexGrow: 1, gap: spacing.sm },
  expandedContainer: { flex: 1 },
  planHandleArea: {
    minHeight: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planHandle: {
    width: 42,
    alignSelf: 'center',
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: '#787974',
  },
  compactTitleRow: {
    minHeight: 44,
    flexShrink: 0,
    marginTop: spacing.xs,
    marginBottom: 0,
    marginEnd: -6,
  },
  planIcon: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planPlateLink: {
    flexDirection: 'row',
    minHeight: 44,
    alignItems: 'center',
    gap: spacing.sm,
  },
  planPlateName: { flex: 1 },
  planKeypad: {
    width: 57,
    minHeight: 56,
    borderRadius: 12,
    backgroundColor: '#30312c',
    borderColor: '#52544b',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planKeypadOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  confirmation: { padding: spacing.lg, gap: spacing.md },
  root: { flex: 1, backgroundColor: colors.surface },
  container: {
    padding: spacing.lg,
    gap: spacing.md,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  header: { flexGrow: 0, flexShrink: 1, minHeight: 44 },
  headerContent: { gap: spacing.lg },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: { ...typography.title2, color: colors.textPrimary, flex: 1 },
  compactTitle: {
    ...typography.title1,
    fontSize: 29,
    lineHeight: 39,
    letterSpacing: -0.8,
  },
  cancel: { minHeight: 44, justifyContent: 'center', flexShrink: 1 },
  link: { ...typography.body, color: colors.primary, maxWidth: '100%' },
  previous: { ...typography.subheadline, color: colors.textSecondary },
  fields: { flex: 1, minHeight: 88, gap: spacing.xs },
  labels: { flexDirection: 'row', gap: spacing.xs },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
    textAlign: 'center',
  },
  wheel: { flex: 1 },
  rawContainer: {
    padding: spacing.sm,
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  rawHeader: { gap: spacing.xs },
  rawFields: { minHeight: 162, maxHeight: 212 },
  padFields: { minHeight: 270, maxHeight: 282 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  rawRow: { flexDirection: 'row', gap: spacing.xs, alignItems: 'stretch' },
  rawWeight: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  rawValue: {
    ...typography.statistic,
    textAlign: 'center',
    color: colors.primary,
    fontVariant: ['tabular-nums'],
  },
  repPicker: { justifyContent: 'center', minWidth: 0 },
  keypad: { flex: 1 },
  inputs: { flexDirection: 'row', gap: spacing.sm },
  input: {
    ...typography.title2,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    minHeight: 60,
    minWidth: 0,
    padding: spacing.sm,
    flex: 1,
    textAlign: 'center',
  },
  footer: { flexGrow: 0, flexShrink: 1 },
  footerContent: { gap: spacing.md },
  adjusters: { flexDirection: 'row', gap: spacing.sm },
  adjuster: { flex: 1, gap: spacing.xs },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xxs,
  },
  stepButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepSymbol: { ...typography.title2, color: colors.primary },
  step: {
    ...typography.footnote,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  error: { ...typography.footnote, color: colors.danger },
  extendedFields: { gap: spacing.sm },
  dropField: { flex: 1, minWidth: 0, gap: spacing.xs },
  dropInput: { flex: 0 },
  failureRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
}));
