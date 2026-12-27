import { PERSONAL_NOTES_KEY, PersonalNotesRepository } from '../personal-notes';
import { CARDIO_TIMERS_KEY, readCardioTimers } from '../cardio-timer';
import { trainingPrograms } from '../training-programs/catalog';
import { makeAssignment } from '../training-programs/assignment';
import {
  createLocalBackup,
  parseLocalBackup,
  restoreLocalBackup,
  recoverLocalRestore,
  RESTORE_JOURNAL_KEY,
} from '../local-backup';
import {
  STATE_KEY,
  emptyWorkoutState,
  WorkoutRepository,
} from '../workout-repository';
import { LOCAL_DATA_KEYS } from '../local-data-reset';
import { startWorkout, finishWorkout } from '../workout-engine';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
import { SyncRepository } from '../sync/repository';
import { SYNC_DEVICE_KEY, SYNC_METADATA_KEY } from '../sync/storage';
import { LANGUAGE_PREFERENCE_KEY } from '../i18n/preference-store';
import { duplicateTemplate } from '../workout-templates';
import { importBackupHistory, previewHistoryImport } from '../history-import';
import { volume } from '../workout-metrics';
import {
  CHAIN_KEY,
  readPlateBook,
  templateKey,
  writePlateBook,
} from '../plate-chain';
import {
  LIBRARY_FAVORITES_KEY,
  queueFavoriteWrite,
  readFavorites,
} from '../library-discovery';
const now = 100000;

it('preserves both recorded time zones through backup restore and history import', async () => {
  const active = startWorkout(defaultTemplates[0], exerciseLibrary, now);
  Object.assign(active.exercises[0].sets[0], {
    weight: '40',
    reps: '10',
    completedAt: now + 30_000,
  });
  const completed = {
    ...finishWorkout(active, now + 60_000),
    startTimeContext: { utcOffsetMinutes: -300, timeZone: 'America/New_York' },
    finishTimeContext: { utcOffsetMinutes: 345 },
  };
  const legacy = {
    ...completed,
    id: 'legacy',
    startTimeContext: undefined,
    finishTimeContext: undefined,
  };
  const source = storage();
  await new WorkoutRepository(source).save({
    ...emptyWorkoutState(),
    history: [completed, legacy],
  });
  const backup = await parseLocalBackup(await createLocalBackup(source, now));
  const restored = storage();
  await restoreLocalBackup(restored, backup);
  const imported = storage();
  expect(await importBackupHistory(imported, backup)).toBe(2);
  for (const target of [restored, imported]) {
    const [saved, older] = (await new WorkoutRepository(target).load()).history;
    expect(saved).toMatchObject({
      startedAt: completed.startedAt,
      finishedAt: completed.finishedAt,
      startTimeContext: completed.startTimeContext,
      finishTimeContext: completed.finishTimeContext,
    });
    expect(older).not.toHaveProperty('startTimeContext');
    expect(older).not.toHaveProperty('finishTimeContext');
  }
});

it('round trips exercise and plan rest preferences in a full local backup', async () => {
  const source = storage();
  const repository = new WorkoutRepository(source);
  const id = 'barbell-bench-press';
  const template = {
    id: 'rest-test',
    name: 'Rest test',
    exerciseIds: [id],
    plannedExercises: [{ exerciseId: id, sets: 3, restSeconds: 0 }],
  };
  const { templates } = duplicateTemplate(
    [template],
    template.id,
    () => 'copy',
  );
  await repository.save({
    ...emptyWorkoutState(),
    templates,
    exerciseRestSeconds: { [id]: 80 },
    activeWorkout: (() => {
      const active = startWorkout(templates[1], exerciseLibrary, now);
      active.setTypeRestSeconds = { warmup: 0, working: 120 };
      active.exercises[0].sets[0].type = 'warmup';
      return active;
    })(),
  });
  const target = storage();
  await restoreLocalBackup(
    target,
    await parseLocalBackup(await createLocalBackup(source, now)),
  );
  const restored = await new WorkoutRepository(target).load();
  expect(restored.exerciseRestSeconds).toEqual({ [id]: 80 });
  expect(restored.templates).toEqual(templates);
  expect(restored.activeWorkout?.exercises[0].plannedRestSeconds).toBe(0);
  expect(restored.activeWorkout?.setTypeRestSeconds).toEqual({
    warmup: 0,
    working: 120,
  });
  expect(restored.activeWorkout?.exercises[0].sets[0].type).toBe('warmup');
  expect(restored.activeWorkout?.exercises[0].sets[1].type).toBeUndefined();
});

