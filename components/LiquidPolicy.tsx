import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import { useReducedMotionPreference } from './useReducedMotionPreference';
import { useReducedTransparency } from './useReducedTransparency';

const Policy = createContext({ still: true, solid: true });
export function useLiquidPolicy() {
  return useContext(Policy);
}

// Subscribe once for the tree, including portals. Default to opaque on iOS
// until AccessibilityInfo resolves. The web preference can change live.
export function LiquidPolicy({ children }: { children: ReactNode }) {
  const still = useReducedMotionPreference();
  const ios = useReducedTransparency();
  const [web, setWeb] = useState(false);
  useEffect(() => {
    if (
      Platform.OS !== 'web' ||
      typeof window === 'undefined' ||
      !window.matchMedia
    )
      return;
    const media = window.matchMedia('(prefers-reduced-transparency: reduce)');
    const sync = () => setWeb(media.matches);
    sync();
    media.addEventListener?.('change', sync);
    return () => media.removeEventListener?.('change', sync);
  }, []);
  const solid = Platform.OS === 'ios' ? ios : web;
  const value = useMemo(() => ({ still, solid }), [solid, still]);
  return <Policy.Provider value={value}>{children}</Policy.Provider>;
}
