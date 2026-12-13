import {
  parseLocalBackup,
  RESTORE_JOURNAL_KEY,
  type BackupStorage,
  type PreparedBackup,
} from './local-backup';
import { STATE_KEY, WorkoutRepository } from './workout-repository';
import { AppError } from './app-error';
import type { WorkoutState } from './workout-model';
import { withWorkoutSetSchema } from './workout-set-extensions';
export function previewHistoryImport(
  current: WorkoutState,
  backup: PreparedBackup,
) {
  const incoming = JSON.parse(backup.values[STATE_KEY]!) as WorkoutState;
  const existing = new Set([
    ...current.history.map((w) => w.id),
    ...(current.activeWorkout ? [current.activeWorkout.id] : []),
  ]);
  const added = incoming.history.filter((w) => !existing.has(w.id)).length;
  return {
    total: incoming.history.length,
    added,
    existing: incoming.history.length - added,
  };
}
export async function importBackupHistory(
  storage: BackupStorage,
  prepared: PreparedBackup,
): Promise<number> {
  const incoming = await parseLocalBackup(prepared.text);
  if ((await storage.getItem(RESTORE_JOURNAL_KEY)) !== null)
    throw new AppError(
      'backup_pending',
      'Finish local data recovery before importing.',
    );
  const repository = new WorkoutRepository({
    getItem: (key) => storage.getItem(key),
    setItem: async (key, value) => {
      await storage.setItem(key, value);
    },
  });
  const state = await repository.load();
  if (state.activeWorkout)
    throw Error(
      'Finish or discard the active workout before importing history.',
    );
  const ids = new Set(state.history.map((w) => w.id));
  const history = (
    JSON.parse(incoming.values[STATE_KEY]!) as WorkoutState
  ).history.filter((w) => !ids.has(w.id));
  if (!history.length) return 0;
  const mergedState = withWorkoutSetSchema({
    ...state,
    history: [...state.history, ...history],
  });
  const saved = await repository.saveVerified(mergedState);
  if (!saved.data)
    throw new AppError(
      'workout_save_failed',
      'Imported history could not be verified after saving.',
    );
  return history.length;
}
