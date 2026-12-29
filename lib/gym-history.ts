import { readEquipment, type EquipmentDefaults } from './equipment-load';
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

// Old installations store only a mode. Guidance always requires explicit opt-in.
export function gymPreferences(raw: string | null): {
  mode: GymHistoryMode;
  plans: string[];
  equipment?: EquipmentDefaults;
} {
  if (raw?.startsWith('{')) {
    try {
      const data = JSON.parse(raw);
      if (
        (data.mode === 'ordinal' || data.mode === 'last') &&
        Array.isArray(data.plans) &&
        data.plans.every(
          (id: unknown) => typeof id === 'string' && id.length > 0,
        )
      )
        return {
          mode: data.mode,
          plans: data.plans,
          ...(data.equipment
            ? { equipment: readEquipment(data.equipment) }
            : {}),
        };
    } catch {
      /* Ignore incomplete local preferences. */
    }
  }
  return { mode: raw === 'last' ? 'last' : 'ordinal', plans: [] };
}