it('never exports language and preserves the target device language on restore', async () => {
  const source = storage();
  source.values.set(
    LANGUAGE_PREFERENCE_KEY,
    JSON.stringify({ version: 1, preference: 'ru' }),
  );
  const text = await createLocalBackup(source, now);
  expect(text).not.toContain(LANGUAGE_PREFERENCE_KEY);
  const target = storage();
  const language = JSON.stringify({ version: 1, preference: 'fr' });
  target.values.set(LANGUAGE_PREFERENCE_KEY, language);
  await restoreLocalBackup(target, await parseLocalBackup(text));
  expect(target.values.get(LANGUAGE_PREFERENCE_KEY)).toBe(language);
});

it('keeps device and dormant sync metadata outside exported and restored Core documents', async () => {
  const source = storage();
  let n = 0;
  const sync = new SyncRepository(source, () => `sync-${++n}`);
  await sync.getDeviceId();
  await sync.enqueue('a', {
    entityId: 'queued-only',
    operation: 'upsert',
    baseRevision: null,
  });
  const before = [
    source.values.get(SYNC_DEVICE_KEY),
    source.values.get(SYNC_METADATA_KEY),
  ];
  const text = await createLocalBackup(source, now);
  expect(text).not.toContain(SYNC_DEVICE_KEY);
  expect(text).not.toContain(SYNC_METADATA_KEY);
  expect(text).not.toContain('queued-only');
  await restoreLocalBackup(source, await parseLocalBackup(text));
  expect([
    source.values.get(SYNC_DEVICE_KEY),
    source.values.get(SYNC_METADATA_KEY),
  ]).toEqual(before);
});
function storage() {
  const values = new Map<string, string>([
    [STATE_KEY, JSON.stringify(emptyWorkoutState())],
    ['other', 'keep'],
  ]);
  return {
    values,
    getItem: async (k: string) => values.get(k) ?? null,
    setItem: async (k: string, v: string) => {
      values.set(k, v);
    },
    removeItem: async (k: string) => {
      values.delete(k);
    },
  };
}
function legacyBackup(text: string, version: 1 | 3 | 4 | 5) {
  const envelope = JSON.parse(text);
  delete envelope.data.plateChains;
  delete envelope.data.favorites;
  return JSON.stringify({ ...envelope, version });
}
it('exports and restores local cardio timers and clears them when restoring an older backup', async () => {
  const source = storage();
  const cardio = {
    exerciseId: 'upright-stationary-bike',
    goalSeconds: 1500,
    elapsedMs: 600000,
  };
  await source.setItem(CARDIO_TIMERS_KEY, JSON.stringify({ session: cardio }));
  const backup = await createLocalBackup(source, now);
  expect(JSON.parse(backup).version).toBe(6);
  const target = storage();
  await restoreLocalBackup(
    target,
    await parseLocalBackup(legacyBackup(backup, 3)),
  );
  expect(
    readCardioTimers(await target.getItem(CARDIO_TIMERS_KEY)).get('session'),
  ).toEqual(cardio);
  await restoreLocalBackup(
    target,
    await parseLocalBackup(
      legacyBackup(await createLocalBackup(storage(), now), 1),
    ),
  );
  expect(await target.getItem(CARDIO_TIMERS_KEY)).toBeNull();
});

