import { createHash } from 'crypto';
import { HistoryCoordinator } from '../sync/history-coordinator';
import {
  canonicalHistoryJson,
  HistoryLedger,
  HISTORY_LEDGER_KEY,
  HISTORY_PAUSE_KEY,
} from '../sync/history-ledger';
import { historyCompletionKeys } from '../sync/history-completion';
import { encodeHistoryWorkout } from '../sync/history-mapper';
import { SyncRepository } from '../sync/repository';
import { SYNC_METADATA_KEY } from '../sync/storage';
import { HistoryProtocolError, type HistoryPage } from '../sync/history-rpc';
import { WorkoutRepository, STATE_KEY } from '../workout-repository';
import { WorkoutStore } from '../workout-store';
import type { WorkoutSession } from '../workout-model';
jest.mock('expo-crypto', () => ({
  ...jest.requireActual('expo-crypto'),
  digestStringAsync: async (_algorithm: string, value: string) =>
    jest
      .requireActual('node:crypto')
      .createHash('sha256')
      .update(value)
      .digest('hex'),
  randomUUID: () => jest.requireActual('node:crypto').randomUUID(),
}));
const w = (id: string, name = id): WorkoutSession => ({
  id,
  name,
  templateId: 't',
  startedAt: 0,
  finishedAt: 10,
  currentExerciseIndex: 0,
  restDurationSeconds: 90,
  exercises: [],
});
const digest = async (s: string) =>
  createHash('sha256').update(s).digest('hex');
class Server {
  rows = new Map<
    string,
    Map<string, { workout: WorkoutSession | null; revision: number }>
  >();
  events: { user: string; id: string; sequence: string }[] = [];
  receipts = new Map<
    string,
    { request: string; revision: number; changeSequence: string }
  >();
  failAfterCommit = false;
  calls = 0;
  holdPull: Promise<void> | null = null;
  seed(user: string, workout: WorkoutSession | null, id = workout!.id) {
    const rows = this.rows.get(user) ?? new Map();
    const previous = rows.get(id);
    rows.set(id, { workout, revision: (previous?.revision ?? 0) + 1 });
    this.rows.set(user, rows);
    this.events.push({ user, id, sequence: String(this.events.length + 1) });
  }
  api(user: string) {
    return {
      pull: async (after = '0', limit = 50): Promise<HistoryPage> => {
        if (this.holdPull) await this.holdPull;
        const all = this.events.filter(
          (e) => e.user === user && Number(e.sequence) > Number(after),
        );
        const page = all.slice(0, limit);
        return {
          cursor: page.at(-1)?.sequence ?? after,
          hasMore: all.length > limit,
          changes: page.map((e) => {
            const r = this.rows.get(user)!.get(e.id)!;
            return {
              sequence: e.sequence,
              workoutId: e.id,
              revision: r.revision,
              workout: r.workout,
              deletedAt: r.workout ? null : '2026-10-15T12:00:00Z',
            };
          }),
        };
      },
      publish: async (input: {
        workoutId: string;
        mutationId: string;
        deviceId: string;
        expectedRevision: number | null;
        workout: WorkoutSession | null;
      }) => {
        this.calls++;
        const key = user + '|' + input.mutationId,
          request = JSON.stringify(input),
          old = this.receipts.get(key);
        if (old) {
          if (old.request !== request)
            throw new HistoryProtocolError('invalid');
          return { revision: old.revision, changeSequence: old.changeSequence };
        }
        const row = this.rows.get(user)?.get(input.workoutId);
        if ((row?.revision ?? null) !== input.expectedRevision)
          throw new HistoryProtocolError('conflict');
        this.seed(user, input.workout, input.workoutId);
        const result = {
          revision: this.rows.get(user)!.get(input.workoutId)!.revision,
          changeSequence: this.events.at(-1)!.sequence,
        };
        this.receipts.set(key, { ...result, request });
        if (this.failAfterCommit) {
          this.failAfterCommit = false;
          throw new HistoryProtocolError('retryable');
        }
        return result;
      },
    };
  }
}
async function setup(history: WorkoutSession[] = [w('local')]) {
  const values = new Map<string, string>();
  const storage = {
    getItem: async (k: string) => values.get(k) ?? null,
    setItem: async (k: string, v: string) => {
      values.set(k, v);
    },
    removeItem: async (k: string) => {
      values.delete(k);
    },
  };
  const repository = new WorkoutRepository(storage);
  await repository.save({
    schemaVersion: 1,
    activeWorkout: null,
    history,
    templates: [],
  });
  const store = new WorkoutStore(repository);
  await store.load();
  let n = 0;
  const makeId = () => `uuid-${++n}`;
  const create = () =>
    new HistoryCoordinator({
      storage,
      store,
      makeId,
      digest,
      isCurrent: () => true,
    });
  return {
    values,
    storage,
    store,
    makeId,
    create,
    engine: create(),
    server: new Server(),
  };
}
it('syncs a confirmed CSV undo once even when the cloud deletion response is lost', async () => {
  const x = await setup();
  const id = 'csv1-' + 'a'.repeat(64);
  const workout = {
    ...w(id, 'Imported workout'),
    startedAt: 60_000,
    finishedAt: 60_020,
  };
  await x.store.appendCsvHistory([
    { start: { wallTime: 60_000, offsetMinutes: 0 }, workout },
  ]);
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();
  x.server.seed('B', workout);
  expect(x.server.rows.get('A')?.get(id)?.revision).toBe(1);

  const batch = x.store.getSnapshot().data.csvImportBatch!;
  await expect(x.store.undoCsvImport(batch.id, () => true)).resolves.toBe(1);
  x.server.failAfterCommit = true;
  await x.engine.request();
  expect(x.server.rows.get('A')?.get(id)).toEqual({
    workout: null,
    revision: 2,
  });
  const reopened = x.create();
  await reopened.setAccount('A', x.server.api('A'));
  await reopened.request(true);
  expect(x.server.rows.get('A')?.get(id)?.revision).toBe(2);
  expect(x.server.rows.get('B')?.get(id)?.workout).toEqual(workout);
  expect(x.store.getSnapshot().data.history.map(({ id: key }) => key)).toEqual([
    'local',
  ]);
  expect(reopened.getSnapshot().status).toBe('synced');
});

