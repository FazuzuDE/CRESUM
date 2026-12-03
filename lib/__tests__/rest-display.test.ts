import { RestDisplay } from '../rest-display';
import {
  isCurrentRestCommand,
  openWorkoutDisplayUrl,
  parseWorkoutDisplayLink,
  restDisplayUrl,
} from '../workout-display-links';

const workout = { sessionId: 'session', startedAt: 500, title: 'Workout' };
const rest = {
  ...workout,
  rest: {
    deadline: 2000,
    title: 'Rest timer',
    skipLabel: 'Skip rest',
    extendLabel: 'Add 30 seconds',
    extendUrl: restDisplayUrl('extend', workout.sessionId, 2000),
    skipUrl: restDisplayUrl('skip', workout.sessionId, 2000),
  },
};

beforeEach(() => {
  jest.useFakeTimers({ now: 1000 });
});

afterEach(() => {
  jest.useRealTimers();
});

test('switches to elapsed workout time at the saved deadline', async () => {
  const render = jest.fn(async () => {});
  const display = new RestDisplay(render);

  await display.reconcile(rest);
  await jest.advanceTimersByTimeAsync(999);
  expect(render.mock.calls).toEqual([[rest]]);

  await jest.advanceTimersByTimeAsync(1);
  expect(render.mock.calls).toEqual([[rest], [workout]]);
});

test('extends the same countdown and switches immediately when rest is skipped', async () => {
  const render = jest.fn(async () => {});
  const display = new RestDisplay(render);
  const extended = {
    ...rest,
    rest: { ...rest.rest, deadline: 3000, nextExercise: 'Next exercise · Row' },
  };

  await display.reconcile(rest);
  await display.reconcile(extended);
  await jest.advanceTimersByTimeAsync(1000);
  expect(render.mock.calls).toEqual([[rest], [extended]]);

  await display.reconcile(workout);
  await jest.advanceTimersByTimeAsync(1000);
  expect(render.mock.calls).toEqual([[rest], [extended], [workout]]);
});

test('clears expired timers when restoring a workout', async () => {
  const render = jest.fn(async () => {});
  const display = new RestDisplay(render);

  await display.reconcile({
    ...rest,
    rest: { ...rest.rest, deadline: Date.now() },
  });

  expect(render.mock.calls).toEqual([[workout]]);
  expect(jest.getTimerCount()).toBe(0);
});

test('serializes native calls and drops intermediate states after a native failure', async () => {
  const render = jest.fn(async () => {});
  let failFirstRender!: (error: Error) => void;
  render.mockImplementationOnce(
    () =>
      new Promise((_, reject) => {
        failFirstRender = reject;
      }),
  );
  const display = new RestDisplay(render);

  const first = display.reconcile(rest);
  await Promise.resolve();
  const extended = display.reconcile({
    ...rest,
    rest: { ...rest.rest, deadline: 3000 },
  });
  const skipped = display.reconcile(null);
  failFirstRender(new Error('Native display unavailable'));
  await Promise.all([first, extended, skipped]);

  expect(render.mock.calls).toEqual([[rest], [null]]);
});

test('clears the display and deadline when the workout ends', async () => {
  const render = jest.fn(async () => {});
  const display = new RestDisplay(render);
  await display.reconcile(rest);
  await display.reconcile(null);
  await jest.advanceTimersByTimeAsync(2000);
  expect(render.mock.calls).toEqual([[rest], [null]]);
  expect(jest.getTimerCount()).toBe(0);
});

test('parses only workout links and requires a current, unexpired rest snapshot for a command', () => {
  expect(parseWorkoutDisplayLink(openWorkoutDisplayUrl)).toEqual({
    action: 'open',
  });
  expect(parseWorkoutDisplayLink('cresum://?workoutActivity=open')).toEqual({
    action: 'open',
  });
  const id = 'session + ß';
  const target = parseWorkoutDisplayLink(restDisplayUrl('extend', id, 2000));
  expect(target).toEqual({ action: 'extend', sessionId: id, deadline: 2000 });
  if (!target || target.action === 'open')
    throw Error('Expected a rest command');
  const active = { id, restEndsAt: 2000 };
  expect(isCurrentRestCommand(target, active, 1999)).toBe(true);
  expect(
    isCurrentRestCommand(target, { ...active, restEndsAt: 32_000 }, 1999),
  ).toBe(false);
  expect(
    isCurrentRestCommand(target, { ...active, restEndsAt: undefined }, 1999),
  ).toBe(false);
  expect(isCurrentRestCommand(target, { ...active, id: 'later' }, 1999)).toBe(
    false,
  );
  expect(
    isCurrentRestCommand(target, { ...active, finishedAt: 1999 }, 1999),
  ).toBe(false);
  expect(isCurrentRestCommand(target, active, 2000)).toBe(false);
  expect(
    parseWorkoutDisplayLink('https://example.com/?workoutActivity=open'),
  ).toBeUndefined();
  expect(
    parseWorkoutDisplayLink(
      'cresum:///?workoutActivity=skip&session=%&deadline=2000',
    ),
  ).toBeUndefined();
  expect(
    parseWorkoutDisplayLink(restDisplayUrl('skip', id, 1e20)),
  ).toBeUndefined();
});
