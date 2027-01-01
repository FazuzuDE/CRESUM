import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import {
  projectProgramSession,
  applyProgramProjection,
} from '@/lib/exercise-groups';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
  type ReactNode,
} from 'react';
import {
  AccessibilityInfo,
  Animated,
  AppState,
  Pressable,
  View,
} from 'react-native';

import { GroupIcon } from './Superset';
import Swipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { setCurrentExercise } from '@/lib/workout-engine';
import {
  futureExerciseOrder,
  moveWorkoutStation,
  type WorkoutOrderMove,
} from '@/lib/training-programs/exercise-order';
import { cardioElapsed } from '@/lib/cardio-timer';
import { workoutExerciseLabel, workoutMuscleLabel } from '@/lib/i18n/catalog';
import {
  isSetComplete,
  WorkoutSession,
  type WorkoutTemplate,
} from '@/lib/workout-model';
import { cardShadow, radius, spacing, typography } from '@/lib/theme';
import type { ProgramScroll } from './useProgramScroll';
import { useLocalization } from './LocalizationProvider';
import { AppButton } from './AppButton';
import { GlassDialog } from './GlassDialog';
import { ContentScrollView } from './ContentScrollView';

type Update = (transform: (session: WorkoutSession) => WorkoutSession) => void;
type Layout = { y: number; height: number; width: number };
type Drag = {
  id: string;
  from: number;
  target: number;
  translation: number;
  scroll: number;
  layouts: Layout[];
  order: string[];
};
type DragPosition = Pick<Drag, 'id' | 'from' | 'target'> & { height: number };
const lightHaptic = () => {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

// Keyed by session/current snapshot in Workout: selecting/progressing collapses,
// but changing the same snapshot's index by reordering keeps the program open.
export function WorkoutProgram({
  session: sourceSession,
  now,
  busy,
  update: sourceUpdate,
  scroll,
  programOrderTemplate,
  saveExerciseOrder,
}: {
  session: WorkoutSession;
  now: number;
  busy: boolean;
  update: Update;
  scroll: ProgramScroll;
  programOrderTemplate?: WorkoutTemplate;
  saveExerciseOrder?: (
    move: WorkoutOrderMove,
    future: boolean,
  ) => Promise<boolean>;
}) {
  const s = useStyles();
  const session = projectProgramSession(sourceSession);
  const update: Update = (transform) =>
    sourceUpdate((current) => applyProgramProjection(current, transform));
  const { t, locale } = useLocalization();
  const [expanded, setExpanded] = useState(false);
  const [pendingMove, setPendingMove] = useState<WorkoutOrderMove>();
  const [savingMove, setSavingMove] = useState(false);
  const [moveError, setMoveError] = useState(false);
  const suppressTapRef = useRef(0);
  const index = session.currentExerciseIndex;
  const exercise = session.exercises[index];
  const announceMove = (move: WorkoutOrderMove) =>
    AccessibilityInfo.announceForAccessibility(
      t('workout.moved', {
        index: move.targetIndex + 1,
        total: move.order.length,
      }),
    );
  const requestMove = (move: WorkoutOrderMove) => {
    if (programOrderTemplate && saveExerciseOrder) {
      setMoveError(false);
      setPendingMove(move);
      return;
    }
    sourceUpdate((current) => moveWorkoutStation(current, move));
    announceMove(move);
  };
  const saveMove = async (future: boolean) => {
    if (!pendingMove || !saveExerciseOrder || busy || savingMove) return;
    setSavingMove(true);
    setMoveError(false);
    try {
      if (await saveExerciseOrder(pendingMove, future)) {
        announceMove(pendingMove);
        setPendingMove(undefined);
      } else setMoveError(true);
    } catch {
      setMoveError(true);
    } finally {
      setSavingMove(false);
    }
  };
  const canSaveFuture =
    pendingMove &&
    programOrderTemplate &&
    futureExerciseOrder(
      sourceSession,
      moveWorkoutStation(sourceSession, pendingMove),
      programOrderTemplate,
    );
  return (
    <>
      <View style={s.top}>
        <Text style={s.position}>
          {t('workout.position', {
            muscle: workoutMuscleLabel(locale, exercise.muscle),
            index: index + 1,
            total: session.exercises.length,
          })}
        </Text>
        <Pressable
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel={t(
            expanded ? 'workout.collapseExercises' : 'workout.allExercises',
          )}
          accessibilityState={{ expanded, disabled: busy }}
          onPress={() => setExpanded((value) => !value)}
          style={({ pressed }) => [s.toggle, (pressed || busy) && s.dim]}
        >
          <Text style={s.toggleText}>
            {t(expanded ? 'workout.collapse' : 'workout.allExercises')}
          </Text>
        </Pressable>
      </View>
      {expanded && (
        <ProgramList
          key={String(busy)}
          session={session}
          now={now}
          busy={busy}
          update={update}
          scroll={scroll}
          suppressTapRef={suppressTapRef}
          onSelect={() => setExpanded(false)}
          onMove={requestMove}
        />
      )}
      {pendingMove ? (
        <GlassDialog
          onClose={() => {
            if (!savingMove) setPendingMove(undefined);
          }}
        >
          <ContentScrollView>
            <Text style={s.position} accessibilityRole="header">
              {t('workout.allExercises')}
            </Text>
            {canSaveFuture ? (
              <Text style={s.position}>{t('workout.orderFutureScope')}</Text>
            ) : null}
            {moveError ? (
              <Text style={s.position} accessibilityRole="alert">
                {t('error.workoutOperation')}
              </Text>
            ) : null}
            <AppButton
              title={t('workout.orderThisSession')}
              onPress={() => void saveMove(false)}
              disabled={busy || savingMove}
            />
            {canSaveFuture ? (
              <AppButton
                title={t('workout.orderFutureSessions')}
                onPress={() => void saveMove(true)}
                disabled={busy || savingMove}
              />
            ) : null}
            <AppButton
              title={t('common.cancel')}
              secondary
              swipeBack
              onPress={() => setPendingMove(undefined)}
              disabled={savingMove}
            />
          </ContentScrollView>
        </GlassDialog>
      ) : null}
    </>
  );
}

function ProgramList({
  session,
  now,
  busy,
  update,
  scroll,
  suppressTapRef,
  onSelect,
  onMove,
}: {
  session: WorkoutSession;
  now: number;
  busy: boolean;
  update: Update;
  scroll: ProgramScroll;
  suppressTapRef: RefObject<number>;
  onSelect: () => void;
  onMove: (move: WorkoutOrderMove) => void;
}) {
  const { locale } = useLocalization();
  return (
    <ReorderableProgram
      scope={session.id}
      busy={busy}
      scroll={scroll}
      suppressTapRef={suppressTapRef}
      items={session.exercises.map((item, index) => ({
        id: item.id,
        name: workoutExerciseLabel(locale, item),
        groupSize: session.supersets?.find((g) =>
          g.exerciseIds.includes(item.id),
        )?.exerciseIds.length,
        selected: index === session.currentExerciseIndex,
        complete: item.cardio
          ? cardioElapsed(item.cardio, now) >= item.cardio.goalSeconds * 1000
          : item.sets.length > 0 && item.sets.every(isSetComplete),
      }))}
      onMove={onMove}
      onSelect={(id) => {
        update((current) =>
          setCurrentExercise(
            current,
            current.exercises.findIndex((item) => item.id === id),
          ),
        );
        onSelect();
      }}
    />
  );
}

type ProgramItem = {
  id: string;
  name: string;
  selected?: boolean;
  complete?: boolean;
  groupSize?: number;
  content?: ReactNode;
  linked?: {
    header?: ReactNode;
    footer?: ReactNode;
    marker: ReactNode;
    first: boolean;
    last: boolean;
  };
  onDelete?: () => void;
  canEdit?: boolean;
  deleteLabel?: string;
  collapsed?: boolean;
};
export function ReorderableProgram({
  items,
  scope,
  busy,
  scroll,
  suppressTapRef,
  onSelect,
  onMove,
  onMenu,
}: {
  items: ProgramItem[];
  scope: string;
  busy: boolean;
  scroll: ProgramScroll;
  suppressTapRef: RefObject<number>;
  onSelect: (id: string) => void;
  onMove: (move: WorkoutOrderMove) => void;
  onMenu?: (id: string) => void;
}) {
  const s = useStyles();
  const { t } = useLocalization();
  const translate = useRef(t);
  useLayoutEffect(() => {
    translate.current = t;
  }, [t]);
  const orderKey = JSON.stringify(items.map((item) => item.id));
  const ids = useMemo(() => JSON.parse(orderKey) as string[], [orderKey]);
  const latest = useRef({ onSelect, onMove, onMenu });
  useLayoutEffect(() => {
    latest.current = { onSelect, onMove, onMenu };
  }, [onSelect, onMove, onMenu]);
  const layouts = useRef(new Map<string, Layout>());
  const drag = useRef<Drag | null>(null);
  const mountedRef = useRef(true);
  const [offset] = useState(() => new Animated.Value(0));
  const [position, setPosition] = useState<DragPosition | null>(null);
  const [reduceMotion, setReduceMotion] = useState(true);
  const cancel = useCallback(
    (owner?: string) => {
      if (!mountedRef.current || (owner && drag.current?.id !== owner)) return;
      if (drag.current) suppressTapRef.current = Date.now() + 200;
      drag.current = null;
      scroll.stop();
      offset.setValue(0);
      setPosition(null);
    },
    [offset, scroll, suppressTapRef],
  );
  useEffect(() => {
    mountedRef.current = true;
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (mounted) setReduceMotion(value);
      })
      .catch(() => {});
    const motion = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion,
    );
    const app = AppState.addEventListener('change', (state) => {
      if (state !== 'active') cancel();
    });
    return () => {
      mounted = false;
      mountedRef.current = false;
      motion.remove();
      app.remove();
      if (drag.current) suppressTapRef.current = Date.now() + 200;
      drag.current = null;
      scroll.stop();
      offset.setValue(0);
    };
  }, [cancel, offset, scroll, suppressTapRef]);
  const move = useCallback(() => {
    const held = drag.current;
    if (!held) return;
    const source = held.layouts[held.from];
    const first = held.layouts[0];
    const last = held.layouts.at(-1)!;
    const origin = source.y + source.height / 2;
    scroll.range(
      first.y + first.height / 2 - origin - held.translation,
      last.y + last.height / 2 - origin - held.translation,
    );
    const delta = Math.max(
      first.y + first.height / 2 - origin,
      Math.min(
        last.y + last.height / 2 - origin,
        held.translation + held.scroll,
      ),
    );
    const center = origin + delta;
    let target = held.from;
    held.layouts.forEach((layout, index) => {
      const middle = layout.y + layout.height / 2;
      if (index < held.from && center <= middle)
        target = Math.min(target, index);
      if (index > held.from && center >= middle)
        target = Math.max(target, index);
    });
    offset.setValue(delta);
    if (target !== held.target) {
      held.target = target;
      setPosition({
        id: held.id,
        from: held.from,
        target,
        height: source.height,
      });
    }
  }, [offset, scroll]);
  const start = useCallback(
    (id: string, absoluteY: number) => {
      if (
        !mountedRef.current ||
        busy ||
        drag.current ||
        AppState.currentState === 'background' ||
        AppState.currentState === 'inactive'
      )
        return;
      const measured = ids.map((item) => layouts.current.get(item));
      if (measured.some((item) => !item)) return;
      const from = ids.indexOf(id);
      suppressTapRef.current = Infinity;
      drag.current = {
        id,
        from,
        target: from,
        translation: 0,
        scroll: 0,
        layouts: measured as Layout[],
        order: ids,
      };
      setPosition({ id, from, target: from, height: measured[from]!.height });
      lightHaptic();
      scroll.start(
        absoluteY,
        (delta) => {
          if (drag.current) {
            drag.current.scroll = delta;
            move();
          }
        },
        cancel,
      );
      move();
      AccessibilityInfo.announceForAccessibility(
        translate.current('workout.dragStart'),
      );
    },
    [busy, cancel, ids, move, scroll, suppressTapRef],
  );
  const change = useCallback(
    (owner: string, translation: number, absoluteY: number) => {
      if (!mountedRef.current || drag.current?.id !== owner) return;
      drag.current.translation = translation;
      scroll.finger(absoluteY);
      move();
    },
    [move, scroll],
  );
  const commit = useCallback(
    (owner: string, success: boolean) => {
      const held = drag.current;
      if (!mountedRef.current || !held || held.id !== owner) return;
      if (success && !busy && held.from !== held.target) {
        latest.current.onMove({
          sessionId: scope,
          order: held.order,
          exerciseId: held.id,
          targetIndex: held.target,
        });
      }
      cancel();
    },
    [busy, cancel, scope],
  );
  const select = useCallback(
    (id: string, nonPointer = false, menu = false) => {
      if (
        !mountedRef.current ||
        busy ||
        drag.current ||
        (!nonPointer && suppressTapRef.current > Date.now())
      )
        return;
      if (menu) latest.current.onMenu?.(id);
      else latest.current.onSelect(id);
    },
    [busy, suppressTapRef],
  );
  const accessibleMove = useCallback(
    (id: string, direction: number) => {
      if (!mountedRef.current || busy || drag.current) return;
      const target = ids.indexOf(id) + direction;
      if (target < 0 || target >= ids.length) return;
      latest.current.onMove({
        sessionId: scope,
        order: ids,
        exerciseId: id,
        targetIndex: target,
      });
      lightHaptic();
    },
    [busy, ids, scope],
  );
  const resetTap = useCallback(() => {
    if (!drag.current) suppressTapRef.current = 0;
  }, [suppressTapRef]);
  const measure = useCallback(
    (id: string, layout: Layout) => {
      const previous = layouts.current.get(id);
      if (
        drag.current &&
        previous &&
        (previous.width !== layout.width ||
          previous.height !== layout.height ||
          previous.y !== layout.y)
      )
        cancel();
      layouts.current.set(id, layout);
    },
    [cancel],
  );
  return (
    <View style={[s.program, items.some((i) => i.linked) && { gap: 0 }]}>
      {items.map((item, index) => {
        let shift = 0;
        if (position && position.id !== item.id) {
          const distance = position.height + spacing.xs;
          if (index > position.from && index <= position.target)
            shift = -distance;
          if (index < position.from && index >= position.target)
            shift = distance;
        }
        return (
          <ProgramRow
            complete={!!item.complete}
            key={item.id}
            item={item}
            index={index}
            count={ids.length}
            busy={busy}
            selected={!!item.selected}
            held={position?.id === item.id}
            offset={offset}
            shift={shift}
            reduceMotion={reduceMotion}
            start={start}
            change={change}
            commit={commit}
            cancel={cancel}
            select={select}
            accessibleMove={accessibleMove}
            resetTap={resetTap}
            measure={measure}
          />
        );
      })}
    </View>
  );
}

