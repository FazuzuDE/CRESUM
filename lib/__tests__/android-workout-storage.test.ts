import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createAndroidWorkoutStorage } from '../android-workout-storage';
import {
  createLocalBackup,
  parseLocalBackup,
  recoverLocalRestore,
  restoreLocalBackup,
  RESTORE_JOURNAL_KEY,
} from '../local-backup';
import { LOCAL_DATA_KEYS, resetLocalData } from '../local-data-reset';
import {
  finishWorkout,
  startWorkout,
  toggleSet,
  updateSet,
} from '../workout-engine';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
import { STATE_KEY, WorkoutRepository } from '../workout-repository';
import { WorkoutStore } from '../workout-store';

const mib = 1024 ** 2;
const hash = (value: unknown) =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex');

function limitedStorage() {
  const values = new Map<string, string>();
  return {
    values,
    getItem: jest.fn(async (key: string) => {
      const value = values.get(key) ?? null;
      if (value && Buffer.byteLength(value) >= 2 * mib)
        throw Error('Legacy row is too large to read.');
      return value;
    }),
    setItem: jest.fn(async (key: string, value: string) => {
      const size = [...values].reduce(
        (sum, [storedKey, stored]) =>
          sum + (storedKey === key ? 0 : Buffer.byteLength(stored)),
        Buffer.byteLength(value),
      );
      if (size > 6 * mib) throw Error('Legacy database is full.');
      values.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      values.delete(key);
    }),
  };
}

function sqliteStorage(path: string) {
  const db = new DatabaseSync(path);
  db.exec(
    'CREATE TABLE IF NOT EXISTS storage (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)',
  );
  const read = db.prepare('SELECT value FROM storage WHERE key = ?');
  const write = db.prepare('INSERT OR REPLACE INTO storage VALUES (?, ?)');
  const remove = db.prepare('DELETE FROM storage WHERE key = ?');
  return {
    getItem: async (key: string) =>
      (read.get(key)?.value as string | undefined) ?? null,
    setItem: async (key: string, value: string) => {
      write.run(key, value);
    },
    removeItem: async (key: string) => {
      remove.run(key);
    },
    close: () => db.close(),
  };
}

it('preserves the prior copy until SQLite commits and prevents its return after deletion', async () => {
  const legacy = limitedStorage();
  const database = limitedStorage();
  const storage = createAndroidWorkoutStorage(legacy, database);
  await legacy.setItem(STATE_KEY, 'previous state');
  await legacy.setItem('appearance', 'dark');
  expect(await storage.getItem(STATE_KEY)).toBe('previous state');
  database.setItem.mockRejectedValueOnce(Error('SQLite write failed'));
  await expect(storage.setItem(STATE_KEY, 'failed state')).rejects.toThrow(
    'SQLite write failed',
  );
  expect(await storage.getItem(STATE_KEY)).toBe('previous state');

  legacy.removeItem.mockRejectedValueOnce(Error('Legacy cleanup failed'));
  await storage.setItem(STATE_KEY, 'committed state');
  expect(await storage.getItem(STATE_KEY)).toBe('committed state');
  expect(await legacy.getItem(STATE_KEY)).toBe('previous state');

  const reopened = createAndroidWorkoutStorage(legacy, database);
  legacy.removeItem.mockRejectedValueOnce(Error('Legacy cleanup failed'));
  await expect(reopened.removeItem(STATE_KEY)).rejects.toThrow(
    'Legacy cleanup failed',
  );
  expect(await reopened.getItem(STATE_KEY)).toBe('committed state');
  await reopened.removeItem(STATE_KEY);
  expect(
    await createAndroidWorkoutStorage(legacy, database).getItem(STATE_KEY),
  ).toBeNull();
  expect(await reopened.getItem('appearance')).toBe('dark');
  expect(database.getItem).not.toHaveBeenCalledWith('appearance');
});