it('roundtrips whitelisted data without exporting unrelated keys or rewriting snapshots', async () => {
  const source = storage();
  source.values.set(
    'cresum_body_weight_v1',
    JSON.stringify({
      version: 1,
      entries: [{ id: 'w', kg: 80, recordedAt: 900 }],
    }),
  );
  source.values.set(
    'cresum_onboarding_v1',
    JSON.stringify({
      version: 1,
      status: 'in_progress',
      step: 'welcome',
      answers: { artworkModel: 'female' },
    }),
  );
  const text = await createLocalBackup(source, now);
  expect(text).not.toContain('"other"');
  const backup = await parseLocalBackup(text);
  expect(backup.summary.measurements).toBe(1);
  const target = storage();
  target.values.set('fitflow_history', 'obsolete');
  await restoreLocalBackup(target, backup);
  expect(await new WorkoutRepository(target).load()).toEqual(
    emptyWorkoutState(),
  );
  expect(target.values.get('cresum_body_weight_v1')).toBe(
    source.values.get('cresum_body_weight_v1'),
  );
  expect(
    JSON.parse(target.values.get('cresum_onboarding_v1')!).answers.artworkModel,
  ).toBe('female');
  expect(target.values.get('other')).toBe('keep');
  expect(target.values.has('fitflow_history')).toBe(false);
  expect(target.values.has(RESTORE_JOURNAL_KEY)).toBe(false);
});
it('rejects malformed, future, incomplete and duplicate backup data before writes', async () => {
  const good = JSON.parse(await createLocalBackup(storage(), now));
  for (const bad of [
    { ...good, version: 99 },
    { ...good, format: 'other' },
    { ...good, data: {} },
    {
      ...good,
      data: {
        ...good.data,
        workouts: {
          ...emptyWorkoutState(),
          templates: [defaultTemplates[0], defaultTemplates[0]],
        },
      },
    },
  ])
    await expect(parseLocalBackup(JSON.stringify(bad))).rejects.toThrow();
  await expect(parseLocalBackup('{bad')).rejects.toThrow();
});
it('exports an active session but refuses to overwrite a current one', async () => {
  const s = storage();
  const active = startWorkout(defaultTemplates[0], exerciseLibrary, now);
  s.values.set(
    STATE_KEY,
    JSON.stringify({ ...emptyWorkoutState(), activeWorkout: active }),
  );
  const backup = await parseLocalBackup(await createLocalBackup(s, now));
  expect(backup.summary.activeWorkout).toBe(true);
  const before = new Map(s.values);
  await expect(restoreLocalBackup(s, backup)).rejects.toThrow('active workout');
  expect(s.values).toEqual(before);
  const target = storage();
  await restoreLocalBackup(target, backup);
  expect((await new WorkoutRepository(target).load()).activeWorkout).toEqual(
    active,
  );
});
it.each(LOCAL_DATA_KEYS)(
  'rolls back an interrupted write at %s',
  async (key) => {
    const source = storage();
    const backup = await parseLocalBackup(await createLocalBackup(source, now));
    const s = storage();
    s.values.set('fitflow_history', 'legacy');
    const before = new Map(s.values);
    let failed = false;
    const put = s.setItem,
      remove = s.removeItem;
    s.setItem = async (k, v) => {
      if (k === key && !failed) {
        failed = true;
        throw Error('disk');
      }
      await put(k, v);
    };
    s.removeItem = async (k) => {
      if (k === key && !failed) {
        failed = true;
        throw Error('disk');
      }
      await remove(k);
    };
    await expect(restoreLocalBackup(s, backup)).rejects.toThrow('restored');
    expect(s.values).toEqual(before);
  },
);
it('recovers the exact pre-restore snapshot at startup before any loads', async () => {
  const s = storage();
  const before = Object.fromEntries(
    await Promise.all(
      LOCAL_DATA_KEYS.map(async (k) => [k, await s.getItem(k)]),
    ),
  );
  s.values.set(RESTORE_JOURNAL_KEY, JSON.stringify({ version: 1, before }));
  s.values.set(STATE_KEY, 'partial');
  await recoverLocalRestore(s);
  expect(s.values.get(STATE_KEY)).toBe(before[STATE_KEY]);
  expect(s.values.has(RESTORE_JOURNAL_KEY)).toBe(false);
});
it('retains a journal and blocks recovery when rollback fails, then permits retry', async () => {
  const s = storage();
  const before = Object.fromEntries(
    await Promise.all(
      LOCAL_DATA_KEYS.map(async (k) => [k, await s.getItem(k)]),
    ),
  );
  s.values.set(RESTORE_JOURNAL_KEY, JSON.stringify({ version: 1, before }));
  s.values.set(STATE_KEY, 'partial');
  const put = s.setItem;
  s.setItem = async () => {
    throw Error('disk');
  };
  await expect(recoverLocalRestore(s)).rejects.toThrow('recovery');
  expect(s.values.has(RESTORE_JOURNAL_KEY)).toBe(true);
  s.setItem = put;
  await recoverLocalRestore(s);
  expect(s.values.get(STATE_KEY)).toBe(before[STATE_KEY]);
});