it('keeps a workout that was edited on another device before the CSV undo synced', async () => {
  const x = await setup();
  const id = 'csv1-' + 'b'.repeat(64);
  const workout = {
    ...w(id, 'Imported workout'),
    startedAt: 120_000,
    finishedAt: 120_020,
  };
  await x.store.appendCsvHistory([
    { start: { wallTime: 120_000, offsetMinutes: 0 }, workout },
  ]);
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();
  const edited = { ...workout, name: 'Edited on the other phone' };
  x.server.seed('A', edited);
  await x.store.undoCsvImport(
    x.store.getSnapshot().data.csvImportBatch!.id,
    () => true,
  );
  await x.engine.request();
  expect(x.server.rows.get('A')?.get(id)).toEqual({
    workout: edited,
    revision: 2,
  });
  expect(x.store.getSnapshot().data.history).toContainEqual(edited);
});
it('retains unsupported grouped history locally while syncing the other workouts', async () => {
  const grouped: WorkoutSession = {
    ...w('grouped'),
    exercises: [
      {
        id: 'e',
        libraryId: 'lat-pulldown-close-neutral-ergonomic-handle',
        name: 'Ergonomic',
        muscle: 'Lats',
        exerciseGroup: { id: 'g', familyId: 'lat-pulldown', name: 'Pulldown' },
        sets: [{ id: 's', weight: '45', reps: '12', completedAt: 5 }],
      },
    ],
  };
  const x = await setup([grouped, w('plain')]);
  const api = x.server.api('A');
  const original = api.publish;
  api.publish = async (input) => {
    if (input.workout?.exercises.some((e) => e.exerciseGroup))
      throw new HistoryProtocolError('unsupported');
    return original(input);
  };
  await x.engine.setAccount('A', api);
  await x.engine.enable();
  expect(x.server.rows.get('A')?.has('plain')).toBe(true);
  expect(x.server.rows.get('A')?.has('grouped')).not.toBe(true);
  expect(
    x.store.getSnapshot().data.history.find((w) => w.id === 'grouped')
      ?.exercises[0].exerciseGroup?.id,
  ).toBe('g');
  expect(x.engine.getSnapshot().kind).toBe('unsupported');
});
it('requires explicit enable then merges distinct cloud/local history and survives restart', async () => {
  const x = await setup();
  x.server.seed('A', w('remote'));
  await x.engine.setAccount('A', x.server.api('A'));
  expect(x.engine.getSnapshot().status).toBe('disabled');
  expect(x.server.calls).toBe(0);
  await x.engine.enable();
  expect(x.store.getSnapshot().data.history.map((w) => w.id)).toEqual([
    'local',
    'remote',
  ]);
  expect(x.server.rows.get('A')!.size).toBe(2);
  expect(x.engine.getSnapshot().status).toBe('synced');
  x.engine.dispose();
  const next = x.create();
  await next.setAccount('A', x.server.api('A'));
  await next.request();
  expect(x.server.rows.get('A')!.size).toBe(2);
  expect(next.getSnapshot().status).toBe('synced');
});
it('automatically retries queued classified history after the server upgrade without changing the mutation ID', async () => {
  const typed: WorkoutSession = {
    ...w('typed'),
    exercises: [
      {
        id: 'e',
        libraryId: 'barbell-bench-press',
        name: 'Bench',
        muscle: 'Chest',
        sets: [
          { id: 's', weight: '45', reps: '12', completedAt: 5, type: 'warmup' },
        ],
      },
    ],
  };
  const x = await setup([typed, w('plain')]);
  const server = x.server.api('A');
  let supported = false;
  const mutationIds: string[] = [];
  const api = {
    ...server,
    supportsSetTypes: async () => supported,
    publish: async (input: Parameters<typeof server.publish>[0]) => {
      if (input.workoutId === 'typed') {
        mutationIds.push(input.mutationId);
        if (!supported) throw new HistoryProtocolError('unsupported');
      }
      return server.publish(input);
    },
  };
  await x.engine.setAccount('A', api);
  await x.engine.enable();
  await x.engine.request();
  expect(mutationIds).toHaveLength(1);
  expect(x.server.rows.get('A')?.size).toBe(1);

  x.engine.dispose();
  const reopened = x.create();
  supported = true;
  await reopened.setAccount('A', api);
  await reopened.request();
  expect(mutationIds).toEqual([mutationIds[0], mutationIds[0]]);
  expect(x.server.rows.get('A')?.size).toBe(2);
  expect(
    x.server.rows.get('A')?.get('typed')?.workout?.exercises[0].sets[0].type,
  ).toBe('warmup');
  expect(reopened.getSnapshot().status).toBe('synced');
});
it('retries a workout with saved zones after the server adds time context support', async () => {
  const timed = {
    ...w('timed'),
    startTimeContext: { utcOffsetMinutes: 120, timeZone: 'Europe/Berlin' },
    finishTimeContext: { utcOffsetMinutes: 60, timeZone: 'Europe/Berlin' },
  };
  const x = await setup([timed, w('plain')]);
  const server = x.server.api('A');
  let supported = false;
  const mutationIds: string[] = [];
  const api = {
    ...server,
    supportsSetTypes: async () => true,
    supportsTimeContext: async () => supported,
    publish: async (input: Parameters<typeof server.publish>[0]) => {
      if (input.workoutId === timed.id) {
        mutationIds.push(input.mutationId);
        if (!supported) throw new HistoryProtocolError('unsupported');
      }
      return server.publish(input);
    },
  };
  await x.engine.setAccount('A', api);
  await x.engine.enable();
  await x.engine.request();
  expect(mutationIds).toHaveLength(1);
  expect(x.server.rows.get('A')?.has('plain')).toBe(true);

  x.engine.dispose();
  const reopened = x.create();
  supported = true;
  await reopened.setAccount('A', api);
  await reopened.request();
  expect(mutationIds).toEqual([mutationIds[0], mutationIds[0]]);
  expect(x.server.rows.get('A')?.get(timed.id)?.workout).toMatchObject({
    startTimeContext: timed.startTimeContext,
    finishTimeContext: timed.finishTimeContext,
  });
  expect(reopened.getSnapshot().status).toBe('synced');
});
it('retains a set extension locally without blocking ordinary history or retrying against v4', async () => {
  const extended: WorkoutSession = {
    ...w('extended'),
    finishTimeContext: { utcOffsetMinutes: 60 },
    exercises: [
      {
        id: 'exercise',
        libraryId: 'barbell-bench-press',
        name: 'Bench',
        muscle: 'Chest',
        sets: [
          {
            id: 'set',
            weight: '60',
            reps: '8',
            completedAt: 5,
            performedToFailure: true,
          },
        ],
      },
    ],
  };
  const x = await setup([extended, w('plain')]);
  const server = x.server.api('A');
  let upgraded = false;
  const publish = jest.fn(
    async (input: Parameters<typeof server.publish>[0]) => {
      if (input.workoutId === extended.id && !upgraded)
        throw new HistoryProtocolError('unsupported');
      return server.publish(input);
    },
  );
  await x.engine.setAccount('A', {
    ...server,
    publish,
    supportsTimeContext: async () => true,
    supportsSetExtensions: async () => upgraded,
  });
  await x.engine.enable();
  await x.engine.request();
  expect(
    publish.mock.calls.filter(([input]) => input.workoutId === extended.id),
  ).toHaveLength(1);
  expect(x.server.rows.get('A')?.has('plain')).toBe(true);
  expect(x.server.rows.get('A')?.has(extended.id)).toBe(false);
  expect(
    x.store.getSnapshot().data.history.find(({ id }) => id === extended.id)
      ?.exercises[0].sets[0].performedToFailure,
  ).toBe(true);
  expect(x.engine.getSnapshot().kind).toBe('unsupported');
  upgraded = true;
  await x.engine.request();
  const attempts = publish.mock.calls.filter(
    ([input]) => input.workoutId === extended.id,
  );
  expect(attempts.map(([input]) => input.mutationId)).toEqual([
    attempts[0][0].mutationId,
    attempts[0][0].mutationId,
  ]);
  expect(x.server.rows.get('A')?.get(extended.id)?.workout).toEqual(extended);
  expect(x.engine.getSnapshot().status).toBe('synced');
});

