import { useMemo, useRef, useState, type ReactNode } from 'react';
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
  onCopy?: () => void;
  index: number;
  canMove: (to: number) => boolean;
  onMove: (to: number) => void;
  onLift: (held: boolean) => void;
  menu: boolean;
  setMenu: (open: boolean) => void;
  warm?: boolean;
};

// Stable recognizers across clock ticks, with permissions rechecked on release.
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
  const current = useRef(props);
  current.current = props;
  const x = useRef(new Animated.Value(0)).current,
    y = useRef(new Animated.Value(0)).current;
  const [held, setHeld] = useState(false);
  const height = useRef(0),
    target = useRef(index),
    active = useRef(false);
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
      .onUpdate(({ translationX: dx }) => {
        x.setValue(
          Math.max(
            current.current.onDelete ? -84 : 0,
            Math.min(current.current.onCopy ? 84 : 0, dx),
          ),
        );
      })
      .onEnd(({ translationX: dx }, success) => {
        const row = current.current;
        if (!success || row.disabled) return;
        if (dx <= -54 && row.onDelete) row.setMenu(true);
        if (dx >= 54) row.onCopy?.();
      })
      .onFinalize(() => x.setValue(0));
    const drag = Gesture.Pan()
      .enabled(movable)
      .maxPointers(1)
      .activateAfterLongPress(420)
      .runOnJS(true)
      .onStart(() => {
        active.current = true;
        target.current = current.current.index;
        setHeld(true);
        current.current.onLift(true);
        void Haptics.selectionAsync?.().catch(() => {});
      })
      .onUpdate(({ translationY: dy }) => {
        if (!height.current) return;
        const row = current.current,
          delta = Math.round(dy / height.current);
        let to = row.index;
        for (let n = 0; n < Math.abs(delta); n++) {
          if (!row.canMove(to + Math.sign(delta))) break;
          to += Math.sign(delta);
        }
        target.current = to;
        const center = (to - row.index) * height.current;
        y.setValue(
          Math.max(
            center - height.current / 2,
            Math.min(center + height.current / 2, dy),
          ),
        );
      })
      .onEnd((_, success) => {
        const row = current.current;
        if (success && !row.disabled && row.canMove(target.current))
          row.onMove(target.current);
      })
      .onFinalize(() => {
        if (!active.current) return;
        active.current = false;
        current.current.onLift(false);
        setHeld(false);
        y.setValue(0);
      });
    return Gesture.Race(swipe, drag);
  }, [movable, swipeable, x, y]);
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
        height.current = e.nativeEvent.layout.height;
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
          {actions.map((a) => (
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
          ))}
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