it('rejects oversized files and invalid sidecar documents', async () => {
  await expect(parseLocalBackup(' '.repeat(10_000_001))).rejects.toMatchObject({
    code: 'backup_processing_limit',
  });
  const good = JSON.parse(await createLocalBackup(storage(), now));
  for (const [name, value] of Object.entries({
    program: { version: 99 },
    onboarding: { version: 99 },
    bodyWeight: { version: 1, entries: [{ id: 'bad', kg: -1, recordedAt: 1 }] },
    hiddenBuiltIns: { version: 1, ids: ['unknown'] },
  }))
    await expect(
      parseLocalBackup(
        JSON.stringify({ ...good, data: { ...good.data, [name]: value } }),
      ),
    ).rejects.toThrow();
});
it('does not touch existing data when a rollback journal cannot be saved', async () => {
  const s = storage(),
    before = new Map(s.values),
    backup = await parseLocalBackup(await createLocalBackup(s, now));
  s.setItem = async () => {
    throw Error('disk');
  };
  await expect(restoreLocalBackup(s, backup)).rejects.toThrow();
  expect(s.values).toEqual(before);
});
it('detects a silent write failure and restores the previous values', async () => {
  const source = storage();
  source.values.set(
    STATE_KEY,
    JSON.stringify({ ...emptyWorkoutState(), templates: [] }),
  );
  const backup = await parseLocalBackup(await createLocalBackup(source, now));
  const s = storage(),
    before = new Map(s.values),
    put = s.setItem;
  let skipped = false;
  s.setItem = async (k, v) => {
    if (k === STATE_KEY && !skipped) {
      skipped = true;
      return;
    }
    await put(k, v);
  };
  await expect(restoreLocalBackup(s, backup)).rejects.toThrow(
    'previous local data was restored',
  );
  expect(s.values).toEqual(before);
});
it('refuses concurrent restores while a journal write is pending', async () => {
  const s = storage(),
    backup = await parseLocalBackup(await createLocalBackup(s, now));
  const put = s.setItem;
  let release!: () => void;
  const blocked = new Promise<void>((r) => {
    release = r;
  });
  s.setItem = async (k, v) => {
    if (k === RESTORE_JOURNAL_KEY) await blocked;
    await put(k, v);
  };
  const first = restoreLocalBackup(s, backup);
  await expect(restoreLocalBackup(s, backup)).rejects.toThrow(
    'already in progress',
  );
  release();
  await first;
});
it('blocks an invalid recovery journal without touching current data', async () => {
  const s = storage();
  s.values.set(
    RESTORE_JOURNAL_KEY,
    JSON.stringify({ version: 1, before: { unrelated: 'injected' } }),
  );
  const before = new Map(s.values);
  await expect(recoverLocalRestore(s)).rejects.toThrow('recovery');
  expect(s.values).toEqual(before);
});

