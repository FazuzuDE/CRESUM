import { Edge } from '@/components/LiquidFeedback';
import { createThemedStyles } from '@/components/AppThemeProvider';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useReducer,
  useState,
  useMemo,
  useCallback,
} from 'react';
import type { ComponentRef, ComponentType } from 'react';
import {
  Animated,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewProps,
  View,
  useWindowDimensions,
  type ViewProps,
} from 'react-native';
import { requireNativeView, requireOptionalNativeModule } from 'expo';
import * as Haptics from 'expo-haptics';
import { radius, spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
import { entryCard } from './RawEntryCard';
import { useRawFace } from './RawPerformance';
import { useWheelClick } from './useWheelClick';

type Props = {
  subtitles?: readonly string[];
  planCard?: boolean;
  flexible?: boolean;
  emphasized?: boolean;
  inline?: boolean;
  cyclic?: boolean;
  audible?: boolean;
  commitOnSettle?: boolean;
  onSettled?: () => void;
  columns: string[][];
  columnFlexes?: readonly number[];
  selected: number[];
  labels: string[];
  onChange: (component: number, row: number) => void;
  onInteractionChange?: (active: boolean) => void;
};
type NativeProps = Omit<
  Props,
  | 'onChange'
  | 'onInteractionChange'
  | 'cyclic'
  | 'audible'
  | 'planCard'
  | 'inline'
  | 'emphasized'
  | 'columnFlexes'
  | 'commitOnSettle'
  | 'onSettled'
> &
  ViewProps & {
    selectionRevision: number;
    wheelRowHeight: number;
    onInteraction: (event: { nativeEvent: { active: boolean } }) => void;
    onSelect: (event: {
      nativeEvent: { component: number; row: number };
    }) => void;
  };
// Expo Go/web do not contain our local UIKit module. Never require a missing view.
const NativePicker: ComponentType<NativeProps> | null =
  Platform.OS === 'ios' && requireOptionalNativeModule('CresumPicker')
    ? requireNativeView<NativeProps>('CresumPicker')
    : null;

/** All app wheels share this seam: native Apple wheels on iOS, accessible fallback elsewhere. */
export function AppPicker({
  columns,
  subtitles,
  columnFlexes,
  selected,
  labels,
  onChange,
  onInteractionChange,
  planCard = false,
  flexible = false,
  emphasized = false,
  inline = false,
  cyclic = false,
  audible = false,
  commitOnSettle = false,
  onSettled,
}: Props) {
  const s = useStyles();
  const [moving, setMoving] = useState(false);
  const interaction = useCallback(
    (active: boolean) => {
      setMoving(active);
      onInteractionChange?.(active);
    },
    [onInteractionChange],
  );
  const [revision, refreshSelection] = useReducer((n: number) => n + 1, 0);
  const [available, setAvailable] = useState<number | null>(null);
  const changed = (component: number, row: number) => {
    onChange(component, row);
    refreshSelection();
  };
  const { fontScale } = useWindowDimensions();
  const height = subtitles
    ? Math.max(64, Math.ceil(48 * fontScale + 12))
    : planCard
      ? 44
      : Math.max(
          44,
          Math.ceil(
            (emphasized ? typography.statistic : typography.title2).lineHeight *
              fontScale +
              spacing.sm,
          ),
        );
  const rowsHeight = height * (emphasized ? 3 : 5);
  const viewport = flexible
    ? Math.max(height, available ?? rowsHeight)
    : rowsHeight;
  const geometry = flexible
    ? { flex: 1, minHeight: height, maxHeight: rowsHeight }
    : { height: rowsHeight };
  return (
    <View
      testID="picker-viewport"
      style={[s.columns, geometry]}
      onLayout={({ nativeEvent }) => setAvailable(nativeEvent.layout.height)}
    >
      {NativePicker &&
      !subtitles &&
      !cyclic &&
      !emphasized &&
      !commitOnSettle ? (
        <NativePicker
          columns={columns}
          selected={selected}
          labels={labels}
          selectionRevision={revision}
          wheelRowHeight={height}
          onInteraction={({ nativeEvent }) => interaction(nativeEvent.active)}
          style={s.nativePicker}
          onSelect={({ nativeEvent }) =>
            changed(nativeEvent.component, nativeEvent.row)
          }
        />
      ) : (
        columns.map((options, component) => (
          <WheelColumn
            key={component}
            options={options}
            subtitles={subtitles}
            columnFlex={columnFlexes?.[component]}
            inline={inline && !cyclic}
            cyclic={cyclic}
            planCard={planCard}
            emphasized={emphasized}
            audible={audible}
            selected={selected[component] ?? 0}
            label={labels[component]}
            height={height}
            viewport={viewport}
            revision={revision}
            onInteractionChange={interaction}
            commitOnSettle={commitOnSettle}
            onSettled={onSettled}
            onChange={(row) => changed(component, row)}
          />
        ))
      )}
      <View
        testID="wheel-selection-lines"
        pointerEvents="none"
        style={[
          s.selectionLines,
          subtitles && s.lens,
          emphasized && s.accentLines,
          planCard && s.cardLines,
          { height, marginTop: -height / 2 },
        ]}
      >
        {!subtitles ? <Edge radius={6} band active={moving} /> : null}
      </View>
    </View>
  );
}
function WheelColumn({
  options,
  subtitles,
  columnFlex,
  inline,
  planCard,
  emphasized,
  cyclic,
  audible,
  selected,
  label,
  height,
  viewport,
  revision,
  onChange,
  onInteractionChange,
  commitOnSettle,
  onSettled,
}: {
  options: string[];
  subtitles?: readonly string[];
  columnFlex?: number;
  planCard: boolean;
  inline: boolean;
  emphasized: boolean;
  cyclic: boolean;
  audible: boolean;
  selected: number;
  label: string;
  height: number;
  viewport: number;
  revision: number;
  onChange: (row: number) => void;
  onInteractionChange?: (active: boolean) => void;
  commitOnSettle: boolean;
  onSettled?: () => void;
}) {
  const s = useStyles();
  const { t } = useLocalization();
  const face = useRawFace(planCard);
  // Keep a large virtualized runway in both directions, then silently move back
  // to its middle when scrolling stops. Only logical option indices escape.
  const looping = cyclic && options.length > 1;
  const deferSelection = looping || commitOnSettle;
  const click = useWheelClick(cyclic && audible);
  const origin = looping ? options.length * 100 : 0;
  const rows = useMemo(
    () =>
      looping
        ? Array.from(
            { length: options.length * 201 },
            (_, i) => options[i % options.length],
          )
        : options,
    [options, looping],
  );
  const list = useRef<FlatList<string>>(null);
  const inlineScroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [initialOffset] = useState(() => ({ x: 0, y: selected * height }));
  const scrollToRow = useCallback(
    (row: number, animated: boolean) => {
      if (inline)
        inlineScroll.current?.scrollTo({ x: 0, y: row * height, animated });
      else list.current?.scrollToOffset({ offset: row * height, animated });
    },
    [height, inline],
  );
  const physical = useRef(origin + selected);
  // React Native Web ignores ScrollView's initial contentOffset. A full
  // three-row viewport may never resize, so align the Raw wheel before paint.
  useLayoutEffect(() => {
    if (Platform.OS === 'web' && inline && emphasized)
      scrollToRow(physical.current, false);
  }, [inline, emphasized, scrollToRow]);
  const [scrollOffset] = useState(
    () => new Animated.Value((origin + selected) * height),
  );
  const last = useRef(selected);
  const dragging = useRef(false);
  const momentum = useRef(false);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const released = useRef(false);
  const signature = JSON.stringify([height, viewport, looping, options]);
  const geometry = useRef(signature);
  const padding = Math.max(0, (viewport - height) / 2);
  const clearSettle = () => {
    if (settleTimer.current !== null) clearTimeout(settleTimer.current);
    settleTimer.current = null;
  };
  useEffect(
    () => () => {
      if (settleTimer.current !== null) clearTimeout(settleTimer.current);
    },
    [],
  );
  useEffect(() => {
    if (last.current !== selected || geometry.current !== signature) {
      geometry.current = signature;
      momentum.current = false;
      released.current = false;
      last.current = selected;
      dragging.current = false;
      clearSettle();
      physical.current = origin + selected;
      scrollOffset.setValue(physical.current * height);
      scrollToRow(physical.current, false);
      onInteractionChange?.(false);
    }
  }, [
    selected,
    height,
    signature,
    origin,
    revision,
    scrollOffset,
    scrollToRow,
    onInteractionChange,
  ]);
  const recenter = () => {
    if (!looping) return;
    physical.current = origin + last.current;
    scrollOffset.setValue(physical.current * height);
    scrollToRow(physical.current, false);
  };
  const choose = (row: number, haptic = true) => {
    if (!options.length) return;
    physical.current = Math.max(0, Math.min(rows.length - 1, row));
    const next = looping ? physical.current % options.length : physical.current;
    if (next === last.current) return;
    last.current = next;
    // No feedback on mount or prop synchronization; unsupported/muted feedback is harmless.
    if (haptic) void Haptics.selectionAsync?.().catch(() => {});
    onChange(next);
  };
  const track = (offset: number) => {
    const row = Math.max(
      0,
      Math.min(rows.length - 1, Math.round(offset / height)),
    );
    if (row !== physical.current) {
      click();
      void Haptics.selectionAsync?.().catch(() => {});
    }
    physical.current = row;
  };
  const finish = () => {
    clearSettle();
    const userMotion = dragging.current || momentum.current;
    dragging.current = false;
    momentum.current = false;
    released.current = false;
    if (userMotion) choose(physical.current, false);
    recenter();
    onInteractionChange?.(false);
    if (userMotion) onSettled?.();
  };
  const waitForIdle = () => {
    clearSettle();
    // Some platforms omit momentum callbacks. Every coast event extends the
    // idle fallback; release alone must never interrupt a moving native wheel.
    settleTimer.current = setTimeout(finish, 200);
  };
  const scroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollOffset } } }],
    // Animated.event only registers this deferred listener (AnimatedEvent.js);
    // it never invokes the callback or reads these refs during render.
    // eslint-disable-next-line react-hooks/refs
    {
      useNativeDriver: Platform.OS !== 'web',
      listener: (event: { nativeEvent: { contentOffset: { y: number } } }) => {
        const offset = event.nativeEvent.contentOffset.y;
        if (deferSelection) {
          if (dragging.current || momentum.current) {
            track(offset);
            if (released.current) waitForIdle();
          }
        } else if (dragging.current) choose(Math.round(offset / height));
      },
    },
  );
  const spoken = [options[selected], subtitles?.[selected]]
    .filter(Boolean)
    .join(' · ');
  const wheelProps: ScrollViewProps = {
    accessible: true,
    accessibilityRole: 'adjustable',
    accessibilityLabel: label,
    accessibilityHint: t('picker.hint'),
    accessibilityValue: {
      min: 0,
      max: Math.max(0, options.length - 1),
      now: selected,
      text: spoken,
    },
    ...(commitOnSettle
      ? {
          'aria-valuemin': 0,
          'aria-valuemax': Math.max(0, options.length - 1),
          'aria-valuenow': selected,
          'aria-valuetext': spoken,
        }
      : {}),
    accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
    onAccessibilityAction: ({ nativeEvent }) => {
      if (
        nativeEvent.actionName !== 'increment' &&
        nativeEvent.actionName !== 'decrement'
      )
        return;
      clearSettle();
      dragging.current = false;
      momentum.current = false;
      if (options.length > 1) click();
      choose(
        physical.current + (nativeEvent.actionName === 'increment' ? 1 : -1),
      );
      recenter();
      scrollOffset.setValue(physical.current * height);
      scrollToRow(physical.current, false);
      onInteractionChange?.(false);
      onSettled?.();
    },
    contentContainerStyle: { paddingVertical: padding },
    snapToInterval: height,
    decelerationRate: looping ? 'normal' : 'fast',
    showsVerticalScrollIndicator: false,
    scrollEventThrottle: 16,
    onScrollBeginDrag: () => {
      clearSettle();
      onInteractionChange?.(true);
      dragging.current = true;
      momentum.current = true;
      released.current = false;
    },
    onScroll: scroll,
    onScrollEndDrag: ({ nativeEvent }) => {
      if (deferSelection) {
        track(nativeEvent.contentOffset.y);
        dragging.current = false;
        released.current = true;
        waitForIdle();
      } else {
        if (dragging.current)
          choose(Math.round(nativeEvent.contentOffset.y / height));
        dragging.current = false;
        onInteractionChange?.(false);
      }
    },
    onMomentumScrollBegin: () => {
      clearSettle();
      if (momentum.current) onInteractionChange?.(true);
      if (deferSelection && momentum.current) waitForIdle();
      else if (!deferSelection) dragging.current = momentum.current;
    },
    onMomentumScrollEnd: ({ nativeEvent }) => {
      if (deferSelection) {
        if (dragging.current || momentum.current)
          track(nativeEvent.contentOffset.y);
        finish();
      } else {
        clearSettle();
        if (dragging.current)
          choose(Math.round(nativeEvent.contentOffset.y / height));
        dragging.current = false;
        momentum.current = false;
        onInteractionChange?.(false);
      }
    },
  };
  const renderRow = ({ item, index }: { item: string; index: number }) => {
    const inputRange = [-2.5, -1, 0, 1, 2.5].map(
      (distance) => (index + distance) * height,
    );
    const tilt = scrollOffset.interpolate({
      inputRange,
      outputRange: [58, 22, 0, -22, -58].map((angle) => `${angle}deg`),
      extrapolate: 'clamp',
    });
    // Keep 44pt snap intervals. Bring only the painted neighboring
    // numbers toward the center so the short V11 card shows both in full.
    const inset = planCard
      ? scrollOffset.interpolate({
          inputRange,
          outputRange: [-12, -12, 0, 12, 12],
          extrapolate: 'clamp',
        })
      : 0;
    const opacity = scrollOffset.interpolate({
      inputRange,
      outputRange: [0.14, 0.58, 1, 0.58, 0.14],
      extrapolate: 'clamp',
    });
    return (
      <Pressable
        key={index}
        accessible={false}
        style={[s.row, { height }]}
        onPress={() => {
          clearSettle();
          dragging.current = false;
          momentum.current = false;
          if (index % options.length !== last.current) click();
          choose(index);
          scrollToRow(index, true);
          onInteractionChange?.(false);
          onSettled?.();
        }}
      >
        {subtitles ? (
          <Animated.View
            style={[
              s.branch,
              { opacity, transform: [{ perspective: 480 }, { rotateX: tilt }] },
            ]}
          >
            <Animated.Text
              numberOfLines={1}
              style={[
                s.text,
                index % options.length === selected && s.highlight,
              ]}
            >
              {item}
            </Animated.Text>
            {subtitles[index % options.length] ? (
              <Animated.Text style={s.subtitle} numberOfLines={1}>
                {subtitles[index % options.length]}
              </Animated.Text>
            ) : null}
          </Animated.View>
        ) : (
          <Animated.Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={[
              s.text,
              emphasized && index % options.length === selected && s.emphasized,
              planCard &&
                (index % options.length === selected
                  ? [entryCard.number, face, s.cardNumber]
                  : s.neighbor),
              {
                opacity,
                transform: [
                  { translateY: inset },
                  { perspective: 480 },
                  { rotateX: tilt },
                ],
              },
            ]}
          >
            {item}
          </Animated.Text>
        )}
      </Pressable>
    );
  };
  return (
    <View
      style={[
        { flex: 1, height: viewport },
        columnFlex !== undefined && { flex: columnFlex, minWidth: 0 },
      ]}
    >
      {inline ? (
        // The bounded inline wheel keeps its own scrolling inside the form.
        <Animated.ScrollView
          {...wheelProps}
          ref={inlineScroll}
          nestedScrollEnabled
          automaticallyAdjustContentInsets={false}
          keyboardShouldPersistTaps="handled"
          contentOffset={initialOffset}
        >
          {rows.map((item, index) => renderRow({ item, index }))}
        </Animated.ScrollView>
      ) : (
        <Animated.FlatList
          {...wheelProps}
          ref={list}
          data={rows}
          initialScrollIndex={origin + selected}
          getItemLayout={(_, index) => ({
            length: height,
            offset: index * height,
            index,
          })}
          keyExtractor={(_, index) => String(index)}
          renderItem={renderRow}
        />
      )}
    </View>
  );
}
const useStyles = createThemedStyles((colors) => ({
  columns: {
    direction: 'ltr',
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  nativePicker: { flex: 1, alignSelf: 'stretch' },
  cardNumber: { color: colors.textPrimary },
  neighbor: { ...typography.subheadline },
  lens: {
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderRadius: radius.md,
    backgroundColor: 'rgba(128,128,128,0.17)',
  },
  subtitle: {
    ...typography.footnote,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  branch: { alignItems: 'center', width: '100%' },
  highlight: { color: colors.primary, fontWeight: '700' },
  cardLines: {
    borderColor: colors.separator,
    left: spacing.xs,
    right: spacing.xs,
  },
  accentLines: { borderColor: colors.primary },
  emphasized: { ...typography.statistic, color: colors.primary },
  selectionLines: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.wheelSelectionSeparator,
  },
  row: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxs,
  },
  text: {
    ...typography.title2,
    fontWeight: '400',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
}));
