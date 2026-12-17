import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  Animated as CoreAnimated,
  AppState,
  View,
  Pressable,
  useWindowDimensions,
  type LayoutRectangle,
  type GestureResponderEvent,
  StyleSheet,
} from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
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
import { gridFrames, spans, snapSize, type Frame } from '@/lib/widget-grid';

type Point = { x: number; y: number };
type TileMotion = {
  start: () => Point;
  follow: (point: Point) => void;
};
type Hint = {
  index: number;
  resize: boolean;
  target: number;
  size?: WidgetSize;
  slots?: number;
};

type Drag = {
  id: string;
  origin: Point;
  hint: Hint;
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
  const grid = useMemo(
    () => gridFrames(layout.widgets, boardWidth, gap),
    [layout.widgets, boardWidth, gap],
  );
  const drag = useRef<Drag | null>(null);
  const rects = useRef(new Map<string, LayoutRectangle>());
  const motion = useRef(new Map<string, TileMotion>());
  const [hint, setHint] = useState<Hint>();
  const reduce = useReducedMotionPreference();
  const [wiggle] = useState(() => new CoreAnimated.Value(0));
  useEffect(() => {
    if (reduce) return;
    const animation = CoreAnimated.loop(
      CoreAnimated.sequence(
        [1, -1].map((toValue) =>
          CoreAnimated.timing(wiggle, {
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
  const finish = useCallback(() => {
    if (!drag.current) return;
    drag.current = null;
    lock(false);
    setHint(undefined);
  }, [lock]);
  useLayoutEffect(() => {
    finish();
  }, [layout, boardWidth, rtl, disabled, finish]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') finish();
    });
    return () => {
      subscription.remove();
      if (drag.current) {
        drag.current = null;
        lock(false);
      }
    };
  }, [finish, lock]);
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
    return size && size !== (layout.widgets[index].size ?? 'medium')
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
          if (disabled || drag.current) return;
          const rect = rects.current.get(item.id);
          if (!rect) return;
          const tile = motion.current.get(item.id);
          if (!tile) return;
          const initial = { index, resize, target: index };
          drag.current = {
            id: item.id,
            index,
            resize,
            origin: tile.start(),
            hint: initial,
            rect,
            rects: new Map(rects.current),
            x: e.nativeEvent.pageX,
            y: e.nativeEvent.pageY,
          };
          lock(true);
          setHint(initial);
        }}
        onResponderTerminationRequest={() => false}
        onResponderTerminate={() => {
          if (drag.current?.id === item.id) finish();
        }}
        onResponderMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== item.id || d.resize !== resize) return;
          const { dx, dy, ...snap } = target(e, d);
          if (!resize)
            motion.current.get(d.id)?.follow({
              x: d.origin.x + dx,
              y: d.origin.y + dy,
            });
          // Only a new destination changes the layout preview. Ordinary
          // pointer movement writes transforms without rendering the board.
          if (
            snap.target !== d.hint.target ||
            snap.size !== d.hint.size ||
            snap.slots !== d.hint.slots
          ) {
            d.hint = { index, resize, ...snap };
            setHint(d.hint);
          }
        }}
        onResponderRelease={(e) => {
          const d = drag.current;
          if (!d || d.id !== item.id || d.resize !== resize) return;
          const drop = target(e, d);
          if (!resize)
            motion.current.get(d.id)?.follow({
              x: d.origin.x + drop.dx,
              y: d.origin.y + drop.dy,
            });
          finish();
          if (disabled) return;
          if (Math.hypot(drop.dx, drop.dy) < 5) {
            select(item.id);
            return;
          }
          const updated = next(index, drop.target, drop.size, drop.slots);
          if (updated !== layout) change(updated);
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
          <PreviewTile
            key={id}
            id={id}
            frame={f}
            rtl={rtl}
            lifted={held}
            following={held && !active.resize}
            animating={active !== undefined}
            reduce={reduce}
            wiggle={wiggle}
            angle={angle}
            rects={rects}
            motion={motion}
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
          </PreviewTile>
        );
      })}
    </View>
  );
}
function PreviewTile({
  id,
  frame,
  rtl,
  lifted,
  following,
  animating,
  reduce,
  wiggle,
  angle,
  rects,
  motion,
  children,
}: {
  id: string;
  frame: Frame;
  rtl: boolean;
  lifted: boolean;
  following: boolean;
  animating: boolean;
  reduce: boolean;
  wiggle: CoreAnimated.Value;
  angle: number;
  rects: RefObject<Map<string, LayoutRectangle>>;
  motion: RefObject<Map<string, TileMotion>>;
  children: ReactNode;
}) {
  const x = rtl ? -frame.x : frame.x;
  const y = frame.y;
  // Absolute visual position is independent from layout. At drop/cancel
  // Yoga can adopt the destination without changing the displayed position.
  const visualX = useSharedValue(x);
  const visualY = useSharedValue(y);
  const wasEditing = useRef(false);
  const wasFollowing = useRef(false);
  useLayoutEffect(() => {
    const positions = motion.current;
    const measurements = rects.current;
    positions.set(id, {
      start: () => {
        cancelAnimation(visualX);
        cancelAnimation(visualY);
        return { x: visualX.get(), y: visualY.get() };
      },
      follow: (point) => {
        visualX.set(point.x);
        visualY.set(point.y);
      },
    });
    return () => {
      positions.delete(id);
      measurements.delete(id);
      cancelAnimation(visualX);
      cancelAnimation(visualY);
    };
  }, [id, motion, rects, visualX, visualY]);
  useLayoutEffect(() => {
    if (!following) {
      const settle = (value: number) => {
        if (reduce || (!animating && !wasEditing.current)) return value;
        if (wasFollowing.current)
          return withSpring(value, { duration: 400, dampingRatio: 1 });
        return withTiming(value, { duration: 150 });
      };
      visualX.set(settle(x));
      visualY.set(settle(y));
    }
    wasEditing.current = animating;
    wasFollowing.current = following;
  }, [animating, following, reduce, visualX, visualY, x, y]);
  const position = useAnimatedStyle(() => ({
    transform: [
      { translateX: visualX.get() - x },
      { translateY: visualY.get() - y },
    ],
  }));
  return (
    <Animated.View
      testID={'preview-tile-' + id}
      onLayout={(e) => rects.current.set(id, e.nativeEvent.layout)}
      style={[
        {
          position: 'absolute',
          start: frame.x,
          top: frame.y,
          width: frame.width,
          height: frame.height,
          zIndex: lifted ? 10 : 1,
        },
        position,
      ]}
    >
      <CoreAnimated.View
        style={{
          flex: 1,
          transform: [
            lifted
              ? { scale: reduce ? 1 : 1.04 }
              : {
                  rotate: wiggle.interpolate({
                    inputRange: [-1, 1],
                    outputRange: [-angle + 'deg', angle + 'deg'],
                  }),
                },
          ],
        }}
      >
        {children}
      </CoreAnimated.View>
    </Animated.View>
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
