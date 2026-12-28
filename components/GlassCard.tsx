import { Edge } from '@/components/LiquidFeedback';
import { createThemedStyles } from '@/components/AppThemeProvider';
import { StyleSheet, View, ViewStyle, type ViewProps } from 'react-native';
import { cardShadow, radius, spacing } from '@/lib/theme';
export function GlassCard({
  children,
  style,
  onLayout,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onLayout?: ViewProps['onLayout'];
}) {
  const styles = useStyles();
  return (
    <View onLayout={onLayout} style={[styles.card, style]}>
      <Edge
        radius={Number(StyleSheet.flatten(style)?.borderRadius ?? radius.xl)}
      />
      {children}
    </View>
  );
}
const useStyles = createThemedStyles((colors) => ({
  card: {
    ...cardShadow,
    borderRadius: radius.xl,
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
}));
