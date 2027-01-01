import { Edge } from '@/components/LiquidFeedback';
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
} from 'react';
import {
  AppState,
  Platform,
  View,
  type AccessibilityValue,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReducedMotion } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  dragSample,
  rulerRelease,
  settlePosition,
  type Drag,
} from '@/lib/weight-ruler';
import { spacing, typography } from '@/lib/theme';
import { formatNumber } from '@/lib/i18n/format';
import { useLocalization } from './LocalizationProvider';
import { LocalizedText as Text } from './LayoutDirection';
import { createThemedStyles } from './AppThemeProvider';
import { useWheelClick } from './useWheelClick';

const Coast = createContext<((stop: (() => void) | null) => void) | null>(null);
const transparentToTouches = 'none' as const;

// Any new touch stops the old coast before a preset, range, or Save reads the draft.
export function RulerArea(props: ComponentProps<typeof SafeAreaView>) {
  const interrupt = useRef<(() => void) | null>(null);
  const register = useCallback((stop: (() => void) | null) => {
    interrupt.current = stop;
  }, []);
  return (
    <Coast.Provider value={register}>
      <SafeAreaView
        {...props}
        onStartShouldSetResponderCapture={() => {
          interrupt.current?.();
          return false;
        }}
      />
    </Coast.Provider>
  );
}

