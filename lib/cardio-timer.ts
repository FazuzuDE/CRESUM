import { cardioExerciseIds } from './exercise-library';
export { cardioExerciseIds } from './exercise-library';

export type CardioIntervals = {
  workSeconds: number;
  restSeconds: number;
  rounds: number;
  cues: boolean;
};

export type CardioTimer = {
  exerciseId: (typeof cardioExerciseIds)[keyof typeof cardioExerciseIds];
  goalSeconds: number;
  elapsedMs: number;
  startedAt?: number;
  intervals?: CardioIntervals;
};

export const CARDIO_TIMERS_KEY = 'cresum.cardio-timers.v1';

export function isCardioExerciseId(
  id: string,
): id is CardioTimer['exerciseId'] {
  return (
    id === cardioExerciseIds.treadmill_walking ||
    id === cardioExerciseIds.stationary_bike ||
    id === cardioExerciseIds.elliptical ||
    id === cardioExerciseIds.treadmill_running ||
    id === cardioExerciseIds.indoor_rowing ||
    id === cardioExerciseIds.stair_climbing
  );
}

const intervalSeconds = ({
  workSeconds,
  restSeconds,
  rounds,
}: CardioIntervals) => workSeconds * rounds + restSeconds * (rounds - 1);

export function isCardioIntervals(value: unknown): value is CardioIntervals {
  if (!value || typeof value !== 'object') return false;
  const config = value as CardioIntervals;
  const { workSeconds, restSeconds, rounds, cues } = config;
  return (
    Number.isSafeInteger(workSeconds) &&
    workSeconds >= 1 &&
    workSeconds <= 7200 &&
    Number.isSafeInteger(restSeconds) &&
    restSeconds >= 0 &&
    restSeconds <= 7200 &&
    Number.isSafeInteger(rounds) &&
    rounds >= 1 &&
    rounds <= 99 &&
    typeof cues === 'boolean' &&
    intervalSeconds(config) >= 15 &&
    intervalSeconds(config) <= 7200
  );
}

export function startCardioIntervals(
  timer: CardioTimer,
  intervals: CardioIntervals,
  now: number,
): CardioTimer {
  if (
    timer.startedAt !== undefined ||
    timer.elapsedMs !== 0 ||
    !isCardioIntervals(intervals) ||
    !Number.isSafeInteger(now) ||
    now < 0
  )
    return timer;
  return {
    ...timer,
    goalSeconds: intervalSeconds(intervals),
    intervals,
    startedAt: now,
  };
}

export function cardioIntervalProgress(timer: CardioTimer, now: number) {
  const config = timer.intervals;
  if (!config) return undefined;
  const elapsed = cardioElapsed(timer, now);
  const work = config.workSeconds * 1000;
  const cycle = work + config.restSeconds * 1000;
  if (elapsed >= timer.goalSeconds * 1000)
    return {
      phase: 'done' as const,
      remaining: 0,
      completed: config.rounds,
      round: config.rounds,
    };
  const index = Math.floor(elapsed / cycle);
  const offset = elapsed % cycle;
  const working = offset < work;
  return {
    phase: working ? ('work' as const) : ('rest' as const),
    remaining: Math.ceil(((working ? work : cycle) - offset) / 1000),
    completed: index + (working ? 0 : 1),
    round: index + 1,
  };
}

export function isCardioTimer(value: unknown): value is CardioTimer {
  if (!value || typeof value !== 'object') return false;
  const timer = value as CardioTimer;
  return (
    isCardioExerciseId(timer.exerciseId) &&
    Number.isSafeInteger(timer.goalSeconds) &&
    timer.goalSeconds >= 15 &&
    timer.goalSeconds <= 7200 &&
    (timer.intervals === undefined ||
      (isCardioIntervals(timer.intervals) &&
        intervalSeconds(timer.intervals) === timer.goalSeconds)) &&
    Number.isSafeInteger(timer.elapsedMs) &&
    timer.elapsedMs >= 0 &&
    timer.elapsedMs <= timer.goalSeconds * 1000 &&
    (timer.startedAt === undefined ||
      (Number.isSafeInteger(timer.startedAt) && timer.startedAt >= 0))
  );
}

function validateCardioTimer(value: unknown): CardioTimer {
  if (!isCardioTimer(value)) throw new Error(CARDIO_TIMERS_KEY);
  return value;
}

export const cardioElapsed = (timer: CardioTimer, now: number) =>
  Math.min(
    timer.goalSeconds * 1000,
    timer.elapsedMs +
      (timer.startedAt === undefined ? 0 : Math.max(0, now - timer.startedAt)),
  );

export const pauseCardioTimer = (
  timer: CardioTimer,
  now: number,
): CardioTimer =>
  timer.startedAt === undefined
    ? timer
    : { ...timer, elapsedMs: cardioElapsed(timer, now), startedAt: undefined };

export function adjustCardioGoal(
  timer: CardioTimer,
  difference: number,
  now: number,
): CardioTimer {
  if (timer.intervals) return timer;
  const elapsedMs = cardioElapsed(timer, now);
  const goalSeconds = Math.min(
    7200,
    Math.max(15, Math.ceil(elapsedMs / 1000), timer.goalSeconds + difference),
  );
  return {
    ...timer,
    elapsedMs,
    goalSeconds,
    startedAt:
      timer.startedAt !== undefined &&
      elapsedMs < timer.goalSeconds * 1000 &&
      elapsedMs < goalSeconds * 1000
        ? now
        : undefined,
  };
}

export function readCardioTimers(raw: string | null): Map<string, CardioTimer> {
  if (!raw) return new Map();
  const value = JSON.parse(raw);
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error(CARDIO_TIMERS_KEY);
  return new Map(
    Object.entries(value).map(([id, timer]) => [
      id,
      validateCardioTimer(timer),
    ]),
  );
}

type CardioStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<unknown>;
};

let pendingWrite: Promise<unknown> = Promise.resolve();

export const waitForCardioWrites = () => pendingWrite;

export async function loadCardioTimers(
  storage: Pick<CardioStorage, 'getItem'>,
) {
  await waitForCardioWrites();
  return readCardioTimers(await storage.getItem(CARDIO_TIMERS_KEY));
}

export function saveCardioTimer(
  storage: CardioStorage,
  sessionId: string,
  timer: CardioTimer,
) {
  const next = pendingWrite.then(async () => {
    const timers = readCardioTimers(await storage.getItem(CARDIO_TIMERS_KEY));
    timers.set(sessionId, timer);
    await storage.setItem(
      CARDIO_TIMERS_KEY,
      JSON.stringify(Object.fromEntries(timers)),
    );
  });
  pendingWrite = next.catch(() => {});
  return next;
}