it('never uploads known account A history to account B', async () => {
  const x = await setup();
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();
  await x.engine.setAccount(null);
  await x.engine.setAccount('B', x.server.api('B'));
  await x.engine.enable();
  expect(x.server.rows.get('B')?.size ?? 0).toBe(0);
  expect(x.store.getSnapshot().data.history).toHaveLength(1);
});
it('recovers server-success/client-timeout on restart without duplicate publication', async () => {
  const x = await setup();
  await x.engine.setAccount('A', x.server.api('A'));
  x.server.failAfterCommit = true;
  await x.engine.enable();
  expect(x.engine.getSnapshot()).toMatchObject({
    status: 'error',
    kind: 'retryable',
  });
  expect(x.engine.getSnapshot().lastFullSyncAt).toBeUndefined();
  expect(x.server.events).toHaveLength(1);
  x.engine.dispose();
  const next = x.create();
  await next.setAccount('A', x.server.api('A'));
  await next.request();
  expect(next.getSnapshot().status).toBe('synced');
  expect(x.server.events).toHaveLength(1);
  expect(
    (await new SyncRepository(x.storage, x.makeId).snapshot('A')).intents,
  ).toEqual([]);
});
it('retains and exactly replays a pending mutation when the request failed before commit', async () => {
  const x = await setup();
  const api = x.server.api('A');
  let failed = true;
  const attempted: unknown[] = [];
  const publish = api.publish;
  api.publish = async (input) => {
    attempted.push(input);
    if (failed) {
      failed = false;
      throw new HistoryProtocolError('retryable');
    }
    return publish(input);
  };
  await x.engine.setAccount('A', api);
  await x.engine.enable();
  await x.engine.request();
  expect(attempted).toHaveLength(2);
  expect(attempted[0]).toEqual(attempted[1]);
  expect(x.engine.getSnapshot().status).toBe('synced');
});
it('keeps both sides on a same-ID conflict and never reports Synced', async () => {
  const x = await setup();
  x.server.seed('A', w('local', 'different cloud'));
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();
  expect(x.engine.getSnapshot()).toMatchObject({
    status: 'error',
    kind: 'conflict',
  });
  expect(x.engine.getSnapshot().lastFullSyncAt).toBeUndefined();
  expect(x.store.getSnapshot().data.history[0].name).toBe('local');
  expect(x.server.rows.get('A')!.get('local')!.workout!.name).toBe(
    'different cloud',
  );
  await x.engine.request(true);
  expect(x.server.calls).toBe(0);
  expect(x.engine.getSnapshot().status).toBe('error');
});
it('applies remote edits/deletes only when the known local base is unchanged', async () => {
  const x = await setup();
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();
  x.server.seed('A', w('local', 'remote edit'));
  await x.engine.request();
  expect(x.store.getSnapshot().data.history[0].name).toBe('remote edit');
  x.server.seed('A', null, 'local');
  await x.engine.request();
  expect(x.store.getSnapshot().data.history).toEqual([]);
  expect(x.engine.getSnapshot().status).toBe('synced');
});
it('does not overwrite divergent local edits when a remote delete arrives', async () => {
  const x = await setup();
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();
  const before = x.store.getSnapshot().data.history;
  await x.store.applyCloudHistory(
    before,
    [w('local', 'unsynced edit')],
    () => true,
  );
  x.server.seed('A', null, 'local');
  await x.engine.request();
  expect(x.store.getSnapshot().data.history[0].name).toBe('unsynced edit');
  expect(x.engine.getSnapshot().kind).toBe('conflict');
});
it('fences late pull responses across account changes', async () => {
  const x = await setup([]);
  await x.engine.setAccount('A', x.server.api('A'));
  x.server.seed('A', w('A-only'));
  let release!: () => void;
  x.server.holdPull = new Promise<void>((r) => {
    release = r;
  });
  const pending = x.engine.enable();
  await new Promise((r) => setTimeout(r, 0));
  await x.engine.setAccount('B', x.server.api('B'));
  release();
  x.server.holdPull = null;
  await pending;
  expect(x.store.getSnapshot().data.history).toEqual([]);
  expect(x.engine.getSnapshot().status).toBe('disabled');
});
it('quiesces without waiting on the network and a persisted pause prevents reset repopulation', async () => {
  const x = await setup([]);
  await x.engine.setAccount('A', x.server.api('A'));
  x.server.seed('A', w('remote'));
  let release!: () => void;
  x.server.holdPull = new Promise<void>((r) => {
    release = r;
  });
  const pending = x.engine.enable();
  await new Promise((r) => setTimeout(r, 0));
  const resume = await x.engine.quiesce(true);
  x.values.delete(SYNC_METADATA_KEY);
  resume();
  release();
  x.server.holdPull = null;
  await pending;
  expect(x.values.get(HISTORY_PAUSE_KEY)).toBe('1');
  expect(x.store.getSnapshot().data.history).toEqual([]);
  const next = x.create();
  await next.setAccount('A', x.server.api('A'));
  expect(next.getSnapshot().status).toBe('paused');
  await next.enable();
  expect(x.store.getSnapshot().data.history.map((w) => w.id)).toEqual([
    'remote',
  ]);
});
it('fails cloud closed on corrupt provenance while still allowing reset pause', async () => {
  const x = await setup();
  x.values.set(HISTORY_LEDGER_KEY, 'corrupt future');
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();
  expect(x.server.calls).toBe(0);
  expect(x.engine.getSnapshot().status).toBe('error');
  const resume = await x.engine.quiesce(true);
  resume();
  expect(x.values.get(HISTORY_LEDGER_KEY)).toBe('corrupt future');
  expect(x.values.get(HISTORY_PAUSE_KEY)).toBe('1');
});
it('does not advance a cursor or claim success after a silent Core merge write', async () => {
  const x = await setup([]);
  x.server.seed('A', w('remote'));
  const set = x.storage.setItem;
  x.storage.setItem = async (k, v) => {
    if (k !== STATE_KEY) await set(k, v);
  };
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();
  expect(x.engine.getSnapshot().status).toBe('error');
  expect(x.store.getSnapshot().data.history).toEqual([]);
  const q = await new SyncRepository(x.storage, x.makeId).snapshot('A');
  expect(q.cursor ?? '0').toBe('0');
  x.storage.setItem = set;
  await x.engine.request();
  expect(x.store.getSnapshot().data.history.map((w) => w.id)).toEqual([
    'remote',
  ]);
});
it('keeps conflicted local history assigned to its enabled account on a later account switch', async () => {
  const x = await setup();
  x.server.seed('A', w('local', 'different cloud'));
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();
  await x.engine.setAccount('B', x.server.api('B'));
  await x.engine.enable();
  expect(x.server.rows.get('B')?.size ?? 0).toBe(0);
});
it('rejects regressing remote revisions without replacing newer local history', async () => {
  const x = await setup();
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();
  x.server.seed('A', w('local', 'new remote'));
  await x.engine.request();
  const api = x.server.api('A');
  api.pull = async (after = '0') => ({
    cursor: String(Number(after) + 1),
    hasMore: false,
    changes: [
      {
        sequence: String(Number(after) + 1),
        workoutId: 'local',
        revision: 1,
        deletedAt: null,
        workout: w('local', 'stale remote'),
      },
    ],
  });
  await x.engine.setAccount('A', api);
  await x.engine.request();
  expect(x.store.getSnapshot().data.history[0].name).toBe('new remote');
  expect(x.engine.getSnapshot().status).toBe('error');
});

