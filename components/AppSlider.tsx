import { useLiquidPolicy } from './LiquidPolicy';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useAppColors } from '@/components/AppThemeProvider';
import Slider, { type SliderProps } from '@react-native-community/slider';
import { StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  useNativeGesture,
} from 'react-native-gesture-handler';
import { useBackSwipeGesture } from './BackSwipe';

import { useLayoutDirection } from './LayoutDirection';

export function AppSlider({ style, ...props }: SliderProps) {
  const colors = useAppColors();
  const rtl = useLayoutDirection() === 'rtl';
  const back = useBackSwipeGesture();
  const gesture = useNativeGesture({
    enabled: !!back,
    block: back,
    shouldActivateOnStart: true,
    disallowInterruption: true,
  });
  const { still, solid } = useLiquidPolicy();
  const lit = useSharedValue(0);
  const fraction = useSharedValue(0);
  const low = props.minimumValue ?? 0,
    range = (props.maximumValue ?? 1) - low;
  const follow = (value: number) => {
    fraction.set(
      range > 0 ? Math.min(1, Math.max(0, (value - low) / range)) : 0,
    );
  };
  const glow = useAnimatedStyle(() => ({
    opacity: lit.get(),
    width: (fraction.get() * 100 + '%') as `${number}%`,
  }));
  const slider = (
    <Slider
      minimumTrackTintColor={colors.primary}
      inverted={rtl}
      {...props}
      onSlidingStart={(value) => {
        follow(value);
        lit.set(still ? 0.12 : withTiming(0.12, { duration: 85 }));
        props.onSlidingStart?.(value);
      }}
      onValueChange={(value) => {
        follow(value);
        props.onValueChange?.(value);
      }}
      onSlidingComplete={(value) => {
        lit.set(still ? 0 : withTiming(0, { duration: 180 }));
        props.onSlidingComplete?.(value);
      }}
      style={[s.slider, style]}
    />
  );
  return (
    <View style={s.host}>
      {!solid && !props.disabled ? (
        <Animated.View
          pointerEvents="none"
          aria-hidden
          style={[
            s.glow,
            {
              backgroundColor: colors.primary,
              alignSelf: (props.inverted ?? rtl) ? 'flex-end' : 'flex-start',
            },
            glow,
          ]}
        />
      ) : null}
      {back ? (
        <GestureDetector gesture={gesture}>{slider}</GestureDetector>
      ) : (
        slider
      )}
    </View>
  );
}

const s = StyleSheet.create({
  host: { direction: 'ltr', justifyContent: 'center' },
  glow: { position: 'absolute', height: 14, borderRadius: 7 },
  slider: { minHeight: 44, direction: 'ltr' },
});
