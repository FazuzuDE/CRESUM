import {
  csvExerciseMatch,
  csvImportReview,
  finalizeCsvHistory,
  prepareWorkoutCsvPreview,
} from '../workout-csv-import';
import { previewWorkoutCsv } from '../workout-csv-preview';
import { exportWorkoutHistoryCsv } from '../workout-csv-export';
import type { WorkoutSession } from '../workout-model';
import { WorkoutStore } from '../workout-store';
import {
  emptyWorkoutState,
  STATE_KEY,
  WorkoutRepository,
} from '../workout-repository';
import { startWorkout } from '../workout-engine';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
import { encodeHistoryWorkout } from '../sync/history-mapper';
import { volume } from '../workout-metrics';
import { createLocalBackup, parseLocalBackup } from '../local-backup';

jest.mock('expo-crypto', () => ({
  ...jest.requireActual('expo-crypto'),
  randomUUID: () => jest.requireActual('node:crypto').randomUUID(),
  digestStringAsync: async (_algorithm: string, value: string) =>
    jest
      .requireActual('node:crypto')
      .createHash('sha256')
      .update(value)
      .digest('hex'),
}));

const strong = [
  'Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps',
  '2026-07-15T09:52:00+02:00,Upper,45m,Bench Press (Barbell),1,100,8',
  '2026-07-15T09:52:00+02:00,Upper,45m,Bench Press (Barbell),1,100,8',
  '2026-07-15T09:52:00+02:00,Upper,45m,Custom pull,2,50,12',
  '2026-07-15T09:52:00+02:00,Upper,45m,Ignore this,1,25,5',
].join('\n');

it('matches only exact names, keeps explicit overrides and converts unknown loads only after unit selection', async () => {
  expect(csvExerciseMatch('  BENCH PRESS  (Barbell) ')).toBe(
    'barbell-bench-press',
  );
  expect(csvExerciseMatch('Seated Cable Row - V Grip (Cable)')).toBe(
    'seated-cable-row-close-neutral-v-handle',
  );
  expect(csvExerciseMatch('Bench Press')).toBeUndefined();
  const preview = previewWorkoutCsv(strong, []);
  const pending = csvImportReview(preview, [], new Map());
  expect(pending.unresolved).toBe(2);
  expect(pending.needsUnit).toBe(true);
  expect(pending.entries).toHaveLength(0);

  const review = csvImportReview(
    preview,
    [],
    new Map([
      ['custom pull', 'seated-cable-row'],
      ['ignore this', null],
      ['bench press (barbell)', 'dumbbell-bench-press'],
    ]),
    'lb',
  );
  expect(review).toMatchObject({
    unresolved: 0,
    needsUnit: false,
    skippedRows: 2,
  });
  const [{ workout }] = await finalizeCsvHistory(review.entries);
  expect(workout).toMatchObject({
    name: 'Upper',
    startedAt: Date.UTC(2026, 6, 15, 7, 52),
    finishedAt: Date.UTC(2026, 6, 15, 8, 37),
    startTimeContext: { utcOffsetMinutes: 120 },
  });
  expect(
    workout.exercises.map(({ libraryId, sets }) => [
      libraryId,
      sets.map(({ weight, reps }) => [weight, reps]),
    ]),
  ).toEqual([
    ['dumbbell-bench-press', [['45.359237', '8']]],
    ['seated-cable-row', [['22.6796185', '12']]],
  ]);
  expect(
    encodeHistoryWorkout(workout).exercises.flatMap(({ sets }) => sets),
  ).toHaveLength(2);
});

it('does not infer paired dumbbell weight or missing side reps from external CSV', async () => {
  const sources = [
    [
      'title,start_time,end_time,exercise_title,set_index,set_type,weight_kg,reps',
      'Upper,2026-07-15T09:52:00Z,2026-07-15T10:52:00Z,Bench Press (Dumbbell),0,normal,20,10',
    ].join('\n'),
    [
      'Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps',
      '2026-07-15T09:52:00+02:00,Upper,45m,Bench Press (Dumbbell),1,20,10',
    ].join('\n'),
  ];
  for (const csv of sources) {
    const review = csvImportReview(
      previewWorkoutCsv(csv, []),
      [],
      new Map(),
      'kg',
    );
    expect(review).toMatchObject({
      unresolved: 0,
      needsUnit: false,
      skippedRows: 0,
    });
    const [{ workout }] = await finalizeCsvHistory(review.entries);
    expect(workout.exercises[0].libraryId).toBe('dumbbell-bench-press');
    const [set] = workout.exercises[0].sets;
    expect(set).toMatchObject({ weight: '20', reps: '10' });
    expect(set.otherSideReps).toBeUndefined();
    expect(volume(workout)).toBe(200);
  }
});

it('stores timed cardio and set types using existing history fields', async () => {
  const hevy = [
    'title,start_time,end_time,exercise_title,set_index,set_type,weight_kg,reps,duration_seconds',
    'Mixed,2026-07-15T09:52:00Z,2026-07-15T10:52:00Z,Barbell Bench Press,0,warmup,30,10,',
    'Mixed,2026-07-15T09:52:00Z,2026-07-15T10:52:00Z,Barbell Bench Press,1,failure,55,7,',
    'Mixed,2026-07-15T09:52:00Z,2026-07-15T10:52:00Z,Treadmill Running,0,normal,,,600',
  ].join('\n');
  const report = csvImportReview(previewWorkoutCsv(hevy, []), [], new Map());
  expect(report).toMatchObject({
    needsUnit: false,
    unresolved: 0,
    skippedRows: 0,
  });
  const [{ workout }] = await finalizeCsvHistory(report.entries);
  expect(
    workout.exercises[0].sets.map((set) => [set.type, set.performedToFailure]),
  ).toEqual([
    ['warmup', undefined],
    ['working', true],
  ]);
  expect(workout.exercises[1]).toMatchObject({
    sets: [],
    cardio: { elapsedMs: 600_000, goalSeconds: 600 },
  });
});

it('appends once, rechecks a stale review, and preserves the active workout after reopening', async () => {
  const review = csvImportReview(
    previewWorkoutCsv(strong, []),
    [],
    new Map([
      ['custom pull', 'seated-cable-row'],
      ['ignore this', null],
    ]),
    'kg',
  );
  const entries = await finalizeCsvHistory(review.entries);
  const activeWorkout = startWorkout(
    defaultTemplates[0],
    exerciseLibrary,
    1000,
  );
  let durable = JSON.stringify({ ...emptyWorkoutState(), activeWorkout });
  const storage = {
    getItem: jest.fn(async () => durable),
    setItem: jest.fn(async (_key: string, value: string) => {
      durable = value;
    }),
  };
  const store = new WorkoutStore(new WorkoutRepository(storage));
  await store.load();
  const first = store.appendCsvHistory(entries);
  await expect(store.appendCsvHistory(entries)).rejects.toMatchObject({
    code: 'backup_busy',
  });
  await expect(first).resolves.toEqual({ added: 1, duplicates: 0 });
  await expect(store.appendCsvHistory(entries)).resolves.toEqual({
    added: 0,
    duplicates: 1,
  });
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  expect(JSON.parse(durable).activeWorkout).toEqual(
    JSON.parse(JSON.stringify(activeWorkout)),
  );
  const reloaded = new WorkoutStore(new WorkoutRepository(storage));
  await reloaded.load();
  expect(reloaded.getSnapshot().data.history[0].id).toBe(entries[0].workout.id);
  expect(reloaded.getSnapshot().data.history.map(volume)).toEqual([1400]);
  await expect(reloaded.appendCsvHistory(entries)).resolves.toEqual({
    added: 0,
    duplicates: 1,
  });
});

