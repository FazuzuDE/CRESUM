import { compatibleEquipment, loadValid, sameLoad } from './equipment-load';
import { isWorkoutFragment } from './workout-fragment-id';
import { findExercise } from './exercise-library';
import { AppError } from './app-error';
import { normalizeDecimalInput, normalizeInputDigits } from './i18n/format';
import { exerciseIdsMatch, setInputIsValid, updateSet } from './workout-engine';
import {
  isSetComplete,
  type SetRepeatSource,
  type SetType,
  type WorkoutExercise,
  type WorkoutSession,
  type WorkoutSet,
  type WorkoutSetExtensions,
} from './workout-model';
export type SetValues = Pick<
  WorkoutSet,
  'loadSetup' | 'weight' | 'reps' | 'otherSideReps'
>;
export type SetEntryDetails = WorkoutSetExtensions & { type?: SetType };
export function entryStep(id: string, unit: 'kg' | 'lb' = 'kg'): number {
  const equipment = findExercise(id)?.equipment ?? [];
  if (equipment.includes('barbell')) return unit === 'lb' ? 5 : 2.5;
  if (equipment.includes('dumbbell') || equipment.includes('kettlebell'))
    return unit === 'lb' ? 2.5 : 1;
  if (equipment.includes('machine') || equipment.includes('cable'))
    return unit === 'lb' ? 10 : 5;
  return unit === 'lb' ? 5 : 2.5;
}
export function normalizedEntry(v: SetValues): SetValues {
  return {
    ...(v.loadSetup ? { loadSetup: v.loadSetup } : {}),
    weight: normalizeDecimalInput(v.weight) ?? v.weight.trim(),
    reps: normalizeInputDigits(v.reps).trim(),
    ...(v.otherSideReps === undefined
      ? {}
      : { otherSideReps: normalizeInputDigits(v.otherSideReps).trim() }),
  };
}
export function entryIsValid(v: SetValues, id: string): boolean {
  return (
    loadValid(v) &&
    (!v.loadSetup ||
      (v.otherSideReps === undefined &&
        compatibleEquipment(id, v.loadSetup))) &&
    setInputIsValid({ id: 'draft', ...v }) &&
    (id !== 'bodyweight-step-up' || Number(v.weight.replace(',', '.')) === 0)
  );
}
export function weightOptions(
  value: string,
  step: number,
  maximum = 500,
): string[] {
  const values = Array.from(
      { length: Math.floor(maximum / step) + 1 },
      (_, i) => String(i * step),
    ),
    exact = Number(value.replace(',', '.'));
  if (
    value.trim() &&
    Number.isFinite(exact) &&
    exact >= 0 &&
    !values.includes(value.trim().replace(',', '.'))
  )
    values.push(value.trim().replace(',', '.'));
  return values.sort((a, b) => Number(a) - Number(b));
}
export function repOptions(value: string): string[] {
  const values = Array.from({ length: 100 }, (_, i) => String(i + 1)),
    exact = Number(value);
  if (Number.isInteger(exact) && exact > 0 && !values.includes(value.trim()))
    values.push(value.trim());
  return values.sort((a, b) => Number(a) - Number(b));
}
export function adjustEntry(
  value: string,
  direction: number,
  step: number,
  minimum: number,
): string {
  const n = Number(value.replace(',', '.'));
  if (!value.trim() || !Number.isFinite(n) || n < minimum) return value;
  const normalized = value.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(normalized)) return value;
  // Decimal arithmetic keeps precise manual loads intact, without binary rounding.
  const precision = Math.max(
    normalized.split('.')[1]?.length ?? 0,
    String(step).split('.')[1]?.length ?? 0,
  );
  const scale = 10n ** BigInt(precision);
  const units = (text: string) => {
    const [whole, fraction = ''] = text.split('.');
    return (
      BigInt(whole) * scale + BigInt(fraction.padEnd(precision, '0') || '0')
    );
  };
  const candidate = units(normalized) + BigInt(direction) * units(String(step));
  const result =
    candidate < BigInt(minimum) * scale ? BigInt(minimum) * scale : candidate;
  const fraction = (result % scale)
    .toString()
    .padStart(precision, '0')
    .replace(/0+$/, '');
  return (result / scale).toString() + (fraction ? '.' + fraction : '');
}
// A Raw step starts at the entered load, which may be off the zero-based
// equipment grid. Keep the native wheel bounded even for hundredth steps.
export function stepWindow(raw: string, step: number) {
  const center = normalizeDecimalInput(raw) || '0';
  if (!Number.isFinite(Number(center)) || !Number.isFinite(step) || step < 0.01)
    return [center];
  const below: string[] = [],
    above: string[] = [];
  for (let i = 1; i <= 200; i++) {
    if (Number(center) > 0 && below.at(-1) !== '0')
      below.push(adjustEntry(center, -i, step, 0));
    above.push(adjustEntry(center, i, step, 0));
  }
  return [...below.reverse(), center, ...above];
}

