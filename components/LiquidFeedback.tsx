import { useEffect, useId, useState, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  View,
  type PressableProps,
  type SwitchProps,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useLiquidPolicy } from './LiquidPolicy';

// Decoration only. Never intercept a pan, announce a state or own a value.
const decorative = {
  pointerEvents: 'none',
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
  'aria-hidden': true,
} as const;
const s = StyleSheet.create({
  rim: {
    ...StyleSheet.absoluteFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.10)',
    borderTopColor: 'rgba(255,255,255,0.29)',
    borderBottomColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
  },
  light: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.055)',
    borderTopColor: 'rgba(255,255,255,0.48)',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.22)',
  },
});
function useLight(active: boolean, enter = false) {
  const { still, solid } = useLiquidPolicy();
  const level = useSharedValue(active && !enter ? 1 : 0);
  useEffect(() => {
    const target = active && !solid ? 1 : 0;
    level.set(
      still || solid
        ? target
        : withTiming(target, { duration: active ? 85 : 180 }),
    );
  }, [active, level, still, solid]);
  return useAnimatedStyle(() => ({ opacity: level.get() }));
}
export function Edge({
  radius,
  active,
  rest = true,
  enter = false,
  band = false,
}: {
  radius: number;
  active?: boolean;
  rest?: boolean;
  enter?: boolean;
  band?: boolean;
}) {
  const { solid } = useLiquidPolicy();

  if (solid) return null;
  return (
    <>
      {rest ? (
        <View {...decorative} style={[s.rim, { borderRadius: radius }]}>
          {band ? <Lens /> : null}
        </View>
      ) : null}
      {active !== undefined || enter ? (
        <Light radius={radius} active={active ?? enter} enter={enter} />
      ) : null}
    </>
  );
}
function Light({
  radius,
  active,
  enter,
}: {
  radius: number;
  active: boolean;
  enter: boolean;
}) {
  const light = useLight(active, enter);
  return (
    <Animated.View
      {...decorative}
      style={[s.light, { borderRadius: radius }, light]}
    />
  );
}
function Lens() {
  const id = 'lens' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg
      width="100%"
      height="100%"
      accessible={Platform.OS === 'web' ? undefined : false}
    >
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#fff" stopOpacity={0.13} />
          <Stop offset="0.42" stopColor="#fff" stopOpacity={0.018} />
          <Stop offset="0.75" stopColor="#fff" stopOpacity={0.012} />
          <Stop offset="1" stopColor="#fff" stopOpacity={0.065} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={'url(#' + id + ')'} />
    </Svg>
  );
}
export function LiquidPressable({
  children,
  corner = 10,
  onPressIn,
  onPressOut,
  ...props
}: Omit<PressableProps, 'children'> & {
  children: ReactNode;
  corner?: number;
}) {
  const [down, setDown] = useState(false);
  return (
    <Pressable
      {...props}
      onPressIn={(e) => {
        setDown(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setDown(false);
        onPressOut?.(e);
      }}
    >
      <Edge radius={corner} active={down && !props.disabled} rest={false} />
      {children}
    </Pressable>
  );
}
export function LiquidSwitch(props: SwitchProps) {
  return (
    <View>
      <Switch {...props} />
      <Edge
        radius={99}
        rest={false}
        active={!!props.value && !props.disabled}
      />
    </View>
  );
}

// Use actual tab bounds: flex-wrapped localized titles are not equal cells.
// Keep the contrast-bearing fill under the selected label throughout.
export function MovingRim({
  box,
  radius,
}: {
  box: import('react-native').LayoutRectangle;
  radius: number;
}) {
  const { still, solid } = useLiquidPolicy();
  const { x, y, width, height } = box;
  const left = useSharedValue(x),
    span = useSharedValue(width),
    row = useSharedValue(y);
  useEffect(() => {
    const snap = still || solid || row.get() !== y;
    row.set(y);
    left.set(snap ? x : withTiming(x, { duration: 210 }));
    span.set(snap ? width : withTiming(width, { duration: 210 }));
  }, [left, row, span, still, solid, width, x, y]);
  const travel = useAnimatedStyle(() => ({
    width: span.get(),
    transform: [{ translateX: left.get() }],
  }));
  if (solid) return null;
  return (
    <Animated.View
      {...decorative}
      style={[{ position: 'absolute', top: y, left: 0, height }, travel]}
    >
      <Edge radius={radius} band />
    </Animated.View>
  );
}