it('keeps the source identity when the exercise match and the saved workout title change', async () => {
  const preview = previewWorkoutCsv(strong, []);
  const choices = new Map([
    ['custom pull', 'seated-cable-row'],
    ['ignore this', null],
  ]);
  const [original] = await finalizeCsvHistory(
    csvImportReview(preview, [], choices, 'kg').entries,
  );
  const renamed = { ...original.workout, name: 'Edited title' };
  const changes = new Map(choices).set(
    'bench press (barbell)',
    'dumbbell-bench-press',
  );
  const [reimport] = await finalizeCsvHistory(
    csvImportReview(preview, [renamed], changes, 'lb').entries,
  );
  expect(reimport.workout.id).toBe(original.workout.id);
  expect(reimport.workout.exercises[0].libraryId).toBe('dumbbell-bench-press');
  const storage = {
    getItem: async () =>
      JSON.stringify({ ...emptyWorkoutState(), history: [renamed] }),
    setItem: jest.fn(async () => {}),
  };
  const store = new WorkoutStore(new WorkoutRepository(storage));
  await store.load();
  await expect(store.appendCsvHistory([reimport])).resolves.toEqual({
    added: 0,
    duplicates: 1,
  });
  expect(storage.setItem).not.toHaveBeenCalled();
});

it('undoes only the last successful batch after restart and permits a later reimport', async () => {
  const choices = new Map([
    ['custom pull', 'seated-cable-row'],
    ['ignore this', null],
  ]);
  const preview = previewWorkoutCsv(strong, []);
  const first = await finalizeCsvHistory(
    csvImportReview(preview, [], choices, 'kg').entries,
  );
  const later = previewWorkoutCsv(
    strong.replaceAll('2026-07-15', '2026-07-16'),
    [],
  );
  const second = await finalizeCsvHistory(
    csvImportReview(later, [], choices, 'kg').entries,
  );
  const activeWorkout = startWorkout(
    defaultTemplates[0],
    exerciseLibrary,
    1000,
  );
  const manual = {
    ...first[0].workout,
    id: 'existing',
    name: 'Manual workout',
  };
  const data = { ...emptyWorkoutState(), activeWorkout, history: [manual] };
  const values = new Map([[STATE_KEY, JSON.stringify(data)]]);
  const storage = {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: async (key: string) => {
      values.delete(key);
    },
  };
  const store = new WorkoutStore(new WorkoutRepository(storage));
  await store.load();
  await store.appendCsvHistory(first);
  const firstBatch = store.getSnapshot().data.csvImportBatch!.id;
  await store.appendCsvHistory(second);
  const latestBatch = store.getSnapshot().data.csvImportBatch!.id;
  await store.appendCsvHistory(second);
  expect(store.getSnapshot().data.csvImportBatch?.id).toBe(latestBatch);

  const reloaded = new WorkoutStore(new WorkoutRepository(storage));
  await reloaded.load();
  await expect(
    reloaded.undoCsvImport(firstBatch, () => true),
  ).rejects.toMatchObject({ code: 'backup_busy' });
  await expect(
    reloaded.undoCsvImport(latestBatch, () => false),
  ).rejects.toMatchObject({ code: 'backup_busy' });
  await expect(reloaded.undoCsvImport(latestBatch, () => true)).resolves.toBe(
    1,
  );
  expect(reloaded.getSnapshot().data.history.map(({ id }) => id)).toEqual([
    'existing',
    first[0].workout.id,
  ]);
  expect(reloaded.getSnapshot().data.activeWorkout?.id).toBe(activeWorkout.id);
  expect(reloaded.getSnapshot().data.csvImportBatch).toBeUndefined();
  expect(reloaded.getSnapshot().data.csvUndoneWorkouts).toEqual([
    {
      id: second[0].workout.id,
      hash: expect.stringMatching(/^[a-f0-9]{64}$/),
      importVerified: true,
    },
  ]);
  await expect(
    reloaded.undoCsvImport(latestBatch, () => true),
  ).rejects.toMatchObject({ code: 'backup_busy' });
  await expect(reloaded.appendCsvHistory(second)).resolves.toEqual({
    added: 1,
    duplicates: 0,
  });
  const restored = reloaded.getSnapshot().data.history.at(-1)!;
  expect(restored.id).toBe(second[0].workout.id + '-1');
  expect(restored.exercises[0].id.startsWith(restored.id + '-')).toBe(true);
  await expect(reloaded.appendCsvHistory(second)).resolves.toEqual({
    added: 0,
    duplicates: 1,
  });

  const backup = JSON.parse(await createLocalBackup(storage));
  expect(backup.data.workouts).not.toHaveProperty('csvImportBatch');
  expect(backup.data.workouts).not.toHaveProperty('csvUndoneWorkouts');
  Object.assign(backup.data.workouts, {
    csvImportBatch: reloaded.getSnapshot().data.csvImportBatch,
    csvUndoneWorkouts: reloaded.getSnapshot().data.csvUndoneWorkouts,
  });
  const prepared = await parseLocalBackup(JSON.stringify(backup));
  expect(JSON.parse(prepared.values[STATE_KEY]!)).not.toHaveProperty(
    'csvImportBatch',
  );
  expect(JSON.parse(prepared.values[STATE_KEY]!)).not.toHaveProperty(
    'csvUndoneWorkouts',
  );
});

it('skips same-minute history matches from another source and protects existing snapshots on failure', async () => {
  const matches = new Map([
    ['custom pull', 'seated-cable-row'],
    ['ignore this', null],
  ]);
  const preview = previewWorkoutCsv(strong, []);
  const prepared = csvImportReview(preview, [], matches, 'kg');
  const entries = await finalizeCsvHistory(prepared.entries);
  const existing = {
    ...entries[0].workout,
    id: 'existing',
    templateId: 'original',
  };
  expect(csvImportReview(preview, [existing], matches, 'kg')).toMatchObject({
    duplicates: 1,
    entries: [],
  });
  let durable = JSON.stringify({ ...emptyWorkoutState(), history: [existing] });
  const storage = {
    getItem: async () => durable,
    setItem: jest.fn(async () => {
      throw Error('disk');
    }),
  };
  const store = new WorkoutStore(new WorkoutRepository(storage));
  await store.load();
  await expect(store.appendCsvHistory(entries)).resolves.toEqual({
    added: 0,
    duplicates: 1,
  });
  expect(storage.setItem).not.toHaveBeenCalled();
  const later = csvImportReview(
    previewWorkoutCsv(strong.replaceAll('2026-07-15', '2026-07-16'), []),
    [existing],
    matches,
    'kg',
  );
  await expect(
    store.appendCsvHistory(await finalizeCsvHistory(later.entries)),
  ).rejects.toMatchObject({ code: 'workout_save_failed' });
  expect(store.getSnapshot().data.history).toEqual([
    expect.objectContaining({ id: existing.id }),
  ]);
  expect(durable).toBe(
    JSON.stringify({ ...emptyWorkoutState(), history: [existing] }),
  );
});

