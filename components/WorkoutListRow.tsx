import { bindGymTouch } from './ExerciseGym';
import { SlideConfirm } from './SlideConfirm';
import {
  useRef,
  type ComponentRef,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useLocalization } from './LocalizationProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { spacing, radius, typography } from '@/lib/theme';

type MotionProps = {
  onDelete?: () => void;
  onCopy?: () => void;
  index: number;
  disabled: boolean;
  canMove: (to: number) => boolean;
  onMove: (to: number) => void;
  onLift: (held: boolean) => void;
  menu?: boolean;
  setMenu?: (open: boolean) => void;
  live?: boolean;
  onRelease?: () => void;
  gap?: number;
};

type RowProps = MotionProps & {
  menu: boolean;
  setMenu: (open: boolean) => void;
  children: ReactNode;
  label: string;
  selected?: boolean;
  onPress?: () => void;
  opensConfirmation?: boolean;
  warm?: boolean;
};

// Keep gesture state outside rendering. Timer ticks can change permissions
// without interrupting an active drag or resetting its target.
function createRowMotion(row: MotionProps, setHeld: (value: boolean) => void) {
  const x = new Animated.Value(0),
    y = new Animated.Value(0);
  let height = 0,
    target = row.index,
    active = false;
  return {
    x,
    y,
    update(next: MotionProps) {
      row = next;
    },
    measure(value: number) {
      height = value + (row.gap ?? 0);
    },
    offset(dx: number) {
      x.setValue(
        Math.max(row.onDelete ? -84 : 0, Math.min(row.onCopy ? 84 : 0, dx)),
      );
    },
    release(dx: number, ok: boolean) {
      row.onRelease?.();
      if (!ok || row.disabled) return;
      if (dx <= -54 && row.onDelete) {
        if (row.live) row.onDelete();
        else row.setMenu?.(true);
      }
      if (dx >= 54) row.onCopy?.();
    },
    lift() {
      active = true;
      target = row.index;
      setHeld(true);
      row.onLift(true);
      void Haptics.selectionAsync?.().catch(() => {});
    },
    move(dy: number) {
      if (!height) return;
      const delta = Math.round(dy / height);
      target = row.index;
      for (let n = 0; n < Math.abs(delta); n++) {
        if (!row.canMove(target + Math.sign(delta))) break;
        target += Math.sign(delta);
      }
      const center = (target - row.index) * height;
      y.setValue(
        Math.max(center - height / 2, Math.min(center + height / 2, dy)),
      );
    },
    drop(ok: boolean) {
      if (ok && !row.disabled && row.canMove(target)) row.onMove(target);
    },
    reset() {
      if (!active) return;
      active = false;
      row.onRelease?.();
      row.onLift(false);
      setHeld(false);
      y.setValue(0);
    },
  };
}

function useRowGesture(props: MotionProps) {
  const { disabled, menu, index, canMove, onDelete, onCopy, live } = props;
  const [held, setHeld] = useState(false);
  const [motion] = useState(() => createRowMotion(props, setHeld));
  useLayoutEffect(() => motion.update(props), [motion, props]);
  const { x, y, offset, release, lift, move, drop, reset } = motion;
  const movable =
    !disabled &&
    !menu &&
    ((live && !!onDelete) || canMove(index - 1) || canMove(index + 1));
  const swipeable = !disabled && Boolean(onDelete || onCopy);
  const gesture = useMemo(() => {
    const swipe = Gesture.Pan()
      .enabled(swipeable)
      .maxPointers(1)
      .activeOffsetX([-12, 12])
      .failOffsetY([-10, 10])
      .runOnJS(true)
      .onUpdate((e) => offset(e.translationX))
      .onEnd((e, ok) => release(e.translationX, ok))
      .onFinalize(() => offset(0));
    const drag = Gesture.Pan()
      .enabled(movable)
      .maxPointers(1)
      .activateAfterLongPress(420)
      .runOnJS(true)
      .onStart(lift)
      .onUpdate((e) => move(e.translationY))
      .onEnd((_, ok) => drop(ok))
      .onFinalize(reset);
    if (live && Platform.OS === 'web')
      drag.minDistance(Number.MAX_SAFE_INTEGER);
    return Gesture.Race(swipe, drag);
  }, [live, movable, swipeable, offset, release, lift, move, drop, reset]);
  return { motion, held, x, y, gesture };
}

