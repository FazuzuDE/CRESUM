import {
  newestFirstHistory,
  recentHistory,
  recentHistoryCount,
} from './workout-history';
import { localCalendarDay, workoutCompletionDay } from './workout-time';
import type { WorkoutSession } from './workout-model';

export type HistoryFilter = {
  mode: 'count' | 'range';
  count: number;
  from: number;
  to: number;
};
export const localDay = (time: number): number => {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};
export const defaultHistoryFilter = (now: number): HistoryFilter => {
  const from = new Date(localDay(now));
  from.setDate(from.getDate() - 6);
  return {
    mode: 'count',
    count: recentHistoryCount,
    from: from.getTime(),
    to: localDay(now),
  };
};
export const validHistoryRange = (filter: HistoryFilter): boolean =>
  Number.isFinite(filter.from) &&
  Number.isFinite(filter.to) &&
  localDay(filter.from) <= localDay(filter.to);
export const filterHistory = (
  history: readonly WorkoutSession[],
  filter: HistoryFilter,
): WorkoutSession[] => {
  if (filter.mode === 'count' && filter.count === recentHistoryCount)
    return recentHistory(history);
  const ordered = newestFirstHistory(history);
  if (filter.mode === 'count')
    return filter.count === 0
      ? ordered
      : ordered.slice(0, Math.max(1, Math.floor(filter.count)));
  if (!validHistoryRange(filter)) return [];
  const from = localCalendarDay(filter.from);
  const to = localCalendarDay(filter.to);
  return ordered.filter((workout) => {
    const day = workoutCompletionDay(workout);
    return day >= from && day <= to;
  });
};
export const historyFilterLabel = (filter: HistoryFilter): string =>
  filter.mode === 'count'
    ? filter.count === 0
      ? 'All workouts'
      : `Last ${filter.count} workouts`
    : `${new Date(filter.from).toLocaleDateString()} – ${new Date(filter.to).toLocaleDateString()}`;