export function suggestSetValues(
  exercise: WorkoutExercise,
  set: WorkoutSet,
  previous?: WorkoutSet,
): SetValues {
  if (set.entered || isSetComplete(set)) return normalizedEntry(set);
  if (set.loadSetup && previous && !sameLoad(set.loadSetup, previous.loadSetup))
    previous = undefined;
  const setup =
    set.loadSetup ?? (!set.weight ? previous?.loadSetup : undefined);
  const bilateral = set.otherSideReps !== undefined;
  const target =
    exercise.target && (!bilateral || exercise.target.perSide)
      ? String(exercise.target.repMin)
      : '';
  // Older snapshots have no source flag. Their built-in 10 is ambiguous.
  const explicitReps = set.plannedReps || (set.reps && set.reps !== '10');
  return {
    ...(setup
      ? {
          loadSetup:
            setup.kind === 'split' &&
            !set.weight &&
            previous?.loadSetup?.kind === 'split'
              ? previous.loadSetup
              : setup,
        }
      : {}),
    weight: set.weight || previous?.weight || '',
    reps: explicitReps ? set.reps : target || previous?.reps || set.reps,
    ...(bilateral
      ? {
          otherSideReps:
            set.otherSideReps ||
            (explicitReps ? set.reps : target) ||
            previous?.otherSideReps ||
            '',
        }
      : {}),
  };
}

export function saveSetEntry(
  session: WorkoutSession,
  sessionId: string,
  exerciseId: string,
  setId: string,
  values: SetValues,
  markEntered: boolean | 'always' = true,
  details?: SetEntryDetails,
): WorkoutSession {
  if (session.id !== sessionId || session.finishedAt !== undefined)
    return session;
  const e = session.exercises.findIndex((x) => x.id === exerciseId),
    s = session.exercises[e]?.sets.findIndex((x) => x.id === setId) ?? -1;
  if (e < 0 || s < 0 || isSetComplete(session.exercises[e].sets[s]))
    return session;
  const original = session.exercises[e].sets[s],
    draft = normalizedEntry(values);
  if (
    (original.otherSideReps === undefined) !==
      (draft.otherSideReps === undefined) ||
    !entryIsValid(draft, session.exercises[e].libraryId)
  )
    throw new AppError(
      'invalid_set_entry',
      'Enter a valid weight and positive whole repetitions for each side.',
    );
  const saved = normalizedEntry(original);
  if (
    !details &&
    (!draft.loadSetup ||
      JSON.stringify(saved.loadSetup) === JSON.stringify(draft.loadSetup)) &&
    saved.weight === draft.weight &&
    saved.reps === draft.reps &&
    saved.otherSideReps === draft.otherSideReps &&
    (markEntered !== 'always' || original.entered)
  )
    return session;
  return updateSet(
    session,
    e,
    s,
    details
      ? {
          ...draft,
          type: details.type,
          dropSegments: details.dropSegments,
          performedToFailure: details.performedToFailure,
        }
      : draft,
    Boolean(markEntered),
  );
}
export function applySetEntry(
  session: WorkoutSession,
  sessionId: string,
  exerciseId: string,
  setIds: readonly string[],
  values: SetValues,
): WorkoutSession {
  // The selection can outlive a completion or an edit on another surface.
  const exercise = session.exercises.find((item) => item.id === exerciseId);
  if (!exercise || session.id !== sessionId || session.finishedAt !== undefined)
    return session;
  const eligible = [...new Set(setIds)].filter((id) => {
    const row = exercise.sets.find((s) => s.id === id);
    return (
      row &&
      !isSetComplete(row) &&
      !row.dropSegments &&
      !row.performedToFailure &&
      (row.otherSideReps === undefined) ===
        (values.otherSideReps === undefined) &&
      (row.loadSetup?.kind !== 'split' ||
        sameLoad(row.loadSetup, values.loadSetup))
    );
  });
  // One transform writes one snapshot. The normal editor guards also apply to
  // every confirmed target, including sets completed while the sheet was open.
  return eligible.reduce(
    (current, id) =>
      saveSetEntry(current, sessionId, exerciseId, id, values, 'always'),
    session,
  );
}

export type SetRepeatProposal = {
  sessionId: string;
  exerciseId: string;
  setId: string;
  expected: string;
  source: SetRepeatSource;
  values: SetValues;
};

const repeatable = (set: WorkoutSet) =>
  !isSetComplete(set) && !set.dropSegments && !set.performedToFailure;

function repeatRevision(set: WorkoutSet) {
  return JSON.stringify([
    set.loadSetup,
    set.weight,
    set.reps,
    set.otherSideReps,
    set.entered,
    set.type,
    set.plannedWeight,
    set.plannedReps,
    set.repeatUndo?.source,
    set.repeatUndo?.weight,
    set.repeatUndo?.reps,
    set.repeatUndo?.otherSideReps,
    set.repeatUndo?.entered,
  ]);
}

