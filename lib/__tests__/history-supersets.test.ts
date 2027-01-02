import { exerciseLibrary } from '../workout-catalog';
import { finishWorkout, startWorkout } from '../workout-engine';
import {
  emptyWorkoutState,
  WorkoutRepository,
  readCompletedWorkout,
} from '../workout-repository';
import {
  encodeHistoryWorkout,
  decodeHistoryWorkout,
} from '../sync/history-mapper';
import { HistoryRpc } from '../sync/history-rpc';
import {
  createLocalBackup,
  parseLocalBackup,
  restoreLocalBackup,
} from '../local-backup';
import { importBackupHistory } from '../history-import';
import { supersetHistory } from '../workout-supersets';

function fixture() {
  const session = startWorkout(
    {
      id: 'h',
      name: 'Test',
      exerciseIds: [
        'barbell-bench-press',
        'barbell-back-squat',
        'barbell-deadlift',
        'dumbbell-biceps-curl',
      ],
    },
    exerciseLibrary,
    1000,
  );
  const [a, b] = session.exercises;
  a.sets = [
    { id: 'w', weight: '15', reps: '5', completedAt: 1010, type: 'warmup' },
    { id: 'a1', weight: '40', reps: '8', completedAt: 1030 },
    { id: 'a2', weight: '40', reps: '6' },
    { id: 'a3', weight: '30', reps: '5', completedAt: 1080 },
  ];
  b.sets = [
    { id: 'b1', weight: '55', reps: '5', completedAt: 1020 },
    { id: 'b2', weight: '50', reps: '4', completedAt: 1040 },
  ];
  session.supersets = [
    { exerciseIds: [b.id, a.id], memberRestSeconds: 5, roundRestSeconds: 90 },
  ];
  return session;
}
function memory() {
  const values = new Map<string, string>();
  return {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: async (key: string, v: string) => {
      values.set(key, v);
    },
    removeItem: async (key: string) => {
      values.delete(key);
    },
  };
}
it('snapshots ordered members independently and counts non-warmup rounds without compacting gaps or missing prescriptions', () => {
  const s = fixture(),
    w = finishWorkout(s, 2000);
  expect(w.supersets).toEqual(s.supersets);
  s.supersets![0].exerciseIds.reverse();
  const g = supersetHistory(w, w.supersets![0]);
  expect(g.members.map((m) => m.exercise.id)).toEqual([
    w.exercises[1].id,
    w.exercises[0].id,
  ]);
  expect(g.rounds).toEqual([
    { done: 2, total: 2 },
    { done: 1, total: 2 },
    { done: 1, total: 1 },
  ]);
  expect(g.members[1].working.map((row) => row.id)).toEqual(['a1', 'a2', 'a3']);
});
it('keeps 3 and 4 member order across a real backup, history-only import, restore and cloud copy', async () => {
  for (const size of [3, 4]) {
    const s = fixture();
    s.supersets![0].exerciseIds = s.exercises
      .slice(0, size)
      .map((e) => e.id)
      .reverse();
    expect(s.supersets![0].exerciseIds).toHaveLength(size);
    const w = finishWorkout(s, 2000);
    const source = memory(),
      restored = memory(),
      added = memory();
    await new WorkoutRepository(source).save({
      ...emptyWorkoutState(),
      history: [w],
    });
    const backup = await parseLocalBackup(await createLocalBackup(source));
    await restoreLocalBackup(restored, backup);
    expect(await importBackupHistory(added, backup)).toBe(1);
    expect(await importBackupHistory(added, backup)).toBe(0);
    for (const storage of [restored, added]) {
      const history = (await new WorkoutRepository(storage).load()).history;
      expect(history).toHaveLength(1);
      expect(history[0].supersets).toEqual(s.supersets);
      expect(history[0].exercises[0].sets[2].completedAt).toBeUndefined();
    }
    const payload = encodeHistoryWorkout(w);
    expect(
      decodeHistoryWorkout({ ...payload, workout_id: 'copy' }).supersets,
    ).toEqual(s.supersets);
  }
});
it('rejects broken references, duplicate membership and invalid pauses, and never guesses legacy groups', () => {
  const s = fixture(),
    w = finishWorkout(s, 2000),
    group = s.supersets![0];
  for (const supersets of [
    [group, group],
    [{ ...group, exerciseIds: [group.exerciseIds[0], 'missing'] }],
    [{ ...group, roundRestSeconds: -1 }],
    [{ ...group, memberRestSeconds: 3601 }],
  ]) {
    expect(() => readCompletedWorkout({ ...w, supersets })).toThrow();
    expect(() =>
      decodeHistoryWorkout({ ...encodeHistoryWorkout(w), supersets }),
    ).toThrow();
  }
  delete w.supersets;
  expect(encodeHistoryWorkout(w)).not.toHaveProperty('supersets');
  expect(
    decodeHistoryWorkout(encodeHistoryWorkout(w)).supersets,
  ).toBeUndefined();
});
it('requires a capable server before writing a linked history entry', async () => {
  const workout = finishWorkout(fixture(), 2000);
  for (const historySupersets of [0, 1]) {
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
              historyLoadEvidence: 1,
              historySupersets,
            }
          : { revision: 1, changeSequence: '1' },
    }));
    const rpc = new HistoryRpc(call);
    const req = {
      workoutId: workout.id,
      workout,
      mutationId: 'test',
      deviceId: 'phone',
      expectedRevision: null,
    };
    if (historySupersets) {
      await rpc.publish(req);
      expect(call).toHaveBeenCalledWith(
        'publish_completed_workout_v7',
        expect.objectContaining({ p_workout: encodeHistoryWorkout(workout) }),
      );
    } else {
      await expect(rpc.publish(req)).rejects.toMatchObject({
        kind: 'unsupported',
      });
      expect(call).toHaveBeenCalledTimes(1);
    }
  }
});
