import { SlideConfirm } from './SlideConfirm';
import { useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useLocalization } from './LocalizationProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { spacing, radius, typography } from '@/lib/theme';

type RowProps = {
  children: ReactNode;
  label: string;
  selected?: boolean;
  disabled: boolean;
  onPress?: () => void;
  onDelete?: () => void;
  opensConfirmation?: boolean;
  onCopy?: () => void;
  index: number;
  canMove: (to: number) => boolean;
  onMove: (to: number) => void;
  onLift: (held: boolean) => void;
  menu: boolean;
  setMenu: (open: boolean) => void;
  warm?: boolean;
};

// Keep gesture state outside rendering. Timer ticks can change permissions
// without interrupting an active drag or resetting its target.
function createRowMotion(row: RowProps, setHeld: (value: boolean) => void) {
  const x = new Animated.Value(0),
    y = new Animated.Value(0);
  let height = 0,
    target = row.index,
    active = false;
  return {
    x,
    y,
    update(next: RowProps) {
      row = next;
    },
    measure(value: number) {
      height = value;
    },
    offset(dx: number) {
      x.setValue(
        Math.max(row.onDelete ? -84 : 0, Math.min(row.onCopy ? 84 : 0, dx)),
      );
    },
    release(dx: number, ok: boolean) {
      if (!ok || row.disabled) return;
      if (dx <= -54 && row.onDelete) row.setMenu(true);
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
      row.onLift(false);
      setHeld(false);
      y.setValue(0);
    },
  };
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
  const [held, setHeld] = useState(false);
  const [motion] = useState(() => createRowMotion(props, setHeld));
  useLayoutEffect(() => motion.update(props), [motion, props]);
  const { x, y, offset, release, lift, move, drop, reset } = motion;
  const movable =
    !disabled && !menu && (canMove(index - 1) || canMove(index + 1));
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
    return Gesture.Race(swipe, drag);
  }, [movable, swipeable, offset, release, lift, move, drop, reset]);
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
