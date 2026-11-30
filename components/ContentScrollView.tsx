import {
  forwardRef,
  useContext,
  useState,
  type ComponentRef,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  type ScrollViewProps,
} from 'react-native';
import {
  GestureDetector,
  useNativeGesture,
  type PanGesture,
} from 'react-native-gesture-handler';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { BackSwipeBoundary, useBackSwipeGesture } from './BackSwipe';
import { BrandHeaderBackdrop, HeaderBackdropProvided } from './BrandHeader';

import { TabContentLayout, type TabTransition } from './TabContentMotion';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

export type SafeAreaScrollProps = {
  safeAreaEdges?: readonly Edge[];
  fixedHeader?: ReactNode;
  simultaneousVerticalPan?: PanGesture;
};

export const ContentScrollView = forwardRef<
  ComponentRef<typeof ScrollView>,
  ScrollViewProps &
    SafeAreaScrollProps & {
      animateTabContent?: boolean;
      sharedTabHeader?: boolean;
    }
>(function ContentScrollView(
  {
    bounces = false,
    animateTabContent = false,
    sharedTabHeader = false,
    children,
    contentContainerStyle,
    safeAreaEdges: requestedEdges,
    fixedHeader,
    simultaneousVerticalPan,
    contentInsetAdjustmentBehavior,
    automaticallyAdjustContentInsets,
    horizontal,
    scrollEnabled,
    onContentSizeChange,
    onLayout,
    ...props
  },
  ref,
) {
  const tabLayout = useContext(TabContentLayout);
  const [viewport, setViewport] = useState<number>();
  const [measuredHeader, setHeaderHeight] = useState<number>();
  const dockHeaderHeight = sharedTabHeader
    ? tabLayout?.headerHeight
    : undefined;
  const headerHeight = dockHeaderHeight ?? measuredHeader ?? 0;
  const [content, setContent] = useState<number>();
  const fits =
    viewport !== undefined && content !== undefined && content <= viewport + 1;
  const safeAreaEdges = fixedHeader
    ? requestedEdges?.filter((edge) => edge !== 'top')
    : requestedEdges;
  const insetContent = !!safeAreaEdges?.length;
  const wrapsContent = insetContent || Boolean(fixedHeader);
  const flexGrow = wrapsContent
    ? StyleSheet.flatten(contentContainerStyle)?.flexGrow
    : undefined;
  const canScroll = scrollEnabled !== false && !fits;
  const Scroll = horizontal ? ScrollView : BackSwipeScrollView;
  const scrollView = (
    <Scroll
      {...props}
      ref={ref}
      {...(!horizontal && { simultaneousVerticalPan })}
      contentInsetAdjustmentBehavior={
        contentInsetAdjustmentBehavior ??
        (insetContent || fixedHeader ? 'never' : undefined)
      }
      automaticallyAdjustContentInsets={
        automaticallyAdjustContentInsets ??
        (insetContent || fixedHeader ? false : undefined)
      }
      contentContainerStyle={
        wrapsContent
          ? { flexGrow, paddingTop: headerHeight }
          : contentContainerStyle
      }
      bounces={bounces}
      horizontal={horizontal}
      scrollEnabled={canScroll}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setViewport(horizontal ? width : height);
        onLayout?.(event);
      }}
      onContentSizeChange={(width, height) => {
        setContent(horizontal ? width : height);
        onContentSizeChange?.(width, height);
      }}
    >
      {wrapsContent ? (
        <SafeAreaView edges={safeAreaEdges ?? []} style={contentContainerStyle}>
          {children}
        </SafeAreaView>
      ) : (
        children
      )}
    </Scroll>
  );
  const scroll = horizontal ? (
    <HorizontalScrollGesture enabled={canScroll}>
      {scrollView}
    </HorizontalScrollGesture>
  ) : (
    scrollView
  );
  return fixedHeader ? (
    <BackSwipeBoundary
      style={animateTabContent && tabLayout ? s.clippedLayer : s.layer}
    >
      {animateTabContent && tabLayout ? (
        <SlidingTabContent transition={tabLayout.transition}>
          {scroll}
        </SlidingTabContent>
      ) : (
        scroll
      )}
      <SafeAreaView
        edges={requestedEdges?.filter((edge) => edge === 'top') ?? []}
        pointerEvents="box-none"
        style={s.overlay}
        testID="fixed-header-overlay"
        onLayout={({ nativeEvent }) => {
          const { height } = nativeEvent.layout;
          if (dockHeaderHeight === undefined && height > 0)
            setHeaderHeight(height);
        }}
      >
        <BrandHeaderBackdrop />
        <HeaderBackdropProvided.Provider value>
          <SafeAreaView
            edges={
              requestedEdges?.filter(
                (edge) => edge === 'left' || edge === 'right',
              ) ?? []
            }
            pointerEvents="box-none"
          >
            {fixedHeader}
          </SafeAreaView>
        </HeaderBackdropProvided.Provider>
      </SafeAreaView>
    </BackSwipeBoundary>
  ) : (
    scroll
  );
});

function SlidingTabContent({
  transition,
  children,
}: {
  transition: TabTransition | undefined;
  children: ReactNode;
}) {
  const progress = transition?.progress;
  const offset = transition?.offset ?? 0;
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: offset * (1 - (progress?.get() ?? 1)) }],
  }));
  return (
    <Animated.View testID="tab-content-motion" style={[s.layer, style]}>
      {children}
    </Animated.View>
  );
}

export const BackSwipeScrollView = forwardRef<
  ComponentRef<typeof ScrollView>,
  ScrollViewProps & { simultaneousVerticalPan?: PanGesture }
>(function BackSwipeScrollView({ simultaneousVerticalPan, ...props }, ref) {
  const back = useBackSwipeGesture();
  // Native scrolling coexists with these pans until their direction is clear.
  const simultaneous = [back, simultaneousVerticalPan].filter(
    (gesture): gesture is PanGesture => gesture !== undefined,
  );
  const scroll = useNativeGesture({
    enabled: simultaneous.length > 0 && props.scrollEnabled !== false,
    simultaneousWith: simultaneous,
    delaysChildPressedState: false,
  });
  const view = <ScrollView {...props} ref={ref} />;
  return Platform.OS === 'ios' || Platform.OS === 'android' ? (
    <GestureDetector gesture={scroll}>{view}</GestureDetector>
  ) : (
    view
  );
});

function HorizontalScrollGesture({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactElement;
}) {
  const back = useBackSwipeGesture();
  const nativeScroll = useNativeGesture({
    enabled: enabled && !!back,
    block: enabled ? back : undefined,
    disallowInterruption: true,
  });
  return back ? (
    <GestureDetector gesture={nativeScroll}>{children}</GestureDetector>
  ) : (
    children
  );
}

const s = StyleSheet.create({
  layer: { flex: 1 },
  clippedLayer: { flex: 1, overflow: 'hidden' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0 },
});
