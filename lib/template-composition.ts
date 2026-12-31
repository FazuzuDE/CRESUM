import { isCardioExerciseId } from './cardio-timer';
import { withWorkoutSlots, type WorkoutSlot } from './workout-slot';
import type { TemplateDraft } from './workout-templates';
import type { WorkoutOrderMove } from './training-programs/exercise-order';

export type CompositionRow = {
  id: string;
  exerciseIds: string[];
  slot?: WorkoutSlot;
  groupName?: string;
  sets: number;
};

// One visible row per group or pending choice. Persist slot boundaries in
// exercise indices, never display indices (one group can span several IDs).
export function compositionRows(draft: TemplateDraft): CompositionRow[] {
  const plans = new Map(
    draft.plannedExercises?.map((plan) => [plan.exerciseId, plan]),
  );
  const entries = draft.exerciseIds.map((id) => ({
    id,
    exerciseGroup: plans.get(id)?.exerciseGroup,
    sets: isCardioExerciseId(id) ? 0 : (plans.get(id)?.sets ?? 3),
  }));
  const result: CompositionRow[] = [];
  for (const item of withWorkoutSlots<(typeof entries)[number] | WorkoutSlot>(
    draft.slots,
    entries,
    (i) => entries[i],
    (slot) => slot,
  )) {
    if ('intent' in item) {
      result.push({
        id: JSON.stringify([item.id]),
        exerciseIds: [],
        sets: item.sets,
        slot: item,
      });
      continue;
    }
    const previous = result.at(-1);
    const group = item.exerciseGroup;
    if (
      group &&
      previous &&
      !previous.slot &&
      plans.get(previous.exerciseIds[0])?.exerciseGroup?.id === group.id
    ) {
      previous.exerciseIds.push(item.id);
      previous.sets += item.sets;
    } else
      result.push({
        id: JSON.stringify([item.id, group?.id]),
        sets: item.sets,
        groupName: group?.name,
        exerciseIds: [item.id],
      });
  }
  return result;
}

function applyRows(
  draft: TemplateDraft,
  rows: CompositionRow[],
): TemplateDraft {
  const exerciseIds: string[] = [],
    slots: WorkoutSlot[] = [];
  for (const row of rows) {
    if (row.slot) slots.push({ ...row.slot, before: exerciseIds.length });
    else exerciseIds.push(...row.exerciseIds);
  }
  const next = { ...draft, exerciseIds };
  if (draft.slots) next.slots = slots;
  if (draft.plannedExercises) {
    const keep = new Set(exerciseIds);
    next.plannedExercises = draft.plannedExercises.filter((plan) =>
      keep.has(plan.exerciseId),
    );
  }
  return next;
}

export function moveCompositionRow(
  draft: TemplateDraft,
  { order, exerciseId, targetIndex }: Omit<WorkoutOrderMove, 'sessionId'>,
) {
  const rows = compositionRows(draft);
  const from = rows.findIndex((row) => row.id === exerciseId);
  if (
    !Number.isInteger(targetIndex) ||
    !rows[targetIndex] ||
    from < 0 ||
    from === targetIndex ||
    rows.length !== order.length ||
    rows.some((row, i) => row.id !== order[i])
  )
    return draft;
  rows.splice(targetIndex, 0, ...rows.splice(from, 1));
  return applyRows(draft, rows);
}

export function removeCompositionRow(draft: TemplateDraft, id: string) {
  const rows = compositionRows(draft);
  if (!rows.some((row) => row.id === id)) return draft;
  return applyRows(
    draft,
    rows.filter((row) => row.id !== id),
  );
}
