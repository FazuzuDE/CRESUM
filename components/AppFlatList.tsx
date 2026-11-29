import { KeyboardControlsInset } from './KeyboardControlsContext';
import {
  createElement,
  isValidElement,
  useContext,
  useLayoutEffect,
  useRef,
  type ComponentType,
} from 'react';
import { FlatList, type FlatListProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '@/lib/theme';
import { useScrollReturn } from './useScrollReturn';
import { ScrollReturnButton } from './ScrollReturnButton';
import {
  BackSwipeScrollView,
  ContentScrollView,
  type SafeAreaScrollProps,
} from './ContentScrollView';
import { BackSwipeBoundary } from './BackSwipe';
import { DockSpace } from './DockSpace';

export function AppFlatList<T>({
  style,
  contentContainerStyle,
  onScroll,
  onScrollBeginDrag,
  onLayout,
  onContentSizeChange,
  ListFooterComponent,
  fixedHeader,
  safeAreaEdges = ['top'],
  dockAware = false,
  hideScrollReturn = false,
  ...props
}: FlatListProps<T> &
  SafeAreaScrollProps & { dockAware?: boolean; hideScrollReturn?: boolean }) {
  const dockSpace = useContext(DockSpace);
  const keyboardInset = useContext(KeyboardControlsInset);
  const bottomOverlay = dockAware ? dockSpace : 0;
  const ref = useRef<FlatList<T>>(null);
  const control = useScrollReturn(
    (offset, animated) => ref.current?.scrollToOffset({ offset, animated }),
    !props.getItemLayout,
  );
  const cancelEndJump = control.cancelEndJump;
  useLayoutEffect(() => {
    cancelEndJump();
  }, [cancelEndJump, props.data, hideScrollReturn, props.scrollEnabled]);
  return (
    <BackSwipeBoundary style={[{ flex: 1 }, style]}>
      <FlatList
        {...props}
        ref={ref}
        renderScrollComponent={
          fixedHeader
            ? (scrollProps) => (
                <ContentScrollView
                  {...scrollProps}
                  fixedHeader={fixedHeader}
                  safeAreaEdges={safeAreaEdges}
                  animateTabContent={dockAware}
                />
              )
            : (props.renderScrollComponent ??
              (props.horizontal || props.onRefresh
                ? undefined
                : (scrollProps) => <BackSwipeScrollView {...scrollProps} />))
        }
        contentInsetAdjustmentBehavior={
          props.contentInsetAdjustmentBehavior ?? 'never'
        }
        automaticallyAdjustContentInsets={
          props.automaticallyAdjustContentInsets ?? false
        }
        ListFooterComponent={
          <SafeAreaView edges={dockAware ? [] : ['bottom']}>
            {ListFooterComponent && !isValidElement(ListFooterComponent)
              ? createElement(ListFooterComponent as ComponentType)
              : ListFooterComponent}
          </SafeAreaView>
        }
        style={{ flex: 1 }}
        contentContainerStyle={[
          contentContainerStyle,
          {
            paddingBottom:
              spacing.xxxl +
              spacing.lg +
              Math.max(bottomOverlay, props.horizontal ? 0 : keyboardInset),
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
          control.cancelEndJump();
          control.reset();
          onScrollBeginDrag?.(event);
        }}
      />
      <ScrollReturnButton
        control={control}
        bottomOverlay={bottomOverlay}
        safeAreaBottom={!dockAware}
        disabled={
          hideScrollReturn || props.horizontal || props.scrollEnabled === false
        }
      />
    </BackSwipeBoundary>
  );
}