it('serializes duplicate startup recovery attempts onto the same journal rollback', async () => {
  const s = storage();
  const before = Object.fromEntries(
    await Promise.all(
      LOCAL_DATA_KEYS.map(async (k) => [k, await s.getItem(k)]),
    ),
  );
  s.values.set(RESTORE_JOURNAL_KEY, JSON.stringify({ version: 1, before }));
  s.values.set(STATE_KEY, 'partial');
  const first = recoverLocalRestore(s),
    second = recoverLocalRestore(s);
  expect(second).toBe(first);
  await Promise.all([first, second]);
  expect(s.values.get(STATE_KEY)).toBe(before[STATE_KEY]);
});
it('exposes an ambiguous commit read failure for the gate to reload, without corrupting committed data', async () => {
  const source = storage();
  source.values.set(
    STATE_KEY,
    JSON.stringify({ ...emptyWorkoutState(), templates: [] }),
  );
  const backup = await parseLocalBackup(await createLocalBackup(source, now));
  const s = storage(),
    read = s.getItem,
    remove = s.removeItem;
  let failedReads = 0;
  s.removeItem = async (k) => {
    await remove(k);
    if (k === RESTORE_JOURNAL_KEY) failedReads = 2;
  };
  s.getItem = async (k) => {
    if (k === RESTORE_JOURNAL_KEY && failedReads > 0) {
      failedReads--;
      throw Error('temporary read failure');
    }
    return read(k);
  };
  await expect(restoreLocalBackup(s, backup)).rejects.toThrow();
  await recoverLocalRestore(s);
  expect((await new WorkoutRepository(s).load()).templates).toEqual([]);
});

it('roundtrips actual completed History, custom routines and every sidecar document', async () => {
  const source = storage(),
    assignment = makeAssignment(
      trainingPrograms[0],
      'installed',
      '2026-10-15',
      false,
    );
  const session = startWorkout(
    defaultTemplates[0],
    exerciseLibrary,
    now - 60000,
  );
  session.exercises[0].sets[0] = {
    ...session.exercises[0].sets[0],
    weight: '60.5',
    reps: '10',
    completedAt: now - 1,
  };
  const state = {
    ...emptyWorkoutState(),
    history: [finishWorkout(session, now)],
    templates: [
      ...defaultTemplates,
      ...assignment.templates,
      { ...defaultTemplates[0], id: 'custom', name: 'My routine' },
    ],
    programInstallations: [assignment.id],
  };
  source.values.set(STATE_KEY, JSON.stringify(state));
  source.values.set(
    'cresum_training_program_v1',
    JSON.stringify({
      version: 1,
      assignment: null,
      pending: null,
      archived: [assignment],
    }),
  );
  source.values.set(
    'cresum_hidden_builtins_v1',
    JSON.stringify({ version: 1, ids: ['upper'] }),
  );
  source.values.set(
    'cresum_body_weight_v1',
    JSON.stringify({
      version: 1,
      entries: [{ id: 'w', kg: 81.5, recordedAt: 900 }],
    }),
  );
  source.values.set(
    'cresum_onboarding_v1',
    JSON.stringify({
      version: 1,
      status: 'completed',
      step: 'complete',
      answers: { displayName: 'Saved name' },
    }),
  );
  const sourceBefore = new Map(source.values),
    prepared = await parseLocalBackup(await createLocalBackup(source, now)),
    target = storage();
  await restoreLocalBackup(target, prepared);
  expect(await new WorkoutRepository(target).load()).toEqual(state);
  for (const key of [
    'cresum_training_program_v1',
    'cresum_hidden_builtins_v1',
    'cresum_body_weight_v1',
    'cresum_onboarding_v1',
  ])
    expect(JSON.parse(target.values.get(key)!)).toEqual(
      JSON.parse(source.values.get(key)!),
    );
  expect(source.values).toEqual(sourceBefore);
  expect(prepared.summary).toMatchObject({
    workouts: 1,
    measurements: 1,
    activeWorkout: false,
  });
});

it('round-trips a shared plan origin and authored targets without credentials', async () => {
  const source = storage();
  const core = emptyWorkoutState();
  core.templates = [
    {
      id: 'copy',
      name: 'Coach',
      exerciseIds: ['barbell-bench-press'],
      origin: {
        publicationId: '550e8400-e29b-41d4-a716-446655440000',
        version: 1,
      },
      plannedExercises: [
        {
          exerciseId: 'barbell-bench-press',
          sets: 2,
          target: {
            kind: 'authored',
            repMin: 8,
            repMax: 12,
            restMin: 0,
            restMax: 90,
          },
        },
      ],
    },
  ];
  source.values.set(STATE_KEY, JSON.stringify(core));
  const backup = await createLocalBackup(source, now);
  const target = storage();
  await restoreLocalBackup(target, await parseLocalBackup(backup));
  expect((await new WorkoutRepository(target).load()).templates).toEqual(
    core.templates,
  );
  expect(backup).not.toContain('access_token');
});