it.each(['first pull', 'later page'])(
  'retains enabled account ownership after %s failure and switching accounts',
  async (failure) => {
    const x = await setup();
    const api = x.server.api('A');
    let calls = 0;
    api.pull = async () => {
      if (failure === 'first pull' || calls++ > 0)
        throw new HistoryProtocolError('retryable');
      return {
        cursor: '1',
        hasMore: true,
        changes: [
          {
            sequence: '1',
            workoutId: 'local',
            revision: 1,
            workout: w('local', 'different cloud'),
            deletedAt: null,
          },
        ],
      };
    };
    await x.engine.setAccount('A', api);
    await x.engine.enable();
    expect(x.engine.getSnapshot()).toMatchObject({
      status: 'error',
      kind: 'retryable',
    });
    await x.engine.setAccount('B', x.server.api('B'));
    await x.engine.enable();
    expect(x.server.rows.get('B')?.size ?? 0).toBe(0);
    expect(x.store.getSnapshot().data.history[0].name).toBe('local');
  },
);

it('keeps already-pulled and local-only edits when undoing the import batch', async () => {
  const x = await setup();
  const imported = ['c', 'd', 'e'].map((digit, index) => {
    const startedAt = (index + 3) * 60_000;
    return {
      start: { wallTime: startedAt, offsetMinutes: 0 },
      workout: {
        ...w('csv1-' + digit.repeat(64)),
        startedAt,
        finishedAt: startedAt + 20,
      },
    };
  });
  const [remote, local, unchanged] = imported.map(({ workout }) => workout);
  await x.store.appendCsvHistory(imported);
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();
  const revised = { ...remote, name: 'Already synced edit' };
  x.server.seed('A', revised);
  await x.engine.request(true);
  expect(x.store.getSnapshot().data.history).toContainEqual(revised);
  expect(await x.store.setSessionEffort(local.id, 8)).toBe(true);
  const reopened = new WorkoutStore(new WorkoutRepository(x.storage));
  await reopened.load();
  const batchId = reopened.getSnapshot().data.csvImportBatch!.id;
  await expect(
    reopened.prepareCsvImportUndo(batchId, () => true),
  ).resolves.toEqual([unchanged.id]);
  await expect(
    reopened.undoCsvImport(batchId, () => true, [local.id]),
  ).rejects.toMatchObject({ code: 'backup_busy' });
  expect(
    reopened.getSnapshot().data.history.some(({ id }) => id === unchanged.id),
  ).toBe(true);
  await expect(
    reopened.undoCsvImport(batchId, () => true, [unchanged.id]),
  ).resolves.toBe(1);
  const persisted = new WorkoutStore(new WorkoutRepository(x.storage));
  await persisted.load();
  expect(persisted.getSnapshot().data.history).toEqual([
    w('local'),
    revised,
    { ...local, effort: 8 },
  ]);
  expect(
    persisted.getSnapshot().data.csvUndoneWorkouts?.map(({ id }) => id),
  ).toEqual([unchanged.id]);
  const sync = new HistoryCoordinator({
    storage: x.storage,
    store: persisted,
    makeId: x.makeId,
    digest,
    isCurrent: () => true,
  });
  await sync.setAccount('A', x.server.api('A'));
  await sync.request(true);
  expect(x.server.rows.get('A')?.get(remote.id)).toEqual({
    workout: revised,
    revision: 2,
  });
  expect(x.server.rows.get('A')?.get(local.id)?.workout).toEqual(local);
  expect(x.server.rows.get('A')?.get(unchanged.id)).toEqual({
    workout: null,
    revision: 2,
  });
});

