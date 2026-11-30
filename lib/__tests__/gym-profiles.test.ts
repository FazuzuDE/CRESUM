import { createLocalBackup, parseLocalBackup } from '../local-backup';
import { resetLocalData } from '../local-data-reset';
import { STATE_KEY, WorkoutRepository } from '../workout-repository';
import { WorkoutStore } from '../workout-store';
import { toggleSet, updateSet } from '../workout-engine';
import type { GymProfile } from '../gym-profiles';

const bench = 'barbell-bench-press';
const template = { id: 'bench', name: 'Bench', exerciseIds: [bench] };
const north: Omit<GymProfile, 'id'> = {
  name: 'North',
  equipment: ['barbell', 'bench'],
  settings: { [bench]: 'Rack 4', 'seated-cable-row': 'Seat 3' },
};

async function setup() {
  const values = new Map<string, string>();
  const storage = {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: jest.fn(async (key: string, value: string) => {
      values.set(key, value);
    }),
    removeItem: async (key: string) => {
      values.delete(key);
    },
  };
  const repository = new WorkoutRepository(storage);
  const store = new WorkoutStore(repository);
  await store.load();
  return { storage, store, repository };
}

it('captures the chosen gym at start and retains its settings through edits, deletion, reload and backup', async () => {
  const { storage, store, repository } = await setup();
  expect(await store.changeGyms({ save: north })).toBe(true);
  expect(
    await store.changeGyms({
      save: { ...north, name: 'South', settings: { [bench]: 'Rack 2' } },
    }),
  ).toBe(true);
  const [first, second] = store.getSnapshot().data.gyms!.profiles;
  expect(first.id).not.toBe(second.id);
  expect(await store.changeGyms({ select: first.id })).toBe(true);
  store.start(template);
  expect(
    await store.changeGyms({
      id: first.id,
      save: { ...north, name: 'Renamed', settings: {} },
    }),
  ).toBe(true);
  expect(await store.changeGyms({ select: second.id })).toBe(true);
  expect(await store.changeGyms({ remove: first.id })).toBe(true);
  await store.load();
  expect(store.getSnapshot().data.activeWorkout?.gym).toEqual(first);
  store.updateWorkout(
    (active) =>
      toggleSet(updateSet(active, 0, 0, { weight: '50', reps: '10' }), 0, 0)
        .session,
  );
  const completed = await store.finish();
  expect(completed?.gym).toEqual({ ...first, settings: { [bench]: 'Rack 4' } });
  store.startEmpty('Free workout');
  await store.waitForPendingWrites();
  const backup = await parseLocalBackup(await createLocalBackup(storage));
  const restored = await new WorkoutRepository({
    ...storage,
    getItem: async (key) => backup.values[key] ?? null,
  }).load();
  expect(restored.gyms).toEqual({ profiles: [second], selectedId: second.id });
  expect(restored.activeWorkout?.gym).toEqual(second);
  expect(restored.history[0].gym).toEqual(completed?.gym);
  await resetLocalData(storage, () => store.waitForPendingWrites());
  const reset = await repository.load();
  expect(reset.gyms).toBeUndefined();
  expect(reset.history).toEqual([]);
  expect(reset.activeWorkout).toBeNull();
});

it('preserves the saved choice when a write fails and supports starting without a gym', async () => {
  const { storage, store } = await setup();
  await store.changeGyms({ save: north });
  const [gym] = store.getSnapshot().data.gyms!.profiles;
  await store.changeGyms({ select: gym.id });
  storage.setItem.mockRejectedValueOnce(new Error('Storage unavailable'));
  expect(await store.changeGyms({ select: undefined })).toBe(false);
  expect(JSON.parse((await storage.getItem(STATE_KEY))!).gyms.selectedId).toBe(
    gym.id,
  );
  expect(await store.changeGyms({ select: undefined })).toBe(true);
  store.start(template);
  expect(store.getSnapshot().data.activeWorkout?.gym).toBeUndefined();
});

it('preserves device gym context when cloud history replaces a workout', async () => {
  const { store } = await setup();
  await store.changeGyms({ save: north });
  const [gym] = store.getSnapshot().data.gyms!.profiles;
  await store.changeGyms({ select: gym.id });
  store.start(template);
  store.updateWorkout(
    (active) =>
      toggleSet(updateSet(active, 0, 0, { weight: '35', reps: '10' }), 0, 0)
        .session,
  );
  const completed = (await store.finish())!;
  const history = store.getSnapshot().data.history;
  expect(
    await store.applyCloudHistory(
      history,
      [{ ...completed, gym: undefined }],
      () => true,
    ),
  ).toBe(true);
  expect(store.getSnapshot().data.history[0].gym).toEqual(completed.gym);
});
