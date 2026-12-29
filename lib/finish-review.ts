import { cardioElapsed } from './cardio-timer';
import { isSetComplete, type WorkoutSession } from './workout-model';

export function finishReview(session: WorkoutSession, now = Date.now()) {
  let done = 0,
    total =
      session.pendingSlots?.reduce((sum, slot) => sum + slot.sets, 0) ?? 0;
  const rows = session.exercises.map((exercise) => {
    const count = exercise.sets.filter(isSetComplete).length;
    const planned = exercise.sets.length;
    done += count;
    total += planned;
    const elapsed = exercise.cardio
      ? cardioElapsed(exercise.cardio, now)
      : undefined;
    return {
      exercise,
      count,
      planned,
      elapsed,
      complete:
        elapsed === undefined
          ? planned > 0 && count === planned
          : elapsed >= exercise.cardio!.goalSeconds * 1000,
    };
  });
  const percent = !total
    ? null
    : done === total
      ? 100
      : Math.min(99, Math.round((done * 100) / total));
  return {
    done,
    total,
    percent,
    completed: rows.filter((row) => row.complete),
    pending: rows.filter((row) => !row.complete),
  };
}