it('does not undo a legacy ID-only import or publish an unverified legacy deletion', async () => {
  const x = await setup();
  const id = 'csv1-' + 'f'.repeat(64);
  const old = {
    ...w(id, 'Legacy CSV workout'),
    startedAt: 60_000,
    finishedAt: 60_020,
  };
  await x.store.appendCsvHistory([
    { start: { wallTime: 60_000, offsetMinutes: 0 }, workout: old },
  ]);
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();

  const repository = new WorkoutRepository(x.storage);
  const state = x.store.getSnapshot().data;
  const receipt = state.csvImportBatch!;
  const legacy = { id: receipt.id, workoutIds: receipt.workoutIds };
  await repository.save({ ...state, csvImportBatch: legacy });
  const reopened = new WorkoutStore(repository);
  await reopened.load();
  await expect(
    reopened.undoCsvImport(legacy.id, () => true),
  ).rejects.toMatchObject({ code: 'backup_busy' });
  expect(reopened.getSnapshot().data.history).toContainEqual(old);

  // The old format could persist a deletion request after hashing an edited
  // record at undo time. Even a matching cloud fingerprint is not proof.
  await repository.save({
    ...state,
    history: state.history.filter((workout) => workout.id !== id),
    csvImportBatch: undefined,
    csvUndoneWorkouts: [
      {
        id,
        hash: await digest(canonicalHistoryJson(encodeHistoryWorkout(old))),
      },
    ],
  });
  const persisted = new WorkoutStore(repository);
  await persisted.load();
  const sync = new HistoryCoordinator({
    storage: x.storage,
    store: persisted,
    makeId: x.makeId,
    digest,
    isCurrent: () => true,
  });
  await sync.setAccount('A', x.server.api('A'));
  await sync.request(true);
  expect(x.server.rows.get('A')?.get(id)).toEqual({
    workout: old,
    revision: 1,
  });
});