it('preserves both native IDs in the same minute and skips exact reimports at every stage', async () => {
  const startedAt = Date.parse('2026-12-14T06:30:10Z');
  const first: WorkoutSession = {
    id: 'native-workout-a',
    name: 'Lower Body',
    templateId: 'native-template',
    currentExerciseIndex: 0,
    restDurationSeconds: 60,
    startedAt,
    finishedAt: startedAt + 60_000,
    startTimeContext: { utcOffsetMinutes: 0 },
    exercises: [
      {
        id: 'exercise-1',
        libraryId: 'leg-press',
        name: 'Leg Press',
        muscle: 'Quads',
        sets: [
          {
            id: 'set-1',
            weight: '100',
            reps: '8',
            completedAt: startedAt + 20_000,
          },
        ],
      },
    ],
  };
  const second = {
    ...first,
    id: 'native-workout-b',
    startedAt: startedAt + 38_000,
    finishedAt: startedAt + 98_000,
    exercises: first.exercises.map((exercise) => ({
      ...exercise,
      sets: exercise.sets.map((set) => ({
        ...set,
        completedAt: startedAt + 58_000,
      })),
    })),
  };
  const csv = exportWorkoutHistoryCsv([first, second]);
  const preview = await prepareWorkoutCsvPreview(csv, [first]);
  expect(
    preview.workouts.map((workout) => workout.possibleHistoryDuplicate),
  ).toEqual([true, false]);
  const review = csvImportReview(preview, [first], new Map());
  expect(review.duplicates).toBe(1);
  expect(review.entries.map(({ originalId }) => originalId)).toEqual([
    second.id,
  ]);

  const fresh = await prepareWorkoutCsvPreview(csv, []);
  const freshReview = csvImportReview(fresh, [], new Map());
  expect(freshReview.duplicates).toBe(0);
  expect(freshReview.entries.map(({ originalId }) => originalId)).toEqual([
    first.id,
    second.id,
  ]);
  const entries = await finalizeCsvHistory(freshReview.entries);
  for (const existing of [[], [first]]) {
    let durable = JSON.stringify({ ...emptyWorkoutState(), history: existing });
    const store = new WorkoutStore(
      new WorkoutRepository({
        getItem: jest.fn(async () => durable),
        setItem: jest.fn(async (_key: string, value: string) => {
          durable = value;
        }),
      }),
    );
    await store.load();
    // Store may have changed since confirmation. Recheck against live history.
    await expect(store.appendCsvHistory(entries)).resolves.toEqual({
      added: 2 - existing.length,
      duplicates: existing.length,
    });
    const history = store.getSnapshot().data.history;
    expect(history.map((workout) => workout.startedAt).sort()).toEqual([
      first.startedAt,
      second.startedAt,
    ]);
    const repeat = await prepareWorkoutCsvPreview(csv, history);
    expect(
      repeat.workouts.every((workout) => workout.possibleHistoryDuplicate),
    ).toBe(true);
    expect(csvImportReview(repeat, history, new Map()).duplicates).toBe(2);
    await expect(store.appendCsvHistory(entries)).resolves.toEqual({
      added: 0,
      duplicates: 2,
    });
    const reexport = await prepareWorkoutCsvPreview(
      exportWorkoutHistoryCsv(history),
      history,
    );
    expect(
      reexport.workouts.every((workout) => workout.possibleHistoryDuplicate),
    ).toBe(true);
    expect(csvImportReview(reexport, history, new Map()).entries).toHaveLength(
      0,
    );
  }
});

it('distinct external sessions in the same minute are not confirmed duplicates', async () => {
  const csv = [
    'Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps',
    '2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8',
    '2026-07-15T09:52:45+02:00,Upper,45m,Bench Press (Barbell),1,60,15',
  ].join('\n');
  const preview = previewWorkoutCsv(csv, []);
  expect(preview.workouts).toHaveLength(2);
  const review = csvImportReview(preview, [], new Map(), 'kg');
  expect(review.duplicates).toBe(0);
  expect(review.entries).toHaveLength(2);
});

it('a differing recorded workout sharing title and minute is not a confirmed duplicate', async () => {
  const csv1 = [
    'Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps',
    '2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8',
  ].join('\n');
  const csv2 = csv1.replace('100,8', '60,15').replace('52:01', '52:45');
  const one = csvImportReview(previewWorkoutCsv(csv1, []), [], new Map(), 'kg');
  const history = (await finalizeCsvHistory(one.entries)).map((e) => e.workout);
  const preview = previewWorkoutCsv(csv2, history);
  expect(preview.workouts).toHaveLength(1);
  const review = csvImportReview(preview, history, new Map(), 'kg');
  expect(review.duplicates).toBe(0);
  expect(review.entries).toHaveLength(1);
});

it('external workout numbers distinguish same-timestamp groups', async () => {
  const csv = [
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps',
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8',
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15',
  ].join('\n');
  const preview = previewWorkoutCsv(csv, []);
  expect(preview.workouts).toHaveLength(2);
  const review = csvImportReview(preview, [], new Map(), 'kg');
  expect(review.duplicates).toBe(0);
  expect(review.entries).toHaveLength(2);
});

it('commit-stage recheck preserves independently finalized distinct CSV workouts', async () => {
  const csv1 = [
    'Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps',
    '2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8',
  ].join('\n');
  const csv2 = csv1.replace('100,8', '60,15').replace('52:01', '52:45');
  const entries = [];
  for (const csv of [csv1, csv2]) {
    const review = csvImportReview(
      previewWorkoutCsv(csv, []),
      [],
      new Map(),
      'kg',
    );
    entries.push(...(await finalizeCsvHistory(review.entries)));
  }
  expect(entries[0].workout.id).not.toBe(entries[1].workout.id);
  let durable = JSON.stringify(emptyWorkoutState());
  const store = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => durable,
      setItem: async (_key, value) => {
        durable = value;
      },
    }),
  );
  await store.load();
  const result = await store.appendCsvHistory(entries);
  expect(result).toEqual({ added: 2, duplicates: 0 });
});

it('same timestamp Strong groups survive commit and unchanged reimport', async () => {
  const csv = [
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps',
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8',
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15',
  ].join('\n');
  const review = csvImportReview(
    previewWorkoutCsv(csv, []),
    [],
    new Map(),
    'kg',
  );
  const entries = await finalizeCsvHistory(review.entries);
  expect(new Set(entries.map((e) => e.workout.id)).size).toBe(2);
  let durable = JSON.stringify(emptyWorkoutState());
  const store = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => durable,
      setItem: async (_key, value) => {
        durable = value;
      },
    }),
  );
  await store.load();
  await expect(store.appendCsvHistory(entries)).resolves.toEqual({
    added: 2,
    duplicates: 0,
  });
  const history = store.getSnapshot().data.history;
  expect(
    csvImportReview(previewWorkoutCsv(csv, history), history, new Map(), 'kg')
      .duplicates,
  ).toBe(2);
  await expect(store.appendCsvHistory(entries)).resolves.toEqual({
    added: 0,
    duplicates: 2,
  });
  const [header, first, second] = csv.split('\n');
  const reordered = await finalizeCsvHistory(
    csvImportReview(
      previewWorkoutCsv([header, second, first].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  expect(reordered.map((e) => e.workout.id).sort()).toEqual(
    entries.map((e) => e.workout.id).sort(),
  );
});

it('original legacy singleton is not duplicated when second group appears', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const old = await finalizeCsvHistory(
    csvImportReview(
      previewWorkoutCsv([header, first].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  let durable = JSON.stringify({
    ...emptyWorkoutState(),
    history: old.map((e) => e.workout),
  });
  const store = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => durable,
      setItem: async (_key, value) => {
        durable = value;
      },
    }),
  );
  await store.load();
  const history = store.getSnapshot().data.history;
  const review = csvImportReview(
    previewWorkoutCsv([header, first, second].join('\n'), history),
    history,
    new Map(),
    'kg',
  );
  expect(review.duplicates).toBe(1);
  expect(review.entries).toHaveLength(1);
  await expect(
    store.appendCsvHistory(await finalizeCsvHistory(review.entries)),
  ).resolves.toEqual({ added: 1, duplicates: 0 });
  expect(store.getSnapshot().data.history[0].id).toBe(old[0].workout.id);
});

