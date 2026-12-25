import { CARDIO_TIMERS_KEY } from '../cardio-timer';
import { importBackupHistory } from '../history-import';
import {
  createLocalBackup,
  parseLocalBackup,
  restoreLocalBackup,
} from '../local-backup';
import {
  decodeHistoryWorkout,
  encodeHistoryWorkout,
} from '../sync/history-mapper';
import { HistoryRpc } from '../sync/history-rpc';
import { exerciseLibrary } from '../workout-catalog';
import {
  completedSetCount,
  finishWorkout,
  removeWorkoutExercises,
  setWorkoutSetType,
  startWorkout,
  toggleSet,
  updateSet,
} from '../workout-engine';
import { completedSetMetrics, epley, volume } from '../workout-metrics';
import type { WorkoutSetExtensions } from '../workout-model';
import {
  emptyWorkoutState,
  readCompletedWorkout,
  STATE_KEY,
  WorkoutRepository,
} from '../workout-repository';
import { WorkoutStore } from '../workout-store';

const extension: WorkoutSetExtensions = {
  dropSegments: [
    { id: 'first-drop', weight: '45', reps: '6' },
    { id: 'second-drop', weight: '30', reps: '5' },
  ],
  performedToFailure: true,
};

function activeWorkout() {
  const active = startWorkout(
    { id: 'bench', name: 'Bench', exerciseIds: ['barbell-bench-press'] },
    exerciseLibrary,
    1000,
  );
  const { id, sets } = active.exercises[0];
  return setWorkoutSetType(active, active.id, id, sets[0].id, 'working');
}

function recordDropSet(active = activeWorkout()) {
  return toggleSet(
    updateSet(active, 0, 0, { weight: '60', reps: '8', ...extension }),
    0,
    0,
    2000,
  ).session;
}

function memory() {
  const values = new Map<string, string>();
  const storage = {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: async (key: string) => {
      values.delete(key);
    },
  };
  return { values, storage };
}

it('records a drop sequence as one set and one rest while volume includes every segment', () => {
  const active = { ...activeWorkout(), setTypeRestSeconds: { working: 45 } };
  const recorded = recordDropSet(active);
  const set = recorded.exercises[0].sets[0];
  expect(set).toMatchObject({
    id: active.exercises[0].sets[0].id,
    completedAt: 2000,
    plannedRestAfterSeconds: 45,
    ...extension,
  });
  expect(recorded.restEndsAt).toBe(47_000);
  expect(completedSetCount(recorded)).toBe(1);
  expect(volume(recorded)).toBe(900);
  expect(completedSetMetrics(set)).toEqual({
    weight: 60,
    reps: 8,
    volume: 900,
    estimatedOneRepMax: epley(60, 8),
  });
  const undone = toggleSet(recorded, 0, 0, 3000).session;
  expect(undone.exercises[0].sets[0]).toMatchObject({
    id: set.id,
    ...extension,
  });
  expect(undone.restEndsAt).toBeUndefined();
  expect(completedSetCount(undone)).toBe(0);
  expect(volume(undone)).toBe(0);
  expect(
    toggleSet(undone, 0, 0, 4000).session.exercises[0].sets[0],
  ).toMatchObject({
    id: set.id,
    completedAt: 4000,
    ...extension,
  });
});

it('keeps failure independent, and refuses invalid or unpaired reductions', () => {
  const active = activeWorkout();
  const { id, sets } = active.exercises[0];
  const warmup = setWorkoutSetType(active, active.id, id, sets[0].id, 'warmup');
  const marked = updateSet(warmup, 0, 0, {
    weight: '60',
    reps: '8',
    performedToFailure: true,
  });
  const warmupSet = toggleSet(marked, 0, 0, 2000).session.exercises[0].sets[0];
  expect(warmupSet).toMatchObject({ type: 'warmup', performedToFailure: true });
  expect(completedSetMetrics(warmupSet)?.estimatedOneRepMax).toBeUndefined();
  expect(() =>
    updateSet(warmup, 0, 0, { weight: '60', reps: '8', ...extension }),
  ).toThrow();
  for (const dropSegments of [
    [],
    [{ id: 'same-weight', weight: '60', reps: '3' }],
    [{ id: 'bad-reps', weight: '30', reps: '2.5' }],
    [
      { id: 'duplicate', weight: '50', reps: '6' },
      { id: 'duplicate', weight: '40', reps: '5' },
    ],
    [{ id: 'unpaired', weight: '30', reps: '3', otherSideReps: '2' }],
  ]) {
    expect(() =>
      updateSet(active, 0, 0, { weight: '60', reps: '8', dropSegments }),
    ).toThrow();
  }
  const bilateral = {
    ...recordDropSet().exercises[0].sets[0],
    otherSideReps: '7',
    dropSegments: [
      { id: 'paired', weight: '40', reps: '5', otherSideReps: '4' },
    ],
  };
  expect(completedSetMetrics(bilateral)?.volume).toBe(1260);
});

it('preserves a whole entered sequence when save-and-remove creates a History fragment', () => {
  const entered = updateSet(activeWorkout(), 0, 0, {
    weight: '60',
    reps: '8',
    ...extension,
  });
  const { active, recorded } = removeWorkoutExercises(
    entered,
    [entered.exercises[0].id],
    true,
    'removed-bench',
    4000,
  );
  expect(active.exercises).toHaveLength(0);
  expect(recorded?.exercises[0].sets[0]).toMatchObject({
    ...extension,
    completedAt: 4000,
  });
  expect(volume(recorded!)).toBe(900);
});

