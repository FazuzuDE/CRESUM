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

it('creates an empty shared gym, keeps explicit scales by variant and unit, and reorders by stable id', async () => {
  const { store, storage } = await setup();
  const gyms = () => store.getSnapshot().data.gyms!;
  await store.changeGyms({ create: ' North ' });
  const first = gyms().profiles[0];
  expect(first.name).toBe('North');
  expect(first.weights).toBeUndefined();
  expect(gyms().selectedId).toBe(first.id);
  expect(await store.changeGyms({ create: 'North' })).toBe(false);
  const action = {
    weight: {
      id: first.id,
      exerciseId: 'machine-shoulder-press',
      unit: 'kg' as const,
      value: [500, 750, 1250],
    },
  };
  storage.setItem.mockRejectedValueOnce(new Error('offline storage failure'));
  expect(await store.changeGyms(action)).toBe(false);
  expect(gyms().profiles[0].weights).toBeUndefined();
  expect(await store.changeGyms(action)).toBe(true);
  expect(
    await store.changeGyms({ weight: { ...action.weight, value: [500, 500] } }),
  ).toBe(false);
  await store.changeGyms({ id: first.id, save: north });
  await store.changeGyms({ create: 'South' });
  const other = gyms().profiles[1];
  expect(other.weights).toBeUndefined();
  await store.changeGyms({ move: other.id, to: 0 });
  await store.load();
  expect(gyms().profiles.map((g) => g.id)).toEqual([other.id, first.id]);
  expect(gyms().selectedId).toBe(other.id);
  expect(gyms().profiles[1].weights).toEqual({
    'machine-shoulder-press': { kg: [500, 750, 1250] },
  });
  expect(await store.changeGyms({ remove: first.id })).toBe(true);
  expect(await store.changeGyms(action)).toBe(false);
  expect(gyms().profiles[0].weights).toBeUndefined();
});

it('isolates kg, lb, bar setup and snapshots, including full backup and recovery', async () => {
  const { store, storage } = await setup();
  await store.changeGyms({ create: 'Studio' });
  const id = store.getSnapshot().data.gyms!.selectedId!;
  const bar = {
    bar: '20',
    pairs: ['1', '2', '1', '1', '0', '0', '0', '0', '0', '0'],
  };
  expect(
    await store.changeGyms({
      weight: { id, exerciseId: bench, unit: 'kg', value: bar },
    }),
  ).toBe(true);
  expect(
    await store.changeGyms({
      weight: { id, exerciseId: bench, unit: 'lb', value: bar },
    }),
  ).toBe(false);
  const exerciseId = 'machine-shoulder-press';
  expect(
    await store.changeGyms({
      weight: { id, exerciseId, unit: 'kg', value: 2.5 },
    }),
  ).toBe(true);
  expect(
    await store.changeGyms({
      weight: { id, exerciseId, unit: 'lb', value: 10 },
    }),
  ).toBe(true);
  store.start(template);
  await store.waitForPendingWrites();
  expect(
    await store.changeGyms({
      weight: { id, exerciseId, unit: 'kg', value: 5 },
    }),
  ).toBe(true);
  const backup = await parseLocalBackup(await createLocalBackup(storage));
  const recovered = await new WorkoutRepository({
    ...storage,
    getItem: async (key) => backup.values[key] ?? null,
  }).load();
  expect(recovered.gyms?.profiles[0].weights).toEqual({
    [bench]: { kg: bar },
    [exerciseId]: { kg: 5, lb: 10 },
  });
  expect(recovered.activeWorkout?.gym?.weights?.[exerciseId]).toEqual({
    kg: 2.5,
    lb: 10,
  });
  store.updateWorkout(
    (active) =>
      toggleSet(updateSet(active, 0, 0, { weight: '50', reps: '10' }), 0, 0)
        .session,
  );
  expect((await store.finish())?.gym?.weights).toEqual({
    [bench]: { kg: bar },
  });
});

it('renames one character and assigns, reuses and clears a group without touching presets or active snapshots', async () => {
  const { store, storage } = await setup();
  await store.changeGyms({ create: 'North' });
  const id = store.getSnapshot().data.gyms!.selectedId!;
  await store.changeGyms({
    weight: {
      id,
      exerciseId: 'machine-shoulder-press',
      unit: 'kg',
      value: 2.5,
    },
  });
  store.start(template);
  await store.waitForPendingWrites();
  const rename = (name: string, group: string) =>
    store.changeGyms({ id, save: { ...north, name, group } });
  expect(await rename('North1', ' City ')).toBe(true);
  expect(
    await store.changeGyms({
      save: { ...north, name: 'South', group: 'city' },
    }),
  ).toBe(true);
  const backup = await parseLocalBackup(await createLocalBackup(storage));
  const restored = await new WorkoutRepository({
    ...storage,
    getItem: async (k) => backup.values[k] ?? null,
  }).load();
  expect(restored.gyms?.profiles.map((g) => g.group)).toEqual(['City', 'City']);
  expect(restored.gyms?.selectedId).toBe(id);
  expect(restored.activeWorkout?.gym?.name).toBe('North');
  expect(await rename('South', '')).toBe(false);
  expect(await rename('North1', '')).toBe(true);
  const current = store.getSnapshot().data.gyms!.profiles[0];
  expect(current.group).toBeUndefined();
  expect(current.weights).toEqual({ 'machine-shoulder-press': { kg: 2.5 } });
  expect(current.id).toBe(id);
});

