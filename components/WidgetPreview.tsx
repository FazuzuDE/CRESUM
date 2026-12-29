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
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { RawHomeTile, type RawHomePreview } from './RawHomeTile';
import type { ProgramScroll } from './useProgramScroll';
import { symbols } from './WidgetBoard';
import {
  dimensions,
  metricSizes,
  moveWidget,
  type WidgetLayout,
  type Widget,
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
  finger: Point;
  offset: number;
  scrolling: boolean;
  origin: Point;
  hint: Hint;
  index: number;
  resize: boolean;
  x: number;
  y: number;
  rect: LayoutRectangle;
  rects: Map<string, LayoutRectangle>;
};
// Only intrinsic full-width bands use a compact editorial height.
// Explicit sizes always occupy the same number of cells as on the saved board.
function previewGrid(
  layout: WidgetLayout<string>,
  width: number,
  gap: number,
  raw: boolean,
) {
  const grid = gridFrames(layout.widgets, width, gap);
  if (!raw) return grid;
  let offset = 0;
  grid.frames.forEach((f, i) => {
    if (!f) return;
    f.y += offset;
    const item = layout.widgets[i];
    if (item.size) return;
    const height =
      item.id === 'primary'
        ? 196
        : item.id === 'week'
          ? 136
          : item.id === 'records'
            ? 68
            : item.id === 'volume'
              ? Math.max(224, Math.min(256, f.width * 0.7))
              : f.height;
    offset += height - f.height;
    f.height = height;
  });
  grid.height += offset;
  return grid;
}
export function WidgetPreview<Id extends string>({
  layout,
  definitions,
  label,
  disabled,
  change,
  lock,
  data,
  select,
  rawHome,
  renderProgress,
  selected,
  scroll,
}: {
  rawHome?: RawHomePreview;
  renderProgress?: (item: Widget<Id | MetricId>, frame: Frame) => ReactNode;
  selected?: string;
  scroll?: ProgramScroll;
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
  const raw = !!rawHome || !!renderProgress;
  const [resized, markResized] = useState<string>();
  const grid = useMemo(
    () => previewGrid(layout, boardWidth, gap, raw),
    [layout, boardWidth, gap, raw],
  );
  const pending = useRef<{
    id: string;
    x: number;
    y: number;
    timer: ReturnType<typeof setTimeout>;
  } | null>(null);
  const cancelHold = useCallback(() => {
    if (pending.current) clearTimeout(pending.current.timer);
    pending.current = null;
  }, []);
  const drag = useRef<Drag | null>(null);
  const rects = useRef(new Map<string, LayoutRectangle>());
  const motion = useRef(new Map<string, TileMotion>());
  const [hint, setHint] = useState<Hint>();
  const reduce = useReducedMotionPreference();
  const [wiggle] = useState(() => new CoreAnimated.Value(0));
  useEffect(() => {
    if (reduce || raw) return;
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
  }, [reduce, wiggle, raw]);
  const sizes = (i: number) => {
    const w = layout.widgets[i];
    return w.metric
      ? metricSizes
      : definitions.find((def) => def.id === w.id)!.supportedSizes;
  };
  const finish = useCallback(() => {
    cancelHold();
    if (!drag.current) return;
    drag.current = null;
    scroll?.stop();
    lock(false);
    setHint(undefined);
  }, [cancelHold, lock, scroll]);
  useLayoutEffect(() => {
    finish();
  }, [layout, boardWidth, rtl, disabled, finish]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') finish();
    });
    return () => {
      subscription.remove();
      cancelHold();
      if (drag.current) {
        drag.current = null;
        scroll?.stop();
        lock(false);
      }
    };
  }, [cancelHold, finish, lock, scroll]);
  function target(d: Drag) {
    const dx = d.finger.x - d.x,
      dy = d.finger.y - d.y + d.offset;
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
  function follow(d: Drag) {
    const { dx, dy, ...snap } = target(d);
    if (!d.resize)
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
      d.hint = { index: d.index, resize: d.resize, ...snap };
      setHint(d.hint);
    }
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
        style={
          resize
            ? [
                s.corner,
                raw && { width: 44, height: 44 },
                raw &&
                  item.size === 'icon' && {
                    top: -spacing.xxs,
                    end: -spacing.xxs,
                    justifyContent: 'flex-start',
                  },
                raw &&
                  item.id === 'week' &&
                  (!item.size || item.size === 'medium') && {
                    top: 0,
                    end: 48,
                    justifyContent: 'center',
                  },
              ]
            : StyleSheet.absoluteFill
        }
        onStartShouldSetResponder={() =>
          !disabled && !drag.current && !pending.current
        }
        onResponderGrant={(e) => {
          if (disabled || drag.current || pending.current) return;
          const { pageX: x, pageY: y } = e.nativeEvent;
          const begin = () => {
            // A reorder can change only x/y. Some renderers only emit
            // onLayout for a size change. Freeze the actual grid at pickup.
            const snapshot = new Map(rects.current);
            if (raw)
              grid.frames.forEach((f, i) => {
                if (f)
                  snapshot.set(layout.widgets[i].id, {
                    ...f,
                    x: rtl ? boardWidth - f.width - f.x : f.x,
                  });
              });
            const rect = snapshot.get(item.id);
            if (!rect) return;
            const tile = motion.current.get(item.id);
            if (!tile) return;
            const initial = { index, resize, target: index };
            drag.current = {
              id: item.id,
              index,
              resize,
              finger: { x, y },
              offset: 0,
              scrolling: false,
              origin: tile.start(),
              hint: initial,
              rect,
              rects: snapshot,
              x,
              y,
            };
            if (raw) {
              markResized(undefined);
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                () => {},
              );
            }
            lock(true);
            setHint(initial);
          };
          if (!raw || resize) {
            begin();
            return;
          }
          const timer = setTimeout(() => {
            if (pending.current?.timer !== timer) return;
            pending.current = null;
            begin();
          }, 450);
          pending.current = { id: item.id, x, y, timer };
        }}
        onResponderTerminationRequest={() => !drag.current}
        onResponderTerminate={() => {
          if (pending.current?.id === item.id || drag.current?.id === item.id)
            finish();
        }}
        onResponderMove={(e) => {
          const hold = pending.current;
          if (hold?.id === item.id) {
            const { pageX, pageY, touches } = e.nativeEvent;
            if (
              touches?.length > 1 ||
              Math.hypot(pageX - hold.x, pageY - hold.y) >= 8
            )
              cancelHold();
            return;
          }
          const d = drag.current;
          if (!d || d.id !== item.id || d.resize !== resize) return;
          d.finger = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
          if (scroll && !resize) {
            if (
              !d.scrolling &&
              Math.hypot(d.finger.x - d.x, d.finger.y - d.y) >= 5
            ) {
              d.scrolling = true;
              scroll.start(
                d.finger.y,
                (delta) => {
                  if (drag.current !== d) return;
                  d.offset = delta;
                  follow(d);
                },
                finish,
              );
              scroll.range(-d.rect.y, grid.height - d.rect.y - d.rect.height);
            }
            scroll.finger(d.finger.y);
          }
          follow(d);
        }}
        onResponderRelease={(e) => {
          const hold = pending.current;
          if (hold?.id === item.id) {
            cancelHold();
            if (
              !disabled &&
              Math.hypot(
                e.nativeEvent.pageX - hold.x,
                e.nativeEvent.pageY - hold.y,
              ) < 8
            )
              select(item.id);
            return;
          }
          const d = drag.current;
          if (!d || d.id !== item.id || d.resize !== resize) return;
          d.finger = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
          const drop = target(d);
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
          if (raw && resize) markResized(item.id);
          const updated = next(index, drop.target, drop.size, drop.slots);
          if (updated !== layout) change(updated);
        }}
      >
        {resize ? (
          raw ? (
            <View style={s.rawGrip}>
              <Svg
                width={18}
                height={18}
                viewBox="0 0 18 18"
                style={{ transform: [{ scaleX: rtl ? -1 : 1 }] }}
              >
                <Path
                  d="M3 8V3H8 M3 3L8 8 M10 10L15 15 M10 15H15V10"
                  stroke={colors.primary}
                  strokeWidth={1.8}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
          ) : (
            <View style={s.grip} />
          )
        ) : null}
      </View>
    );
  }
  const active = hint;
  const preview = active
    ? next(active.index, active.target, active.size, active.slots)
    : layout;
  const live = active ? previewGrid(preview, boardWidth, gap, raw) : grid;
  const destination =
    raw && active && !active.resize ? live.frames[active.target] : undefined;
  return (
    <View
      testID="widget-preview"
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
      style={{ height: Math.max(grid.height, live.height) }}
    >
      {destination ? (
        <View
          pointerEvents="none"
          testID="widget-destination"
          style={[
            s.destination,
            {
              start: destination.x,
              top: destination.y,
              width: destination.width,
              height: destination.height,
            },
          ]}
        >
          <Icon name="move-outline" color={colors.primary} size={28} />
        </View>
      ) : null}
      {layout.widgets.map((item, index) => {
        if (!item.visible) return null;
        const { id } = item,
          held = active?.index === index;
        const f =
          held && !active.resize
            ? grid.frames[index]!
            : live.frames[preview.widgets.findIndex((w) => w.id === id)]!;
        const size = (held && hint?.size) || item.size || 'medium';
        const showSize = raw
          ? held
            ? active.resize
            : !active && resized === id
          : held;
        // Keep the full week clear while another tile is being adjusted.
        const quietWeek =
          raw &&
          id === 'week' &&
          (!item.size || item.size === 'medium') &&
          (active ? !held : !!resized && resized !== id);
        const angle = index % 2 ? 0.65 : -0.65;
        return (
          <PreviewTile
            key={id}
            id={id}
            frame={f}
            rtl={rtl}
            raw={raw}
            lifted={held}
            following={held && !active.resize}
            animating={active !== undefined}
            reduce={reduce}
            wiggle={wiggle}
            angle={angle}
            rects={rects}
            motion={motion}
          >
            {rawHome || renderProgress ? (
              <View
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={{ flex: 1 }}
              >
                {rawHome ? (
                  <RawHomeTile
                    home={rawHome}
                    item={{
                      ...item,
                      size: held && hint?.size ? hint.size : item.size,
                    }}
                    data={data}
                    frame={f}
                  />
                ) : (
                  renderProgress?.(
                    {
                      ...item,
                      size: held && hint?.size ? hint.size : item.size,
                    },
                    f,
                  )
                )}
                {held || showSize || (!active && selected === id) ? (
                  <View
                    style={[
                      StyleSheet.absoluteFill,
                      s.highlight,
                      { borderRadius: radius.lg },
                    ]}
                  />
                ) : null}
              </View>
            ) : (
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
            )}
            {handle(index, false)}
            {id !== 'primary' && !quietWeek ? (
              <Pressable
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={t('home.hidden') + ' · ' + label(id)}
                style={[
                  s.minus,
                  raw && s.rawMinus,
                  !!renderProgress && { backgroundColor: colors.primary },
                  raw &&
                    id === 'week' &&
                    (!item.size || item.size === 'medium') && {
                      start: f.width - 32,
                      top: spacing.xs,
                    },
                ]}
                hitSlop={raw ? 8 : 6}
                onPress={() =>
                  change({
                    ...layout,
                    widgets: layout.widgets.map((w, i) =>
                      index === i ? { ...w, visible: false } : w,
                    ),
                  })
                }
              >
                <Icon
                  name="remove"
                  size={19}
                  color={raw ? colors.background : colors.textPrimary}
                />
              </Pressable>
            ) : null}
            {!quietWeek && sizes(index).length > 1 ? handle(index, true) : null}
            {showSize ? (
              <Text
                pointerEvents="none"
                maxFontSizeMultiplier={1}
                style={
                  raw
                    ? [
                        s.rawBadge,
                        size === 'icon' && {
                          top: spacing.lg,
                          bottom: undefined,
                          end: spacing.xxs,
                        },
                      ]
                    : s.badge
                }
              >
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
  raw,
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
  raw: boolean;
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
            ...(raw && following && !reduce ? [{ rotate: '-3deg' }] : []),
            lifted
              ? { scale: reduce || (raw && !following) ? 1 : 1.04 }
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
  rawMinus: {
    width: 28,
    height: 28,
    top: -8,
    start: -8,
    backgroundColor: c.textSecondary,
  },
  rawGrip: {
    width: 26,
    height: 26,
    borderWidth: 1.5,
    borderColor: c.primary,
    borderRadius: 8,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rawBadge: {
    ...typography.caption,
    fontWeight: '700',
    position: 'absolute',
    bottom: spacing.xxs,
    end: 32,
    color: c.background,
    backgroundColor: c.primary,
    paddingHorizontal: spacing.xxs,
    borderRadius: spacing.xxs,
  },
  destination: {
    position: 'absolute',
    borderRadius: radius.lg,
    borderStyle: 'dashed',
    borderWidth: 2,
    borderColor: c.primary,
    justifyContent: 'center',
    alignItems: 'center',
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