it('preserves personal notes in a full backup and restores older backups without notes', async () => {
  const source = storage();
  const legacy = await parseLocalBackup(
    legacyBackup(await createLocalBackup(source, now), 1),
  );
  const repository = new PersonalNotesRepository(source);
  const exercise = { text: 'Keep *both* feet planted' };
  const program = {
    text: '- **Technique**\n- [Guide](https://example.com/)',
    formatted: true,
  } as const;
  await Promise.all([
    repository.save('exercise', 'bench', exercise),
    repository.save('program', 'program-1', program),
  ]);

  const text = await createLocalBackup(source, now);
  expect(JSON.parse(text).version).toBe(6);
  const prepared = await parseLocalBackup(text);
  const target = storage();
  await restoreLocalBackup(target, prepared);
  const restored = new PersonalNotesRepository(target);
  expect(await restored.load('exercise', 'bench')).toEqual(exercise);
  expect(await restored.load('program', 'program-1')).toEqual(program);
  expect(await restored.load('program', 'program-2')).toBeUndefined();

  const invalid = JSON.parse(text);
  invalid.data.notes.program['program-1'].formatted = 'html';
  await expect(parseLocalBackup(JSON.stringify(invalid))).rejects.toThrow();

  await restoreLocalBackup(target, legacy);
  expect(target.values.has(PERSONAL_NOTES_KEY)).toBe(false);
  await restoreLocalBackup(
    target,
    await parseLocalBackup(legacyBackup(text, 5)),
  );
  expect(
    await new PersonalNotesRepository(target).load('program', 'program-1'),
  ).toEqual(program);
});

it('round trips a realistic synthetic training history and reimports it without duplicates', async () => {
  const source = storage();
  const repository = new WorkoutRepository(source);
  const templates = [
    defaultTemplates[0],
    defaultTemplates[1],
    {
      ...defaultTemplates[2],
      exerciseIds: [
        ...defaultTemplates[2].exerciseIds,
        'single-leg-seated-leg-curl',
      ],
    },
  ];
  let nextId = 0;
  const id = () => 'synthetic-' + String(++nextId);
  const day = 86_400_000;
  const trainingDays = 240;
  const history = Array.from({ length: trainingDays }, (_, index) => {
    const startedAt = Date.UTC(2025, 0, 1) + index * 2 * day;
    const workout = startWorkout(
      templates[index % templates.length],
      exerciseLibrary,
      startedAt,
      id,
    );
    workout.exercises.forEach((exercise, exerciseIndex) => {
      exercise.sets.forEach((set, setIndex) => {
        // Preserve the occasional skipped exercise without making up results.
        if (index % 10 === 0 && exerciseIndex === 3) return;
        set.weight = String(20 + exerciseIndex * 5 + (index % 12) * 0.5);
        set.reps = String(8 + (setIndex % 3));
        if (set.otherSideReps !== undefined)
          set.otherSideReps = String(7 + (setIndex % 3));
        set.completedAt =
          startedAt + (exerciseIndex * 12 + setIndex * 3 + 1) * 60_000;
        if (index % 8 === 0 && exerciseIndex === 0 && setIndex === 2) {
          set.type = 'working';
          set.performedToFailure = true;
        }
      });
    });
    return finishWorkout(workout, startedAt + 60 * 60_000);
  }).reverse();
  await repository.save({ ...emptyWorkoutState(), templates, history });
  const before = await repository.load();
  expect(before.history).toHaveLength(trainingDays);
  expect(before.schemaVersion).toBe(2);
  expect(
    before.history.some((workout) =>
      workout.exercises.some((exercise) =>
        exercise.sets.some((set) => set.otherSideReps !== undefined),
      ),
    ),
  ).toBe(true);
  const sourceSnapshot = new Map(source.values);
  const archived = await createLocalBackup(source, Date.UTC(2026, 11, 25));
  const prepared = await parseLocalBackup(archived);
  expect(prepared.summary.workouts).toBe(trainingDays);
  const oldSchemaTwo = await parseLocalBackup(legacyBackup(archived, 4));
  expect(oldSchemaTwo.summary.workouts).toBe(trainingDays);
  const target = storage();
  await restoreLocalBackup(target, prepared);
  const restored = await new WorkoutRepository(target).load();
  expect(restored).toEqual(before);
  expect(restored.history.map(volume)).toEqual(before.history.map(volume));
  expect(source.values).toEqual(sourceSnapshot);

  const imported = storage();
  const importing = new WorkoutRepository(imported);
  expect(previewHistoryImport(await importing.load(), prepared)).toEqual({
    total: trainingDays,
    added: trainingDays,
    existing: 0,
  });
  expect(await importBackupHistory(imported, prepared)).toBe(trainingDays);
  const firstImport = await importing.load();
  expect(firstImport.history).toEqual(before.history);
  expect(previewHistoryImport(firstImport, prepared)).toEqual({
    total: trainingDays,
    added: 0,
    existing: trainingDays,
  });
  expect(await importBackupHistory(imported, prepared)).toBe(0);
  expect(await importing.load()).toEqual(firstImport);
});

