import { Fragment, useRef, useState } from 'react';
import {
  View,
  Pressable,
  useWindowDimensions,
  type LayoutRectangle,
  type GestureResponderEvent,
} from 'react-native';
import {
  useLayoutDirection,
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';
import { radius, spacing, typography } from '@/lib/theme';
import { MetricArt } from './MetricWidget';
import type { MetricId } from '@/lib/widget-metrics';
import { widgetWidth, symbols } from './WidgetBoard';
import {
  dimensions,
  metricSizes,
  moveWidget,
  type WidgetLayout,
  type Definition,
  type WidgetSize,
} from '@/lib/widget-layout';

type Drag = {
  index: number;
  resize: boolean;
  x: number;
  y: number;
  rect: LayoutRectangle;
};
export function WidgetPreview<Id extends string>({
  layout,
  definitions,
  label,
  disabled,
  change,
  lock,
}: {
  layout: WidgetLayout<Id>;
  definitions: readonly Definition<Id>[];
  label: (id: Id | MetricId) => string;
  disabled: boolean;
  change: (next: WidgetLayout<Id>) => void;
  lock: (active: boolean) => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const s = useStyles(),
    colors = useAppColors(),
    rtl = useLayoutDirection() === 'rtl',
    { t } = useLocalization();
  const dragging = useRef<Drag | null>(null),
    rects = useRef(new Map<Id | MetricId, LayoutRectangle>());
  const [hint, setHint] = useState<{ target: number; size?: WidgetSize }>();
  function end() {
    dragging.current = null;
    lock(false);
    setHint(undefined);
  }
  function target(event: GestureResponderEvent) {
    const d = dragging.current;
    if (!d) return;
    const dx = event.nativeEvent.pageX - d.x,
      dy = event.nativeEvent.pageY - d.y;
    const item = layout.widgets[d.index];
    if (d.resize) {
      const sizes = item.metric
        ? metricSizes
        : definitions.find((def) => def.id === item.id)!.supportedSizes;
      const step = Math.round(((rtl ? -dx : dx) + dy) / spacing.xxxl);
      return {
        target: d.index,
        size: sizes[
          Math.max(
            0,
            Math.min(
              sizes.length - 1,
              sizes.indexOf(item.size ?? 'medium') + step,
            ),
          )
        ],
      };
    }
    const x = d.rect.x + d.rect.width / 2 + dx,
      y = d.rect.y + d.rect.height / 2 + dy;
    const hit = layout.widgets.findIndex((w) => {
      const r = rects.current.get(w.id);
      return (
        w.visible &&
        r &&
        x >= r.x &&
        x <= r.x + r.width &&
        y >= r.y &&
        y <= r.y + r.height
      );
    });
    return { target: hit < 0 ? d.index : hit };
  }
  function handle(index: number, resize: boolean) {
    const item = layout.widgets[index];
    return (
      <View
        testID={(resize ? 'resize-' : 'move-') + item.id}
        accessible={false}
        style={s.handle}
        onStartShouldSetResponder={() => !disabled && !dragging.current}
        onResponderGrant={(e) => {
          const rect = rects.current.get(item.id);
          if (!rect) return;
          dragging.current = {
            index,
            resize,
            rect,
            x: e.nativeEvent.pageX,
            y: e.nativeEvent.pageY,
          };
          lock(true);
          setHint({ target: index });
        }}
        onResponderTerminationRequest={() => false}
        onResponderTerminate={end}
        onResponderMove={(e) => setHint(target(e))}
        onResponderRelease={(e) => {
          const drop = target(e);
          end();
          if (!drop || disabled) return;
          if (resize && drop.size)
            change({
              ...layout,
              widgets: layout.widgets.map((w, i) =>
                i === index ? { ...w, size: drop.size } : w,
              ),
            });
          else if (!resize) change(moveWidget(layout, index, drop.target));
        }}
      >
        <Icon
          name={resize ? 'resize-outline' : 'reorder-three-outline'}
          color={colors.accentText}
          size={22}
        />
      </View>
    );
  }
  return (
    <View style={s.grid} testID="widget-preview">
      {layout.widgets.map((item, index) => {
        if (!item.visible) return null;
        const { id, size = 'medium', spaceBefore } = item;
        const selected = hint?.target === index;
        const canResize =
          !!item.metric ||
          definitions.find((def) => def.id === id)!.supportedSizes.length > 1;
        return (
          <Fragment key={id}>
            {spaceBefore ? (
              <View
                style={{
                  width:
                    spaceBefore === 1
                      ? '25%'
                      : spaceBefore === 2
                        ? '50%'
                        : '100%',
                  minHeight: 44,
                }}
              />
            ) : null}
            <View
              onLayout={(e) => rects.current.set(id, e.nativeEvent.layout)}
              style={{
                width: widgetWidth(size, !!item.metric, width, fontScale),
                padding: spacing.xxs,
              }}
            >
              <View
                style={[
                  s.tile,
                  selected && s.highlight,
                  size === 'large' && s.large,
                ]}
              >
                <View style={s.controls}>
                  {id !== 'primary' ? (
                    <Pressable
                      disabled={disabled}
                      accessibilityRole="button"
                      accessibilityLabel={t('home.hidden') + ' · ' + label(id)}
                      style={s.handle}
                      onPress={() =>
                        change({
                          ...layout,
                          widgets: layout.widgets.map((w, i) =>
                            i === index ? { ...w, visible: false } : w,
                          ),
                        })
                      }
                    >
                      <Icon
                        name="remove-circle-outline"
                        color={colors.textSecondary}
                        size={22}
                      />
                    </Pressable>
                  ) : null}
                  {handle(index, false)}
                </View>
                {item.metric ? (
                  <View style={{ alignItems: 'center' }}>
                    <MetricArt spec={item.metric} size={spacing.xxxl} />
                    {size !== 'icon' ? (
                      <Text style={s.name}>{label(id)}</Text>
                    ) : null}
                  </View>
                ) : size === 'icon' ? (
                  <Icon
                    accessibilityLabel={label(id)}
                    style={{ alignSelf: 'center' }}
                    name={symbols[id as keyof typeof symbols] ?? 'grid-outline'}
                    color={colors.primary}
                    size={22}
                  />
                ) : (
                  <Text style={s.name}>{label(id)}</Text>
                )}
                <View style={s.controls}>
                  <Text style={s.dims}>
                    {dimensions[selected && hint.size ? hint.size : size]}
                  </Text>
                  {canResize ? handle(index, true) : null}
                </View>
              </View>
            </View>
          </Fragment>
        );
      })}
    </View>
  );
}
const useStyles = createThemedStyles((colors) => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  tile: {
    flex: 1,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.separator,
    justifyContent: 'space-between',
  },
  large: { minHeight: spacing.xxxl * 4 },
  highlight: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryTint,
  },
  handle: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  name: {
    ...typography.subheadline,
    textAlign: 'center',
    paddingHorizontal: spacing.xs,
    color: colors.textPrimary,
  },
  dims: {
    ...typography.footnote,
    padding: spacing.xs,
    color: colors.textSecondary,
  },
}));
