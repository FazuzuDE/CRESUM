import { applyProgramProjection, validGroupSequence } from '../exercise-groups';
import { moveWorkoutExercise } from '../workout-engine';
import type {
  ProgramSlotContext,
  WorkoutSession,
  WorkoutTemplate,
} from '../workout-model';

export type WorkoutOrderMove = {
  sessionId: string;
  order: readonly string[];
  exerciseId: string;
  targetIndex: number;
};

export type ProgramExerciseOrder = {
  assignmentId: string;
  templateId: string;
  phaseId: string | null;
  afterWeek: number;
  afterSlot: number;
  exerciseIds: string[];
};

const sameOrder = (left: readonly string[], right: readonly string[]) =>
  left.length === right.length &&
  left.every((id, index) => id === right[index]);

export function moveWorkoutStation(
  session: WorkoutSession,
  move: WorkoutOrderMove,
) {
  if (session.id !== move.sessionId || session.finishedAt !== undefined)
    return session;
  const next = applyProgramProjection(session, (visible) =>
    sameOrder(
      visible.exercises.map(({ id }) => id),
      move.order,
    )
      ? moveWorkoutExercise(visible, move.exerciseId, move.targetIndex)
      : visible,
  );
  return sameOrder(
    next.exercises.map(({ id }) => id),
    session.exercises.map(({ id }) => id),
  )
    ? session
    : next;
}

const position = (
  left: Pick<ProgramExerciseOrder, 'afterWeek' | 'afterSlot'>,
  right: Pick<ProgramExerciseOrder, 'afterWeek' | 'afterSlot'>,
) => left.afterWeek - right.afterWeek || left.afterSlot - right.afterSlot;

export const programOrderKey = (order: ProgramExerciseOrder) =>
  JSON.stringify([
    order.assignmentId,
    order.templateId,
    order.phaseId,
    order.afterWeek,
    order.afterSlot,
  ]);

export function isProgramExerciseOrder(
  value: unknown,
): value is ProgramExerciseOrder {
  if (!value || typeof value !== 'object') return false;
  const order = value as ProgramExerciseOrder;
  const id = (v: unknown) =>
    typeof v === 'string' && v.length > 0 && v.length <= 200;
  const index = (v: number) => Number.isSafeInteger(v) && v >= 0;
  return (
    id(order.assignmentId) &&
    id(order.templateId) &&
    (order.phaseId === null || id(order.phaseId)) &&
    index(order.afterWeek) &&
    index(order.afterSlot) &&
    Array.isArray(order.exerciseIds) &&
    order.exerciseIds.length > 1 &&
    order.exerciseIds.every(id) &&
    new Set(order.exerciseIds).size === order.exerciseIds.length
  );
}

export function projectProgramExerciseOrder(
  template: WorkoutTemplate,
  slot: ProgramSlotContext,
  orders: readonly ProgramExerciseOrder[] = [],
): WorkoutTemplate {
  if (
    !orders.length ||
    new Set(template.exerciseIds).size !== template.exerciseIds.length
  )
    return template;
  const occurrence = { afterWeek: slot.weekIndex, afterSlot: slot.slotIndex };
  const matching = orders
    .filter(
      (order) =>
        order.assignmentId === slot.assignmentId &&
        order.templateId === template.id &&
        order.phaseId === (slot.phase?.id ?? null) &&
        position(order, occurrence) < 0 &&
        order.exerciseIds.length === template.exerciseIds.length &&
        template.exerciseIds.every((id) => order.exerciseIds.includes(id)),
    )
    .sort(position)
    .at(-1);
  if (!matching) return template;
  const planned = template.plannedExercises;
  const plannedExercises =
    planned &&
    matching.exerciseIds.flatMap((id) =>
      planned.filter((item) => item.exerciseId === id),
    );
  if (plannedExercises && !validGroupSequence(plannedExercises))
    return template;
  return {
    ...template,
    exerciseIds: [...matching.exerciseIds],
    ...(plannedExercises ? { plannedExercises } : {}),
  };
}

export function futureExerciseOrder(
  previous: WorkoutSession,
  next: WorkoutSession,
  template: WorkoutTemplate,
): ProgramExerciseOrder | undefined {
  const slot = previous.programSlot;
  const planned = new Set(template.exerciseIds);
  if (
    !slot ||
    previous.templateId !== template.id ||
    planned.size !== template.exerciseIds.length
  )
    return;
  const plannedOrder = (session: WorkoutSession) =>
    session.exercises
      .map(({ alternativeTo, libraryId }) => alternativeTo ?? libraryId)
      .filter((id) => planned.has(id));
  const before = plannedOrder(previous);
  const after = plannedOrder(next);
  if (new Set(after).size !== after.length || sameOrder(before, after)) return;
  // Extra session exercises stay local. Keep missing plan exercises in their
  // existing positions and reorder the planned exercises still in the session.
  const present = new Set(after);
  let index = 0;
  return {
    assignmentId: slot.assignmentId,
    templateId: template.id,
    phaseId: slot.phase?.id ?? null,
    afterWeek: slot.weekIndex,
    afterSlot: slot.slotIndex,
    exerciseIds: template.exerciseIds.map((id) =>
      present.has(id) ? after[index++] : id,
    ),
  };
}
