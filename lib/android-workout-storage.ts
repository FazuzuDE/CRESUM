import { RESTORE_JOURNAL_KEY } from './local-backup';
import { STATE_KEY, type KeyValueStorage } from './workout-repository';

type Storage = KeyValueStorage & { removeItem(key: string): Promise<unknown> };

const usesSQLite = (key: string) =>
  key === STATE_KEY || key === RESTORE_JOURNAL_KEY;

export function createAndroidWorkoutStorage(
  legacy: Storage,
  database: Storage,
): Storage {
  const pending = new Map<string, Promise<unknown>>();
  const legacyCleared = new Set<string>();

  function serialize<T>(key: string, operation: () => Promise<T>): Promise<T> {
    const task = (pending.get(key) ?? Promise.resolve())
      .catch(() => undefined)
      .then(operation);
    const tracked = task.finally(() => {
      if (pending.get(key) === tracked) pending.delete(key);
    });
    pending.set(key, tracked);
    return tracked;
  }

  async function clearLegacy(key: string) {
    await legacy.removeItem(key);
    legacyCleared.add(key);
  }

  return {
    getItem: (key) =>
      usesSQLite(key)
        ? serialize(key, async () => {
            const value = await database.getItem(key);
            return (
              value ?? (legacyCleared.has(key) ? null : legacy.getItem(key))
            );
          })
        : legacy.getItem(key),
    setItem: (key, value) =>
      usesSQLite(key)
        ? serialize(key, async () => {
            await database.setItem(key, value);
            // The new copy is committed. A failed cleanup can retry on the next write.
            if (!legacyCleared.has(key)) await clearLegacy(key).catch(() => {});
          })
        : legacy.setItem(key, value),
    removeItem: (key) =>
      usesSQLite(key)
        ? serialize(key, async () => {
            // Remove the fallback first so a crash cannot resurrect a stale copy.
            await clearLegacy(key);
            await database.removeItem(key);
          })
        : legacy.removeItem(key),
  };
}
