import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useContext,
  useImperativeHandle,
  useEffect,
  useRef,
  type ComponentRef,
  type ReactElement,
} from 'react';
import {
  ScrollView,
  View,
  type ScrollViewProps,
  type ViewProps,
} from 'react-native';
import type { ProgressSectionPosition } from '@/lib/progress-scroll';
import { spacing } from '@/lib/theme';
import {
  ContentScrollView,
  type SafeAreaScrollProps,
} from './ContentScrollView';
import { BackSwipeBoundary } from './BackSwipe';
import { BrandHeader, type BrandBackAction } from './BrandHeader';
import { DockSpace } from './DockSpace';
import { TabContentLayout } from './TabContentMotion';
import { useAppTheme, useAppColors } from './AppThemeProvider';
import { GlassCard } from './GlassCard';
import { useScrollReturn } from './useScrollReturn';
import {
  FLOATING_GLASS_BUTTON_SIZE,
  ScrollReturnButton,
} from './ScrollReturnButton';

// Keep the native ref and event callbacks usable by workout drag/edge scrolling.
export const AppScrollView = forwardRef<
  ComponentRef<typeof ScrollView>,
  ScrollViewProps &
    SafeAreaScrollProps & {
      sectionPositions?: ProgressSectionPosition[];
      dockAware?: boolean;
      // Pass null to reserve only the jump control on an active workout.
      workoutFooter?: ReactElement | null;
      focusMode?: boolean;
      hideScrollReturn?: boolean;
      branded?: boolean;
      back?: BrandBackAction;
    }
>(function AppScrollView(
  {
    children,
    dockAware = false,
    workoutFooter,
    focusMode = false,
    hideScrollReturn = false,
    branded = false,
    back,
    fixedHeader,
    safeAreaEdges = dockAware ? ['top'] : ['top', 'bottom'],
    style,
    contentContainerStyle,
    onScroll,
    onScrollBeginDrag,
    onLayout,
    onContentSizeChange,
    sectionPositions,
    ...props
  },
  forwardedRef,
) {
  // Mount the native glass with a visible backdrop, even on preloaded tabs.
  const tab = useContext(TabContentLayout);
  const { palette } = useAppTheme();
  const colors = useAppColors();
  const raw = palette === 'raw';
  const showBrand = branded && (!raw || !!back);
  const dockSpace = useContext(DockSpace);
  const bottomOverlay = dockAware ? dockSpace : 0;
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  useImperativeHandle(forwardedRef, () => ref.current!, []);
  const control = useScrollReturn((y, animated) =>
    ref.current?.scrollTo({ y, animated }),
  );
  const items = Children.toArray(children);
  const register = control.register;
  useEffect(() => {
    for (const section of sectionPositions ?? [])
      register(section.id, section.y);
  }, [sectionPositions, register]);
  control.retain([
    ...(sectionPositions ?? []).map((section) => section.id),
    ...items.map((child, i) =>
      isValidElement(child) ? String(child.key ?? i) : String(i),
    ),
  ]);
  const separateActions = focusMode
    ? !!workoutFooter
    : workoutFooter !== undefined;
  const jump =
    focusMode || hideScrollReturn ? null : (
      <ScrollReturnButton
        control={control}
        inline={separateActions}
        bottomOverlay={bottomOverlay}
        safeAreaBottom={safeAreaEdges.includes('bottom')}
        disabled={
          (dockAware && tab?.visible === false) ||
          props.horizontal ||
          props.scrollEnabled === false
        }
      />
    );
  return (
    <BackSwipeBoundary style={[{ flex: 1 }, style]}>
      <ContentScrollView
        {...props}
        ref={ref}
        safeAreaEdges={safeAreaEdges}
        animateTabContent={dockAware}
        sharedTabHeader={dockAware && showBrand && !back}
        fixedHeader={showBrand ? <BrandHeader back={back} /> : fixedHeader}
        style={{ flex: 1 }}
        contentContainerStyle={[
          contentContainerStyle,
          {
            paddingBottom:
              separateActions || focusMode
                ? spacing.sm
                : spacing.xxxl + spacing.lg + bottomOverlay,
          },
        ]}
        scrollEventThrottle={props.scrollEventThrottle ?? 16}
        onLayout={(event) => {
          control.setViewport(event.nativeEvent.layout.height);
          onLayout?.(event);
        }}
        onContentSizeChange={(width, height) => {
          control.setContent(height);
          onContentSizeChange?.(width, height);
        }}
        onScroll={(event) => {
          control.onScroll(event);
          onScroll?.(event);
        }}
        onScrollBeginDrag={(event) => {
          control.reset();
          onScrollBeginDrag?.(event);
        }}
      >
        {items.map((child, i) => {
          if (
            !isValidElement(child) ||
            (child.type !== View && child.type !== GlassCard)
          )
            return child;
          const element = child as ReactElement<ViewProps>;
          return cloneElement(element, {
            onLayout: (event) => {
              control.register(
                String(child.key ?? i),
                event.nativeEvent.layout.y,
              );
              element.props.onLayout?.(event);
            },
          });
        })}
      </ContentScrollView>
      {separateActions ? (
        <View
          style={{
            marginBottom: bottomOverlay,
            // Hiding the jump button during a drag must not resize the viewport.
            minHeight:
              !focusMode && control.visible
                ? FLOATING_GLASS_BUTTON_SIZE + 2 * spacing.xs
                : undefined,
            width: '100%',
            maxWidth: 600,
            alignSelf: 'center',
            paddingHorizontal: focusMode ? spacing.lg : spacing.md,
            paddingTop: focusMode ? spacing.sm : spacing.xs,
            paddingBottom: focusMode ? spacing.lg : spacing.xs,
            borderTopWidth: focusMode ? 1 : 0,
            borderTopColor: colors.separator,
            flexDirection: 'row',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: spacing.sm,
          }}
        >
          {workoutFooter ? (
            <View style={{ flex: 1, minWidth: 0 }}>{workoutFooter}</View>
          ) : null}
          {jump}
        </View>
      ) : (
        jump
      )}
    </BackSwipeBoundary>
  );
});
