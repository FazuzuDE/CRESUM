import { useEffect, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useAppColors } from './AppThemeProvider';
import { useReducedMotionPreference } from './useReducedMotionPreference';

/** A retained page, not another dock tab. Open and close vertically. */
const pointerMode = { enabled: 'auto', disabled: 'none' } as const;
const accessibilityMode = {
  enabled: 'auto',
  disabled: 'no-hide-descendants',
} as const;

export function ProgressMusclePane({
  open,
  active,
  children,
}: {
  open: boolean;
  active: boolean;
  children: ReactNode;
}) {
  const { height } = useWindowDimensions();
  const { background } = useAppColors();
  const reduceMotion = useReducedMotionPreference();
  const progress = useSharedValue(open ? 1 : 0);

  useEffect(() => {
    const destination = open ? 1 : 0;
    progress.set(reduceMotion ? destination : withTiming(destination));
  }, [open, progress, reduceMotion]);

  const motion = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.get()) * height }],
  }));

  return (
    <Animated.View
      testID="progress-muscle-pane"
      pointerEvents={active ? pointerMode.enabled : pointerMode.disabled}
      accessibilityViewIsModal={active}
      accessibilityElementsHidden={!active}
      aria-hidden={!active}
      importantForAccessibility={
        active ? accessibilityMode.enabled : accessibilityMode.disabled
      }
      style={[StyleSheet.absoluteFill, { backgroundColor: background }, motion]}
    >
      {children}
    </Animated.View>
  );
}