it('renames by stable ID without replacing presets, notes, group or selected gym after reordering and restart', async () => {
  const { store, repository } = await setup();
  await store.changeGyms({ save: { ...north, group: 'Home' } });
  await store.changeGyms({ create: 'South' });
  const [first, second] = store.getSnapshot().data.gyms!.profiles;
  await store.changeGyms({
    weight: {
      id: first.id,
      exerciseId: 'machine-shoulder-press',
      unit: 'kg',
      value: [500, 750, 1250],
    },
  });
  const before = store.getSnapshot().data.gyms!.profiles[0];
  expect(before.weights).toBeDefined();
  expect(await store.changeGyms({ move: first.id, to: 1 })).toBe(true);
  for (const name of [' ', ' SOUTH '])
    expect(await store.changeGyms({ rename: first.id, name })).toBe(false);
  expect(await store.changeGyms({ rename: 'missing', name: 'X' })).toBe(false);
  expect(await store.changeGyms({ rename: first.id, name: ' North1 ' })).toBe(
    true,
  );
  expect((await repository.load()).gyms).toEqual({
    selectedId: second.id,
    profiles: [second, { ...before, name: 'North1' }],
  });
});

it('commits only edited exercise units with the profile, keeping parent, other gym and active snapshot intact', async () => {
  const { store } = await setup();
  const exerciseId = 'lat-pulldown-wide-pronated-bar';
  const parent = 'lat-pulldown';
  expect(
    await store.changeGyms({
      save: north,
      weightEdits: [
        { exerciseId: parent, unit: 'kg', value: 10 },
        { exerciseId, unit: 'lb', value: 15 },
      ],
    }),
  ).toBe(true);
  await store.changeGyms({ create: 'Other' });
  const [first, other] = store.getSnapshot().data.gyms!.profiles;
  expect(first.weights?.[parent]).toEqual({ kg: 10 });
  await store.changeGyms({ select: first.id });
  store.start(template);
  await store.waitForPendingWrites();
  const save = {
    ...north,
    name: 'North1',
    settings: { ...north.settings, [exerciseId]: 'Seat 4' },
  };
  expect(
    await store.changeGyms({
      id: first.id,
      save,
      weightEdits: [
        { exerciseId, unit: 'kg', value: 2.5 },
        { exerciseId: bench, unit: 'kg', value: 0 },
      ],
    }),
  ).toBe(false);
  expect(store.getSnapshot().data.gyms!.profiles[0]).toEqual(first);
  expect(
    await store.changeGyms({
      id: first.id,
      save,
      weightEdits: [{ exerciseId, unit: 'kg', value: 2.5 }],
    }),
  ).toBe(true);
  await store.load();
  const { gyms, activeWorkout } = store.getSnapshot().data;
  expect(gyms).toEqual({
    selectedId: first.id,
    profiles: [
      {
        ...save,
        id: first.id,
        weights: { [parent]: { kg: 10 }, [exerciseId]: { kg: 2.5, lb: 15 } },
      },
      other,
    ],
  });
  expect(activeWorkout?.gym).toEqual(first);
});

it('restores a saved workout gym, equipment and header without changing the next gym or history', async () => {
  const { store } = await setup();
  await store.changeGyms({
    save: { ...north, avatar: 'FitX', stations: [bench] },
    weightEdits: [{ exerciseId: bench, unit: 'kg', value: 2.5 }],
  });
  await store.changeGyms({ save: { ...north, name: 'South', settings: {} } });
  const [first, second] = store.getSnapshot().data.gyms!.profiles;
  await store.changeGyms({ select: second.id });
  const plannedSets = Array.from({ length: 3 }, (_, i) => ({
    id: String(i),
    type: 'working' as const,
    weight: '30',
    reps: '10',
  }));
  const result = await store.createTemplate(
    {
      name: 'Press',
      exerciseIds: [bench],
      gymId: first.id,
      coverStyle: 'poster',
      coverId: '09',
      plannedExercises: [{ exerciseId: bench, sets: 3, plannedSets }],
    },
    () => 'custom-press',
  );
  expect(result.ok).toBe(true);
  await store.load();
  const saved = store
    .getSnapshot()
    .data.templates.find((x) => x.name === 'Press')!;
  expect(saved).toMatchObject({
    gymId: first.id,
    coverStyle: 'poster',
    coverId: '09',
  });
  store.start(saved);
  await store.waitForPendingWrites();
  const { activeWorkout, history, gyms } = store.getSnapshot().data;
  expect(activeWorkout?.gym).toMatchObject({
    id: first.id,
    stations: [bench],
    avatar: 'FitX',
    weights: { [bench]: { kg: 2.5 } },
  });
  expect(gyms?.selectedId).toBe(second.id);
  expect(history).toEqual([]);
  const sets = activeWorkout!.exercises[0].sets;
  expect(sets).toHaveLength(3);
  for (const set of sets) {
    expect(set).toMatchObject({ weight: '30', reps: '10' });
    expect(set.completedAt).toBeUndefined();
  }
});
it.each([null, 'removed'])(
  'does not silently use a different gym for an explicit binding %s',
  async (gymId) => {
    const { store } = await setup();
    await store.changeGyms({ save: north });
    await store.changeGyms({
      select: store.getSnapshot().data.gyms!.profiles[0].id,
    });
    store.start({ ...template, gymId });
    expect(store.getSnapshot().data.activeWorkout?.gym).toBeUndefined();
    await store.waitForPendingWrites();
  },
);
