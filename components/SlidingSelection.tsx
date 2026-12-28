import { Edge } from '@/components/LiquidFeedback';
import { useLayoutEffect, useState, type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { radius } from '@/lib/theme';
import { useBackSwipeGesture } from './BackSwipe';
import { useReducedMotionPreference } from './useReducedMotionPreference';

export function SlidingSelection({
  count,
  selected,
  onPick,
  color,
  opacity = 1,
  disabled = false,
  liquid = false,
  children,
}: {
  count: number;
  selected: number;
  onPick: (index: number) => void;
  color: string;
  opacity?: number;
  disabled?: boolean;
  liquid?: boolean;
  children: ReactNode;
}) {
  const reduced = useReducedMotionPreference();
  const back = useBackSwipeGesture();
  const [width, setWidth] = useState(0);
  const cell = width / count;
  const position = useSharedValue(selected);
  const lifted = useSharedValue(0);
  const origin = useSharedValue(0);
  const dragging = useSharedValue(false);
  const selectedCell = useSharedValue(selected);

  useLayoutEffect(() => {
    const previous = selectedCell.get();
    selectedCell.set(selected);
    if (
      !disabled &&
      !reduced &&
      !dragging.get() &&
      previous !== selected &&
      selected >= 0
    ) {
      lifted.set(
        withSequence(
          withTiming(1, { duration: 95 }),
          withTiming(0, { duration: 160 }),
        ),
      );
    }
    if (!dragging.get()) {
      position.set(
        reduced || selected < 0 || previous < 0
          ? selected
          : withSpring(selected, {
              damping: 34,
              stiffness: 320,
              mass: 0.9,
              overshootClamping: true,
            }),
      );
    }
  }, [disabled, dragging, position, reduced, selected, selectedCell, lifted]);

  const highlight = useAnimatedStyle(() => ({
    transform: [
      { translateX: position.get() * cell },
      ...(liquid
        ? [
            { scaleX: 1 + lifted.get() * 0.2 },
            { scaleY: 1 + lifted.get() * 0.045 },
          ]
        : [{ scale: 1 + lifted.get() * 0.1 }]),
    ],
    opacity: opacity + (1 - opacity) * lifted.get(),
  }));
  const pan = usePanGesture({
    enabled: !disabled && cell > 0,
    block: back,
    maxPointers: 1,
    activeOffsetX: [-8, 8],
    failOffsetY: [-13, 13],
    onBegin: ({ x }) => {
      'worklet';
      origin.set(x);
      if (!reduced && Math.floor(x / cell) === selectedCell.get()) {
        lifted.set(withTiming(1, { duration: 135 }));
      }
    },
    onActivate: () => {
      'worklet';
      dragging.set(true);
      cancelAnimation(position);
      if (!reduced) lifted.set(withTiming(1, { duration: 100 }));
    },
    onUpdate: ({ translationX }) => {
      'worklet';
      if (reduced) return;
      const next = (origin.get() + translationX) / cell - 0.5;
      position.set(Math.max(0, Math.min(count - 1, next)));
    },
    onDeactivate: ({ translationX, canceled }) => {
      'worklet';
      if (!dragging.get()) return;
      const index = Math.max(
        0,
        Math.min(count - 1, Math.floor((origin.get() + translationX) / cell)),
      );
      if (!canceled && index !== selectedCell.get())
        scheduleOnRN(onPick, index);
    },
    onFinalize: () => {
      'worklet';
      const current = selectedCell.get();
      if (dragging.get()) {
        dragging.set(false);
        position.set(
          reduced ? current : withTiming(current, { duration: 180 }),
        );
      }
      lifted.set(reduced ? 0 : withTiming(0, { duration: 140 }));
    },
  });
  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <View
        style={row}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {cell > 0 && selected >= 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              indicator,
              { width: cell, backgroundColor: color },
              highlight,
            ]}
          >
            <Edge radius={radius.pill} band />
          </Animated.View>
        ) : null}
        {children}
      </View>
    </GestureDetector>
  );
}

const row: ViewStyle = { flexDirection: 'row', direction: 'ltr' };
const indicator: ViewStyle = {
  position: 'absolute',
  left: 0,
  top: 0,
  bottom: 0,
  borderRadius: radius.pill,
};