it('preserves selected plate scales and favorites in a full portable backup', async () => {
  const source = storage();
  const key = templateKey('lat-pulldown', 'kg');
  const lbKey = templateKey('lat-pulldown', 'lb');
  await writePlateBook(source, key, {
    type: 'save',
    item: {
      name: 'Stack A',
      recipe: {
        kind: 'manual',
        marks: [900, 1400, 1800, 2600],
        extra: 50,
      },
    },
  });
  await writePlateBook(source, key, {
    type: 'save',
    item: {
      name: 'Stack B',
      recipe: {
        kind: 'steps',
        ranges: [{ low: 500, high: 2500, steps: [500, 300] }],
        extra: 0,
      },
    },
  });
  await writePlateBook(source, key, { type: 'select', index: 1 });
  await writePlateBook(source, lbKey, {
    type: 'save',
    item: {
      name: 'Pounds',
      recipe: { kind: 'manual', marks: [1000, 2000, 3000], extra: 0 },
    },
  });
  await source.setItem(
    LIBRARY_FAVORITES_KEY,
    JSON.stringify(['lat-pulldown', 'leg-press']),
  );
  const workout = startWorkout(defaultTemplates[0], exerciseLibrary, now);
  Object.assign(workout.exercises[0].sets[0], {
    weight: '40',
    reps: '10',
    completedAt: now + 30_000,
  });
  await new WorkoutRepository(source).save({
    ...emptyWorkoutState(),
    history: [finishWorkout(workout, now + 60_000)],
  });
  const before = new Map(source.values);
  const text = await createLocalBackup(source, now);
  expect(JSON.parse(text).version).toBe(6);
  const target = storage();
  await restoreLocalBackup(target, await parseLocalBackup(text));
  expect(await readPlateBook(target, key)).toEqual(
    await readPlateBook(source, key),
  );
  expect(await readPlateBook(target, lbKey)).toEqual(
    await readPlateBook(source, lbKey),
  );
  expect(readFavorites(await target.getItem(LIBRARY_FAVORITES_KEY))).toEqual([
    'lat-pulldown',
    'leg-press',
  ]);
  expect(source.values).toEqual(before);

  const historyOnly = storage();
  await writePlateBook(historyOnly, key, {
    type: 'save',
    item: {
      name: 'Local scale',
      recipe: { kind: 'manual', marks: [1000, 2000], extra: 0 },
    },
  });
  await historyOnly.setItem(
    LIBRARY_FAVORITES_KEY,
    JSON.stringify(['barbell-bench-press']),
  );
  expect(
    await importBackupHistory(historyOnly, await parseLocalBackup(text)),
  ).toBe(1);
  expect((await readPlateBook(historyOnly, key)).items[0].name).toBe(
    'Local scale',
  );
  expect(
    readFavorites(await historyOnly.getItem(LIBRARY_FAVORITES_KEY)),
  ).toEqual(['barbell-bench-press']);

  const old = legacyBackup(await createLocalBackup(storage(), now), 1);
  await restoreLocalBackup(target, await parseLocalBackup(old));
  expect(await target.getItem(CHAIN_KEY)).toBe(await source.getItem(CHAIN_KEY));
  expect(await target.getItem(LIBRARY_FAVORITES_KEY)).toBe(
    await source.getItem(LIBRARY_FAVORITES_KEY),
  );

  const empty = await createLocalBackup(storage(), now);
  await restoreLocalBackup(target, await parseLocalBackup(empty));
  expect(await target.getItem(CHAIN_KEY)).toBeNull();
  expect(await target.getItem(LIBRARY_FAVORITES_KEY)).toBeNull();
});

