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
) {
  const reducedMotion = useRef(false);
  const positions = useRef<Record<string, ProgressSectionPosition>>({});
  const offset = useRef(0);
  const armed = useRef(false);
  const [atTop, setAtTop] = useState(true);
  const [viewport, setViewport] = useState(0);
  const [content, setContent] = useState(0);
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
  const register = useCallback(
    (id: string, y: number) => {
      if (positions.current[id]?.y === y) return;
      positions.current[id] = { id, label: id, y };
      reset();
    },
    [reset],
  );
  return {
    visible: atTop ? viewport > 0 && content > viewport + 1 : true,
    atTop,
    setViewport,
    setContent,
    toTop,
    reset,
    register,
    retain(ids: string[]) {
      for (const id of Object.keys(positions.current))
        if (!ids.includes(id)) delete positions.current[id];
    },
    onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
      offset.current = Math.max(0, event.nativeEvent.contentOffset.y);
      const top = offset.current <= 1;
      setAtTop(top);
      if (top && armed.current) reset();
    },
    jump() {
      if (offset.current <= 1) {
        const target = Math.min(viewport, content - viewport);
        if (target > 1) scrollTo(target, !reducedMotion.current);
        return;
      }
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
