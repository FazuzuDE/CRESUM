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