it('one matching stored record cannot suppress multiple distinct file groups', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second = first.replace(/^1,/, '2,');
  const original = await finalizeCsvHistory(
    csvImportReview(
      previewWorkoutCsv([header, first].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const history = original.map((e) => e.workout);
  const review = csvImportReview(
    previewWorkoutCsv([header, first, second].join('\n'), history),
    history,
    new Map(),
    'kg',
  );
  expect(review.duplicates).toBe(1);
  expect(review.entries).toHaveLength(1);
  const all = await finalizeCsvHistory(
    csvImportReview(
      previewWorkoutCsv([header, first, second].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  let durable = JSON.stringify({ ...emptyWorkoutState(), history });
  const store = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => durable,
      setItem: async (_key, value) => {
        durable = value;
      },
    }),
  );
  await store.load();
  await expect(store.appendCsvHistory(all)).rejects.toThrow(
    'identified safely',
  );
  expect(store.getSnapshot().data.history).toHaveLength(1);
  await expect(
    store.appendCsvHistory(await finalizeCsvHistory(review.entries)),
  ).resolves.toEqual({
    added: 1,
    duplicates: 0,
  });
  expect(store.getSnapshot().data.history).toHaveLength(2);
});

it('changed legacy record protects against importing both exact-time groups without review', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const old = await finalizeCsvHistory(
    csvImportReview(
      previewWorkoutCsv([header, first].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const edited = structuredClone(old[0].workout);
  edited.exercises[0].sets[0].weight = '105';
  let durable = JSON.stringify({ ...emptyWorkoutState(), history: [edited] });
  const store = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => durable,
      setItem: async (_key, value) => {
        durable = value;
      },
    }),
  );
  await store.load();
  const history = store.getSnapshot().data.history;
  const review = csvImportReview(
    previewWorkoutCsv([header, first, second].join('\n'), history),
    history,
    new Map(),
    'kg',
  );
  const entries = await finalizeCsvHistory(review.entries);
  await expect(store.appendCsvHistory(entries)).rejects.toThrow();
  expect(store.getSnapshot().data.history).toHaveLength(1);
  expect(store.getSnapshot().data.history[0].exercises[0].sets[0].weight).toBe(
    '105',
  );
});

it('legacy collision receipt is invalidated if factual history changes after review', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const old = await finalizeCsvHistory(
    csvImportReview(
      previewWorkoutCsv([header, first].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const history = old.map((e) => e.workout);
  const review = csvImportReview(
    previewWorkoutCsv([header, first, second].join('\n'), history),
    history,
    new Map(),
    'kg',
  );
  const prepared = await finalizeCsvHistory(review.entries);
  const changed = structuredClone(history[0]);
  changed.exercises[0].sets[0].weight = '105';
  let durable = JSON.stringify({ ...emptyWorkoutState(), history: [changed] });
  const store = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => durable,
      setItem: async (_key, value) => {
        durable = value;
      },
    }),
  );
  await store.load();
  const before = durable;
  await expect(store.appendCsvHistory(prepared)).rejects.toThrow(
    'identified safely',
  );
  expect(durable).toBe(before);
  expect(store.getSnapshot().data.history).toHaveLength(1);
});

it('prepared Strong collision exposes an edited legacy record for explicit review before any import', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const old = await finalizeCsvHistory(
    csvImportReview(
      previewWorkoutCsv([header, first].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const changed = structuredClone(old[0].workout);
  changed.exercises[0].sets[0].weight = '105';
  const before = JSON.stringify(changed);
  const preview = await prepareWorkoutCsvPreview(
    [header, first, second].join('\n'),
    [changed],
  );
  const review = csvImportReview(preview, [changed], new Map(), 'kg');
  expect(review.entries).toHaveLength(0);
  expect(review.duplicates).toBe(0);
  expect(review.identityConflicts).toHaveLength(1);
  expect(review.identityConflicts[0].legacyId).toBe(changed.id);
  expect(
    review.identityConflicts[0].existing[0].exercises[0].sets[0].weight,
  ).toBe('105');
  expect(
    review.identityConflicts[0].incoming.map((w) => [
      w.groupNumber,
      w.session.exercises[0].sets[0].weight,
    ]),
  ).toEqual([
    ['1', '100'],
    ['2', '60'],
  ]);
  expect(JSON.stringify(changed)).toBe(before);
  const matched = await prepareWorkoutCsvPreview(
    [header, first, second].join('\n'),
    [old[0].workout],
  );
  const exact = csvImportReview(matched, [old[0].workout], new Map(), 'kg');
  expect(exact.identityConflicts).toEqual([]);
  expect(exact.entries).toHaveLength(1);
  expect(exact.duplicates).toBe(1);
});

it('prepared identical factual groups cannot guess which legacy workout to skip', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second = first.replace(/^1,/, '2,');
  const old = await finalizeCsvHistory(
    csvImportReview(
      previewWorkoutCsv([header, first].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const history = old.map((e) => e.workout);
  const prepared = await prepareWorkoutCsvPreview(
    [header, first, second].join('\n'),
    history,
  );
  const review = csvImportReview(prepared, history, new Map(), 'kg');
  expect(review.identityConflicts[0].incoming).toHaveLength(2);
  expect(review.entries).toHaveLength(0);
  expect(review.duplicates).toBe(0);
});

it('explicit legacy review skips one group, imports one separately, and keeps the edited workout unchanged', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const old = await finalizeCsvHistory(
    csvImportReview(
      previewWorkoutCsv([header, first].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const changed = structuredClone(old[0].workout);
  changed.exercises[0].sets[0].weight = '105';
  const history = [changed];
  const preview = await prepareWorkoutCsvPreview(
    [header, first, second].join('\n'),
    history,
  );
  const conflict = csvImportReview(preview, history, new Map(), 'kg')
    .identityConflicts[0];
  const choices = new Map([
    [conflict.incoming[0].sourceKey, 'skip' as const],
    [conflict.incoming[1].sourceKey, 'import' as const],
  ]);
  const selections = new Map([
    [conflict.legacyId, { reviewToken: conflict.reviewToken, choices }],
  ]);
  const reviewed = csvImportReview(
    preview,
    history,
    new Map(),
    'kg',
    selections,
  );
  expect(reviewed.identityConflicts).toEqual([]);
  expect(reviewed.identitySkipped).toBe(1);
  expect(reviewed.duplicates).toBe(0);
  expect(reviewed.entries).toHaveLength(1);
  const entries = await finalizeCsvHistory(reviewed.entries);
  expect(entries[0].legacyAlias?.explicitSeparate).toBe(true);
  let durable = JSON.stringify({ ...emptyWorkoutState(), history });
  const store = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => durable,
      setItem: async (_key, value) => {
        durable = value;
      },
    }),
  );
  await store.load();
  const original = JSON.stringify(store.getSnapshot().data.history[0]);
  await expect(store.appendCsvHistory(entries)).resolves.toEqual({
    added: 1,
    duplicates: 0,
  });
  expect(JSON.stringify(store.getSnapshot().data.history[0])).toBe(original);
  expect(
    store.getSnapshot().data.history[1].exercises[0].sets[0],
  ).toMatchObject({ weight: '60', reps: '15' });
  await expect(store.appendCsvHistory(entries)).resolves.toEqual({
    added: 0,
    duplicates: 1,
  });
  const later = structuredClone(changed);
  later.exercises[0].sets[0].weight = '110';
  const staleReview = csvImportReview(
    preview,
    [later],
    new Map(),
    'kg',
    selections,
  );
  expect(staleReview.identityConflicts).toHaveLength(1);
  expect(staleReview.entries).toHaveLength(0);
  let staleDurable = JSON.stringify({
    ...emptyWorkoutState(),
    history: [later],
  });
  const staleStore = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => staleDurable,
      setItem: async (_key, value) => {
        staleDurable = value;
      },
    }),
  );
  await staleStore.load();
  const before = staleDurable;
  await expect(staleStore.appendCsvHistory(entries)).rejects.toThrow(
    'identified safely',
  );
  expect(staleDurable).toBe(before);
});

