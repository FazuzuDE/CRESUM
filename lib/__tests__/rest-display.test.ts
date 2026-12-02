import { RestDisplay } from '../rest-display';

const rest = { deadline: 2000, title: 'Rest timer' };

beforeEach(() => {
  jest.useFakeTimers({ now: 1000 });
});

afterEach(() => {
  jest.useRealTimers();
});

test('ends the system display at the saved deadline without writing workout state', async () => {
  const render = jest.fn(async () => {});
  const display = new RestDisplay(render);

  await display.reconcile(rest);
  await jest.advanceTimersByTimeAsync(999);
  expect(render.mock.calls).toEqual([[rest]]);

  await jest.advanceTimersByTimeAsync(1);
  expect(render.mock.calls).toEqual([[rest], [null]]);
});

test('extends the same countdown and cancels it immediately when rest is skipped', async () => {
  const render = jest.fn(async () => {});
  const display = new RestDisplay(render);
  const extended = {
    ...rest,
    deadline: 3000,
    nextExercise: 'Next exercise · Row',
  };

  await display.reconcile(rest);
  await display.reconcile(extended);
  await jest.advanceTimersByTimeAsync(1000);
  expect(render.mock.calls).toEqual([[rest], [extended]]);

  await display.reconcile(null);
  await jest.advanceTimersByTimeAsync(1000);
  expect(render.mock.calls).toEqual([[rest], [extended], [null]]);
});

test('clears expired timers when restoring a workout', async () => {
  const render = jest.fn(async () => {});
  const display = new RestDisplay(render);

  await display.reconcile({ ...rest, deadline: Date.now() });

  expect(render.mock.calls).toEqual([[null]]);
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
  const extended = display.reconcile({ ...rest, deadline: 3000 });
  const skipped = display.reconcile(null);
  failFirstRender(new Error('Native display unavailable'));
  await Promise.all([first, extended, skipped]);

  expect(render.mock.calls).toEqual([[rest], [null]]);
});
