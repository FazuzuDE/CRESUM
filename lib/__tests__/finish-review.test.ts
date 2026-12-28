import { finishReview } from '../finish-review';
import { finishWorkout, startWorkout } from '../workout-engine';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
const session = startWorkout(defaultTemplates[0], exerciseLibrary, 10000);
it.each<[number, number, number | null]>([
  [14, 17, 82],
  [199, 200, 99],
  [17, 17, 100],
  [0, 2, 0],
  [0, 0, null],
])('counts %i of %i', (done, total, percent) => {
  const exercise = session.exercises[0];
  const sets = Array.from({ length: total }, (_, i) => ({
    ...exercise.sets[0],
    completedAt: i < done ? 0 : undefined,
  }));
  expect(
    finishReview({ ...session, exercises: [{ ...exercise, sets }] }),
  ).toMatchObject({ done, total, percent });
});

it('keeps elapsed cardio independent of strength progress and empty validation', () => {
  const timed = {
    ...session.exercises[0],
    libraryId: 'treadmill-walking',
    sets: [],
    cardio: {
      exerciseId: 'treadmill-walking' as const,
      goalSeconds: 60,
      elapsedMs: 0,
      startedAt: 11000,
    },
  };
  const active = { ...session, exercises: [timed] };
  expect(() => finishWorkout(active, 11000)).toThrow();
  expect(finishReview(active, 12500)).toMatchObject({
    percent: null,
    pending: [{ elapsed: 1500 }],
  });
  expect(finishWorkout(active, 12500).exercises[0].cardio?.elapsedMs).toBe(
    1500,
  );
  expect(finishReview(active, 71000).completed).toHaveLength(1);
});
