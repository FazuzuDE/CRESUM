import { filterProgressWorkouts } from './progress-periods';
import {
  projectProgressAnalytics,
  stableExerciseIdentity,
} from './progress-analytics';
import { completedSetMetrics, completedSetTimestamp } from './workout-metrics';
import { workoutCompletionDay } from './workout-time';
import { isWorkoutFragment } from './workout-fragment-id';
import type { WorkoutSession } from './workout-model';

export function groupWrappedHistory(
  history: readonly WorkoutSession[],
  now: number,
) {
  const years = new Map<number, WorkoutSession[]>();
  for (const session of filterProgressWorkouts(history, 'ALL', now)) {
    if (isWorkoutFragment(session.id)) continue;
    const year = Number(workoutCompletionDay(session).split('-', 1)[0]);
    const sessions = years.get(year) ?? [];
    sessions.push(session);
    years.set(year, sessions);
  }
  return years;
}

export function summarizeWrappedYear(sessions: readonly WorkoutSession[]) {
  const { totalVolume, estimatedOneRepMaxRecords } =
    projectProgressAnalytics(sessions);
  const exercises = new Map<
    string,
    { libraryId: string; name: string; count: number }
  >();
  let totalDuration = 0;
  let hasVolume = false;
  for (const session of sessions) {
    const finishedAt = session.finishedAt!;
    totalDuration += finishedAt - session.startedAt;
    const logged = new Set<string>();
    for (const exercise of session.exercises) {
      hasVolume ||= exercise.sets.some(
        (set) => completedSetMetrics(set) !== undefined,
      );
      if (
        !exercise.sets.some((set) => {
          const at = completedSetTimestamp(set, finishedAt);
          return (
            at !== undefined && at >= session.startedAt && at <= finishedAt
          );
        })
      )
        continue;
      const { identityKey, exerciseId } = stableExerciseIdentity(
        session,
        exercise,
      );
      if (logged.has(identityKey)) continue;
      logged.add(identityKey);
      exercises.set(identityKey, {
        libraryId: exerciseId,
        name: exercise.name,
        count: (exercises.get(identityKey)?.count ?? 0) + 1,
      });
    }
  }
  return {
    count: sessions.length,
    totalDuration,
    totalVolume,
    hasVolume,
    records: estimatedOneRepMaxRecords,
    favoriteExercises: [...exercises.values()].sort(
      (a, b) => b.count - a.count || a.libraryId.localeCompare(b.libraryId),
    ),
  };
}