it('preserves the last full receipt on failure and restart, hides it on account changes and ignores stale pulls', async () => {
  const x = await setup();
  const api = x.server.api('A');
  await x.engine.setAccount('A', api);
  await x.engine.enable();
  const stamp = x.engine.getSnapshot().lastFullSyncAt;
  expect(stamp).toEqual(expect.any(Number));
  expect(x.engine.getSnapshot().confirmedIds?.has('local')).toBe(true);
  x.engine.changed();
  expect(x.engine.getSnapshot().status).toBe('pending');
  await x.engine.request();
  const saved = x.engine.getSnapshot().lastFullSyncAt;
  x.engine.dispose();
  const next = x.create();
  await next.setAccount('A', {
    ...api,
    pull: async () => {
      throw new Error('network');
    },
  });
  expect(next.getSnapshot()).toMatchObject({
    status: 'error',
    kind: 'retryable',
    lastFullSyncAt: saved,
  });
  let release!: () => void;
  const hold = new Promise<void>((r) => {
    release = r;
  });
  let started!: () => void;
  const ready = new Promise<void>((r) => {
    started = r;
  });
  const late = next.setAccount('A', {
    ...api,
    pull: async () => {
      started();
      await hold;
      return api.pull();
    },
  });
  await ready;
  await next.setAccount(null);
  expect(next.getSnapshot().lastFullSyncAt).toBeUndefined();
  await next.setAccount('B', x.server.api('B'));
  expect(next.getSnapshot().lastFullSyncAt).toBeUndefined();
  await next.enable();
  expect(next.getSnapshot().confirmedIds?.has('local')).toBe(false);
  release();
  await late;
  expect(next.getSnapshot().ownerId).toBe('B');
  expect(await new HistoryLedger(x.storage).completion('A')).toBe(saved);
});

it('does not stamp an orphan request even with an empty intent queue', async () => {
  const x = await setup([]);
  await x.engine.setAccount('A', x.server.api('A'));
  x.values.set(
    HISTORY_LEDGER_KEY,
    JSON.stringify({
      version: 1,
      claims: [],
      accounts: [
        {
          userId: 'A',
          enabled: true,
          facts: [],
          requests: [
            {
              id: 'missing',
              hash: 'a'.repeat(64),
              expectedRevision: null,
              token: { generation: 'g', entityId: 'missing', sequence: 1 },
            },
          ],
        },
      ],
    }),
  );
  await x.engine.request();
  expect(x.engine.getSnapshot().status).toBe('pending');
  expect(x.engine.getSnapshot().lastFullSyncAt).toBeUndefined();
});

