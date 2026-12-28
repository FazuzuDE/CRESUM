import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export function useReducedTransparency(enabled = true) {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    if (!enabled || Platform.OS !== 'ios') return;
    let active = true;
    let changed = false;
    void AccessibilityInfo.isReduceTransparencyEnabled()
      .then((value) => {
        if (active && !changed) setReduced(value);
      })
      .catch(() => {});
    const subscription = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      (value) => {
        changed = true;
        if (active) setReduced(value);
      },
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, [enabled]);
  return reduced;
}