it('legacy review decisions are bound to mapped values and can explicitly skip all groups', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second = first.replace(/^1,/, '2,');
  const old = await finalizeCsvHistory(
    csvImportReview(
      previewWorkoutCsv([header, first].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const history = old.map((e) => e.workout);
  const preview = await prepareWorkoutCsvPreview(
    [header, first, second].join('\n'),
    history,
  );
  const unresolved = csvImportReview(preview, history, new Map(), 'kg');
  const conflict = unresolved.identityConflicts[0];
  const choices = new Map(
    conflict.incoming.map((candidate) => [
      candidate.sourceKey,
      'skip' as const,
    ]),
  );
  const selections = new Map([
    [conflict.legacyId, { reviewToken: conflict.reviewToken, choices }],
  ]);
  const skipped = csvImportReview(
    preview,
    history,
    new Map(),
    'kg',
    selections,
  );
  expect(skipped.identitySkipped).toBe(2);
  expect(skipped.identityConflicts).toEqual([]);
  expect(skipped.entries).toHaveLength(0);
  expect(skipped.duplicates).toBe(0);
  const changed = csvImportReview(
    preview,
    history,
    new Map(),
    'lb',
    selections,
  );
  expect(changed.identityConflicts).toHaveLength(1);
  expect(changed.identityConflicts[0].reviewToken).not.toBe(
    conflict.reviewToken,
  );
  expect(changed.entries).toHaveLength(0);
});

it('full numbered import then unmodified subset and renumbered full file remain idempotent', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const prepared = await prepareWorkoutCsvPreview(
    [header, first, second].join('\n'),
    [],
  );
  const full = await finalizeCsvHistory(
    csvImportReview(prepared, [], new Map(), 'kg').entries,
  );
  const history = full.map((e) => e.workout);
  for (const lines of [
    [header, second],
    [header, first.replace(/^1,/, '3,'), second.replace(/^2,/, '4,')],
  ]) {
    const next = await prepareWorkoutCsvPreview(lines.join('\n'), history);
    const review = csvImportReview(next, history, new Map(), 'kg');
    expect(review.entries).toHaveLength(0);
    expect(review.duplicates).toBe(lines.length - 1);
  }
});

it('changed full-file group content should be reviewed, not silently counted as confirmed duplicate', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const prepared = await prepareWorkoutCsvPreview(
    [header, first, second].join('\n'),
    [],
  );
  const full = await finalizeCsvHistory(
    csvImportReview(prepared, [], new Map(), 'kg').entries,
  );
  const history = full.map((e) => e.workout);
  const next = await prepareWorkoutCsvPreview(
    [header, first.replace('100,8', '90,9'), second].join('\n'),
    history,
  );
  const review = csvImportReview(next, history, new Map(), 'kg');
  expect(review.identityConflicts).toHaveLength(1);
  expect(review.duplicates).toBe(1);
  expect(review.entries).toHaveLength(0);
});

it('changed subset of a prior full numbered file must not create an unreviewed singleton', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const prepared = await prepareWorkoutCsvPreview(
    [header, first, second].join('\n'),
    [],
  );
  const full = await finalizeCsvHistory(
    csvImportReview(prepared, [], new Map(), 'kg').entries,
  );
  const history = full.map((e) => e.workout);
  const next = await prepareWorkoutCsvPreview(
    [header, first.replace('100,8', '90,9')].join('\n'),
    history,
  );
  const review = csvImportReview(next, history, new Map(), 'kg');
  let durable = JSON.stringify({ ...emptyWorkoutState(), history });
  const store = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => durable,
      setItem: async (_key, value) => {
        durable = value;
      },
    }),
  );
  await store.load();
  const entries = await finalizeCsvHistory(review.entries);
  const result = await store.appendCsvHistory(entries);
  expect(review.identityConflicts).toHaveLength(1);
  expect(result.added).toBe(0);
  expect(store.getSnapshot().data.history).toHaveLength(2);
});

