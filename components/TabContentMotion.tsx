import {
  createContext,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  cancelAnimation,
  makeMutable,
  useAnimatedStyle,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandHeader, HeaderBackdropProvided } from './BrandHeader';
import { scheduleOnRN } from 'react-native-worklets';
import { useAppColors } from './AppThemeProvider';
import { useLayoutDirection } from './LayoutDirectionContext';
import { useReducedMotionPreference } from './useReducedMotionPreference';
import { dockTabs, type DockTab } from './Dock';

export type TabTransition = {
  id: number;
  from: DockTab;
  offset: number;
  progress: SharedValue<number>;
};

type Navigation = { active: DockTab; transition?: TabTransition };

export const TabContentLayout = createContext<{
  visible?: boolean;
  transition?: TabTransition;
  headerHeight?: number;
} | null>(null);

export function useTabNavigation(initial: DockTab) {
  const direction = useLayoutDirection();
  const reduced = useReducedMotionPreference();
  const [navigation, setNavigation] = useState<Navigation>({ active: initial });
  const current = useRef(navigation);
  const pending = useRef<DockTab | undefined>(undefined);
  const sequence = useRef(0);
  const preferences = useRef({ direction, reduced });
  const [headerHeight, setHeaderHeight] = useState<number>();

  useLayoutEffect(() => {
    preferences.current = { direction, reduced };
  }, [direction, reduced]);

  const select = useCallback((next: DockTab, animate = false) => {
    const { active, transition } = current.current;
    const { direction, reduced } = preferences.current;
    // Finish the visible handoff before starting the most recent dock request.
    if (animate && !reduced && transition) {
      pending.current = next === active ? undefined : next;
      return;
    }
    pending.current = undefined;
    if (next === active && !transition) return;

    const delta =
      dockTabs.findIndex(([id]) => id === next) -
      dockTabs.findIndex(([id]) => id === active);
    const state = {
      active: next,
      transition:
        animate && !reduced && delta !== 0
          ? {
              id: ++sequence.current,
              from: active,
              offset: Math.sign(delta) * (direction === 'rtl' ? -24 : 24),
              progress: makeMutable(0),
            }
          : undefined,
    };
    current.current = state;
    setNavigation(state);
  }, []);

  const press = (next: DockTab) => {
    // A second tap can arrive before a queued tab has been shown.
    if (next === (pending.current ?? current.current.active)) return true;
    select(next, true);
    return false;
  };

  const complete = useCallback(
    (id: number) => {
      if (current.current.transition?.id !== id) return;
      const { active } = current.current;
      const next = pending.current ?? active;
      current.current = { active };
      pending.current = undefined;
      if (next !== active) select(next, true);
      else setNavigation(current.current);
    },
    [select],
  );

  const { transition } = navigation;
  useLayoutEffect(() => {
    if (!transition) return;
    const { id, progress } = transition;
    if (reduced) {
      complete(id);
      return;
    }
    progress.set(
      withTiming(1, { duration: 230 }, (finished) => {
        'worklet';
        if (finished) scheduleOnRN(complete, id);
      }),
    );
    return () => cancelAnimation(progress);
  }, [complete, reduced, transition]);

  return { ...navigation, select, press, headerHeight, setHeaderHeight };
}

export function TabScene({
  name,
  active,
  transition,
  headerHeight,
  children,
}: Navigation & {
  name: DockTab;
  headerHeight?: number;
  children: ReactNode;
}) {
  const colors = useAppColors();
  const selected = name === active;
  const visible = selected || name === transition?.from;
  const entering = selected ? transition : undefined;
  const progress = entering?.progress;
  const { width } = useWindowDimensions();
  const travel = Math.sign(entering?.offset ?? 0) * width;
  const reveal = useAnimatedStyle(() => ({
    transform: [{ translateX: travel * (1 - (progress?.get() ?? 1)) }],
  }));
  // Counter the moving clip so the fixed header never slides with its edge.
  const fixed = useAnimatedStyle(() => ({
    transform: [{ translateX: -travel * (1 - (progress?.get() ?? 1)) }],
  }));
  return (
    <View
      testID={`tab-scene-${name}`}
      style={[
        styles.viewport,
        { zIndex: selected ? 1 : 0 },
        !visible && styles.hidden,
      ]}
      pointerEvents={selected ? 'auto' : 'none'}
      aria-hidden={!selected}
      accessibilityElementsHidden={!selected}
      importantForAccessibility={selected ? 'auto' : 'no-hide-descendants'}
    >
      <TabContentLayout.Provider
        value={{ transition: entering, headerHeight, visible }}
      >
        <Animated.View style={[styles.clip, reveal]}>
          <Animated.View
            style={[
              styles.surface,
              { backgroundColor: colors.background },
              fixed,
            ]}
          >
            {children}
          </Animated.View>
        </Animated.View>
      </TabContentLayout.Provider>
    </View>
  );
}

// A stable native safe-area layout provides one inset for all standard dock
// headers. The incoming scroll view's own layout can report an interim size.
export function TabHeaderMeasure({
  onHeight,
}: {
  onHeight: (height: number) => void;
}) {
  return (
    <SafeAreaView
      edges={['top']}
      style={styles.headerMeasure}
      pointerEvents="none"
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={({ nativeEvent }) => {
        if (nativeEvent.layout.height > 0) onHeight(nativeEvent.layout.height);
      }}
    >
      <HeaderBackdropProvided.Provider value>
        <BrandHeader />
      </HeaderBackdropProvided.Provider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  viewport: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  clip: { flex: 1, overflow: 'hidden' },
  surface: { flex: 1 },
  headerMeasure: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    opacity: 0,
  },
  hidden: {
    opacity: 0,
    ...Platform.select({
      web: { visibility: 'hidden' } as ViewStyle & { visibility: 'hidden' },
    }),
  },
});