export function proposeSetRepeat(
  session: WorkoutSession,
  exercise: WorkoutExercise,
  set: WorkoutSet,
  values: SetValues,
  source: SetRepeatSource,
): SetRepeatProposal {
  return {
    sessionId: session.id,
    exerciseId: exercise.id,
    setId: set.id,
    expected: repeatRevision(set),
    source,
    values: normalizedEntry(values),
  };
}

export function confirmSetRepeat(
  session: WorkoutSession,
  proposal: SetRepeatProposal,
): WorkoutSession {
  const { sessionId, exerciseId, setId, expected, source, values } = proposal;
  const exercise = session.exercises[session.currentExerciseIndex];
  const index = exercise?.sets.findIndex((set) => !isSetComplete(set)) ?? -1;
  const set = exercise?.sets[index];
  if (
    session.id !== sessionId ||
    session.finishedAt !== undefined ||
    exercise?.id !== exerciseId ||
    !set ||
    set.id !== setId ||
    !repeatable(set) ||
    !sameLoad(set.loadSetup, values.loadSetup) ||
    set.loadSetup?.kind === 'split' ||
    repeatRevision(set) !== expected ||
    (set.otherSideReps === undefined) !==
      (values.otherSideReps === undefined) ||
    !entryIsValid(values, exercise.libraryId)
  )
    return session;

  const next = saveSetEntry(
    session,
    sessionId,
    exerciseId,
    setId,
    values,
    'always',
  );
  if (next !== session) {
    next.exercises[session.currentExerciseIndex].sets[index].repeatUndo = {
      source,
      weight: set.weight,
      reps: set.reps,
      ...(set.otherSideReps === undefined
        ? {}
        : { otherSideReps: set.otherSideReps }),
      ...(set.entered ? { entered: true } : {}),
    };
  }
  return next;
}

export function undoSetRepeat(
  session: WorkoutSession,
  sessionId: string,
  exerciseId: string,
  expected: WorkoutSet,
): WorkoutSession {
  if (session.id !== sessionId || session.finishedAt !== undefined)
    return session;
  const exercise = session.exercises.find(
    (candidate) => candidate.id === exerciseId,
  );
  const set = exercise?.sets.find((candidate) => candidate.id === expected.id);
  if (
    !set ||
    !set.repeatUndo ||
    !repeatable(set) ||
    repeatRevision(set) !== repeatRevision(expected)
  )
    return session;
  const before = set.repeatUndo;
  const restored = { ...set, weight: before.weight, reps: before.reps };
  if (before.otherSideReps !== undefined)
    restored.otherSideReps = before.otherSideReps;
  if (before.entered) restored.entered = true;
  delete restored.repeatUndo;
  if (!before.entered) delete restored.entered;
  return {
    ...session,
    exercises: session.exercises.map((candidate) =>
      candidate === exercise
        ? {
            ...candidate,
            sets: candidate.sets.map((row) => (row === set ? restored : row)),
          }
        : candidate,
    ),
  };
}

// New fragments carry their origin in the ID. The finish cutoff also excludes
// untagged legacy fragments created during the current session.
export function isPriorWorkout(
  item: WorkoutSession,
  session?: WorkoutSession,
): boolean {
  return (
    item.finishedAt !== undefined &&
    !isWorkoutFragment(item.id) &&
    (!session ||
      (item.id !== session.id && item.finishedAt <= session.startedAt))
  );
}
export function previousExercise(
  history: readonly WorkoutSession[],
  libraryId: string,
  session?: WorkoutSession,
): WorkoutExercise | undefined {
  return previousExerciseSource(history, libraryId, session)?.exercise;
}

export function previousExerciseSource(
  history: readonly WorkoutSession[],
  libraryId: string,
  session?: WorkoutSession,
) {
  // Keep the first matching exercise on ties without sorting or flattening
  // the complete training history on the way into a workout.
  let latest = -Infinity;
  let previous:
    { exercise: WorkoutExercise; workout: WorkoutSession } | undefined;
  for (const item of history) {
    if (
      item.finishedAt === undefined ||
      item.finishedAt <= latest ||
      !isPriorWorkout(item, session)
    )
      continue;
    // A routine can be finished while a planned exercise was skipped.
    // It must not hide an older exercise with recorded results.
    const match = item.exercises.find(
      (exercise) =>
        exerciseIdsMatch(exercise.libraryId, libraryId) &&
        (exercise.sets.some(isSetComplete) ||
          (exercise.cardio?.elapsedMs ?? 0) > 0),
    );
    if (match) {
      previous = { exercise: match, workout: item };
      latest = item.finishedAt;
    }
  }
  return previous;
}

export function previousEntry(
  history: readonly WorkoutSession[],
  libraryId: string,
  index: number,
  session?: WorkoutSession,
): WorkoutSet | undefined {
  const set = previousExercise(history, libraryId, session)?.sets[index];
  return set && isSetComplete(set) ? set : undefined;
}