// Keep the detector mounted when the expanded card folds into an edit row.
export function LiveSetRow(
  props: MotionProps & { children: ReactNode; wiggle?: Animated.Value },
) {
  const { motion, held, x, y, gesture } = useRowGesture(props);
  const c = useAppColors(),
    s = useStyles();
  const host = useRef<ComponentRef<typeof View>>(null);
  const dragging = useRef(false);
  useLayoutEffect(() => {
    dragging.current = held;
  }, [held]);
  useLayoutEffect(() => bindGymTouch(host.current, () => dragging.current), []);
  const direction = props.index % 2 ? 1 : -1;
  const rotate = useMemo(
    () =>
      props.wiggle?.interpolate({
        inputRange: [-1, 1],
        outputRange: [`${-0.45 * direction}deg`, `${0.45 * direction}deg`],
      }),
    [direction, props.wiggle],
  );
  return (
    <View
      ref={host}
      collapsable={false}
      style={held && s.lifted}
      onLayout={(e) => motion.measure(e.nativeEvent.layout.height)}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          s.tray,
          {
            opacity: x.interpolate({
              inputRange: [-40, 0, 40],
              outputRange: [1, 0, 1],
              extrapolate: 'clamp',
            }),
          },
        ]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Icon name="copy-outline" size={22} color={c.primary} />
        <Icon name="trash-outline" size={22} color={c.dangerText} />
      </Animated.View>
      <GestureDetector gesture={gesture} touchAction="pan-y">
        <Animated.View
          collapsable={false}
          style={{ transform: [{ translateX: x }, { translateY: y }] }}
        >
          <Animated.View
            style={
              held ? s.raised : rotate ? { transform: [{ rotate }] } : undefined
            }
          >
            {props.children}
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

export function WorkoutListRow(props: RowProps) {
  const {
    children,
    label,
    selected,
    disabled,
    onPress,
    onDelete,
    onCopy,
    index,
    canMove,
    onMove,
    menu,
    setMenu,
    warm,
  } = props;
  const { t } = useLocalization(),
    c = useAppColors(),
    s = useStyles();
  const { motion, held, x, y, gesture } = useRowGesture(props);
  const actions = [
    ...(canMove(index - 1)
      ? [{ label: t('workout.moveUp'), run: () => onMove(index - 1) }]
      : []),
    ...(canMove(index + 1)
      ? [{ label: t('workout.moveDown'), run: () => onMove(index + 1) }]
      : []),
    ...(onCopy ? [{ label: t('setPlan.copy'), run: onCopy }] : []),
    ...(onDelete ? [{ label: t('templates.delete'), run: onDelete }] : []),
  ];
  return (
    <View
      style={[s.slot, held && s.lifted]}
      onLayout={(e) => {
        motion.measure(e.nativeEvent.layout.height);
      }}
    >
      {onCopy || onDelete ? (
        <View style={s.tray} pointerEvents="none">
          <Icon name="copy-outline" size={23} color={c.primary} />
          <Icon name="trash-outline" size={23} color={c.dangerText} />
        </View>
      ) : null}
      <GestureDetector gesture={gesture}>
        <Animated.View
          style={[
            s.row,
            warm && s.warm,
            held && s.held,
            { transform: [{ translateX: x }, { translateY: y }] },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected, disabled: disabled || !onPress }}
            disabled={disabled || !onPress}
            onPress={onPress}
            style={({ pressed }) => [s.content, pressed && s.pressed]}
          >
            {children}
          </Pressable>
          {actions.length > 0 ? (
            <Pressable
              style={s.more}
              accessibilityRole="button"
              accessibilityLabel={t('templates.edit') + ' · ' + label}
              accessibilityState={{ expanded: menu }}
              disabled={disabled}
              onPress={() => setMenu(!menu)}
            >
              {menu ? (
                <Icon name="close" size={21} color={c.primary} />
              ) : (
                <Icon
                  name="ellipsis-horizontal"
                  size={21}
                  color={warm ? c.primary : c.textSecondary}
                />
              )}
            </Pressable>
          ) : null}
        </Animated.View>
      </GestureDetector>
      {menu ? (
        <View style={s.actions}>
          {actions.map((a) =>
            a.run === onDelete && !props.opensConfirmation ? (
              <View key={a.label} style={s.confirm}>
                <SlideConfirm
                  title={a.label}
                  disabled={disabled}
                  onConfirm={() => {
                    setMenu(false);
                    a.run();
                  }}
                />
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={a.label}
                key={a.label}
                disabled={disabled}
                style={s.action}
                onPress={() => {
                  setMenu(false);
                  a.run();
                }}
              >
                <Text style={[s.text, a.run === onDelete && s.danger]}>
                  {a.label}
                </Text>
              </Pressable>
            ),
          )}
        </View>
      ) : null}
    </View>
  );
}
const useStyles = createThemedStyles((c) => ({
  slot: { paddingVertical: spacing.xxs },
  lifted: { zIndex: 2 },
  raised: { opacity: 0.9, transform: [{ scale: 1.02 }] },
  tray: {
    position: 'absolute',
    top: spacing.lg,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    direction: 'ltr',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.sm,
    backgroundColor: c.surfaceSubtle,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 62,
  },
  held: { borderWidth: 1, borderColor: c.primary },
  warm: { backgroundColor: c.primaryTint },
  pressed: { opacity: 0.65 },
  more: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.xs,
    paddingTop: spacing.xxs,
  },
  confirm: { width: '100%' },
  action: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: c.surfaceSubtle,
    maxWidth: '100%',
  },
  text: { ...typography.subheadline, color: c.primary },
  danger: { color: c.dangerText },
}));
