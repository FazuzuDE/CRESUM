import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import {
  progressScrollTarget,
  type ProgressSectionPosition,
} from '@/lib/progress-scroll';

export function useScrollReturn(
  scrollTo: (y: number, animated: boolean) => void,
  followMeasuredEnd = false,
) {
  const reducedMotion = useRef(false);
  const positions = useRef<Record<string, ProgressSectionPosition>>({});
  const offset = useRef(0);
  const armed = useRef(false);
  const [atTop, setAtTop] = useState(true);
  const [viewport, setViewport] = useState(0);
  const [content, setContentHeight] = useState(0);
  const endJump = useRef<number | null>(null);
  const endIdle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cancelEndJump = useCallback(() => {
    endJump.current = null;
    clearTimeout(endIdle.current);
  }, []);
  useEffect(() => cancelEndJump, [cancelEndJump]);

  function jumpToMeasuredEnd(target: number, animated: boolean) {
    // Without fixed row sizes, FlatList exposes more content as the tail mounts.
    endJump.current = target;
    clearTimeout(endIdle.current);
    endIdle.current = setTimeout(cancelEndJump, 2000);
    scrollTo(target, animated);
  }
  const [toTop, setToTop] = useState(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (mounted) reducedMotion.current = value;
      })
      .catch(() => {});
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (value) => {
        reducedMotion.current = value;
      },
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);
  const reset = useCallback(() => {
    armed.current = false;
    setToTop(false);
  }, []);
  const visible = viewport > 0 && content > viewport + 1;
  function resetFittingPage() {
    offset.current = 0;
    setAtTop(true);
    reset();
    cancelEndJump();
  }
  const register = useCallback(
    (id: string, y: number) => {
      if (positions.current[id]?.y === y) return;
      positions.current[id] = { id, label: id, y };
      reset();
    },
    [reset],
  );
  return {
    visible,
    atTop,
    setViewport(height: number) {
      setViewport(height);
      if (height <= 0 || content <= height + 1) resetFittingPage();
    },
    setContent(height: number) {
      setContentHeight(height);
      const target = height - viewport;
      if (target <= 1) {
        resetFittingPage();
        return;
      }
      if (
        endJump.current !== null &&
        target > 1 &&
        target !== endJump.current
      ) {
        // Do not restart a smooth animation on every newly rendered batch.
        jumpToMeasuredEnd(target, false);
      }
    },
    cancelEndJump,
    toTop,
    reset,
    register,
    retain(ids: string[]) {
      for (const id of Object.keys(positions.current))
        if (!ids.includes(id)) delete positions.current[id];
    },
    onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
      if (!visible) return;
      offset.current = Math.max(0, event.nativeEvent.contentOffset.y);
      const top = offset.current <= 1;
      setAtTop(top);
      if (top && armed.current) reset();
    },
    jump() {
      if (!visible) return;
      if (offset.current <= 1) {
        const target = content - viewport;
        if (target > 1) {
          if (followMeasuredEnd && viewport > 0) {
            jumpToMeasuredEnd(target, !reducedMotion.current);
          } else if (viewport > 0) scrollTo(target, !reducedMotion.current);
        }
        return;
      }
      cancelEndJump();
      const target = progressScrollTarget(
        offset.current,
        Object.values(positions.current),
        armed.current,
      );
      armed.current = true;
      setToTop(true);
      // Native scrolling provides platform easing and stops when the user drags.
      scrollTo(target.y, !reducedMotion.current);
    },
  };
}
export type ScrollReturn = ReturnType<typeof useScrollReturn>;
