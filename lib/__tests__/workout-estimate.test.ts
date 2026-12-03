import {
  remainingWorkoutEstimate,
  workoutEstimatePlan,
  workoutEstimateSamples,
} from '../workout-estimate';
import type {
  WorkoutExercise,
  WorkoutSession,
  WorkoutSet,
} from '../workout-model';

const start = 2_000_000;
const pending = (id: string, extra?: Partial<WorkoutSet>): WorkoutSet => ({
  id,
  weight: '35',
  reps: '8',
  ...extra,
});
const bench = (sets: WorkoutSet[], id = 'bench'): WorkoutExercise => ({
  id,
  libraryId: 'barbell-bench-press',
  name: 'Bench',
  muscle: 'Chest',
  sets,
});
const squat = (sets: WorkoutSet[]): WorkoutExercise => ({
  id: 'squat',
  libraryId: 'barbell-back-squat',
  name: 'Squat',
  muscle: 'Legs',
  sets,
});
const session = (
  exercises: WorkoutExercise[],
  extra?: Partial<WorkoutSession>,
): WorkoutSession => ({
  id: 'active',
  templateId: 'template',
  name: 'Workout',
  startedAt: start,
  currentExerciseIndex: 0,
  restDurationSeconds: 30,
  exercises,
  ...extra,
});
const past = (id: string, work: number) =>
  session(
    [
      bench([
        pending('b', {
          completedAt: 100_000,
          plannedRestAfterSeconds: 30,
          observedRestAfterMs: 35_000,
        }),
      ]),
      squat([
        pending('s', {
          completedAt: 135_000 + work,
          plannedRestAfterSeconds: 30,
          observedRestAfterMs: 30_000,
        }),
      ]),
      bench([pending('b2', { completedAt: 165_000 + work * 2 })], 'bench-next'),
    ],
    { id, startedAt: 20_000, finishedAt: 400_000 },
  );
const recent = [past('old-1', 20_000), past('old-2', 30_000)];

it('requires observed starts in two comparable workouts and preserves the active snapshot', () => {
  const active = session([bench([pending('1'), pending('2')])], {
    restEndsAt: start + 40_000,
  });
  const snapshot = structuredClone(active);
  expect(
    workoutEstimatePlan(
      active,
      workoutEstimateSamples(recent.slice(0, 1), start),
    ),
  ).toEqual({ kind: 'unknown' });
  const plan = workoutEstimatePlan(
    active,
    workoutEstimateSamples(recent, start),
  );
  expect(plan).toMatchObject({ strength: { lowMs: 70_000, highMs: 90_000 } });
  expect(remainingWorkoutEstimate(active, plan, start)).toEqual({
    kind: 'range',
    lowMinutes: 1,
    highMinutes: 3,
  });
  expect(
    remainingWorkoutEstimate({ ...active, restEndsAt: undefined }, plan, start),
  ).toEqual({ kind: 'range', lowMinutes: 1, highMinutes: 2 });
  expect(remainingWorkoutEstimate(active, plan, start - 1)).toEqual({
    kind: 'unknown',
  });
  expect(active).toEqual(snapshot);
});

it('keeps strength observations when more recent workouts contain cardio', () => {
  const ride: WorkoutExercise = {
    ...bench([], 'ride'),
    libraryId: 'upright-stationary-bike',
    cardio: {
      exerciseId: 'upright-stationary-bike',
      goalSeconds: 90,
      elapsedMs: 90_000,
    },
  };
  const cardioHistory = Array.from({ length: 20 }, (_, index) =>
    session([ride], {
      id: `ride-${index}`,
      startedAt: 500_000 + index * 10_000,
      finishedAt: 600_000 + index * 10_000,
    }),
  );
  const mixed = past('mixed', 60_000);
  mixed.exercises.push(ride);
  mixed.finishedAt = 900_000;
  const active = session([bench([pending('1')])]);

  expect(
    workoutEstimatePlan(
      active,
      workoutEstimateSamples([...recent, ...cardioHistory, mixed], start),
    ),
  ).toMatchObject({ strength: { lowMs: 20_000, highMs: 30_000 } });
});

it('uses superset round/member rest and adds observed transition time only once', () => {
  const active = session(
    [bench([pending('1'), pending('2')]), squat([pending('3'), pending('4')])],
    {
      supersets: [
        {
          exerciseIds: ['bench', 'squat'],
          memberRestSeconds: 5,
          roundRestSeconds: 40,
        },
      ],
    },
  );
  const plan = workoutEstimatePlan(
    active,
    workoutEstimateSamples(recent, start),
  );
  expect(plan).toMatchObject({ strength: { lowMs: 140_000, highMs: 180_000 } });
  const noComparableWarmup = session([
    bench([pending('1', { type: 'warmup' })]),
  ]);
  expect(
    workoutEstimatePlan(
      noComparableWarmup,
      workoutEstimateSamples(recent, start),
    ),
  ).toEqual({ kind: 'unknown' });
});

it('combines strength with timed HIIT and updates as it runs, pauses or reaches its goal', () => {
  const timer = {
    exerciseId: 'upright-stationary-bike' as const,
    goalSeconds: 90,
    elapsedMs: 0,
    startedAt: start,
    intervals: { workSeconds: 30, restSeconds: 30, rounds: 2, cues: false },
  };
  const ride: WorkoutExercise = {
    ...bench([], 'ride'),
    libraryId: timer.exerciseId,
    cardio: timer,
  };
  const mixed = session([ride, bench([pending('1')])]);
  const plan = workoutEstimatePlan(
    mixed,
    workoutEstimateSamples(recent, start),
  );
  expect(remainingWorkoutEstimate(mixed, plan, start)).toEqual({
    kind: 'range',
    lowMinutes: 1,
    highMinutes: 2,
  });
  const paused = session([
    { ...ride, cardio: { ...timer, elapsedMs: 30_000, startedAt: undefined } },
  ]);
  const cardioOnly = workoutEstimatePlan(
    paused,
    workoutEstimateSamples([], start),
  );
  expect(remainingWorkoutEstimate(paused, cardioOnly, start + 360_000)).toEqual(
    { kind: 'range', lowMinutes: 1, highMinutes: 1 },
  );
  const running = session([ride]);
  expect(remainingWorkoutEstimate(running, cardioOnly, start + 90_000)).toEqual(
    { kind: 'complete' },
  );
});

it('recomputes after skipping a set or substituting an exercise', () => {
  const samples = workoutEstimateSamples(recent, start);
  const active = session([bench([pending('1'), pending('2')])]);
  expect(workoutEstimatePlan(active, samples)).toMatchObject({
    strength: { lowMs: 70_000 },
  });
  expect(
    workoutEstimatePlan(session([bench([pending('1')])]), samples),
  ).toMatchObject({ strength: { lowMs: 20_000 } });
  expect(
    workoutEstimatePlan(
      session([{ ...bench([pending('1')]), libraryId: 'unseen' }]),
      samples,
    ),
  ).toEqual({ kind: 'unknown' });
});
