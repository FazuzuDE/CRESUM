import { useEffect, type ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';
import type { WorkoutSession } from '@/lib/workout-model';
import { recentHistory } from '@/lib/workout-history';
import { useAppTheme } from './AppThemeProvider';
import { prefetchWorkoutCovers } from './WorkoutCover';
import {
  HomeLayoutContext,
  ProgressLayoutContext,
  useHomeLayout,
  useProgressLayout,
} from './useHomeLayout';

// Scope preferences to the current local-data tree, outside tab reselection
// keys. Restore and reset unmount this boundary, dropping both snapshots.
export function DashboardViewport({
  style,
  history,
  children,
}: {
  style: ViewProps['style'];
  history: readonly WorkoutSession[];
  children: ReactNode;
}) {
  const home = useHomeLayout();
  const progress = useProgressLayout();
  const raw = useAppTheme().palette === 'raw';
  useEffect(() => {
    if (!raw || !history.length) return;
    const warm = () => {
      prefetchWorkoutCovers(recentHistory(history).map((item) => item.coverId));
    };
    if (typeof requestIdleCallback === 'undefined') {
      const timer = setTimeout(warm, 250);
      return () => clearTimeout(timer);
    }
    const task = requestIdleCallback(warm);
    return () => cancelIdleCallback(task);
  }, [history, raw]);
  return (
    <HomeLayoutContext.Provider value={home}>
      <ProgressLayoutContext.Provider value={progress}>
        <View style={style}>{children}</View>
      </ProgressLayoutContext.Provider>
    </HomeLayoutContext.Provider>
  );
}
