import { validRestSeconds } from './planned-exercise';
import {
  isSetComplete,
  type WorkoutExercise,
  type WorkoutSession,
  type WorkoutSuperset,
} from './workout-model';

export const canJoinSuperset = (exercise: WorkoutExercise): boolean =>
  !exercise.cardio && !exercise.exerciseGroup;

export function validWorkoutSupersets(
  value: unknown,
  exercises: readonly WorkoutExercise[],
): value is WorkoutSuperset[] {
  if (!Array.isArray(value)) return false;
  const available = new Set(
    exercises.filter(canJoinSuperset).map(({ id }) => id),
  );
  if (
    value.length &&
    new Set(exercises.map((e) => e.id)).size !== exercises.length
  )
    return false;
  return validGroupIds(value, available);
}

export function validGroupIds(
  value: unknown,
  available: Set<string>,
): value is WorkoutSuperset[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    (item) =>
      item !== null &&
      typeof item === 'object' &&
      Array.isArray(item.exerciseIds) &&
      item.exerciseIds.length >= 2 &&
      item.exerciseIds.every(
        (id: unknown) => typeof id === 'string' && available.delete(id),
      ) &&
      validRestSeconds(item.memberRestSeconds) &&
      validRestSeconds(item.roundRestSeconds),
  );
}

export function updateWorkoutSuperset(
  session: WorkoutSession,
  sessionId: string,
  originalFirstId: string | undefined,
  replacement: WorkoutSuperset | undefined,
): WorkoutSession {
  if (session.id !== sessionId || session.finishedAt !== undefined)
    return session;
  const current = session.supersets ?? [];
  if (
    originalFirstId !== undefined &&
    !current.some(({ exerciseIds }) => exerciseIds[0] === originalFirstId)
  )
    return session;
  const supersets = current.filter(
    ({ exerciseIds }) => exerciseIds[0] !== originalFirstId,
  );
  if (replacement) supersets.push(replacement);
  if (!validWorkoutSupersets(supersets, session.exercises)) return session;
  const next = { ...session };
  if (supersets.length) next.supersets = supersets;
  else delete next.supersets;
  if (replacement && originalFirstId === undefined) {
    const firstPending = replacement.exerciseIds
      .map((id) =>
        session.exercises.findIndex((exercise) => exercise.id === id),
      )
      .find((index) =>
        session.exercises[index].sets.some((set) => !isSetComplete(set)),
      );
    if (firstPending !== undefined) next.currentExerciseIndex = firstPending;
  }
  return next;
}

export function nextSupersetSet(
  session: WorkoutSession,
  exerciseIndex: number,
  setIndex: number,
): { exerciseIndex: number; restSeconds: number } | undefined {
  const exercise = session.exercises[exerciseIndex];
  const group = session.supersets?.find(({ exerciseIds }) =>
    exerciseIds.includes(exercise.id),
  );
  const isWorking = (set: WorkoutExercise['sets'][number]) =>
    set.type !== 'warmup';
  if (!group || !isWorking(exercise.sets[setIndex])) return;

  const completedRound = exercise.sets
    .slice(0, setIndex)
    .filter(isWorking).length;
  const pending = group.exerciseIds.flatMap((id, order) => {
    const index = session.exercises.findIndex((item) => item.id === id);
    const round = session.exercises[index]?.sets
      .filter(isWorking)
      .findIndex((set) => !isSetComplete(set));
    return round === undefined || round < 0 ? [] : [{ index, order, round }];
  });
  pending.sort((a, b) => a.round - b.round || a.order - b.order);
  const next = pending[0];
  if (!next) return;
  const betweenRounds = next.round > completedRound;
  return {
    exerciseIndex: next.index,
    restSeconds: betweenRounds
      ? group.roundRestSeconds
      : group.memberRestSeconds,
  };
}

// Use the same ordinal as nextSupersetSet. Filtering to completed sets
// before indexing would move a later result into an earlier skipped round.
export function supersetHistory(
  session: WorkoutSession,
  group: WorkoutSuperset,
) {
  const members = group.exerciseIds.map((id) => {
    const index = session.exercises.findIndex((e) => e.id === id);
    const exercise = session.exercises[index];
    return {
      exercise,
      index,
      working: exercise.sets.filter((s) => s.type !== 'warmup'),
    };
  });
  const rounds: { done: number; total: number }[] = [];
  for (const { working } of members)
    working.forEach((set, index) => {
      const round = (rounds[index] ??= { done: 0, total: 0 });
      round.total++;
      if (isSetComplete(set)) round.done++;
    });
  return { members, rounds };
}
