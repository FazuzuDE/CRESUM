import { useRef, useState, useEffect } from 'react';
import {
  Animated,
  View,
  Pressable,
  useWindowDimensions,
  type LayoutRectangle,
  type GestureResponderEvent,
  StyleSheet,
} from 'react-native';
import {
  useLayoutDirection,
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';
import { useReducedMotionPreference } from './useReducedMotionPreference';
import { radius, spacing, typography } from '@/lib/theme';
import { MetricWidget, type MetricData } from './MetricWidget';
import type { MetricId } from '@/lib/widget-metrics';
import { symbols } from './WidgetBoard';
import {
  dimensions,
  metricSizes,
  moveWidget,
  type WidgetLayout,
  type Definition,
  type WidgetSize,
} from '@/lib/widget-layout';
import { gridFrames, spans, snapSize } from '@/lib/widget-grid';

type Drag = {
  index: number;
  resize: boolean;
  x: number;
  y: number;
  rect: LayoutRectangle;
  rects: Map<string, LayoutRectangle>;
};
export function WidgetPreview<Id extends string>({
  layout,
  definitions,
  label,
  disabled,
  change,
  lock,
  data,
  select,
}: {
  layout: WidgetLayout<Id>;
  definitions: readonly Definition<Id>[];
  label: (id: Id | MetricId) => string;
  disabled: boolean;
  change: (next: WidgetLayout<Id>) => void;
  lock: (active: boolean) => void;
  data: MetricData;
  select: (id: Id | MetricId) => void;
}) {
  const { width } = useWindowDimensions(),
    rtl = useLayoutDirection() === 'rtl',
    s = useStyles(),
    colors = useAppColors(),
    { t } = useLocalization();
  const [measured, measure] = useState<number>();
  const gap = layout.density === 'compact' ? spacing.xs : spacing.sm;
  const boardWidth = measured ?? Math.min(width, 600) - 2 * spacing.md;
  const grid = gridFrames(layout.widgets, boardWidth, gap);
  const drag = useRef<Drag | null>(null),
    rects = useRef(new Map<string, LayoutRectangle>());
  const [hint, setHint] = useState<{
    index: number;
    resize: boolean;
    target: number;
    size?: WidgetSize;
    slots?: number;
    dx: number;
    dy: number;
  }>();
  const reduce = useReducedMotionPreference();
  const [wiggle] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) return;
    const animation = Animated.loop(
      Animated.sequence(
        [1, -1].map((toValue) =>
          Animated.timing(wiggle, {
            toValue,
            duration: 160,
            useNativeDriver: true,
            isInteraction: false,
          }),
        ),
      ),
    );
    animation.start();
    return () => {
      animation.stop();
      wiggle.setValue(0);
    };
  }, [reduce, wiggle]);
  const sizes = (i: number) => {
    const w = layout.widgets[i];
    return w.metric
      ? metricSizes
      : definitions.find((def) => def.id === w.id)!.supportedSizes;
  };
  function finish() {
    drag.current = null;
    lock(false);
    setHint(undefined);
  }
  function target(e: GestureResponderEvent, d: Drag) {
    const dx = e.nativeEvent.pageX - d.x,
      dy = e.nativeEvent.pageY - d.y;
    if (d.resize) {
      const choices: readonly WidgetSize[] = sizes(d.index);
      return {
        target: d.index,
        dx,
        dy,
        size: snapSize(
          layout.widgets[d.index].size ?? 'medium',
          choices,
          rtl ? -dx : dx,
          dy,
          (d.rect.width + gap) /
            spans[layout.widgets[d.index].size ?? 'medium'][0],
        ),
      };
    }
    const x = d.rect.x + d.rect.width / 2 + dx,
      y = d.rect.y + d.rect.height / 2 + dy;
    const hit = layout.widgets.findIndex((w) => {
      const r = d.rects.get(w.id);
      return (
        w.visible &&
        r &&
        x >= r.x &&
        x <= r.x + r.width &&
        y >= r.y &&
        y <= r.y + r.height
      );
    });
    const item = layout.widgets[d.index];
    const delta =
      Math.round((rtl ? -dx : dx) / grid.pitch) +
      4 * Math.round(dy / grid.pitch);
    const slots =
      hit < 0 && delta && (item.size || item.metric)
        ? Math.min(
            32,
            Math.max(0, (item.slots ?? item.spaceBefore ?? 0) + delta),
          )
        : undefined;
    return { target: hit < 0 ? d.index : hit, dx, dy, size: undefined, slots };
  }
  function next(index: number, to: number, size?: WidgetSize, slots?: number) {
    if (slots !== undefined || index !== to) {
      const moved = moveWidget(layout, index, to);
      return {
        ...moved,
        widgets: moved.widgets.map((item, i) =>
          i === to
            ? { ...item, slots: slots || undefined, spaceBefore: undefined }
            : item,
        ),
      };
    }
    return size
      ? {
          ...layout,
          widgets: layout.widgets.map((w, i) =>
            i === index ? { ...w, size } : w,
          ),
        }
      : moveWidget(layout, index, to);
  }
  function handle(index: number, resize: boolean) {
    const item = layout.widgets[index];
    return (
      <View
        testID={(resize ? 'resize-' : 'move-') + item.id}
        accessible={!resize}
        accessibilityRole="button"
        accessibilityLabel={label(item.id)}
        onAccessibilityTap={() => select(item.id)}
        style={resize ? s.corner : StyleSheet.absoluteFill}
        onStartShouldSetResponder={() => !disabled && !drag.current}
        onResponderGrant={(e) => {
          const rect = rects.current.get(item.id);
          if (!rect) return;
          drag.current = {
            index,
            resize,
            rect,
            rects: new Map(rects.current),
            x: e.nativeEvent.pageX,
            y: e.nativeEvent.pageY,
          };
          lock(true);
          setHint({ index, resize, target: index, dx: 0, dy: 0 });
        }}
        onResponderTerminationRequest={() => false}
        onResponderTerminate={finish}
        onResponderMove={(e) => {
          if (drag.current)
            setHint({ index, resize, ...target(e, drag.current) });
        }}
        onResponderRelease={(e) => {
          const d = drag.current;
          if (!d) return;
          const drop = target(e, d);
          finish();
          if (disabled) return;
          if (Math.hypot(drop.dx, drop.dy) < 5) {
            select(item.id);
            return;
          }
          change(next(index, drop.target, drop.size, drop.slots));
        }}
      >
        {resize ? <View style={s.grip} /> : null}
      </View>
    );
  }
  const active = hint;
  const preview = active
    ? next(active.index, active.target, active.size, active.slots)
    : layout;
  const live = gridFrames(preview.widgets, boardWidth, gap);
  return (
    <View
      testID="widget-preview"
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
      style={{ height: Math.max(grid.height, live.height) }}
    >
      {layout.widgets.map((item, index) => {
        if (!item.visible) return null;
        const { id } = item,
          held = active?.index === index;
        const f =
          held && !active.resize
            ? grid.frames[index]!
            : live.frames[preview.widgets.findIndex((w) => w.id === id)]!;
        const size = (held && hint?.size) || item.size || 'medium';
        const angle = index % 2 ? 0.65 : -0.65;
        return (
          <Animated.View
            key={id}
            onLayout={(e) => {
              rects.current.set(id, e.nativeEvent.layout);
            }}
            style={{
              position: 'absolute',
              start: f.x,
              top: f.y,
              width: f.width,
              height: f.height,
              zIndex: held ? 10 : 1,
              transform: held
                ? [
                    { translateX: active.resize ? 0 : active.dx },
                    { translateY: active.resize ? 0 : active.dy },
                    { scale: reduce ? 1 : 1.04 },
                  ]
                : [
                    {
                      rotate: wiggle.interpolate({
                        inputRange: [-1, 1],
                        outputRange: [-angle + 'deg', angle + 'deg'],
                      }),
                    },
                  ],
            }}
          >
            <View pointerEvents="none" style={[s.tile, held && s.highlight]}>
              {item.metric ? (
                <MetricWidget
                  data={data}
                  spec={item.metric}
                  size={size}
                  frame={f}
                />
              ) : (
                <>
                  <Icon
                    name={
                      symbols[id as keyof typeof symbols] ?? 'barbell-outline'
                    }
                    color={colors.primary}
                    size={22}
                  />
                  <Text numberOfLines={2} adjustsFontSizeToFit style={s.name}>
                    {label(id)}
                  </Text>
                </>
              )}
            </View>
            {handle(index, false)}
            {id !== 'primary' ? (
              <Pressable
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={t('home.hidden') + ' · ' + label(id)}
                style={s.minus}
                hitSlop={6}
                onPress={() =>
                  change({
                    ...layout,
                    widgets: layout.widgets.map((w, i) =>
                      index === i ? { ...w, visible: false } : w,
                    ),
                  })
                }
              >
                <Icon name="remove" size={19} color={colors.textPrimary} />
              </Pressable>
            ) : null}
            {sizes(index).length > 1 ? handle(index, true) : null}
            {held ? (
              <Text pointerEvents="none" style={s.badge}>
                {dimensions[size]}
              </Text>
            ) : null}
          </Animated.View>
        );
      })}
    </View>
  );
}
const useStyles = createThemedStyles((c) => ({
  tile: {
    flex: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.surface,
  },
  name: {
    ...typography.caption,
    color: c.textPrimary,
    textAlign: 'center',
    paddingHorizontal: spacing.xs,
  },
  minus: {
    position: 'absolute',
    start: -4,
    top: -4,
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: c.surfaceSubtle,
    borderWidth: 1,
    borderColor: c.separator,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    bottom: 0,
    end: 0,
    width: 36,
    height: 36,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  grip: {
    width: 20,
    height: 20,
    borderEndWidth: 4,
    borderBottomWidth: 4,
    borderBottomEndRadius: radius.md,
    borderColor: c.primary,
  },
  badge: {
    position: 'absolute',
    top: 0,
    backgroundColor: c.surfaceSubtle,
    color: c.accentText,
    alignSelf: 'center',
    paddingHorizontal: spacing.xs,
    borderRadius: radius.sm,
  },
  highlight: { borderColor: c.primary, borderWidth: 2 },
}));
