import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import type { PerformanceOccurrence } from '@/lib/exercise-performance';
import { weeklyLoads } from '@/lib/raw-load-trend';
import { formatDate } from '@/lib/i18n/format';
import { spacing, typography, radius } from '@/lib/theme';
import { useAppColors } from './AppThemeProvider';
import { useRawFace } from './RawPerformance';
import { useWeightUnits } from './WeightUnitsProvider';
import { useLocalization } from './LocalizationProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';

export function RawTrendWeeks({
  weeks,
  onChange,
}: {
  weeks: 4 | 8;
  onChange: (weeks: 4 | 8) => void;
}) {
  const { t } = useLocalization();
  const colors = useAppColors();
  const label = (count: 4 | 8) =>
    count === 4 ? t('muscle.four') : t('progress.eightWeeks');
  return (
    <View
      style={{
        flexDirection: 'row',
        borderRadius: radius.sm,
        padding: 4,
        backgroundColor: colors.surface,
      }}
    >
      {([4, 8] as const).map((count) => (
        <Pressable
          key={count}
          accessibilityRole="button"
          accessibilityState={{ selected: count === weeks }}
          accessibilityLabel={label(count)}
          style={{
            flex: 1,
            minHeight: 44,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: radius.sm,
            backgroundColor:
              count === weeks ? colors.separator : colors.surface,
          }}
          onPress={() => onChange(count)}
        >
          <Text
            style={{
              ...typography.headline,
              textAlign: 'center',
              color: colors.textPrimary,
            }}
          >
            {label(count)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function RawLoadTrend({
  entries,
  now,
  weeks,
  onChange,
  onOpen,
}: {
  entries: readonly PerformanceOccurrence[];
  now: number;
  weeks: 4 | 8;
  onChange: (weeks: 4 | 8) => void;
  onOpen: () => void;
}) {
  const { t, locale } = useLocalization();
  const { recordedWeight } = useWeightUnits();
  const colors = useAppColors();
  const face = useRawFace(true);
  const buckets = useMemo(
    () => weeklyLoads(entries, now, weeks),
    [entries, now, weeks],
  );
  const points = buckets.flatMap((item, index) =>
    item.weight === undefined ? [] : [{ weight: item.weight, index }],
  );
  const min = Math.min(...points.map((p) => p.weight));
  const max = Math.max(...points.map((p) => p.weight));
  const value = points.length ? recordedWeight(max) : null;
  const change =
    points.length > 1 ? points[points.length - 1].weight - points[0].weight : 0;
  const delta = recordedWeight(Math.abs(change));
  const x = (index: number) => 8 + (index * 344) / (weeks - 1);
  const y = (weight: number) =>
    max === min ? 60 : 108 - ((weight - min) * 94) / (max - min);
  const date = (timestamp: number) =>
    formatDate(locale, timestamp, { day: 'numeric', month: 'short' });
  const label = (count: 4 | 8) =>
    count === 4 ? t('muscle.four') : t('progress.eightWeeks');
  return (
    <View style={{ gap: spacing.sm, paddingVertical: spacing.sm }}>
      <RawTrendWeeks weeks={weeks} onChange={onChange} />
      {value ? (
        <View>
          <Text
            style={{
              ...typography.caption,
              fontWeight: '700',
              letterSpacing: 1,
              color: colors.textSecondary,
              textTransform: 'uppercase',
            }}
          >
            {t('stats.topWeight')}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'baseline',
              gap: spacing.sm,
            }}
          >
            <Text
              style={[
                {
                  fontSize: 68,
                  lineHeight: 88,
                  color: colors.textPrimary,
                  flexShrink: 1,
                },
                face,
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {value.weight}
            </Text>
            <Text
              style={[
                { fontSize: 26, lineHeight: 38, color: colors.textPrimary },
                face,
              ]}
            >
              {value.weightUnit}
            </Text>
          </View>
          {change !== 0 ? (
            <Text style={{ ...typography.body, color: colors.primary }}>
              {change > 0 ? '+' : '−'}
              {delta.weight} {delta.weightUnit} · {label(weeks)}
            </Text>
          ) : null}
          <Svg width="100%" height={128} viewBox="0 0 360 122">
            {[14, 45, 77, 108].map((row) => (
              <Line
                key={row}
                x1={6}
                x2={354}
                y1={row}
                y2={row}
                stroke={colors.separator}
                strokeDasharray="4 4"
              />
            ))}
            {points.length > 1 ? (
              <Polyline
                points={points
                  .map((p) => [x(p.index), y(p.weight)].join(','))
                  .join(' ')}
                fill="none"
                stroke={colors.primary}
                strokeWidth={3}
              />
            ) : null}
            {points.map((point, i) => (
              <Circle
                key={point.index}
                cx={x(point.index)}
                cy={y(point.weight)}
                r={i === points.length - 1 ? 6 : 3}
                fill={colors.primary}
              />
            ))}
          </Svg>
          <View
            style={{ flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Text style={{ color: colors.textSecondary }}>
              {date(buckets[0].start)}
            </Text>
            <Text style={{ color: colors.textSecondary }}>{date(now)}</Text>
          </View>
        </View>
      ) : entries.length === 0 ? (
        <Text style={{ color: colors.textSecondary }}>
          {t('performance.noSets', { period: label(weeks) })}
        </Text>
      ) : null}
      {entries.length ? (
        <Pressable
          accessibilityRole="button"
          accessibilityHint={t('performance.viewSets')}
          onPress={onOpen}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            minHeight: 50,
            borderBottomWidth: 1,
            borderColor: colors.separator,
          }}
        >
          <Text
            style={{
              ...typography.headline,
              color: colors.textPrimary,
              flex: 1,
            }}
          >
            {t('stats.weightHelp')}
          </Text>
          <Icon name="chevron-forward" size={20} color={colors.textPrimary} />
        </Pressable>
      ) : null}
    </View>
  );
}
