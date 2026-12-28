import { useLiquidPolicy } from './LiquidPolicy';
import { Edge } from '@/components/LiquidFeedback';
import { useState } from 'react';
import { Pressable, Platform } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  useReducedMotion,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useBackSwipeGesture } from './BackSwipe';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import {
  DirectionalIcon,
  LocalizedText as Text,
  useLayoutDirection,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { spacing, typography, radius } from '@/lib/theme';

const knob = 44;
export function SlideConfirm({
  title,
  disabled = false,
  onConfirm,
}: {
  title: string;
  disabled?: boolean;
  onConfirm: () => void;
}) {
  const s = useStyles(),
    c = useAppColors(),
    { t } = useLocalization(),
    back = useBackSwipeGesture();
  const [width, setWidth] = useState(0);
  const travel = Math.max(0, width - knob - 8);
  const armed = useSharedValue(false);
  const origin = useSharedValue(0);
  const position = useSharedValue(0);
  const sign = useLayoutDirection() === 'rtl' ? -1 : 1;
  const { still, solid } = useLiquidPolicy();
  const reduced = useReducedMotion() || still;
  const trail = useAnimatedStyle(() => ({
    opacity: travel > 0 ? (0.12 * position.get()) / travel : 0,
    transform: [{ translateX: sign * (position.get() - travel) }],
  }));
  // Clear the label before the thumb crosses it. Preserve its layout and
  // the parent button's accessible name even when the drag is cancelled.
  const labelLight = useAnimatedStyle(() => ({
    opacity: Math.max(
      0,
      1 - position.get() / Math.min(knob, Math.max(1, travel * 0.18)),
    ),
  }));
  const motion = useAnimatedStyle(() => ({
    transform: [{ translateX: sign * position.get() }],
  }));
  const confirm = () => {
    if (!disabled) onConfirm();
  };
  const pan = usePanGesture({
    block: back,
    enabled: !disabled && travel > 0,
    maxPointers: 1,
    activeOffsetX: sign * 5,
    failOffsetY: [-14, 14],
    onBegin: ({ x, absoluteX }) => {
      'worklet';
      origin.set(absoluteX);
      armed.set((sign > 0 ? x : width - x) <= knob + 8);
    },
    onUpdate: ({ absoluteX }) => {
      'worklet';
      if (armed.get())
        position.set(
          Math.min(travel, Math.max(0, sign * (absoluteX - origin.get()))),
        );
    },
    onDeactivate: ({ absoluteX, canceled }) => {
      'worklet';
      if (
        armed.get() &&
        !canceled &&
        travel > 0 &&
        sign * (absoluteX - origin.get()) >= travel * 0.88
      )
        scheduleOnRN(confirm);
    },
    onFinalize: () => {
      'worklet';
      armed.set(false);
      position.set(reduced ? 0 : withTiming(0, { duration: 160 }));
    },
  });
  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <Pressable
        accessible
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onAccessibilityTap={confirm}
        accessibilityActions={[{ name: 'activate', label: title }]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'activate') confirm();
        }}
        onPress={
          Platform.OS === 'web'
            ? (event) => {
                if ((event.nativeEvent as unknown as MouseEvent).detail === 0)
                  confirm();
              }
            : undefined
        }
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={[s.track, disabled && s.dim]}
      >
        <Edge radius={radius.xxl} />
        {!solid ? (
          <Animated.View
            pointerEvents="none"
            aria-hidden
            style={[
              {
                position: 'absolute',
                top: 0,
                bottom: 0,
                start: 0,
                end: 0,
                backgroundColor: c.dangerText,
              },
              trail,
            ]}
          />
        ) : null}
        <Animated.View pointerEvents="none" style={[s.labels, labelLight]}>
          <Text style={s.label}>{title}</Text>
          <Text style={s.hint}>{t('gym.slide')}</Text>
        </Animated.View>

        <Animated.View testID="confirm-slider" style={[s.thumb, motion]}>
          <Edge radius={knob / 2} band />
          <DirectionalIcon name="chevron-forward" color={c.surface} size={24} />
        </Animated.View>
      </Pressable>
    </GestureDetector>
  );
}
const useStyles = createThemedStyles((c) => ({
  track: {
    minHeight: 56,
    borderRadius: radius.xxl,
    justifyContent: 'center',
    backgroundColor: c.surfaceSubtle,
    overflow: 'hidden',
  },
  labels: {
    paddingStart: knob + spacing.sm,
    paddingEnd: spacing.md,
    paddingVertical: spacing.xs,
    alignItems: 'center',
  },
  label: {
    ...typography.subheadline,
    color: c.dangerText,
    textAlign: 'center',
  },
  hint: { ...typography.caption, color: c.textSecondary, textAlign: 'center' },
  thumb: {
    position: 'absolute',
    start: 4,
    width: knob,
    height: knob,
    borderRadius: knob / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.dangerText,
  },
  dim: { opacity: 0.45 },
}));
