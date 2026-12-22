import {
  REST_NOTIFICATION_PREFIX,
  RestNotifications,
} from '../rest-notifications';
import { exerciseLibrary } from '../workout-catalog';
import { skipRest, startWorkout } from '../workout-engine';
import { WorkoutRepository } from '../workout-repository';

function port() {
  const scheduled = new Map([['unrelated', 'Other']]);
  return {
    scheduled,
    list: async () =>
      Array.from(scheduled, ([identifier, title]) => ({ identifier, title })),
    cancel: jest.fn(async (id: string) => {
      scheduled.delete(id);
    }),
    schedule: jest.fn(async (id: string, _deadline: number, title: string) => {
      scheduled.set(id, title);
    }),
  };
}
it('retains the current deadline, cancels the old deadline and leaves other requests alone', async () => {
  const native = port();
  const sync = new RestNotifications(native, () => 100);
  const rest = { id: 'session', restEndsAt: 200 };
  await sync.reconcile(rest, 'Rest complete', true);
  await sync.reconcile(rest, 'Rest complete', true);
  expect(native.schedule).toHaveBeenCalledTimes(1);
  await sync.reconcile({ ...rest, restEndsAt: 300 }, 'Rest complete', true);
  expect(native.cancel).toHaveBeenCalledWith(
    REST_NOTIFICATION_PREFIX + 'session.200',
  );
  await sync.reconcile(null, 'Rest complete', true);
  expect([...native.scheduled.keys()]).toEqual(['unrelated']);
});

it('never schedules expired, superseded or unauthorized requests', async () => {
  const native = port();
  const sync = new RestNotifications(native, () => 100);
  const rest = { id: 'session', restEndsAt: 200 };
  await sync.reconcile({ ...rest, restEndsAt: 100 }, 'Rest complete', true);
  await sync.reconcile(rest, 'Rest complete', false);
  const outdated = sync.reconcile(rest, 'Rest complete', true);
  await sync.reconcile(null, 'Rest complete', true);
  await outdated;
  expect(native.schedule).not.toHaveBeenCalled();
});

it('retries after a native scheduling error without rejecting the workout commit', async () => {
  const native = port();
  const sync = new RestNotifications(native, () => 100);
  const rest = { id: 'session', restEndsAt: 200 };
  native.schedule.mockRejectedValueOnce(new Error('Unavailable'));
  await expect(
    sync.reconcile(rest, 'Rest complete', true),
  ).resolves.toBeUndefined();
  await sync.reconcile(rest, 'Rest complete', true);
  expect(native.schedule).toHaveBeenCalledTimes(2);
});

it('cleans up other stale requests when one cancellation fails and retries before scheduling', async () => {
  const native = port();
  const first = REST_NOTIFICATION_PREFIX + 'session.200';
  const second = REST_NOTIFICATION_PREFIX + 'old-session.250';
  native.scheduled.set(first, 'Rest complete');
  native.scheduled.set(second, 'Rest complete');
  native.cancel.mockRejectedValueOnce(new Error('Cancellation unavailable'));
  const sync = new RestNotifications(native, () => 100);
  const active = { id: 'session', restEndsAt: 300 };

  await sync.reconcile(active, 'Rest complete', true);
  expect([...native.scheduled.keys()]).toEqual(['unrelated', first]);
  expect(native.schedule).not.toHaveBeenCalled();

  await sync.reconcile(active, 'Rest complete', true);
  expect([...native.scheduled.keys()]).toEqual([
    'unrelated',
    REST_NOTIFICATION_PREFIX + 'session.300',
  ]);
  expect(native.schedule).toHaveBeenCalledTimes(1);
});

it('reconciles a restored workout deadline and a committed skip across restarts', async () => {
  let saved: string | null = null;
  const storage = {
    getItem: async () => saved,
    setItem: async (_key: string, value: string) => {
      saved = value;
    },
  };
  const native = port();
  const active = {
    ...startWorkout(
      {
        id: 'plan',
        name: 'Plan',
        exerciseIds: ['barbell-bench-press'],
      },
      exerciseLibrary,
      1000,
    ),
    restEndsAt: 30_000,
  };
  const identifier = REST_NOTIFICATION_PREFIX + active.id + '.30000';
  const repository = new WorkoutRepository(storage);
  const initial = await repository.load();
  await repository.save({ ...initial, activeWorkout: active });
  native.scheduled.set(identifier, 'Rest complete');
  native.scheduled.set(
    REST_NOTIFICATION_PREFIX + 'stale.20000',
    'Rest complete',
  );

  const sync = new RestNotifications(native, () => 5000);
  let reconciliation: Promise<void> | undefined;
  const reopened = new WorkoutRepository(storage, (rest) => {
    reconciliation = sync.reconcile(rest, 'Rest complete', true);
  });
  const restored = await reopened.load();
  await reconciliation;
  expect(restored.activeWorkout).toMatchObject({
    id: active.id,
    restEndsAt: active.restEndsAt,
  });
  expect([...native.scheduled.keys()]).toEqual(['unrelated', identifier]);
  expect(native.schedule).not.toHaveBeenCalled();

  await reopened.save({ ...restored, activeWorkout: skipRest(active) });
  await reconciliation;
  expect([...native.scheduled.keys()]).toEqual(['unrelated']);
  expect(
    (await new WorkoutRepository(storage).load()).activeWorkout?.restEndsAt,
  ).toBeUndefined();
});

it('cancels a retained native alert when permission is revoked after app restart', async () => {
  const native = port();
  const rest = { id: 'session', restEndsAt: 30_000 };
  const id = REST_NOTIFICATION_PREFIX + rest.id + '.30000';
  await new RestNotifications(native, () => 5_000).reconcile(
    rest,
    'Rest complete',
    true,
  );
  expect(native.scheduled.get(id)).toBe('Rest complete');

  const reopened = new RestNotifications(native, () => 10_000);
  await reopened.reconcile(rest, 'Rest complete', false);
  expect(native.cancel).toHaveBeenCalledWith(id);
  expect([...native.scheduled.keys()]).toEqual(['unrelated']);

  await reopened.reconcile(rest, 'Rest complete', true);
  await reopened.reconcile(rest, 'Rest complete', true);
  expect(native.schedule).toHaveBeenCalledTimes(2);
  expect(native.scheduled.get(id)).toBe('Rest complete');
});

it('cancels a rest alert for a finished workout even if its old deadline is still present', async () => {
  const native = port();
  const sync = new RestNotifications(native, () => 5_000);
  const rest = { id: 'session', restEndsAt: 30_000 };

  await sync.reconcile(rest, 'Rest complete', true);
  expect(native.scheduled.size).toBe(2);

  const finished = { ...rest, finishedAt: 4_000 };
  await sync.reconcile(finished, 'Rest complete', true);
  await sync.reconcile(finished, 'Rest complete', true);
  expect(native.schedule).toHaveBeenCalledTimes(1);
  expect([...native.scheduled.keys()]).toEqual(['unrelated']);
});