it('keeps a failed set write pending and retries the same segment IDs under schema 2', async () => {
  const source = memory();
  const repo = new WorkoutRepository(source.storage);
  const active = activeWorkout();
  await repo.save({ ...emptyWorkoutState(), activeWorkout: active });
  const store = new WorkoutStore(repo);
  await store.load();
  const put = source.storage.setItem;
  source.storage.setItem = async () => {
    throw new Error('test write failure');
  };
  const marker = { id: active.exercises[0].sets[0].id, index: 0 };
  expect(await store.recordSet(recordDropSet, marker)).toBe(false);
  expect(store.getSnapshot().data.schemaVersion).toBe(1);
  expect(
    (await repo.load()).activeWorkout?.exercises[0].sets[0].dropSegments,
  ).toBeUndefined();
  source.storage.setItem = put;
  expect(await store.retry()).toBe(true);
  expect(store.getSnapshot().data.schemaVersion).toBe(2);
  const reopened = await repo.load();
  expect(reopened.schemaVersion).toBe(2);
  expect(reopened.activeWorkout?.exercises[0].sets[0]).toMatchObject({
    id: marker.id,
    ...extension,
  });
});

it('round trips extended History through backup v6 and reads legacy v4', async () => {
  const source = memory();
  const workout = finishWorkout(recordDropSet(), 5000);
  await new WorkoutRepository(source.storage).save({
    ...emptyWorkoutState(),
    history: [workout],
  });
  const cardio = JSON.stringify({
    session: {
      exerciseId: 'upright-stationary-bike',
      goalSeconds: 1500,
      elapsedMs: 600_000,
    },
  });
  await source.storage.setItem(CARDIO_TIMERS_KEY, cardio);
  const text = await createLocalBackup(source.storage);
  const envelope = JSON.parse(text);
  expect(envelope.version).toBe(6);
  expect(envelope.data.workouts.schemaVersion).toBe(2);
  delete envelope.data.plateChains;
  delete envelope.data.favorites;
  const legacy = JSON.stringify({ ...envelope, version: 4 });
  expect((await parseLocalBackup(legacy)).summary.workouts).toBe(1);
  await expect(
    parseLocalBackup(JSON.stringify({ ...envelope, version: 3 })),
  ).rejects.toThrow();

  const restored = memory();
  const backup = await parseLocalBackup(text);
  await restoreLocalBackup(restored.storage, backup);
  expect(restored.values.get(CARDIO_TIMERS_KEY)).toBe(cardio);
  expect(
    (await new WorkoutRepository(restored.storage).load()).history[0]
      .exercises[0].sets[0],
  ).toMatchObject(extension);

  const imported = memory();
  expect(await importBackupHistory(imported.storage, backup)).toBe(1);
  expect(await importBackupHistory(imported.storage, backup)).toBe(0);
  const importedState = JSON.parse(imported.values.get(STATE_KEY)!);
  expect(importedState.schemaVersion).toBe(2);
  expect(importedState.history[0].exercises[0].sets[0]).toMatchObject(
    extension,
  );
  expect(imported.values.has(CARDIO_TIMERS_KEY)).toBe(false);
  importedState.schemaVersion = 1;
  await imported.storage.setItem(STATE_KEY, JSON.stringify(importedState));
  await expect(
    new WorkoutRepository(imported.storage).load(),
  ).rejects.toThrow();
});

it('keeps extended values in comparisons and refuses to publish to a server without v5', async () => {
  const workout = finishWorkout(recordDropSet(), 5000);
  expect(
    decodeHistoryWorkout(encodeHistoryWorkout(workout)).exercises[0].sets[0],
  ).toMatchObject(extension);
  const call = jest.fn(async () => ({ data: null, error: null }));
  const rpc = new HistoryRpc(call);
  const input = {
    workoutId: workout.id,
    workout,
    mutationId: 'extended-set',
    deviceId: 'device',
    expectedRevision: 1,
  };
  await expect(rpc.publish(input)).rejects.toMatchObject({
    kind: 'unsupported',
  });
  await expect(
    rpc.resolve({ ...input, choice: 'both', copyId: 'copy' }),
  ).rejects.toMatchObject({ kind: 'unsupported' });
  expect(call.mock.calls).toEqual([
    ['get_equipment_group_capabilities', {}],
    ['get_equipment_group_capabilities', {}],
  ]);

  const timed = {
    ...workout,
    exercises: [
      { ...workout.exercises[0], libraryId: 'upright-stationary-bike' },
    ],
  };
  expect(() => readCompletedWorkout(timed)).toThrow();
});

it('publishes the full set and reads the same data through History v5', async () => {
  const workout = finishWorkout(recordDropSet(), 5000);
  const payload = encodeHistoryWorkout(workout);
  const remote = {
    workoutId: workout.id,
    revision: 1,
    deletedAt: null,
    workout: payload,
  };
  const call = jest.fn(async (name: string) => ({
    error: null,
    data:
      name === 'get_equipment_group_capabilities'
        ? {
            historyGroups: 1,
            historyProtocol: 2,
            historySetTypes: 1,
            historyTimeContext: 1,
            historySetExtensions: 1,
          }
        : name === 'get_completed_workout_v5'
          ? remote
          : { revision: 1, changeSequence: '1' },
  }));
  const rpc = new HistoryRpc(call);
  expect(await rpc.supportsTimeContext()).toBe(true);
  expect(await rpc.supportsSetExtensions()).toBe(true);
  await rpc.publish({
    workoutId: workout.id,
    workout,
    mutationId: 'v5-mutation',
    deviceId: 'device',
    expectedRevision: null,
  });
  expect(call).toHaveBeenCalledWith(
    'publish_completed_workout_v5',
    expect.objectContaining({ p_workout: payload }),
  );
  expect(
    (await rpc.get(workout.id))?.workout?.exercises[0].sets[0],
  ).toMatchObject(extension);
});
