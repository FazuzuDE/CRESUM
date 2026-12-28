import { Edge } from './LiquidFeedback';
import { View } from 'react-native';
import Svg, { Line, Polyline, Circle } from 'react-native-svg';
import {
  type Widget,
  type ProgressWidgetId,
  metricSizes,
  PROGRESS_WIDGET_LAYOUT,
} from '@/lib/widget-layout';
import type { MetricId } from '@/lib/widget-metrics';
import type { Frame } from '@/lib/widget-grid';
import { radius, spacing, typography } from '@/lib/theme';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useRawFace } from './RawPerformance';
import { useAppColors } from './AppThemeProvider';
import { MetricWidget, type MetricData } from './MetricWidget';
import { symbols, type Tile } from './WidgetBoard';

export type Entry = Widget<ProgressWidgetId | MetricId>;
export const sizesFor = (item: Entry) =>
  item.metric
    ? metricSizes
    : PROGRESS_WIDGET_LAYOUT.find((d) => d.id === item.id)!.supportedSizes;

function Trend({ values }: { values: readonly number[] }) {
  const c = useAppColors();
  const low = Math.min(...values),
    high = Math.max(...values);
  const points = values.map((v, i) => [
    6 + (i * 288) / Math.max(values.length - 1, 1),
    high === low ? 50 : 92 - ((v - low) * 84) / (high - low),
  ]);
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 300 100"
      preserveAspectRatio="none"
    >
      {[10, 36, 62, 88].map((y) => (
        <Line
          key={y}
          x1={6}
          x2={294}
          y1={y}
          y2={y}
          stroke={c.textSecondary}
          strokeOpacity={0.45}
          strokeDasharray="2 5"
        />
      ))}
      {points.length > 1 ? (
        <Polyline
          points={points.map((p) => p.join(',')).join(' ')}
          stroke={c.primary}
          strokeWidth={3}
          fill="none"
        />
      ) : null}
      {points.map(([cx, cy], i) => (
        <Circle
          key={i}
          cx={cx}
          cy={cy}
          r={i === points.length - 1 ? 5 : 3.5}
          fill={c.primary}
        />
      ))}
    </Svg>
  );
}
export function RawProgressCard({
  item,
  frame,
  tiles,
  data,
}: {
  item: Entry;
  frame: Frame;
  tiles: Record<string, Tile>;
  data: MetricData;
}) {
  const c = useAppColors(),
    face = useRawFace(true);
  if (item.metric)
    return (
      <MetricWidget
        rawHome="progress"
        frame={frame}
        data={data}
        size={item.size}
        spec={item.metric}
      />
    );
  const tile = tiles[item.id];
  const icon = item.size === 'icon' || item.size === 'column',
    strip = frame.height < 110,
    wide = frame.width > 270;
  const chart = !!tile.trend?.length && !strip && !icon;
  return (
    <View
      style={{
        flex: 1,
        borderRadius: radius.md,
        overflow: 'hidden',
        backgroundColor: c.surface,
        borderWidth: 1,
        borderColor: c.separator,
        paddingVertical: spacing.sm,
        paddingHorizontal: icon ? spacing.xxs : spacing.md,
        justifyContent: 'center',
        gap: spacing.xxs,
      }}
    >
      <Edge radius={radius.md} />{' '}
      {icon ? (
        <Icon
          name={symbols[item.id as keyof typeof symbols] ?? 'grid-outline'}
          color={c.primary}
          size={26}
          style={{ alignSelf: 'center' }}
        />
      ) : null}
      {item.size !== 'icon' ? (
        <>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sm,
            }}
          >
            <Text
              numberOfLines={icon ? 3 : 2}
              adjustsFontSizeToFit
              style={[
                {
                  color: c.textPrimary,
                  fontSize: wide ? 26 : 18,
                  lineHeight: wide ? 36 : 24,
                  flex: 1,
                },
                face,
              ]}
            >
              {tile.label}
            </Text>
            {strip && wide ? (
              <Icon name="chevron-forward" size={22} color={c.textPrimary} />
            ) : null}
          </View>
          {tile.value && !strip ? (
            <Text
              adjustsFontSizeToFit
              numberOfLines={1}
              style={[
                typography.title2,
                face,
                {
                  color: c.textPrimary,
                  fontSize: wide ? 50 : 22,
                  lineHeight: wide ? 68 : 30,
                },
              ]}
            >
              {tile.value}
            </Text>
          ) : null}
          {chart && tile.trend ? (
            <View style={{ flex: 1, minHeight: 16, marginBottom: spacing.xs }}>
              <Trend values={tile.trend} />
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}
