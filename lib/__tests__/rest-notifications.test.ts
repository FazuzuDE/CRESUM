import {
  REST_NOTIFICATION_PREFIX,
  RestNotifications,
} from '../rest-notifications';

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