it('keeps an unreadable legacy workout document in place', async () => {
  const legacy = limitedStorage();
  const database = limitedStorage();
  const value = 'a'.repeat(2 * mib);
  await legacy.setItem(STATE_KEY, value);
  const repository = new WorkoutRepository(
    createAndroidWorkoutStorage(legacy, database),
  );
  await expect(repository.load()).rejects.toThrow('Legacy row is too large');
  expect(legacy.values.get(STATE_KEY)).toBe(value);
  expect(database.setItem).not.toHaveBeenCalled();
  expect(legacy.removeItem).not.toHaveBeenCalled();
});

it('restores a 10,000-workout archive and a large rollback journal, then finishes a workout across SQLite reopen', async () => {
  const legacy = limitedStorage();
  const template = defaultTemplates[0];
  const now = Date.UTC(2025, 0, 5);
  const active = toggleSet(
    updateSet(startWorkout(template, exerciseLibrary, now - 60_000), 0, 0, {
      weight: '60',
      reps: '10',
    }),
    0,
    0,
    now - 30_000,
  ).session;
  const completed = finishWorkout(active, now);
  const history = Array.from({ length: 10_000 }, (_, index) => ({
    ...completed,
    id: 'archive-' + index,
    exercises: completed.exercises.slice(0, 2).map((exercise) => ({
      id: exercise.id,
      libraryId: exercise.libraryId,
      name: exercise.name,
      muscle: exercise.muscle,
      sets: exercise.sets.slice(0, 3),
    })),
  }));
  const empty = {
    schemaVersion: 1,
    templates: [],
    activeWorkout: null,
    history: [],
  };
  const document = { ...empty, history };
  await expect(
    legacy.setItem(STATE_KEY, JSON.stringify(document)),
  ).rejects.toThrow('Legacy database is full.');
  await legacy.setItem(STATE_KEY, JSON.stringify(empty));
  const envelope = JSON.parse(await createLocalBackup(legacy, now));
  envelope.data.workouts = document;
  const backup = await parseLocalBackup(JSON.stringify(envelope));

  const scratch = mkdtempSync(join(tmpdir(), 'cresum-sqlite-'));
  const path = join(scratch, 'workouts.sqlite');
  let database = sqliteStorage(path);
  const reopen = () => {
    database.close();
    database = sqliteStorage(path);
    return createAndroidWorkoutStorage(legacy, database);
  };
  try {
    const storage = createAndroidWorkoutStorage(legacy, database);
    await restoreLocalBackup(storage, backup);
    expect(await legacy.getItem(STATE_KEY)).toBeNull();
    const original = (await storage.getItem(STATE_KEY))!;

    // Leave the journal and a partial replacement, as if Android stopped during restore.
    const before = Object.fromEntries(
      LOCAL_DATA_KEYS.map((key) => [key, key === STATE_KEY ? original : null]),
    );
    await storage.setItem(
      RESTORE_JOURNAL_KEY,
      JSON.stringify({ version: 1, before }),
    );
    await storage.setItem(STATE_KEY, JSON.stringify(empty));
    const afterRestart = reopen();
    await recoverLocalRestore(afterRestart);
    expect(await afterRestart.getItem(RESTORE_JOURNAL_KEY)).toBeNull();
    expect(hash(await afterRestart.getItem(STATE_KEY))).toBe(hash(original));
    expect(await legacy.getItem(RESTORE_JOURNAL_KEY)).toBeNull();

    const repository = new WorkoutRepository(afterRestart);
    const restored = await repository.load();
    await repository.save({ ...restored, activeWorkout: active });
    const store = new WorkoutStore(repository);
    await store.load();
    expect((await store.finish())?.id).toBe(active.id);
    expect(await store.finish()).toBeUndefined();

    const savedStorage = reopen();
    const saved = await new WorkoutRepository(savedStorage).load();
    expect(saved.history).toHaveLength(10_001);
    expect(saved.history[0].id).toBe(active.id);
    expect(saved.activeWorkout).toBeNull();
    expect(hash(saved.history.slice(1))).toBe(hash(restored.history));
    await resetLocalData(savedStorage, async () => {});
    expect(await reopen().getItem(STATE_KEY)).toBeNull();
  } finally {
    database.close();
    rmSync(scratch, { recursive: true, force: true });
  }
});
