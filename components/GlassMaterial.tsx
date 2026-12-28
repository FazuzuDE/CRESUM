import { Edge } from '@/components/LiquidFeedback';
import { useLiquidPolicy } from './LiquidPolicy';
import { createThemedStyles, useAppTheme } from '@/components/AppThemeProvider';
import { BlurView } from 'expo-blur';
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from 'expo-glass-effect';
import { Platform, StyleSheet, View } from 'react-native';

export const DEFAULT_GLASS_TRANSPARENCY = 66;

export function GlassMaterial({
  borderRadius,
  edgeToEdge = false,
  floating = false,
  solid: opaque = false,
  transparency = DEFAULT_GLASS_TRANSPARENCY,
}: {
  borderRadius: number;
  edgeToEdge?: boolean;
  floating?: boolean;
  solid?: boolean;
  transparency?: number;
}) {
  const solid = useLiquidPolicy().solid || opaque;
  const s = useStyles();
  const { scheme } = useAppTheme();
  const translucent = Platform.OS === 'ios' && !solid;
  const nativeGlass =
    translucent &&
    !edgeToEdge &&
    isGlassEffectAPIAvailable() &&
    isLiquidGlassAvailable();
  const clarity = transparency / 100;
  const opacity = solid ? 1 : 1 - clarity * (translucent ? 1 : 0.92);
  const bounds = [s.bounds, { borderRadius }];

  return (
    <>
      {nativeGlass ? (
        <GlassView
          pointerEvents="none"
          glassEffectStyle={floating ? 'regular' : 'clear'}
          colorScheme={scheme}
          style={bounds}
        />
      ) : translucent ? (
        <BlurView
          pointerEvents="none"
          intensity={Math.round(84 - clarity * 48)}
          tint={scheme}
          style={bounds}
        />
      ) : null}
      <View pointerEvents="none" style={[bounds, s.tint, { opacity }]} />
      {edgeToEdge ? null : (
        <>
          <View pointerEvents="none" style={[bounds, s.edge]} />
          <Edge radius={borderRadius} rest={!solid} />
        </>
      )}
    </>
  );
}

const useStyles = createThemedStyles((colors) => ({
  bounds: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  tint: { backgroundColor: colors.surface },
  edge: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
  },
}));