type RowProps = {
  item: ProgramItem;
  complete: boolean;
  index: number;
  count: number;
  busy: boolean;
  selected: boolean;
  held: boolean;
  offset: Animated.Value;
  shift: number;
  reduceMotion: boolean;
  start: (id: string, y: number) => void;
  change: (id: string, delta: number, y: number) => void;
  commit: (id: string, success: boolean) => void;
  cancel: (id?: string) => void;
  select: (id: string, nonPointer?: boolean, menu?: boolean) => void;
  accessibleMove: (id: string, direction: number) => void;
  resetTap: () => void;
  measure: (id: string, layout: Layout) => void;
};
function ProgramRow({
  item,
  complete,
  index,
  count,
  busy,
  selected,
  held,
  offset,
  shift,
  reduceMotion,
  start,
  change,
  commit,
  cancel,
  select,
  accessibleMove,
  resetTap,
  measure,
}: RowProps) {
  const colors = useAppColors();
  const s = useStyles();
  const { t } = useLocalization();
  const { name, linked } = item;
  const swipe = useRef<SwipeableMethods>(null);
  const action = (edit: boolean) => (
    <Pressable
      accessibilityRole="button"
      style={[
        s.swipe,
        { backgroundColor: edit ? colors.primary : colors.dangerText },
      ]}
      onPress={() => {
        swipe.current?.close();
        if (edit) select(item.id);
        else item.onDelete?.();
      }}
    >
      <Ionicons
        name={edit ? 'pencil-outline' : 'trash-outline'}
        size={20}
        color={colors.background}
      />
      <Text style={{ ...typography.footnote, color: colors.background }}>
        {edit
          ? t('templates.edit')
          : (item.deleteLabel ?? t('templates.delete'))}
      </Text>
    </Pressable>
  );
  const [rotation] = useState(() => new Animated.Value(0));
  const [displaced] = useState(() => new Animated.Value(0));
  useLayoutEffect(() => {
    displaced.stopAnimation();
    displaced.setValue(0);
  }, [displaced, index]);
  useEffect(() => {
    if (!held || reduceMotion) {
      rotation.setValue(0);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(rotation, {
          toValue: 1,
          duration: 110,
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.timing(rotation, {
          toValue: -1,
          duration: 110,
          useNativeDriver: true,
          isInteraction: false,
        }),
      ]),
    );
    animation.start();
    return () => {
      animation.stop();
      rotation.setValue(0);
    };
  }, [held, reduceMotion, rotation]);
  useEffect(() => {
    if (reduceMotion) {
      displaced.setValue(shift);
      return;
    }
    const animation = Animated.timing(displaced, {
      toValue: shift,
      duration: 140,
      useNativeDriver: true,
      isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [displaced, reduceMotion, shift]);
  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(!busy && count > 1)
        .maxPointers(1)
        .activateAfterLongPress(450)
        .runOnJS(true)
        .onTouchesDown(resetTap)
        .onStart((event) => start(item.id, event.absoluteY))
        .onUpdate((event) =>
          change(item.id, event.translationY, event.absoluteY),
        )
        .onEnd((_event, success) => commit(item.id, success))
        .onFinalize(() => cancel(item.id)),
    [busy, cancel, change, commit, count, item.id, resetTap, start],
  );
  return (
    <Animated.View
      testID={`program-row-${item.id}`}
      onLayout={(event) => measure(item.id, event.nativeEvent.layout)}
      style={[
        {
          transform: [{ translateY: held ? offset : displaced }],
          zIndex: held ? 1 : 0,
        },
        held && cardShadow,
      ]}
    >
      {item.content ? (
        <View
          style={
            linked && [s.linked, linked.first && s.first, linked.last && s.last]
          }
        >
          {linked?.header}
          {item.collapsed ? null : (
            <Swipeable
              ref={swipe}
              enabled={!busy && !!(item.onDelete || item.canEdit)}
              overshootLeft={false}
              overshootRight={false}
              renderLeftActions={item.canEdit ? () => action(true) : undefined}
              renderRightActions={
                item.onDelete ? () => action(false) : undefined
              }
            >
              <GestureDetector gesture={gesture}>
                <Animated.View
                  style={[
                    s.draftRow,
                    linked && s.linkedRow,
                    held && s.held,
                    {
                      transform: [
                        {
                          rotate: rotation.interpolate({
                            inputRange: [-1, 1],
                            outputRange: ['-0.6deg', '0.6deg'],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  {linked?.marker}
                  <Pressable
                    disabled={busy}
                    accessibilityRole="button"
                    accessibilityLabel={t('editor.editNamed', { name })}
                    onPressIn={resetTap}
                    onPress={() => select(item.id)}
                    style={({ pressed }) => [s.draftCopy, pressed && s.dim]}
                  >
                    {item.content}
                  </Pressable>
                  <Pressable
                    testID={'template-grip-' + index}
                    accessibilityRole="button"
                    accessibilityLabel={t('templates.edit') + ' · ' + name}
                    accessibilityHint={t('workout.dragHint')}
                    disabled={busy}
                    onPressIn={resetTap}
                    onPress={() => select(item.id, false, true)}
                    style={s.grip}
                  >
                    <Ionicons
                      name="ellipsis-horizontal"
                      size={24}
                      color={colors.textSecondary}
                    />
                  </Pressable>
                </Animated.View>
              </GestureDetector>
            </Swipeable>
          )}
          {linked?.footer}
        </View>
      ) : (
        <GestureDetector gesture={gesture}>
          <Pressable
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel={t(
              complete
                ? 'workout.selectCompletedExercise'
                : 'workout.selectExercise',
              { index: index + 1, name },
            )}
            accessibilityHint={t('workout.dragHint')}
            accessibilityState={{ selected, disabled: busy }}
            accessibilityActions={
              busy
                ? []
                : [
                    ...(index > 0
                      ? [{ name: 'moveUp', label: t('workout.moveUp') }]
                      : []),
                    ...(index < count - 1
                      ? [{ name: 'moveDown', label: t('workout.moveDown') }]
                      : []),
                  ]
            }
            onAccessibilityAction={(event) => {
              const action = event.nativeEvent.actionName;
              if (action === 'moveUp') accessibleMove(item.id, -1);
              if (action === 'moveDown') accessibleMove(item.id, 1);
              if (action === 'activate') select(item.id, true);
            }}
            onAccessibilityTap={() => select(item.id, true)}
            onPressIn={resetTap}
            onPress={() => select(item.id)}
            style={({ pressed }) => [
              s.item,
              selected && s.selected,
              (busy || (pressed && !held)) && s.dim,
            ]}
          >
            <Animated.View
              style={[
                s.row,
                {
                  transform: [
                    {
                      rotate: rotation.interpolate({
                        inputRange: [-1, 1],
                        outputRange: ['-0.6deg', '0.6deg'],
                      }),
                    },
                  ],
                },
              ]}
            >
              {item.groupSize ? (
                <GroupIcon count={item.groupSize} size={18} />
              ) : null}
              <Text style={s.name}>
                {index + 1}. {name}
                {complete ? ' ✓' : ''}
              </Text>
              <Ionicons
                name="reorder-two-outline"
                size={20}
                color={colors.textSecondary}
                accessible={false}
              />
            </Animated.View>
          </Pressable>
        </GestureDetector>
      )}
    </Animated.View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  top: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  position: {
    ...typography.footnote,
    flexShrink: 1,
    color: colors.textSecondary,
  },
  toggle: {
    maxWidth: '100%',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    minHeight: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primaryTint,
    justifyContent: 'center',
  },
  toggleText: { ...typography.footnote, color: colors.textPrimary },
  swipe: {
    width: 92,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  linked: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.primary + '66',
    backgroundColor: colors.surfaceSubtle,
    paddingHorizontal: spacing.xs,
  },
  first: {
    borderTopWidth: 1,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    marginTop: spacing.sm,
  },
  last: {
    borderBottomWidth: 1,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    marginBottom: spacing.sm,
  },
  linkedRow: { backgroundColor: colors.surfaceSubtle },
  draftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: colors.separator,
    backgroundColor: colors.background,
  },
  draftCopy: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  grip: {
    width: 44,
    minHeight: 52,
    alignSelf: 'stretch',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  held: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: colors.primary,
    borderRadius: radius.sm,
  },
  program: { gap: spacing.xs, marginVertical: spacing.xs },
  item: {
    padding: spacing.sm,
    minHeight: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  name: { ...typography.subheadline, color: colors.textPrimary, flex: 1 },
  selected: { backgroundColor: colors.primaryTint },
  dim: { opacity: 0.6 },
}));
