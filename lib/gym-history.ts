import { isSetComplete, type WorkoutSet } from './workout-model';

export type GymHistoryMode = 'ordinal' | 'last';
export const gymHistoryKey = 'cresum.gymHistory.v1';

// Count planned positions before checking completion: a skipped set must
// never shift the comparison for the remaining rows.
export function gymHistorySet(
  plan: readonly WorkoutSet[],
  index: number,
  previous: readonly WorkoutSet[] | undefined,
  mode: GymHistoryMode,
) {
  const target = plan[index];
  if (!target || !previous) return;
  const sameKind = (row: WorkoutSet) =>
    (row.type === 'warmup') === (target.type === 'warmup');
  const comparable = (row: WorkoutSet) =>
    isSetComplete(row) &&
    (row.otherSideReps === undefined) === (target.otherSideReps === undefined);
  if (mode === 'last')
    return previous.findLast((row) => sameKind(row) && comparable(row));
  const ordinal = plan.slice(0, index).filter(sameKind).length;
  const match = previous.filter(sameKind)[ordinal];
  return match && comparable(match) ? match : undefined;
}