it('rejects invalid or incomplete version-six library documents before restoring', async () => {
  const source = storage();
  const original = JSON.parse(await createLocalBackup(source, now));
  const invalidCases = [
    { ...original.data, favorites: ['leg-press', 7] },
    { ...original.data, plateChains: { invalid: [2000, 1000] } },
    { ...original.data, favorites: undefined },
    { ...original.data, plateChains: undefined },
    { ...original.data, unexpected: {} },
  ];
  for (const data of invalidCases) {
    await expect(
      parseLocalBackup(JSON.stringify({ ...original, data })),
    ).rejects.toThrow();
  }
  expect(source.values.has(RESTORE_JOURNAL_KEY)).toBe(false);
});

it('takes the backup snapshot after pending plate and favorite writes settle', async () => {
  const source = storage();
  const key = templateKey('lat-pulldown', 'kg');
  let release!: () => void;
  const blocked = new Promise<void>((resolve) => {
    release = resolve;
  });
  let entered!: () => void;
  const arrived = new Promise<void>((resolve) => {
    entered = resolve;
  });
  const put = source.setItem;
  source.setItem = async (storageKey, value) => {
    if (storageKey === CHAIN_KEY) {
      entered();
      await blocked;
    }
    await put(storageKey, value);
  };
  const chainWrite = writePlateBook(source, key, {
    type: 'save',
    item: {
      name: 'Stack',
      recipe: { kind: 'manual', marks: [1000, 2000], extra: 0 },
    },
  });
  const favoriteWrite = queueFavoriteWrite(async () => {
    await blocked;
    await source.setItem(LIBRARY_FAVORITES_KEY, JSON.stringify(['leg-press']));
  });
  await arrived;
  const read = source.getItem;
  let snapshotStarted = false;
  source.getItem = async (storageKey) => {
    if (storageKey === STATE_KEY) snapshotStarted = true;
    return read(storageKey);
  };
  const backup = createLocalBackup(source, now);
  await Promise.resolve();
  await Promise.resolve();
  const startedBeforeWritesSettled = snapshotStarted;
  release();
  await Promise.all([chainWrite, favoriteWrite]);
  expect(startedBeforeWritesSettled).toBe(false);
  const target = storage();
  await restoreLocalBackup(target, await parseLocalBackup(await backup));
  expect(await readPlateBook(target, key)).toEqual(
    await readPlateBook(source, key),
  );
  expect(readFavorites(await target.getItem(LIBRARY_FAVORITES_KEY))).toEqual([
    'leg-press',
  ]);
});

it('rolls back both previous libraries if restoring one of their documents fails', async () => {
  const key = templateKey('lat-pulldown', 'kg');
  const source = storage();
  const target = storage();
  for (const [device, marks, exerciseId] of [
    [source, [1000, 2000], 'lat-pulldown'],
    [target, [900, 1400], 'leg-press'],
  ] as const) {
    await writePlateBook(device, key, {
      type: 'save',
      item: { name: 'Stack', recipe: { kind: 'manual', marks, extra: 0 } },
    });
    await device.setItem(LIBRARY_FAVORITES_KEY, JSON.stringify([exerciseId]));
  }
  const before = new Map(target.values);
  const prepared = await parseLocalBackup(await createLocalBackup(source, now));
  const put = target.setItem;
  let failed = false;
  target.setItem = async (storageKey, value) => {
    if (storageKey === LIBRARY_FAVORITES_KEY && !failed) {
      failed = true;
      throw Error('disk');
    }
    await put(storageKey, value);
  };
  await expect(restoreLocalBackup(target, prepared)).rejects.toThrow(
    'restored',
  );
  expect(target.values).toEqual(before);
});
