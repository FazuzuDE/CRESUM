import { cardioElapsed } from './cardio-timer';
import { canonicalExerciseId } from './exercise-library';
import {
  exerciseRestPreference,
  remainingRestSeconds,
  restSecondsForExercise,
} from './workout-engine';
import { isWorkoutFragment } from './workout-fragment-id';
import {
  isSetComplete,
  type WorkoutExercise,
  type WorkoutSession,
  type WorkoutSet,
} from './workout-model';
import { nextSupersetSet } from './workout-supersets';

type Range = { lowMs: number; highMs: number };
type Samples = {
  sets: Map<string, Range>;
  transitions: Map<string, Range>;
};
type Observation = { workoutId: string; ms: number };

const exerciseKey = (id: string) => canonicalExerciseId(id) ?? id;
const setKey = (id: string, set: WorkoutSet) =>
  JSON.stringify([
    exerciseKey(id),
    set.type === 'warmup',
    set.otherSideReps !== undefined,
    set.dropSegments?.length ?? 0,
  ]);
const transitionKey = (from: string, to: string) =>
  JSON.stringify([exerciseKey(from), exerciseKey(to)]);

function measuredRanges(observations: Map<string, Observation[]>) {
  const ranges = new Map<string, Range>();
  for (const [key, values] of observations) {
    if (new Set(values.map(({ workoutId }) => workoutId)).size < 2) continue;
    const times = values.map(({ ms }) => ms).sort((a, b) => a - b);
    const last = times.length - 1;
    ranges.set(key, {
      lowMs: times[Math.floor(last / 4)],
      highMs: times[Math.ceil((3 * last) / 4)],
    });
  }
  return ranges;
}

export function workoutEstimateSamples(
  history: readonly WorkoutSession[],
  startedAt: number,
): Samples {
  const sets = new Map<string, Observation[]>();
  const transitions = new Map<string, Observation[]>();
  const add = (
    observations: Map<string, Observation[]>,
    key: string,
    ms: number,
    workoutId: string,
  ) => {
    const sample = { workoutId, ms };
    const prior = observations.get(key);
    if (prior) prior.push(sample);
    else observations.set(key, [sample]);
  };
  const previous = history
    .filter(
      (workout) =>
        !isWorkoutFragment(workout.id) &&
        Number.isFinite(workout.finishedAt) &&
        workout.finishedAt! > workout.startedAt &&
        workout.finishedAt! <= startedAt,
    )
    .sort((a, b) => b.finishedAt! - a.finishedAt!);
  const seen = new Set<string>();
  for (const workout of previous) {
    if (seen.size === 20) break;
    // Cardio can inflate an inferred set duration. Skip these workouts before
    // counting them toward the strength history limit.
    if (seen.has(workout.id) || workout.exercises.some(({ cardio }) => cardio))
      continue;
    seen.add(workout.id);
    const timeline = workout.exercises
      .flatMap((exercise) =>
        exercise.sets
          .filter(
            (set) =>
              Number.isFinite(set.completedAt) &&
              set.completedAt! >= workout.startedAt &&
              set.completedAt! <= workout.finishedAt!,
          )
          .map((set) => ({ exercise, set, at: set.completedAt! })),
      )
      .sort((a, b) => a.at - b.at);
    for (let i = 1; i < timeline.length; i += 1) {
      const before = timeline[i - 1];
      const current = timeline[i];
      const rest = before.set.observedRestAfterMs;
      const planned = before.set.plannedRestAfterSeconds;
      if (
        rest === undefined ||
        !Number.isSafeInteger(rest) ||
        rest < 0 ||
        planned === undefined ||
        !Number.isFinite(planned) ||
        planned < 0 ||
        timeline[i - 2]?.at === before.at ||
        timeline[i + 1]?.at === current.at
      )
        continue;
      const work = current.at - before.at - rest;
      if (work <= 0) continue;
      add(
        sets,
        setKey(current.exercise.libraryId, current.set),
        work,
        workout.id,
      );
      if (before.exercise.id !== current.exercise.id) {
        add(
          transitions,
          transitionKey(before.exercise.libraryId, current.exercise.libraryId),
          Math.max(0, rest - planned * 1000),
          workout.id,
        );
      }
    }
  }
  return {
    sets: measuredRanges(sets),
    transitions: measuredRanges(transitions),
  };
}

