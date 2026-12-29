import { addSet, removeSet } from './workout-engine';
import {
  isSetComplete,
  type WorkoutExercise,
  type WorkoutSession,
  type SetType,
} from './workout-model';
import { entryIsValid, normalizedEntry, type SetValues } from './set-entry';

type Change =
  | { kind: 'add'; type: SetType }
  | { kind: 'copy'; index: number; displayed?: SetValues }
  | { kind: 'remove'; index: number }
  | { kind: 'move'; index: number; to: number };
export function canMoveSet(
  { sets }: WorkoutExercise,
  from: number,
  to: number,
) {
  return (
    !!sets[from] &&
    !!sets[to] &&
    from !== to &&
    !sets.slice(Math.min(from, to), Math.max(from, to) + 1).some(isSetComplete)
  );
}

export function copyTargets(
  { sets, libraryId }: WorkoutExercise,
  index: number,
  displayed?: SetValues,
) {
  const source = sets[index];
  if (
    !source ||
    source.dropSegments ||
    source.performedToFailure ||
    !entryIsValid(normalizedEntry(displayed ?? source), libraryId)
  )
    return [];
  return sets.filter(
    (set) =>
      set.id !== source.id &&
      !isSetComplete(set) &&
      set.type !== 'warmup' &&
      !set.dropSegments &&
      !set.performedToFailure &&
      (source.otherSideReps === undefined) ===
        (set.otherSideReps === undefined),
  );
}

function move<T>(items: readonly T[], from: number, to: number) {
  const result = items.slice();
  result.splice(to, 0, ...result.splice(from, 1));
  return result;
}
function reorder(
  e: WorkoutExercise,
  from: number,
  to: number,
): WorkoutExercise {
  return {
    ...e,
    sets: move(e.sets, from, to),
    ...(e.originalPrescription
      ? {
          originalPrescription: {
            ...e.originalPrescription,
            sets: move(e.originalPrescription.sets, from, to),
          },
        }
      : {}),
  };
}

// Patch only the current station. Scheduled rest and other exercises stay live.
export function changePlan(
  session: WorkoutSession,
  change: Change,
): WorkoutExercise | undefined {
  const i = session.currentExerciseIndex,
    e = session.exercises[i];
  if (!e || e.cardio || session.finishedAt !== undefined) return;
  if (change.kind === 'add') {
    const next = addSet(session, i);
    if (next === session) return;
    const updated = next.exercises[i],
      last = updated.sets.length - 1;
    updated.sets[last].type = change.type;
    if (change.type === 'working') return updated;
    const start = e.sets.findLastIndex(isSetComplete) + 1;
    const to = e.sets.findIndex((s, j) => j >= start && s.type !== 'warmup');
    return to < 0 ? updated : reorder(updated, last, to);
  }
  const { index } = change,
    source = e.sets[index];
  if (!source) return;
  if (change.kind === 'copy') {
    const targets = new Set(copyTargets(e, index, change.displayed));
    if (!targets.size) return;
    const values = normalizedEntry(change.displayed ?? source);
    return {
      ...e,
      sets: e.sets.map((set) => {
        if (!targets.has(set)) return set;
        const updated = { ...set, ...values, entered: true as const };
        delete updated.repeatUndo;
        if (!values.loadSetup) delete updated.loadSetup;
        return updated;
      }),
    };
  }
  if (isSetComplete(source)) return;
  if (change.kind === 'remove') {
    if (e.sets.length <= 1 || session.restTrackingSetId === source.id) return;
    return removeSet(session, i, index).exercises[i];
  }
  if (change.kind === 'move' && canMoveSet(e, index, change.to))
    return reorder(e, index, change.to);
}
export function matchesPlan(
  current: WorkoutExercise,
  expected: WorkoutExercise,
) {
  return (
    current.id === expected.id &&
    current.libraryId === expected.libraryId &&
    JSON.stringify(current.loadDefault) ===
      JSON.stringify(expected.loadDefault) &&
    JSON.stringify(current.sets) === JSON.stringify(expected.sets) &&
    JSON.stringify(current.originalPrescription) ===
      JSON.stringify(expected.originalPrescription)
  );
}
export function commitPlan(
  session: WorkoutSession,
  sessionId: string,
  before: WorkoutExercise,
  after: WorkoutExercise,
): WorkoutSession {
  const i = session.currentExerciseIndex,
    current = session.exercises[i];
  if (
    session.id !== sessionId ||
    session.finishedAt !== undefined ||
    !current ||
    !matchesPlan(current, before)
  )
    return session;
  const exercises = session.exercises.slice();
  exercises[i] = {
    ...current,
    sets: after.sets,
    ...(after.loadDefault ? { loadDefault: after.loadDefault } : {}),
    ...(after.originalPrescription
      ? { originalPrescription: after.originalPrescription }
      : {}),
  };
  return { ...session, exercises };
}

// Reopening is one-way. A late confirmation must never log the row again.
export function reopenGymSet(
  session: WorkoutSession,
  sessionId: string,
  expected: WorkoutExercise,
  index: number,
): WorkoutSession {
  const set = expected.sets[index];
  if (!set || !isSetComplete(set)) return session;
  const sets = expected.sets.slice();
  // Retain even an unflagged 10 reps as an explicit value on re-entry.
  const draft = { ...set, entered: true as const };
  delete draft.completedAt;
  delete draft.plannedRestAfterSeconds;
  delete draft.observedRestAfterMs;
  sets[index] = draft;
  const next = commitPlan(session, sessionId, expected, { ...expected, sets });
  if (next !== session && session.restTrackingSetId === set.id) {
    delete next.restTrackingSetId;
    delete next.restEndsAt;
  }
  return next;
}