it('stale numbered subset cannot create a new singleton after its grouped record appears', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const full = await finalizeCsvHistory(
    csvImportReview(
      await prepareWorkoutCsvPreview([header, first, second].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const history = full.map((e) => e.workout);
  let durable = JSON.stringify({ ...emptyWorkoutState(), history });
  const store = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => durable,
      setItem: async (_key, value) => {
        durable = value;
      },
    }),
  );
  await store.load();
  const before = durable;
  const staleSame = await finalizeCsvHistory(
    csvImportReview(
      await prepareWorkoutCsvPreview([header, first].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  expect(staleSame[0].groupedAlias).toBe(full[0].workout.id);
  await expect(store.appendCsvHistory(staleSame)).resolves.toEqual({
    added: 0,
    duplicates: 1,
  });
  const staleChanged = await finalizeCsvHistory(
    csvImportReview(
      await prepareWorkoutCsvPreview(
        [header, first.replace('100,8', '90,9')].join('\n'),
        [],
      ),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  await expect(store.appendCsvHistory(staleChanged)).rejects.toThrow('changed');
  expect(durable).toBe(before);
  expect(store.getSnapshot().data.history).toHaveLength(2);
  const changedFull = await finalizeCsvHistory(
    csvImportReview(
      await prepareWorkoutCsvPreview(
        [header, first.replace('100,8', '90,9'), second].join('\n'),
        [],
      ),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  await expect(store.appendCsvHistory(changedFull)).rejects.toThrow('changed');
  expect(durable).toBe(before);
});

it('renumbered changed exact-time imports require separate review without persisting an extra record', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const changed = first.replace(/^1,/, '99,').replace('100,8', '90,9');
  const full = await finalizeCsvHistory(
    csvImportReview(
      await prepareWorkoutCsvPreview([header, first, second].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const history = full.map((e) => e.workout);
  const preview = await prepareWorkoutCsvPreview(
    [header, changed].join('\n'),
    history,
  );
  const review = csvImportReview(preview, history, new Map(), 'kg');
  expect(review.identityConflicts[0]).toMatchObject({
    kind: 'ambiguous-source',
    resolutionSupported: false,
  });
  expect(review.identityConflicts[0].existing).toHaveLength(2);
  expect(review.entries).toHaveLength(0);
  expect(review.duplicates).toBe(0);
  let durable = JSON.stringify({ ...emptyWorkoutState(), history });
  const store = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => durable,
      setItem: async (_key, value) => {
        durable = value;
      },
    }),
  );
  await store.load();
  const before = durable;
  const stale = await finalizeCsvHistory(
    csvImportReview(
      await prepareWorkoutCsvPreview([header, changed].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  await expect(store.appendCsvHistory(stale)).rejects.toThrow(
    'requires review',
  );
  expect(durable).toBe(before);
});

it('numberless changed subset of a grouped file cannot silently append a third workout', async () => {
  const fullHeader =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const singletonHeader =
    'Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const full = await finalizeCsvHistory(
    csvImportReview(
      await prepareWorkoutCsvPreview(
        [fullHeader, first, second].join('\n'),
        [],
      ),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const history = full.map((e) => e.workout);
  const unchanged = [singletonHeader, first.replace(/^1,/, '')].join('\n');
  const unchangedReview = csvImportReview(
    await prepareWorkoutCsvPreview(unchanged, history),
    history,
    new Map(),
    'kg',
  );
  expect(unchangedReview.duplicates).toBe(1);
  expect(unchangedReview.entries).toHaveLength(0);
  const changed = unchanged.replace('100,8', '90,9');
  const preview = await prepareWorkoutCsvPreview(changed, history);
  const review = csvImportReview(preview, history, new Map(), 'kg');
  expect(review.identityConflicts[0]).toMatchObject({
    kind: 'ambiguous-source',
    resolutionSupported: false,
  });
  expect(review.entries).toHaveLength(0);
  let durable = JSON.stringify({ ...emptyWorkoutState(), history });
  const store = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => durable,
      setItem: async (_key, value) => {
        durable = value;
      },
    }),
  );
  await store.load();
  const before = durable;
  const stale = await finalizeCsvHistory(
    csvImportReview(
      await prepareWorkoutCsvPreview(changed, []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  await expect(store.appendCsvHistory(stale)).rejects.toThrow(
    'requires review',
  );
  expect(durable).toBe(before);
});

it('unsupported changed grouped identity can be explicitly skipped but not imported without review', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const full = await finalizeCsvHistory(
    csvImportReview(
      await prepareWorkoutCsvPreview([header, first, second].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const history = full.map((e) => e.workout);
  const preview = await prepareWorkoutCsvPreview(
    [header, first.replace('100,8', '90,9'), second].join('\n'),
    history,
  );
  const conflict = csvImportReview(preview, history, new Map(), 'kg')
    .identityConflicts[0];
  expect(conflict).toMatchObject({
    kind: 'grouped-source',
    resolutionSupported: false,
  });
  const skip = new Map([
    [
      conflict.legacyId,
      {
        reviewToken: conflict.reviewToken,
        choices: new Map([[conflict.incoming[0].sourceKey, 'skip' as const]]),
      },
    ],
  ]);
  const skipped = csvImportReview(preview, history, new Map(), 'kg', skip);
  expect(skipped.identitySkipped).toBe(1);
  expect(skipped.identityConflicts).toEqual([]);
  expect(skipped.entries).toHaveLength(0);
  expect(skipped.duplicates).toBe(1);
  const add = new Map([
    [
      conflict.legacyId,
      {
        reviewToken: conflict.reviewToken,
        choices: new Map([[conflict.incoming[0].sourceKey, 'import' as const]]),
      },
    ],
  ]);
  const blocked = csvImportReview(preview, history, new Map(), 'kg', add);
  expect(blocked.identityConflicts).toHaveLength(1);
  expect(blocked.entries).toHaveLength(0);
});

it('distinct identical-fact sessions with different starts inside or across a minute are not silently omitted', async () => {
  const header =
    'Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const original = await finalizeCsvHistory(
    csvImportReview(
      await prepareWorkoutCsvPreview([header, first].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const prior = original[0].workout;
  const before = JSON.stringify(prior);
  for (const alternate of [
    first.replace('52:01', '52:45'),
    first.replace('52:01', '53:01'),
  ]) {
    const review = csvImportReview(
      await prepareWorkoutCsvPreview([header, alternate].join('\n'), [prior]),
      [prior],
      new Map(),
      'kg',
    );
    // There is no stable provider identifier for a time-edited export. The
    // review may identify a possible match, but no exact duplicate is proven.
    expect(review.duplicates).toBe(0);
    expect(review.entries).toHaveLength(1);
    const addition = await finalizeCsvHistory(review.entries);
    let durable = JSON.stringify({ ...emptyWorkoutState(), history: [prior] });
    const store = new WorkoutStore(
      new WorkoutRepository({
        getItem: async () => durable,
        setItem: async (_key, value) => {
          durable = value;
        },
      }),
    );
    await store.load();
    const storedBefore = JSON.stringify(store.getSnapshot().data.history[0]);
    await expect(store.appendCsvHistory(addition)).resolves.toEqual({
      added: 1,
      duplicates: 0,
    });
    expect(JSON.stringify(store.getSnapshot().data.history[0])).toBe(
      storedBefore,
    );
  }
  expect(JSON.stringify(prior)).toBe(before);
});

it('separates a verified repeat, an explicitly skipped conflict and a new session in one file', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const first =
    '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
  const second =
    '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
  const third =
    '3,2026-07-16T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,70,10';
  const full = await finalizeCsvHistory(
    csvImportReview(
      await prepareWorkoutCsvPreview([header, first, second].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const history = full.map((e) => e.workout);
  const before = JSON.stringify(history);
  const preview = await prepareWorkoutCsvPreview(
    [header, first.replace('100,8', '90,9'), second, third].join('\n'),
    history,
  );
  const unresolved = csvImportReview(preview, history, new Map(), 'kg');
  expect(unresolved.duplicates).toBe(1);
  expect(unresolved.entries).toHaveLength(1);
  const conflict = unresolved.identityConflicts[0];
  expect(conflict.resolutionSupported).toBe(false);
  const reviewed = csvImportReview(
    preview,
    history,
    new Map(),
    'kg',
    new Map([
      [
        conflict.legacyId,
        {
          reviewToken: conflict.reviewToken,
          choices: new Map([[conflict.incoming[0].sourceKey, 'skip' as const]]),
        },
      ],
    ]),
  );
  expect(reviewed.identityConflicts).toEqual([]);
  expect(reviewed.duplicates).toBe(1);
  expect(reviewed.identitySkipped).toBe(1);
  expect(reviewed.entries).toHaveLength(1);
  let durable = JSON.stringify({ ...emptyWorkoutState(), history });
  const store = new WorkoutStore(
    new WorkoutRepository({
      getItem: async () => durable,
      setItem: async (_key, value) => {
        durable = value;
      },
    }),
  );
  await store.load();
  const storedBefore = JSON.stringify(store.getSnapshot().data.history);
  await expect(
    store.appendCsvHistory(await finalizeCsvHistory(reviewed.entries)),
  ).resolves.toEqual({ added: 1, duplicates: 0 });
  expect(JSON.stringify(store.getSnapshot().data.history.slice(0, 2))).toBe(
    storedBefore,
  );
  expect(JSON.stringify(history)).toBe(before);
});

it('applies file and exercise choices once, retains provenance after reload and leaves earlier history intact', async () => {
  const csv = [
    'title,start_time,end_time,exercise_title,set_index,set_type,weight_kg,reps',
    ...[
      'Bench Press (Dumbbell)',
      'Shoulder Press (Dumbbell)',
      'Bench Press (Barbell)',
    ].map(
      (name) =>
        'Push,2026-07-16T09:52:00Z,2026-07-16T10:52:00Z,' +
        name +
        ',0,normal,24,8',
    ),
  ].join('\n');
  const old = csv.replaceAll('07-16', '07-14');
  const [{ workout: prior }] = await finalizeCsvHistory(
    csvImportReview(await prepareWorkoutCsvPreview(old, []), [], new Map())
      .entries,
  );
  const preview = await prepareWorkoutCsvPreview(csv, [prior]);
  const original = JSON.stringify(preview);
  const review = csvImportReview(preview, [prior], new Map());
  expect(review.needsLoad).toBe(true);
  const overrides = new Map<string, import('../csv-load').CsvLoadChoice>([
    ['dumbbell', { basis: 'each' }],
    ['exercise:' + review.exercises[1].key, { basis: 'combined' }],
    ['bar', { basis: 'plates', bar: '15,5', unit: 'kg' }],
  ]);
  const done = csvImportReview(
    preview,
    [prior],
    new Map(),
    undefined,
    undefined,
    overrides,
  );
  expect(done.needsLoad).toBe(false);
  const entries = await finalizeCsvHistory(done.entries);
  let durable = JSON.stringify({ ...emptyWorkoutState(), history: [prior] });
  const repository = new WorkoutRepository({
    getItem: async () => durable,
    setItem: async (_key, value) => {
      durable = value;
    },
  });
  const store = new WorkoutStore(repository);
  await store.load();
  const before = JSON.stringify(store.getSnapshot().data.history[0]);
  expect((await store.appendCsvHistory(entries)).added).toBe(1);
  const restored = new WorkoutStore(repository);
  await restored.load();
  const history = restored.getSnapshot().data.history;
  expect(JSON.stringify(history.find((row) => row.id === prior.id))).toBe(
    before,
  );
  const added = history.find((row) => row.id !== prior.id)!;
  expect(added.exercises.map((e) => e.sets[0])).toMatchObject([
    {
      weight: '48',
      reps: '8',
      loadSetup: { kind: 'pair' },
      csvLoadOrigin: { source: 'Hevy', value: '24', unit: 'kg', basis: 'each' },
    },
    {
      weight: '24',
      reps: '8',
      loadSetup: { kind: 'pair' },
      csvLoadOrigin: { basis: 'combined' },
    },
    {
      weight: '39.5',
      loadSetup: { kind: 'bar', bar: '15.5' },
      csvLoadOrigin: { basis: 'plates' },
    },
  ]);
  expect(volume(added)).toBe((48 + 24 + 39.5) * 8);
  expect(JSON.stringify(preview)).toBe(original);
  overrides.set('dumbbell', { basis: 'unknown' });
  expect(
    csvImportReview(
      await prepareWorkoutCsvPreview(csv, history),
      history,
      new Map(),
      undefined,
      undefined,
      overrides,
    ),
  ).toMatchObject({ entries: [], duplicates: 1 });
});
it('Strong handles decimal pounds, unknown basis, zero plates, and remapping without guessing', async () => {
  const preview = previewWorkoutCsv(
    [
      'Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps',
      '2026-07-15T09:52:00Z,Upper,45m,Bench Press (Dumbbell),1,12.5,8',
      '2026-07-15T09:52:00Z,Upper,45m,Bench Press (Barbell),1,0,8',
    ].join('\n'),
    [],
  );
  const choices = new Map<string, import('../csv-load').CsvLoadChoice>([
    ['dumbbell', { basis: 'each' }],
    ['bar', { basis: 'plates', bar: '45', unit: 'lb' }],
  ]);
  const review = () =>
    csvImportReview(preview, [], new Map(), 'lb', undefined, choices);
  const [{ workout }] = await finalizeCsvHistory(review().entries);
  expect(workout.exercises.map((e) => e.sets[0])).toMatchObject([
    {
      weight: '11.33980925',
      csvLoadOrigin: { unit: 'lb', value: '12.5', source: 'Strong' },
    },
    { weight: '20.41165665', loadSetup: { bar: '20.41165665' } },
  ]);
  for (const bar of ['', '0', '-1', '201', 'x']) {
    choices.set('bar', { basis: 'plates', bar, unit: 'kg' });
    expect(review().needsLoad).toBe(true);
  }
  choices.set('bar', { basis: 'inclusive' });
  choices.set('dumbbell', { basis: 'unknown' });
  const unchanged = review();
  expect(unchanged.needsLoad).toBe(false);
  const row = unchanged.entries[0].session.exercises[0].sets[0];
  expect(row.weight).toBe('5.669904625');
  expect(row.loadSetup).toBeUndefined();
  expect(row.csvLoadOrigin?.basis).toBe('unknown');
  const mapped = csvImportReview(
    preview,
    [],
    new Map([[unchanged.exercises[0].key, 'one-arm-dumbbell-row']]),
    'lb',
    undefined,
    choices,
  );
  expect(mapped.loadSamples.size).toBe(1);
});

it.each(['import', 'undo'])(
  'protects a committed CSV %s from stale workout edits when verification reads fail',
  async (operation) => {
    const choices = new Map([
      ['custom pull', 'seated-cable-row'],
      ['ignore this', null],
    ]);
    const entries = await finalizeCsvHistory(
      csvImportReview(previewWorkoutCsv(strong, []), [], choices, 'kg').entries,
    );
    const activeWorkout = startWorkout(
      defaultTemplates[0],
      exerciseLibrary,
      1000,
    );
    const manual = {
      ...entries[0].workout,
      id: 'existing',
      name: 'Manual workout',
    };
    let durable = JSON.stringify({
      ...emptyWorkoutState(),
      activeWorkout,
      history: [manual],
    });
    let read: 'normal' | 'interrupted' | 'missing' = 'normal';
    const storage = {
      getItem: async () => {
        if (read === 'interrupted') throw Error('Read interrupted');
        if (read === 'missing') return null;
        return durable;
      },
      setItem: jest.fn(async (_key: string, value: string) => {
        durable = value;
      }),
    };
    const store = new WorkoutStore(new WorkoutRepository(storage));
    await store.load();
    if (operation === 'undo') await store.appendCsvHistory(entries);
    const batch = store.getSnapshot().data.csvImportBatch;
    expect(Boolean(batch)).toBe(operation === 'undo');
    read = 'interrupted';
    await expect(
      batch
        ? store.undoCsvImport(batch.id, () => true)
        : store.appendCsvHistory(entries),
    ).rejects.toMatchObject({ code: 'workout_save_failed' });
    expect(store.getSnapshot()).toMatchObject({ ready: false, busy: false });
    await expect(store.appendCsvHistory(entries)).rejects.toMatchObject({
      code: 'backup_busy',
    });
    const committed = durable;
    const expectedIds = batch
      ? ['existing']
      : ['existing', entries[0].workout.id];
    expect(
      JSON.parse(committed).history.map((w: WorkoutSession) => w.id),
    ).toEqual(expectedIds);
    const edit = (w: WorkoutSession) => ({ ...w, name: 'Next edit' });
    store.updateWorkout(edit);
    await store.waitForPendingWrites();
    expect(
      JSON.parse(durable).history.map((w: WorkoutSession) => w.id),
    ).toEqual(expectedIds);
    expect(durable).toBe(committed);
    await store.retry();
    expect(store.getSnapshot().ready).toBe(false);
    expect(durable).toBe(committed);
    read = 'missing';
    await store.retry();
    expect(store.getSnapshot().ready).toBe(false);
    expect(store.getErrorProblems()).toMatchObject([
      { code: 'workout_load_failed' },
    ]);
    expect(durable).toBe(committed);
    read = 'normal';
    await store.retry();
    expect(store.getSnapshot()).toMatchObject({
      ready: true,
      busy: false,
      error: '',
    });
    expect(store.getSnapshot().data.history.map((w) => w.id)).toEqual(
      expectedIds,
    );
    expect(store.getSnapshot().data.activeWorkout).toEqual(activeWorkout);
    expect(durable).toBe(committed);
    store.updateWorkout(edit);
    await store.waitForPendingWrites();
    const cold = new WorkoutStore(new WorkoutRepository(storage));
    await cold.load();
    expect(cold.getSnapshot().data.activeWorkout?.name).toBe('Next edit');
    expect(cold.getSnapshot().data.history.map((w) => w.id)).toEqual(
      expectedIds,
    );
    if (batch) {
      expect(cold.getSnapshot().data.csvImportBatch).toBeUndefined();
      expect(
        cold.getSnapshot().data.csvUndoneWorkouts?.map((w) => w.id),
      ).toEqual([entries[0].workout.id]);
      await expect(
        cold.undoCsvImport(batch.id, () => true),
      ).rejects.toMatchObject({ code: 'backup_busy' });
    } else {
      expect(cold.getSnapshot().data.csvImportBatch?.workoutIds).toEqual([
        entries[0].workout.id,
      ]);
      await expect(cold.appendCsvHistory(entries)).resolves.toEqual({
        added: 0,
        duplicates: 1,
      });
    }
  },
);

it('accepts a verified recovery read after an interrupted CSV acknowledgement without replaying the write', async () => {
  const entries = await finalizeCsvHistory(
    csvImportReview(
      previewWorkoutCsv(strong, []),
      [],
      new Map([
        ['custom pull', 'seated-cable-row'],
        ['ignore this', null],
      ]),
      'kg',
    ).entries,
  );
  let durable = JSON.stringify(emptyWorkoutState());
  const storage = {
    getItem: jest.fn(async () => durable),
    setItem: jest.fn(async (_key: string, value: string) => {
      durable = value;
    }),
  };
  const store = new WorkoutStore(new WorkoutRepository(storage));
  await store.load();
  storage.getItem.mockRejectedValueOnce(Error('First read interrupted'));
  await expect(store.appendCsvHistory(entries)).resolves.toEqual({
    added: 1,
    duplicates: 0,
  });
  expect(store.getSnapshot()).toMatchObject({
    ready: true,
    busy: false,
    error: '',
  });
  const batch = store.getSnapshot().data.csvImportBatch!;
  storage.setItem.mockImplementationOnce(async (_key, value) => {
    durable = value;
    throw Error('Acknowledgement interrupted');
  });
  await expect(store.undoCsvImport(batch.id, () => true)).resolves.toBe(1);
  expect(store.getSnapshot().data.history).toEqual([]);
  expect(store.getSnapshot()).toMatchObject({
    ready: true,
    busy: false,
    error: '',
  });
  expect(storage.setItem).toHaveBeenCalledTimes(2);
});

it.each([
  [
    'Hevy',
    [
      'title,start_time,exercise_title,set_index,set_type,weight_kg,weight_lbs,reps',
      'Upper,2026-07-15T09:52:00Z,Bench Press (Barbell),0,normal,50,,8',
      'Upper,2026-07-15T09:52:00Z,Bench Press (Barbell),1,normal,,100,6',
      'Upper,2026-07-15T09:52:00Z,Bench Press (Barbell),2,normal,40,90,4',
    ],
  ],
  [
    'Strong',
    [
      'Date,Workout Name,Exercise Name,Set Order,Weight (kg),Weight (lbs),Reps',
      '2026-07-15T09:52:00Z,Upper,Bench Press (Barbell),1,50,,8',
      '2026-07-15T09:52:00Z,Upper,Bench Press (Barbell),2,,100,6',
      '2026-07-15T09:52:00Z,Upper,Bench Press (Barbell),3,40,90,4',
    ],
  ],
] as const)(
  'imports %s kg and lb per set and excludes ambiguous rows',
  async (source, rows) => {
    const preview = previewWorkoutCsv(rows.join('\n'), []);
    expect(preview.source).toBe(source);
    const review = csvImportReview(preview, [], new Map(), 'kg');
    expect(review).toMatchObject({ skippedRows: 1, needsUnit: false });
    const [{ workout }] = await finalizeCsvHistory(review.entries);
    expect(
      workout.exercises[0].sets.map((set) => [set.weight, set.reps]),
    ).toEqual([
      ['50', '8'],
      ['45.359237', '6'],
    ]);
    expect(preview.issues).toEqual([
      {
        line: 4,
        type: 'invalid',
        column: source === 'Hevy' ? 'weight_lbs' : 'weight (lbs)',
      },
    ]);
  },
);

it.each([
  [
    'Hevy',
    'title,start_time,exercise_title,set_index,weight_kgs,weight_lb,weight_oz,reps',
    'Upper,2026-07-15T09:52:00Z,Bench Press (Barbell)',
    'weight_oz',
  ],
  [
    'Strong',
    'Workout Name,Date,Exercise Name,Set Order,Weight (Kilograms),Weight (Pounds),Weight (oz),Reps',
    'Upper,2026-07-15T09:52:00Z,Bench Press (Barbell)',
    'weight (oz)',
  ],
])(
  'preserves %s header units and reports unsupported loads instead of storing empty weights',
  async (source, header, prefix, unsupported) => {
    const csv = [
      header,
      prefix + ',1,50,,,8',
      prefix + ',2,,100,,6',
      prefix + ',3,,,32,4',
      prefix + ',4,40,,8,5',
    ].join('\n');
    const preview = previewWorkoutCsv(csv, []);
    expect(preview.source).toBe(source);
    expect(preview.issues).toEqual(
      [4, 5].map((line) => ({
        type: 'invalid',
        line,
        column: unsupported,
      })),
    );
    const review = csvImportReview(preview, [], new Map(), 'lb');
    expect(review).toMatchObject({ skippedRows: 2, needsUnit: false });
    const [{ workout }] = await finalizeCsvHistory(review.entries);
    expect(workout.exercises[0].sets.map((s) => [s.weight, s.reps])).toEqual([
      ['50', '8'],
      ['45.359237', '6'],
    ]);
  },
);