export type WorkoutEstimatePlan =
  | { kind: 'unknown' }
  | { kind: 'planned'; strength: Range; referenceMs: number };

function nextPendingExercise(exercises: WorkoutExercise[], index: number) {
  for (let offset = 1; offset <= exercises.length; offset += 1) {
    const next = (index + offset) % exercises.length;
    if (exercises[next].sets.some((set) => !isSetComplete(set))) return next;
  }
  return -1;
}

export function workoutEstimatePlan(
  session: WorkoutSession,
  samples: Samples,
  preferences?: Readonly<Record<string, number>>,
): WorkoutEstimatePlan {
  const exercises = session.exercises.map((exercise) => ({
    ...exercise,
    sets: [...exercise.sets],
  }));
  const projected = { ...session, exercises };
  const strength = { lowMs: 0, highMs: 0 };
  let index = session.currentExerciseIndex;
  if (!exercises[index]?.sets.some((set) => !isSetComplete(set)))
    index = nextPendingExercise(exercises, index);
  while (index >= 0) {
    const exercise = exercises[index];
    const setIndex = exercise.sets.findIndex((set) => !isSetComplete(set));
    const set = exercise.sets[setIndex];
    const range = samples.sets.get(setKey(exercise.libraryId, set));
    if (!range) return { kind: 'unknown' };
    strength.lowMs += range.lowMs;
    strength.highMs += range.highMs;
    exercise.sets[setIndex] = { ...set, completedAt: 0 };
    const superset = nextSupersetSet(projected, index, setIndex);
    const next =
      superset?.exerciseIndex ??
      (exercise.sets.some((item) => !isSetComplete(item))
        ? index
        : nextPendingExercise(exercises, index));
    if (next < 0) break;
    const rest =
      superset?.restSeconds ??
      (set.type ? session.setTypeRestSeconds?.[set.type] : undefined) ??
      restSecondsForExercise(
        session,
        exercise,
        exerciseRestPreference(preferences, exercise.libraryId),
        set.type,
      );
    const transition =
      next === index
        ? undefined
        : samples.transitions.get(
            transitionKey(exercise.libraryId, exercises[next].libraryId),
          );
    strength.lowMs += rest * 1000 + (transition?.lowMs ?? 0);
    strength.highMs += rest * 1000 + (transition?.highMs ?? 0);
    index = next;
  }
  const referenceMs = session.exercises.reduce(
    (latest, exercise) =>
      exercise.sets.reduce(
        (at, set) => Math.max(at, set.completedAt ?? at),
        Math.max(latest, exercise.cardio?.startedAt ?? latest),
      ),
    session.startedAt,
  );
  return { kind: 'planned', strength, referenceMs };
}

export function remainingWorkoutEstimate(
  session: WorkoutSession,
  plan: WorkoutEstimatePlan,
  now: number,
) {
  if (session.finishedAt !== undefined) return { kind: 'complete' } as const;
  if (plan.kind === 'unknown' || now < plan.referenceMs)
    return { kind: 'unknown' } as const;
  const cardioMs = session.exercises.reduce(
    (total, { cardio }) =>
      total +
      (cardio
        ? Math.max(0, cardio.goalSeconds * 1000 - cardioElapsed(cardio, now))
        : 0),
    0,
  );
  if (plan.strength.highMs === 0 && cardioMs === 0)
    return { kind: 'complete' } as const;
  const activeCardio = session.exercises[session.currentExerciseIndex]?.cardio;
  const restMs = remainingRestSeconds(session, now) * 1000;
  const overlap =
    activeCardio?.startedAt === undefined
      ? 0
      : Math.min(
          restMs,
          Math.max(
            0,
            activeCardio.goalSeconds * 1000 - cardioElapsed(activeCardio, now),
          ),
        );
  const timedMs = cardioMs + restMs - overlap;
  return {
    kind: 'range',
    lowMinutes: Math.floor((plan.strength.lowMs + timedMs) / 60_000),
    highMinutes: Math.ceil((plan.strength.highMs + timedMs) / 60_000),
  } as const;
}
