import type { WorkoutSession } from './workout-model';

const completedAt = (session: WorkoutSession): number =>
  session.finishedAt ?? session.startedAt;

export const newestFirstHistory = (
  history: readonly WorkoutSession[],
): WorkoutSession[] =>
  history
    .map((session, index) => ({ session, index }))
    .sort(
      (left, right) =>
        completedAt(right.session) - completedAt(left.session) ||
        left.index - right.index,
    )
    .map(({ session }) => session);

// The default History screen needs only three rows. Keep the same stable
// tie order as newestFirstHistory without sorting an imported archive.
export const recentHistoryCount = 3;
export function recentHistory(history: readonly WorkoutSession[]) {
  const rows: WorkoutSession[] = [];
  for (const item of history) {
    const time = completedAt(item);
    let at = rows.length;
    while (at > 0 && completedAt(rows[at - 1]) < time) at--;
    if (at >= recentHistoryCount) continue;
    rows.splice(at, 0, item);
    if (rows.length > recentHistoryCount) rows.pop();
  }
  return rows;
}