type Gesture = Drag & { origin: number; local: number };
export function WeightRuler({
  seconds = false,
  planCard = false,
  position,
  minimum,
  maximum,
  values,
  accessibilityValue,
  accessibilityLabel,
  onSet,
  onActive,
}: {
  seconds?: boolean;
  planCard?: boolean;
  position: number;
  minimum: number;
  maximum: number;
  values?: readonly string[];
  accessibilityValue: AccessibilityValue;
  accessibilityLabel?: string;
  onSet: (position: number) => void;
  onActive?: (active: boolean) => void;
}) {
  const s = useStyles(),
    { locale, t } = useLocalization();
  const reduced = useReducedMotion();
  const interrupt = useContext(Coast);
  const pitch = values ? 20 : 8;
  const width = useRef(0);
  const gesture = useRef<Gesture | null>(null);
  const frame = useRef<number | null>(null);
  const current = useRef(position);
  const latest = useRef({ onSet, onActive });
  const click = useWheelClick(true);
  const lastPulse = useRef(-Infinity);
  const [engaged, setEngaged] = useState(false);
  const [offset, setOffset] = useState(0);
  const stop = useCallback(() => {
    const moving = frame.current !== null || gesture.current !== null;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    gesture.current = null;
    interrupt?.(null);
    if (moving) {
      setEngaged(false);
      setOffset(0);
      latest.current.onActive?.(false);
    }
  }, [interrupt]);
  useLayoutEffect(() => {
    latest.current = { onSet, onActive };
    if (position !== current.current) {
      stop();
      current.current = position;
    }
  }, [position, onSet, onActive, stop]);
  useLayoutEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') stop();
    });
    return () => {
      subscription.remove();
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      interrupt?.(null);
    };
  }, [stop, interrupt]);

  const paint = (raw: number) => {
    const bounded = Math.min(maximum, Math.max(minimum, raw));
    const next = Math.round(bounded);
    setOffset((next - bounded) * pitch);
    if (next === current.current) return;
    current.current = next;
    latest.current.onSet(next);
    if (AppState.currentState !== 'active') return;
    click();
    const now = Date.now();
    if (now - lastPulse.current >= 34) {
      lastPulse.current = now;
      void Haptics.selectionAsync?.().catch(() => {});
    }
  };
  const settle = (from: number, to: number) => {
    if (reduced || Math.abs(from - to) < 0.01) {
      paint(to);
      stop();
      return;
    }
    const start = performance.now();
    const run = () => {
      const value = settlePosition(from, to, performance.now() - start);
      paint(value);
      if (value === to) stop();
      else frame.current = requestAnimationFrame(run);
    };
    gesture.current = null;
    interrupt?.(stop);
    frame.current = requestAnimationFrame(run);
  };

  // Slide a cached strip while its block and central label stay the same.
  const base = Math.round(position / 20) * 20;
  // The card already prints the selected value directly above the needle.
  const centerMark =
    values && position % (planCard ? 3 : 4) === 0 ? position : null;
  const marks = useMemo(() => {
    // Cards occupy at most half the 600pt sheet. Allow ten extra steps
    // either side of the visible strip for the rounded block origin.
    const span = planCard ? 20 : 50;
    return Array.from({ length: 2 * span + 1 }, (_, i) => {
      const index = base + i - span;
      if (index < minimum || index > maximum) return null;
      const major =
        index % (seconds ? 10 : planCard ? 3 : values ? 4 : 20) === 0;
      const [long, mid, short] = planCard ? [12, 8, 5] : [36, 22, 14];
      return (
        <View
          key={index}
          style={[
            s.division,
            planCard && s.cardDivision,
            { transform: [{ translateX: (index - base) * pitch }] },
          ]}
        >
          <View
            style={[
              s.tick,
              {
                height: major ? long : index % 2 === 0 ? mid : short,
              },
            ]}
          />
          {major && index !== centerMark ? (
            <Text
              style={[
                s.marker,
                planCard && s.cardMarker,
                planCard && (values?.[index]?.length ?? 0) > 3 && s.smallMarker,
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {values
                ? values[index]
                : formatNumber(locale, seconds ? index : index / 20)}
            </Text>
          ) : null}
        </View>
      );
    });
  }, [
    base,
    minimum,
    maximum,
    values,
    s,
    locale,
    pitch,
    planCard,
    centerMark,
    seconds,
  ]);
  return (
    <View
      style={[s.ruler, planCard && s.cardRuler]}
      onLayout={(e) => {
        width.current = e.nativeEvent.layout.width;
      }}
      onStartShouldSetResponder={() => true}
      onResponderGrant={({ nativeEvent: e }) => {
        stop();
        gesture.current = {
          origin: position,
          start: e.pageX,
          x: e.pageX,
          local: e.locationX,
          time: e.timestamp,
          moved: false,
          velocity: 0,
        };
        setEngaged(true);
        latest.current.onActive?.(true);
      }}
      onResponderMove={({ nativeEvent: e }) => {
        const g = gesture.current;
        if (!g) return;
        const sample = dragSample(g, e.pageX, e.timestamp);
        gesture.current = { ...g, ...sample };
        if (sample.moved) paint(g.origin + (g.start - e.pageX) / pitch);
      }}
      onResponderRelease={({ nativeEvent: e }) => {
        const g = gesture.current;
        if (!g) return;
        if (!g.moved && Math.abs(g.start - e.pageX) <= 3) {
          const dx = width.current ? g.local - width.current / 2 : 0;
          if (Math.abs(dx) >= pitch / 2)
            paint(Math.round(g.origin + dx / pitch));
          stop();
          return;
        }
        const { from, to } = rulerRelease(
          g,
          e.pageX,
          e.timestamp,
          g.origin,
          pitch,
          minimum,
          maximum,
          reduced,
        );
        paint(from);
        settle(from, to);
      }}
      onResponderTerminationRequest={() => false}
      onResponderTerminate={() => {
        const g = gesture.current;
        if (g && current.current !== g.origin) {
          current.current = g.origin;
          latest.current.onSet(g.origin);
        }
        stop();
      }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel ?? t('stack.ruler')}
      accessibilityValue={accessibilityValue}
      aria-valuemin={accessibilityValue.min}
      aria-valuemax={accessibilityValue.max}
      aria-valuenow={accessibilityValue.now}
      aria-valuetext={accessibilityValue.text}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent: e }) => {
        stop();
        paint(
          e.actionName === 'increment'
            ? Math.floor(position) + 1
            : Math.ceil(position) - 1,
        );
      }}
    >
      <View
        pointerEvents={transparentToTouches}
        style={[
          s.track,
          { transform: [{ translateX: (base - position) * pitch + offset }] },
        ]}
      >
        {marks}
      </View>
      <View
        pointerEvents={transparentToTouches}
        style={[
          s.needle,
          planCard && s.cardNeedle,
          { width: 15, backgroundColor: 'transparent' },
        ]}
      >
        <Edge radius={4} active={engaged} rest={false} />
      </View>
      <View
        pointerEvents={transparentToTouches}
        style={[s.needle, planCard && s.cardNeedle]}
      />
    </View>
  );
}
const useStyles = createThemedStyles((c) => ({
  track: { width: '100%', height: '100%', alignItems: 'center' },
  ruler: {
    height: 81,
    overflow: 'hidden',
    alignItems: 'center',
    ...(Platform.OS === 'web' ? {} : { direction: 'ltr' as const }),
  },
  division: {
    position: 'absolute',
    bottom: spacing.xs,
    width: 76,
    alignItems: 'center',
  },
  tick: { width: 2, backgroundColor: c.textSecondary },
  marker: {
    position: 'absolute',
    bottom: 40,
    width: 76,
    ...typography.footnote,
    color: c.textPrimary,
    textAlign: 'center',
  },
  cardRuler: { flex: 1, minHeight: 44 },
  cardDivision: { bottom: spacing.xxs },
  cardMarker: { bottom: 13, ...typography.caption, lineHeight: 14 },
  smallMarker: { fontSize: 10 },
  cardNeedle: { height: 16, bottom: 2 },
  needle: {
    position: 'absolute',
    bottom: spacing.xxs,
    width: 3,
    height: 44,
    backgroundColor: c.primary,
  },
}));
