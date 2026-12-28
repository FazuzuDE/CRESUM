import { Edge } from '@/components/LiquidFeedback';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, View } from 'react-native';
import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  DirectionalIcon as Ionicons,
  LocalizedText as Text,
} from '@/components/LayoutDirection';
import { catalogLabel } from '@/lib/i18n/catalog';
import { formatNumber } from '@/lib/i18n/format';
import type { PersonalRecordNotice } from '@/lib/personal-record';
import { radius, spacing, typography } from '@/lib/theme';
import { GlassCard } from './GlassCard';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';

export function PersonalRecordBanner({
  record,
}: {
  record: PersonalRecordNotice;
}) {
  const { t, locale } = useLocalization();
  const colors = useAppColors();
  const s = useStyles();
  const { recordedWeight } = useWeightUnits();
  const [visible, setVisible] = useState(() => record.expiresAt > Date.now());
  const title = t('workout.personalRecord');
  const exercise = catalogLabel(
    locale,
    'exercise',
    record.libraryId,
    record.exerciseName,
  );
  const weightText = (weight: number) => {
    const { weight: value, weightUnit } = recordedWeight(weight);
    return t('progress.valueKg', { value, weightUnit });
  };
  const metrics = [
    record.weight === undefined
      ? null
      : [t('stats.topWeight'), weightText(record.weight)],
    record.reps === undefined
      ? null
      : [t('entry.phReps'), formatNumber(locale, record.reps)],
    record.estimatedOneRepMax === undefined
      ? null
      : [t('progress.estimated'), weightText(record.estimatedOneRepMax)],
  ].flatMap((metric) => (metric ? [metric] : []));
  const announcement = [title, exercise, ...metrics.flat()].join('. ');

  useEffect(() => {
    const remaining = record.expiresAt - Date.now();
    const timer = setTimeout(() => setVisible(false), Math.max(0, remaining));
    return () => clearTimeout(timer);
  }, [record.expiresAt]);

  useEffect(() => {
    if (visible && Platform.OS === 'ios')
      AccessibilityInfo.announceForAccessibility(announcement);
  }, [announcement, visible]);

  if (!visible) return null;
  return (
    <View pointerEvents="none" style={s.anchor}>
      <GlassCard style={s.card}>
        <Edge radius={radius.xl} enter rest={false} />
        <View
          accessible
          accessibilityLabel={announcement}
          accessibilityLiveRegion="polite"
          style={s.row}
        >
          <Ionicons name="trophy-outline" size={22} color={colors.primary} />
          <View style={s.details}>
            <Text style={s.title}>{title}</Text>
            <Text style={s.exercise}>{exercise}</Text>
            {metrics.map(([label, value]) => (
              <Text key={label} style={s.metric}>
                {label} · {value}
              </Text>
            ))}
          </View>
        </View>
      </GlassCard>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  anchor: {
    position: 'absolute',
    zIndex: 2,
    top: spacing.sm,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
  },
  card: { padding: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  details: { flex: 1, minWidth: 0, gap: spacing.xxs },
  title: { ...typography.headline, color: colors.primary },
  exercise: { ...typography.subheadline, color: colors.textPrimary },
  metric: { ...typography.footnote, color: colors.textSecondary },
}));
