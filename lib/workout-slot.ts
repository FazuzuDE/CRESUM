import { canonicalExerciseId, exerciseLibrary } from './exercise-library';
import {
  movementPatterns,
  muscleTaxonomy,
  equipmentTaxonomy,
  type EquipmentId,
  type MovementPatternId,
  type MuscleId,
} from './exercise-taxonomy';
import { validPlannedSets } from './planned-exercise';
import { inventoryStatus } from './related-exercises';
import type { LibraryExercise, WorkoutSession } from './workout-model';

// Pending intent is deliberately outside WorkoutExercise. Previewing a choice
// cannot create a set, a history record, or a new exercise in the template.
export type WorkoutSlot = {
  id: string;
  sets: number;
  before?: number;
  excluded?: string[];
  intent:
    | { movement: Exclude<MovementPatternId, 'cardio'>; muscle?: never }
    | { muscle: MuscleId; movement?: never };
};

export function slotCandidates(
  session: WorkoutSession,
  slot: WorkoutSlot,
  excludedIds: readonly string[],
): LibraryExercise[] {
  if (
    session.finishedAt !== undefined ||
    !slot.id.trim() ||
    !validPlannedSets(slot.sets)
  )
    return [];
  const blocked = new Set(
    [...excludedIds, ...(slot.excluded ?? [])].map(
      (id) => canonicalExerciseId(id) ?? id,
    ),
  );
  for (const row of session.exercises) {
    blocked.add(canonicalExerciseId(row.libraryId) ?? row.libraryId);
    if (row.alternativeTo)
      blocked.add(canonicalExerciseId(row.alternativeTo) ?? row.alternativeTo);
  }
  return exerciseLibrary.filter((exercise) => {
    if (
      blocked.has(exercise.id) ||
      exercise.measurement !== 'repetitions' ||
      exercise.movementPattern === 'cardio'
    )
      return false;
    const matches =
      slot.intent.movement !== undefined
        ? slot.intent.muscle === undefined &&
          exercise.movementPattern === slot.intent.movement
        : exercise.primaryMuscles.some((id) => id === slot.intent.muscle);
    return (
      matches && inventoryStatus(exercise, slotGym(session)) === 'available'
    );
  });
}

// Re-evaluate the exact selected variant against the latest workout and gym.
// A stale tap or duplicate slot identity must never pick the next candidate.
export function confirmSlotChoice(
  session: WorkoutSession,
  pending: readonly WorkoutSlot[],
  selection: { sessionId: string; slot: WorkoutSlot; libraryId: string },
  excludedIds: readonly string[],
) {
  if (selection.sessionId !== session.id) return;
  const matches = pending.filter((slot) => slot.id === selection.slot.id);
  if (matches.length !== 1) return;
  const [slot] = matches;
  if (
    slot.before !== selection.slot.before ||
    slot.sets !== selection.slot.sets ||
    slot.intent.movement !== selection.slot.intent.movement ||
    slot.intent.muscle !== selection.slot.intent.muscle
  )
    return;
  const chosen = slotCandidates(session, slot, excludedIds).find(
    (exercise) => exercise.id === selection.libraryId,
  );
  if (!chosen) return;
  return {
    slot: { ...slot, intent: { ...slot.intent } },
    planned: { exerciseId: chosen.id, sets: slot.sets },
  };
}

export function slotGym(session: WorkoutSession) {
  return session.slotInventory
    ? {
        id: session.id,
        name: session.name,
        settings: {},
        equipment: session.slotInventory,
      }
    : session.gym;
}
export function validSlotInventory(v: unknown): v is EquipmentId[] {
  return (
    Array.isArray(v) &&
    new Set(v).size === v.length &&
    v.every((id) =>
      equipmentTaxonomy.some((e) => e.id === id && id !== 'bodyweight'),
    )
  );
}
export function validSlot(v: unknown): v is WorkoutSlot {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const s = v as WorkoutSlot;
  if (
    typeof s.id !== 'string' ||
    !s.id.trim() ||
    s.id.length > 160 ||
    !validPlannedSets(s.sets) ||
    (s.before !== undefined &&
      (!Number.isSafeInteger(s.before) || s.before < 0)) ||
    (s.excluded !== undefined &&
      (!Array.isArray(s.excluded) ||
        !s.excluded.every((id) => typeof id === 'string' && id.trim()))) ||
    !s.intent ||
    typeof s.intent !== 'object' ||
    Array.isArray(s.intent) ||
    Object.keys(s.intent).length !== 1
  )
    return false;
  return s.intent.movement !== undefined
    ? movementPatterns.some((m) => m !== 'cardio' && m === s.intent.movement)
    : muscleTaxonomy.some((m) => m.id === s.intent.muscle);
}
export function validSlots(v: unknown): v is WorkoutSlot[] | undefined {
  return (
    v === undefined ||
    (Array.isArray(v) &&
      v.every(validSlot) &&
      new Set(v.map((s) => s.id)).size === v.length)
  );
}
export const structuredSlot = (slot: WorkoutSlot): WorkoutSlot => ({
  id: slot.id,
  sets: slot.sets,
  intent: { ...slot.intent },
  ...(slot.before === undefined ? {} : { before: slot.before }),
  ...(slot.excluded ? { excluded: slot.excluded.slice() } : {}),
});
export const copySlots = (slots?: WorkoutSlot[]) =>
  slots?.length ? { slots: slots.map(structuredSlot) } : {};

// A pending slot is anchored between concrete exercises. Never split a station.
export function slotBoundary(
  slot: WorkoutSlot,
  rows: readonly { exerciseGroup?: { id: string } }[],
) {
  let i = Math.min(slot.before ?? rows.length, rows.length);
  while (
    i > 0 &&
    rows[i]?.exerciseGroup &&
    rows[i].exerciseGroup?.id === rows[i - 1].exerciseGroup?.id
  )
    i++;
  return i;
}

// Insert each pending row at the same boundary on every plan surface, keeping
// template order even when several choices precede the same exercise.
export function withWorkoutSlots<T>(
  slots: readonly WorkoutSlot[] | undefined,
  rows: readonly { exerciseGroup?: { id: string } }[],
  renderRow: (index: number) => T,
  renderSlot: (slot: WorkoutSlot) => T,
): T[] {
  const at = new Map<number, WorkoutSlot[]>();
  for (const slot of slots ?? []) {
    const index = slotBoundary(slot, rows);
    if (!at.has(index)) at.set(index, []);
    at.get(index)!.push(slot);
  }
  const combined: T[] = [];
  for (let i = 0; i <= rows.length; i++) {
    for (const slot of at.get(i) ?? []) combined.push(renderSlot(slot));
    if (i < rows.length) combined.push(renderRow(i));
  }
  return combined;
}
