import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  ScrollView,
  Pressable,
  View,
  useWindowDimensions,
  type ViewProps,
  type LayoutRectangle,
  type GestureResponderEvent,
} from 'react-native';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { radius, spacing, typography } from '@/lib/theme';
import { ScreenModal } from './ScreenModal';
import { AppScrollView } from './AppScrollView';
import { gridFrames } from '@/lib/widget-grid';
import type { Widget, WidgetLayout } from '@/lib/widget-layout';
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
  rawHome = false,
  data,
  onEdit,
  disabled,
  onLayout,
  onRowLayout,
}: {
  layout: WidgetLayout<Id>;
  tiles: Record<Id, Tile>;
  rawHome?: boolean | 'progress';
  data: MetricData;
  onEdit: (id?: Id | MetricId, anchor?: LayoutRectangle) => void;
  disabled: boolean;
  onLayout?: ViewProps['onLayout'];
  onRowLayout?: (id: string, y: number) => void;
}) {
  const s = useStyles(),
    colors = useAppColors();
  const { width } = useWindowDimensions();
  const [measured, measure] = useState<number>();
  const [expanded, setExpanded] = useState<Id | MetricId>();
  const gap = layout.density === 'compact' ? spacing.xs : spacing.sm;
  const available = measured ?? Math.max(1, width - spacing.md * 2);
  type Entry = Widget<Id | MetricId>;
  // Full-width sections flow with the page. A fixed grid viewport would
  // otherwise scroll the seven days and the template list independently.
  const gridItem = (item: Entry) =>
    Boolean(
      item.metric ||
      (item.size &&
        !(
          rawHome === true &&
          item.size === 'medium' &&
          (item.id === 'week' || item.id === 'templates') &&
          !item.slots &&
          !item.spaceBefore
        )),
    );
  const bands: Entry[][] = [];
  for (const item of layout.widgets) {
    if (!item.visible || (!isMetric(item.id) && !tiles[item.id]?.content))
      continue;
    const tail = bands.at(-1);
    if (gridItem(item) && tail && gridItem(tail[0])) tail.push(item);
    else bands.push([item]);
  }
  const close = () => setExpanded(undefined);
  const current = layout.widgets.find((w) => w.visible && w.id === expanded);
  const full = (item: Entry, tile: Tile) => (
    <Pressable
      accessible={false}
      onLongPress={disabled ? undefined : () => onEdit(item.id)}
      delayLongPress={450}
    >
      <largeChart.Provider value={item.size === 'large'}>
        {tile.content}
      </largeChart.Provider>
    </Pressable>
  );
  return (
    <View
      style={{ gap }}
      onLayout={(e) => {
        measure(e.nativeEvent.layout.width);
        onLayout?.(e);
      }}
    >
      {bands.map((band) => {
        const first = band[0];
        if (!gridItem(first) && !isMetric(first.id))
          return (
            <View
              key={first.id}
              testID={'widget-' + first.id}
              style={{ marginTop: first.spaceBefore ? spacing.xxxl : 0 }}
              onLayout={(e) => onRowLayout?.(first.id, e.nativeEvent.layout.y)}
            >
              {full(first, tiles[first.id])}
            </View>
          );
        const { frames, height } = gridFrames(band, available, gap);
        return (
          <View
            key={first.id}
            style={{ height }}
            onLayout={(e) => {
              const y = e.nativeEvent.layout.y;
              band.forEach((w, i) => onRowLayout?.(w.id, y + frames[i]!.y));
            }}
          >
            {band.map(({ id, size, metric }, i) => {
              const f = frames[i]!;
              const tile = isMetric(id) ? undefined : tiles[id];
              const open = expanded === id;
              const edit = disabled
                ? undefined
                : (event?: GestureResponderEvent) => {
                    if (!rawHome || !event) return onEdit(id);
                    const { pageX, pageY, locationX, locationY } =
                      event.nativeEvent;
                    const x = pageX - locationX,
                      y = pageY - locationY;
                    onEdit(
                      id,
                      Number.isFinite(x) && Number.isFinite(y)
                        ? { ...f, x, y }
                        : undefined,
                    );
                  };
              const icon = size === 'icon';
              return (
                <View
                  key={id}
                  testID={'widget-' + id}
                  style={{
                    position: 'absolute',
                    start: f.x,
                    top: f.y,
                    width: f.width,
                    height: f.height,
                    overflow: 'hidden',
                    borderRadius: radius.lg,
                  }}
                >
                  {metric ? (
                    <MetricWidget
                      rawHome={rawHome}
                      spec={metric}
                      data={data}
                      size={size}
                      frame={f}
                      detailVisible={open}
                      onToggle={() => setExpanded(open ? undefined : id)}
                      edit={edit}
                    />
                  ) : tile && (size === 'medium' || size === 'large') ? (
                    <ScrollView nestedScrollEnabled>
                      {full(band[i], tile)}
                    </ScrollView>
                  ) : tile ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={[tile.label, tile.value]
                        .filter(Boolean)
                        .join(', ')}
                      accessibilityState={{ expanded: open }}
                      onPress={() => setExpanded(id)}
                      onLongPress={edit}
                      style={({ pressed }) => [
                        s.mini,
                        icon && s.icon,
                        size === 'strip' && {
                          flexDirection: 'row',
                          alignItems: 'center',
                        },
                        pressed && s.pressed,
                      ]}
                    >
                      <Icon
                        name={
                          symbols[id as keyof typeof symbols] ?? 'grid-outline'
                        }
                        size={24}
                        color={colors.primary}
                      />
                      {!icon ? (
                        <>
                          <Text numberOfLines={2} style={s.label}>
                            {tile.label}
                          </Text>
                          {tile.value ? (
                            <Text
                              numberOfLines={1}
                              adjustsFontSizeToFit
                              style={s.value}
                            >
                              {tile.value}
                            </Text>
                          ) : null}
                          {tile.trend && size !== 'strip' ? (
                            <MiniTrend values={tile.trend} />
                          ) : null}
                        </>
                      ) : null}
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </View>
        );
      })}
      {current ? (
        <ScreenModal
          visible
          animationType="slide"
          presentationStyle="pageSheet"
          allowSwipeDismissal
          onRequestClose={close}
        >
          <AppScrollView
            branded
            back={{ onPress: close }}
            style={{ backgroundColor: colors.background }}
            contentContainerStyle={{ padding: spacing.md }}
          >
            {current.metric ? (
              <MetricWidget
                spec={current.metric}
                data={data}
                expanded
                pairedRaw={!!rawHome}
                onToggle={close}
              />
            ) : !isMetric(current.id) ? (
              tiles[current.id]?.content
            ) : null}
          </AppScrollView>
        </ScreenModal>
      ) : null}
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

    justifyContent: 'center',
  },
  icon: { alignItems: 'center', padding: spacing.xs, minHeight: 0 },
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
