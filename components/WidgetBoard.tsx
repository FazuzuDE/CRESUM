import {
  Fragment,
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import {
  Pressable,
  View,
  useWindowDimensions,
  type ViewProps,
} from 'react-native';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { radius, spacing, typography } from '@/lib/theme';
import type { Widget, WidgetLayout } from '@/lib/widget-layout';
import { useLocalization } from './LocalizationProvider';
import { MetricWidget, type MetricData } from './MetricWidget';
import { isMetric, type MetricId } from '@/lib/widget-metrics';
const largeChart = createContext(false);
export const useLargeChart = () => useContext(largeChart);

export type Tile = {
  label: string;
  value?: string;
  trend?: readonly number[];
  content: ReactNode;
};
export function cellWidth(size: Widget<string>['size'], single: boolean) {
  return single
    ? '100%'
    : size === 'icon'
      ? '25%'
      : size === 'small'
        ? '50%'
        : '100%';
}
export function widgetWidth(
  size: Widget<string>['size'],
  metric: boolean,
  width: number,
  fontScale: number,
) {
  const single = fontScale > 1.3 || width < 320;
  if (metric && size === 'icon' && !single)
    return width < 365 || fontScale > 1.1 ? '50%' : '33.333%';
  return cellWidth(size, single);
}
export const symbols = {
  week: 'calendar-outline',
  latest: 'time-outline',
  summary: 'stats-chart-outline',
  templates: 'barbell-outline',
  wrapped: 'gift-outline',
  history: 'time-outline',
  volume: 'bar-chart-outline',
  records: 'trophy-outline',
  activity: 'pulse-outline',
  performance: 'trending-up-outline',
  'body-weight': 'scale-outline',
} as const;
function MiniTrend({ values }: { values: readonly number[] }) {
  const colors = useAppColors();
  const recent = values.slice(-7);
  const max = Math.max(...recent);
  if (!max) return null;
  return (
    <View
      style={{ flexDirection: 'row', gap: spacing.xs, alignItems: 'flex-end' }}
      accessible={false}
    >
      {recent.map((n, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            borderRadius: radius.sm,
            backgroundColor: colors.primary,
            height: (spacing.xl * n) / max,
          }}
        />
      ))}
    </View>
  );
}
export function WidgetBoard<Id extends string>({
  layout,
  tiles,
  data,
  onEdit,
  disabled,
  onLayout,
  onRowLayout,
}: {
  layout: WidgetLayout<Id>;
  tiles: Record<Id, Tile>;
  data: MetricData;
  onEdit: (id?: MetricId) => void;
  disabled: boolean;
  onLayout?: ViewProps['onLayout'];
  onRowLayout?: (id: string, y: number) => void;
}) {
  const s = useStyles(),
    colors = useAppColors(),
    { t } = useLocalization();
  const { fontScale, width } = useWindowDimensions();
  const [expanded, setExpanded] = useState<Id | MetricId>();
  const gap = layout.density === 'compact' ? spacing.sm : spacing.md;
  const single = fontScale > 1.3 || width < 320;
  return (
    <View
      style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -gap / 2 }}
      onLayout={onLayout}
    >
      {layout.widgets.map(({ id, visible, size, spaceBefore, metric }) => {
        const tile = isMetric(id) ? undefined : tiles[id];
        if (!visible || (!tile?.content && !metric)) return null;
        const mini = size === 'icon' || size === 'small',
          open = (mini || !!metric) && expanded === id;
        const icon = size === 'icon' && !single;
        return (
          <Fragment key={id}>
            {spaceBefore ? (
              <View
                pointerEvents="none"
                style={{
                  width:
                    spaceBefore === 1
                      ? '25%'
                      : spaceBefore === 2
                        ? '50%'
                        : '100%',
                  minHeight: spacing.xxxl,
                }}
              />
            ) : null}
            <View
              testID={'widget-' + id}
              onLayout={(e) => onRowLayout?.(id, e.nativeEvent.layout.y)}
              style={{
                width: widgetWidth(
                  open ? 'medium' : size,
                  !!metric,
                  width,
                  fontScale,
                ),
                padding: metric && icon && !open ? spacing.xxs : gap / 2,
              }}
            >
              {metric && isMetric(id) ? (
                <MetricWidget
                  spec={metric}
                  expanded={open}
                  onToggle={() => setExpanded(open ? undefined : id)}
                  data={data}
                  size={size}
                  edit={disabled ? undefined : () => onEdit(id)}
                />
              ) : !tile ? null : mini && !open ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={[tile.label, tile.value]
                    .filter(Boolean)
                    .join(', ')}
                  accessibilityState={{ expanded: false }}
                  onPress={() => setExpanded(id)}
                  onLongPress={disabled ? undefined : () => onEdit()}
                  style={({ pressed }) => [
                    s.mini,
                    icon && s.icon,
                    pressed && s.pressed,
                  ]}
                >
                  <Icon
                    name={symbols[id as keyof typeof symbols] ?? 'grid-outline'}
                    size={24}
                    color={colors.primary}
                  />
                  {!icon ? (
                    <>
                      <Text style={s.label}>{tile.label}</Text>
                      {tile.value ? (
                        <Text style={s.value}>{tile.value}</Text>
                      ) : null}
                      {tile.trend ? <MiniTrend values={tile.trend} /> : null}
                    </>
                  ) : null}
                </Pressable>
              ) : (
                <>
                  {open ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('workout.collapse')}
                      accessibilityState={{ expanded: true }}
                      style={s.fold}
                      onPress={() => setExpanded(undefined)}
                    >
                      <Icon
                        name="chevron-up"
                        size={22}
                        color={colors.primary}
                      />
                      <Text style={s.label}>{tile.label}</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    accessible={false}
                    onLongPress={disabled ? undefined : () => onEdit()}
                    delayLongPress={500}
                  >
                    <largeChart.Provider value={size === 'large'}>
                      {tile.content}
                    </largeChart.Provider>
                  </Pressable>
                </>
              )}
            </View>
          </Fragment>
        );
      })}
    </View>
  );
}
const useStyles = createThemedStyles((colors) => ({
  mini: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.sm,
    borderRadius: radius.xl,
    minHeight: spacing.xxxl * 3,
    justifyContent: 'center',
  },
  icon: { alignItems: 'center', padding: spacing.xs, minHeight: spacing.xxxl },
  label: {
    ...typography.subheadline,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  value: { ...typography.headline, color: colors.textPrimary },
  pressed: { opacity: 0.7 },
  fold: {
    flexDirection: 'row',
    minHeight: 44,
    alignItems: 'center',
    gap: spacing.sm,
  },
}));