it('rolls back a receipt invalidated during its storage write', async () => {
  const x = await setup();
  const save = x.storage.setItem;
  let invalidate = true;
  x.storage.setItem = async (k, v) => {
    await save(k, v);
    if (
      invalidate &&
      k === historyCompletionKeys('A').receipt &&
      Number(v) > 0
    ) {
      invalidate = false;
      await x.engine.setAccount(null);
    }
  };
  await x.engine.setAccount('A', x.server.api('A'));
  await x.engine.enable();
  expect(invalidate).toBe(false);
  expect(await new HistoryLedger(x.storage).completion('A')).toBeUndefined();
  expect(x.engine.getSnapshot().lastFullSyncAt).toBeUndefined();
});
it('keeps the previous receipt across rejected pulls and only advances after retry', async () => {
  const x = await setup();
  const api = x.server.api('A');
  let problem: 'auth' | 'retryable' | null = null;
  const clock = jest.spyOn(Date, 'now').mockReturnValue(1800000000000);
  try {
    await x.engine.setAccount('A', {
      ...api,
      pull: async (...args) => {
        if (problem) throw new HistoryProtocolError(problem);
        return api.pull(...args);
      },
    });
    await x.engine.enable();
    const stamp = x.engine.getSnapshot().lastFullSyncAt;
    expect(stamp).toBe(Date.now());
    clock.mockReturnValue(1800000060000);
    problem = 'retryable';
    await x.engine.request();
    expect(x.engine.getSnapshot()).toMatchObject({
      kind: 'retryable',
      lastFullSyncAt: stamp,
    });
    problem = 'auth';
    await x.engine.request();
    expect(x.engine.getSnapshot().lastFullSyncAt).toBeUndefined();
    expect(await new HistoryLedger(x.storage).completion('A')).toBe(stamp);
    problem = null;
    await x.engine.request(true);
    expect(x.engine.getSnapshot()).toMatchObject({
      status: 'synced',
      lastFullSyncAt: Date.now(),
    });
    expect(x.server.events).toHaveLength(1);
  } finally {
    clock.mockRestore();
  }
});

it.each(['journal', 'receipt', 'finalize'] as const)(
  'preserves core and previous receipt when %s write succeeds but readback rejects during invalidation',
  async (phase) => {
    const x = await setup();
    const api = x.server.api('A');
    const t0 = 1800000000000;
    const t1 = t0 + 60000;
    const clock = jest.spyOn(Date, 'now').mockReturnValue(t0);
    try {
      await x.engine.setAccount('A', api);
      await x.engine.enable();
      const ledgerBefore = await new HistoryLedger(x.storage).read();
      expect(await new HistoryLedger(x.storage).completion('A')).toBe(t0);
      clock.mockReturnValue(t1);
      const key =
        historyCompletionKeys('A')[phase === 'finalize' ? 'journal' : phase];
      const write = x.storage.setItem;
      const read = x.storage.getItem;
      let failRead = false;
      let injected = false;
      x.storage.getItem = async (k) => {
        if (k === key && failRead) {
          failRead = false;
          throw new Error('injected readback fault');
        }
        return read(k);
      };
      x.storage.setItem = async (k, v) => {
        await write(k, v);
        if (
          k === key &&
          !injected &&
          (phase === 'finalize' ? v === 'idle' : true)
        ) {
          injected = true;
          failRead = true;
          await x.engine.setAccount(null);
        }
      };
      await x.engine.request();
      expect(injected).toBe(true);
      expect(x.engine.getSnapshot().lastFullSyncAt).toBeUndefined();
      const reopened = new HistoryLedger(x.storage);
      expect(await reopened.completion('A')).toBe(t0);
      expect(await reopened.read()).toEqual(ledgerBefore);
      expect(x.store.getSnapshot().data.history).toEqual([w('local')]);
      expect(x.server.calls).toBe(1);
      const next = x.create();
      await next.setAccount('A', {
        ...api,
        pull: async () => {
          throw new Error('offline');
        },
      });
      expect(next.getSnapshot()).toMatchObject({
        status: 'error',
        lastFullSyncAt: t0,
      });
    } finally {
      clock.mockRestore();
    }
  },
);

it.each(['journal', 'receipt'] as const)(
  'isolates a truncated %s write and allows verified completion on retry',
  async (phase) => {
    const x = await setup();
    const api = x.server.api('A');
    const t0 = 1800000000000;
    const t1 = t0 + 60000;
    const clock = jest.spyOn(Date, 'now').mockReturnValue(t0);
    try {
      await x.engine.setAccount('A', api);
      await x.engine.enable();
      const before = await new HistoryLedger(x.storage).read();
      const key = historyCompletionKeys('A')[phase];
      const write = x.storage.setItem;
      let injected = false;
      x.storage.setItem = async (k, v) => {
        if (k === key && !injected) {
          injected = true;
          await write(k, v.slice(0, 3));
        } else await write(k, v);
      };
      clock.mockReturnValue(t1);
      await x.engine.request();
      expect(injected).toBe(true);
      expect(x.engine.getSnapshot()).toMatchObject({
        status: 'synced',
        lastFullSyncAt: t0,
      });
      expect(await new HistoryLedger(x.storage).read()).toEqual(before);
      expect(await new HistoryLedger(x.storage).completion('A')).toBe(t0);
      await x.engine.request();
      expect(x.engine.getSnapshot()).toMatchObject({
        status: 'synced',
        lastFullSyncAt: t1,
      });
      expect(await new HistoryLedger(x.storage).completion('A')).toBe(t1);
      expect(x.server.calls).toBe(1);
    } finally {
      clock.mockRestore();
    }
  },
);

