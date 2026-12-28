import { Edge } from './LiquidFeedback';
import { View, type LayoutRectangle } from 'react-native';
import type { Tile } from './WidgetBoard';
import { symbols } from './WidgetBoard';
import { MetricWidget, type MetricData } from './MetricWidget';
import { useRawFace } from './RawPerformance';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useAppColors } from './AppThemeProvider';
import { spacing, radius, typography } from '@/lib/theme';
import type { Widget } from '@/lib/widget-layout';
import type { Frame } from '@/lib/widget-grid';

export type RawHomePreview = {
  anchor?: LayoutRectangle;
  tiles: Record<string, Tile>;
};
export function RawHomeTile({
  home,
  item,
  frame,
  data,
  menu = false,
}: {
  home: RawHomePreview;
  item: Widget<string>;
  frame: Frame;
  data: MetricData;
  menu?: boolean;
}) {
  const c = useAppColors(),
    face = useRawFace(true);
  const tile = home.tiles[item.id];
  if (item.metric)
    return (
      <MetricWidget
        rawHome={menu ? 'menu' : true}
        size={item.size}
        frame={frame}
        data={data}
        spec={item.metric}
      />
    );
  if (
    item.id === 'primary' ||
    (item.id === 'week' && (!item.size || item.size === 'medium'))
  )
    return (
      <View style={{ flex: 1, justifyContent: 'center', overflow: 'hidden' }}>
        {tile.content}
      </View>
    );
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: item.size === 'strip' ? 'row' : 'column',
        padding: spacing.xs,
        gap: spacing.xxs,
        borderRadius: radius.lg,
        backgroundColor: c.surface,
        overflow: 'hidden',
      }}
    >
      <Edge radius={radius.lg} />{' '}
      <Icon
        name={symbols[item.id as keyof typeof symbols] ?? 'grid-outline'}
        size={24}
        color={c.primary}
      />
      {item.size !== 'icon' ? (
        <>
          <Text
            numberOfLines={2}
            adjustsFontSizeToFit
            style={{
              ...typography.headline,
              color: c.textPrimary,
              flexShrink: 1,
            }}
          >
            {tile.label}
          </Text>
          {tile.value ? (
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[
                {
                  fontSize: 24,
                  lineHeight: 34,
                  color: c.textPrimary,
                  flexShrink: 1,
                },
                face,
              ]}
            >
              {tile.value}
            </Text>
          ) : null}
        </>
      ) : null}
    </View>
  );
}
