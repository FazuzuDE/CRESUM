import { createLocalBackup, parseLocalBackup } from '../local-backup';
import { readCompletedWorkout, WorkoutRepository } from '../workout-repository';
import { WorkoutStore } from '../workout-store';
import { toggleSet, updateSet } from '../workout-engine';

it('stores and corrects a rating for the completed ID through retries, backups and cloud replacement', async () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: async (key: string) => data.get(key) ?? null,
    setItem: jest.fn(async (key: string, value: string) => {
      data.set(key, value);
    }),
    removeItem: async (key: string) => {
      data.delete(key);
    },
  };
  const repository = new WorkoutRepository(storage);
  const store = new WorkoutStore(repository);
  await store.load();
  store.start({
    id: 'bench',
    name: 'Bench',
    exerciseIds: ['barbell-bench-press'],
  });
  const id = store.getSnapshot().data.activeWorkout!.id;
  expect(await store.setSessionEffort(id, 8)).toBe(false);
  store.updateWorkout(
    (active) =>
      toggleSet(updateSet(active, 0, 0, { weight: '45', reps: '10' }), 0, 0)
        .session,
  );
  const finished = (await store.finish())!;
  expect(finished.effort).toBeUndefined();
  expect(readCompletedWorkout(finished).effort).toBeUndefined();
  for (const invalid of [0, 11, 1.5, NaN]) {
    expect(await store.setSessionEffort(id, invalid)).toBe(false);
    expect(() =>
      readCompletedWorkout({ ...finished, effort: invalid }),
    ).toThrow();
  }

  storage.setItem.mockRejectedValueOnce(Error('Storage unavailable'));
  expect(await store.setSessionEffort(id, 8)).toBe(false);
  expect((await repository.load()).history[0].effort).toBeUndefined();
  expect(await store.setSessionEffort(id, 8)).toBe(true);
  const writes = storage.setItem.mock.calls.length;
  expect(await store.setSessionEffort(id, 8)).toBe(true);
  expect(storage.setItem.mock.calls).toHaveLength(writes);
  expect(await store.setSessionEffort(id, 6)).toBe(true);
  expect(
    await store.applyCloudHistory(
      store.getSnapshot().data.history,
      [{ ...finished }],
      () => true,
    ),
  ).toBe(true);
  expect((await repository.load()).history).toEqual([
    { ...finished, effort: 6 },
  ]);

  const backup = await parseLocalBackup(await createLocalBackup(storage));
  const restored = await new WorkoutRepository({
    ...storage,
    getItem: async (key) => backup.values[key] ?? null,
  }).load();
  expect(restored.history[0].effort).toBe(6);
  expect(await store.setSessionEffort(id, undefined)).toBe(true);
  expect((await repository.load()).history[0].effort).toBeUndefined();
});
