import {
  adjustCardioGoal,
  cardioElapsed,
  cardioIntervalProgress,
  pauseCardioTimer,
  startCardioIntervals,
  isCardioTimer,
  readCardioTimers,
  isCardioExerciseId,
  type CardioTimer,
} from '../cardio-timer';

const timer: CardioTimer = {
  exerciseId: 'treadmill-walking',
  goalSeconds: 60,
  elapsedMs: 5000,
  startedAt: 10000,
};

it('restores running time and caps it at the goal or the workout finish', () => {
  const restored = readCardioTimers(JSON.stringify({ session: timer })).get(
    'session',
  )!;
  expect(cardioElapsed(restored, 30000)).toBe(25000);
  expect(cardioElapsed(restored, 90000)).toBe(60000);
  expect(cardioElapsed({ ...restored, startedAt: undefined }, 90000)).toBe(
    5000,
  );
});

it('preserves elapsed time when adjusting the goal and does not resume after expiration', () => {
  expect(adjustCardioGoal(timer, -30, 55000)).toEqual({
    ...timer,
    elapsedMs: 50000,
    goalSeconds: 50,
    startedAt: undefined,
  });
  expect(adjustCardioGoal(timer, 15, 90000)).toEqual({
    ...timer,
    elapsedMs: 60000,
    goalSeconds: 75,
    startedAt: undefined,
  });
});

it('recognizes the elliptical without allowing strength ids to start cardio', () => {
  expect(isCardioExerciseId('elliptical-trainer')).toBe(true);
  expect(isCardioExerciseId('chin-up')).toBe(false);
  expect(
    readCardioTimers(
      JSON.stringify({
        elliptical: { ...timer, exerciseId: 'elliptical-trainer' },
      }),
    ).get('elliptical')?.exerciseId,
  ).toBe('elliptical-trainer');
});

it('restores HIIT phases and ends immediately after the final work phase', () => {
  const running = startCardioIntervals(
    { ...timer, elapsedMs: 0, startedAt: undefined },
    { workSeconds: 30, restSeconds: 20, rounds: 3, cues: true },
    10_000,
  );
  expect(running.goalSeconds).toBe(130);
  const restored = readCardioTimers(JSON.stringify({ session: running })).get(
    'session',
  )!;
  expect(cardioIntervalProgress(restored, 40_000)).toEqual({
    phase: 'rest',
    remaining: 20,
    round: 1,
    completed: 1,
  });
  const paused = pauseCardioTimer(restored, 55_000);
  expect(cardioIntervalProgress(paused, 100_000)).toEqual({
    phase: 'rest',
    remaining: 5,
    round: 1,
    completed: 1,
  });
  const resumed = { ...paused, startedAt: 100_000 };
  expect(cardioIntervalProgress(resumed, 105_000)).toEqual({
    phase: 'work',
    remaining: 30,
    round: 2,
    completed: 1,
  });
  expect(cardioIntervalProgress(resumed, 250_000)).toEqual({
    phase: 'done',
    remaining: 0,
    round: 3,
    completed: 3,
  });
  expect(adjustCardioGoal(resumed, 15, 110_000)).toBe(resumed);
});

it('supports consecutive rounds and rejects an invalid or mismatched interval plan', () => {
  const idle = { ...timer, elapsedMs: 0, startedAt: undefined };
  const config = { workSeconds: 15, restSeconds: 0, rounds: 2, cues: false };
  const running = startCardioIntervals(idle, config, 0);
  expect(cardioIntervalProgress(running, 15_000)).toEqual({
    phase: 'work',
    remaining: 15,
    round: 2,
    completed: 1,
  });
  expect(isCardioTimer({ ...running, goalSeconds: 31 })).toBe(false);
  expect(startCardioIntervals(idle, { ...config, rounds: 0 }, 0)).toBe(idle);
  expect(startCardioIntervals(idle, { ...config, workSeconds: 7200 }, 0)).toBe(
    idle,
  );
  expect(startCardioIntervals(running, { ...config, rounds: 3 }, 0)).toBe(
    running,
  );
});
