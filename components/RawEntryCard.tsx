import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { radius, spacing } from '@/lib/theme';
import { useAppColors } from './AppThemeProvider';
import { LocalizedText as Text } from './LayoutDirection';
import { useWeightUnits } from './WeightUnitsProvider';
import { useLocalization } from './LocalizationProvider';

// Local presentation from prototypes/sets-v11/index.html (.fieldbox and glyph).
export const entryCard = StyleSheet.create({
  row: { gap: 10 },
  surface: {
    minWidth: 0,
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#484a40',
    backgroundColor: '#181917',
    overflow: 'hidden',
  },
  active: { backgroundColor: '#292e1c', borderWidth: 1.5 },
  caption: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    height: 28,
    paddingHorizontal: spacing.xxs,
  },
  label: { fontSize: 14, lineHeight: 18, fontWeight: '700', flexShrink: 1 },
  number: {
    fontSize: 33,
    lineHeight: 44,
    letterSpacing: -0.5,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});

export function EntryBackdrop() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" accessible={false} aria-hidden>
        <Defs>
          <LinearGradient id="entryPanel" x1="30%" y1="0%" x2="70%" y2="100%">
            <Stop offset="0" stopColor="#252622" />
            <Stop offset="0.85" stopColor="#191a17" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#entryPanel)" />
      </Svg>
    </View>
  );
}

export function EntrySymbol({
  name,
  color,
}: {
  name: 'weight' | 'reps' | 'stack';
  color: string;
}) {
  const size = name === 'stack' ? 19 : 17;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
      aria-hidden
    >
      {name === 'weight' ? (
        <>
          <Path d="M6.5 9h11L21 20H3L6.5 9Z" />
          <Circle cx={12} cy={6} r={3} />
        </>
      ) : (
        <Path
          d={
            name === 'reps'
              ? 'M4 13V9a3 3 0 0 1 3-3h13m-4-4 4 4-4 4M20 11v4a3 3 0 0 1-3 3H4m4 4-4-4 4-4'
              : 'M7 2v3m10-3v3M3 5h18v5H3zM3 10h18v5H3zM3 15h18v5H3zM14 12.5h8'
          }
        />
      )}
    </Svg>
  );
}

export function EntryCaption({
  weight,
  active,
}: {
  weight: boolean;
  active: boolean;
}) {
  const c = useAppColors();
  const { t } = useLocalization();
  const { label } = useWeightUnits();
  const color = active ? c.primary : c.textPrimary;
  const title = weight
    ? t('raw.weight').replace(label.toUpperCase(), label)
    : t('entry.phReps');
  return (
    <View
      style={entryCard.caption}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <EntrySymbol name={weight ? 'weight' : 'reps'} color={color} />
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[entryCard.label, { color }]}
      >
        {title}
      </Text>
    </View>
  );
}