it('keeps the previous receipt while a new local save forces another full exchange', async () => {
  const x = await setup();
  const api = x.server.api('A');
  const t0 = 1800000000000;
  const t1 = t0 + 60000;
  const t2 = t1 + 60000;
  const clock = jest.spyOn(Date, 'now').mockReturnValue(t0);
  try {
    let count = 0;
    let hold1!: () => void, hold2!: () => void;
    let started1!: () => void, started2!: () => void;
    const wait1 = new Promise<void>((r) => {
      hold1 = r;
    });
    const wait2 = new Promise<void>((r) => {
      hold2 = r;
    });
    const ready1 = new Promise<void>((r) => {
      started1 = r;
    });
    const ready2 = new Promise<void>((r) => {
      started2 = r;
    });
    await x.engine.setAccount('A', {
      ...api,
      pull: async (...args) => {
        count++;
        if (count === 2) {
          started1();
          await wait1;
        }
        if (count === 3) {
          started2();
          await wait2;
        }
        return api.pull(...args);
      },
    });
    await x.engine.enable();
    expect(x.engine.getSnapshot().lastFullSyncAt).toBe(t0);
    clock.mockReturnValue(t1);
    const first = x.engine.request();
    await ready1;
    const newWorkout = {
      ...w('csv1-' + 'b'.repeat(64)),
      startedAt: 60000,
      finishedAt: 60020,
    };
    await x.store.appendCsvHistory([
      { start: { wallTime: 60000, offsetMinutes: 0 }, workout: newWorkout },
    ]);
    x.engine.changed();
    hold1();
    await first;
    await ready2;
    expect(x.engine.getSnapshot().lastFullSyncAt).toBe(t0);
    expect(await new HistoryLedger(x.storage).completion('A')).toBe(t0);
    clock.mockReturnValue(t2);
    hold2();
    await x.engine.request();
    expect(x.engine.getSnapshot()).toMatchObject({
      status: 'synced',
      lastFullSyncAt: t2,
    });
    expect(x.server.rows.get('A')?.get(newWorkout.id)?.revision).toBe(1);
    expect(x.store.getSnapshot().data.history).toEqual(
      expect.arrayContaining([w('local'), newWorkout]),
    );
    expect(x.server.calls).toBe(2);
  } finally {
    clock.mockRestore();
  }
});

it('does not trust legacy embedded timestamps or let corrupt optional bytes block history', async () => {
  const x = await setup();
  const api = x.server.api('A');
  await x.engine.setAccount('A', api);
  await x.engine.enable();
  const key = historyCompletionKeys('A');
  const raw = JSON.parse(x.values.get(HISTORY_LEDGER_KEY)!);
  raw.accounts[0].lastFullSyncAt = 1800000000000;
  x.values.set(HISTORY_LEDGER_KEY, JSON.stringify(raw));
  x.values.set(key.journal, '{"previous":');
  x.values.set(key.receipt, 'corrupt');
  x.engine.dispose();
  const next = x.create();
  await next.setAccount('A', {
    ...api,
    pull: async () => {
      throw new Error('offline');
    },
  });
  expect(next.getSnapshot()).toMatchObject({
    status: 'error',
    kind: 'retryable',
  });
  expect(next.getSnapshot().lastFullSyncAt).toBeUndefined();
  expect(await new HistoryLedger(x.storage).read()).toMatchObject({
    claims: [{ id: 'local', userId: 'A' }],
    accounts: [
      { enabled: true, requests: [], facts: [{ id: 'local', revision: 1 }] },
    ],
  });
  expect(x.store.getSnapshot().data.history).toEqual([w('local')]);
  await next.setAccount('A', api);
  expect(next.getSnapshot().status).toBe('synced');
  expect(next.getSnapshot().lastFullSyncAt).toEqual(expect.any(Number));
  expect(x.server.calls).toBe(1);
});

it('does not expose a staged receipt after restart when the journal cannot be rolled back', async () => {
  const x = await setup();
  const api = x.server.api('A');
  const t0 = 1800000000000;
  const t1 = t0 + 60000;
  const clock = jest.spyOn(Date, 'now').mockReturnValue(t0);
  try {
    await x.engine.setAccount('A', api);
    await x.engine.enable();
    const before = await new HistoryLedger(x.storage).read();
    const keys = historyCompletionKeys('A');
    const write = x.storage.setItem;
    const read = x.storage.getItem;
    let fault = false;
    x.storage.setItem = async (k, v) => {
      if (fault && (k === keys.receipt || k === keys.journal))
        throw new Error('optional writes unavailable');
      await write(k, v);
      if (k === keys.receipt && Number(v) === t1) {
        fault = true;
        await x.engine.setAccount(null);
      }
    };
    x.storage.getItem = async (k) => {
      if (fault && k === keys.receipt) throw new Error('readback unavailable');
      return read(k);
    };
    clock.mockReturnValue(t1);
    await x.engine.request();
    expect(fault).toBe(true);
    // Raw candidate is present despite the readback failure, but remains fenced.
    expect(x.values.get(keys.receipt)).toBe(String(t1));
    expect(await new HistoryLedger(x.storage).completion('A')).toBe(t0);
    expect(await new HistoryLedger(x.storage).read()).toEqual(before);
    fault = false;
    const reopened = x.create();
    await reopened.setAccount('A', {
      ...api,
      pull: async () => {
        throw new Error('offline');
      },
    });
    expect(reopened.getSnapshot().lastFullSyncAt).toBe(t0);
    await reopened.setAccount('B', x.server.api('B'));
    expect(reopened.getSnapshot().lastFullSyncAt).toBeUndefined();
  } finally {
    clock.mockRestore();
  }
});
