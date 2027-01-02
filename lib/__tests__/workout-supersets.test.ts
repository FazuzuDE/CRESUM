import { exerciseLibrary } from '../workout-catalog';
import {
  finishWorkout,
  moveWorkoutExercise,
  removeWorkoutExercises,
  restartRest,
  startWorkout,
  toggleSet,
  updateSet,
} from '../workout-engine';
import { emptyWorkoutState, WorkoutRepository } from '../workout-repository';
import { updateWorkoutSuperset } from '../workout-supersets';

function workout() {
  const session = startWorkout(
    {
      id: 'plan',
      name: 'Plan',
      exerciseIds: ['barbell-bench-press', 'barbell-back-squat'],
    },
    exerciseLibrary,
    1000,
  );
  return updateWorkoutSuperset(session, session.id, undefined, {
    exerciseIds: [session.exercises[0].id, session.exercises[1].id],
    memberRestSeconds: 0,
    roundRestSeconds: 65,
  });
}

function complete(session = workout(), set = 0, time = 2000) {
  const i = session.currentExerciseIndex;
  return toggleSet(
    updateSet(session, i, set, { weight: '30', reps: '6' }),
    i,
    set,
    time,
  ).session;
}

it('moves between members and rounds with separate pauses and never completes the next set', () => {
  const first = complete();
  expect(first.currentExerciseIndex).toBe(1);
  expect(first.restEndsAt).toBeUndefined();
  expect(first.exercises[1].sets[0].completedAt).toBeUndefined();
  const second = complete(first, 0, 3000);
  expect(second.currentExerciseIndex).toBe(0);
  expect(second.restEndsAt).toBe(68_000);
  expect(restartRest(second, 4000).restEndsAt).toBe(69_000);
  expect(second.exercises[0].sets[1].completedAt).toBeUndefined();
  const finished = finishWorkout(second, 4000);
  expect(finished.supersets).toEqual(second.supersets);
  expect(finished.exercises[1].sets[0].completedAt).toBe(3000);
});

it('preserves explicit order after reordering and reload, and dissolves the pair when a member is removed', async () => {
  const first = complete();
  const reordered = moveWorkoutExercise(first, first.exercises[1].id, 0);
  let raw: string | null = null;
  const storage = {
    getItem: async () => raw,
    setItem: async (_key: string, value: string) => {
      raw = value;
    },
  };
  const repository = new WorkoutRepository(storage);
  await repository.save({ ...emptyWorkoutState(), activeWorkout: reordered });
  const reopened = (await new WorkoutRepository(storage).load()).activeWorkout!;
  expect(reopened.supersets).toEqual(first.supersets);
  const next = complete(reopened, 0, 3000);
  expect(next.currentExerciseIndex).toBe(1);
  expect(next.restEndsAt).toBe(68_000);
  const { active } = removeWorkoutExercises(
    next,
    [first.exercises[1].id],
    false,
    'history-id',
  );
  expect(active.supersets).toBeUndefined();
  expect(active.exercises[0].sets[0].completedAt).toBe(2000);
});

it('keeps warm-ups outside the round and handles a shorter second exercise', () => {
  const seed = workout();
  seed.exercises[0].sets[0].type = 'warmup';
  seed.exercises[1].sets = seed.exercises[1].sets.slice(0, 1);
  const warmup = complete(seed);
  expect(warmup.currentExerciseIndex).toBe(0);
  expect(warmup.restEndsAt).toBe(92_000);
  const firstWorking = complete(warmup, 1, 3000);
  expect(firstWorking.currentExerciseIndex).toBe(1);
  const second = complete(firstWorking, 0, 4000);
  expect(second.currentExerciseIndex).toBe(0);
  expect(second.restEndsAt).toBe(69_000);
  expect(complete(second, 2, 5000).restEndsAt).toBeUndefined();
});

it('rejects duplicate member IDs and overlapping pairs without editing the schedule', () => {
  const seed = workout();
  const pair = seed.supersets![0];
  expect(updateWorkoutSuperset(seed, seed.id, undefined, pair)).toBe(seed);
  expect(
    updateWorkoutSuperset(seed, seed.id, pair.exerciseIds[0], {
      ...pair,
      exerciseIds: [pair.exerciseIds[0], pair.exerciseIds[0]],
    }),
  ).toBe(seed);
});
