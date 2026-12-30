import { previewWorkoutCsv } from '../workout-csv-preview';
import {
  csvImportReview,
  finalizeCsvHistory,
  prepareWorkoutCsvPreview,
} from '../workout-csv-import';
import { cardioExerciseIds } from '../cardio-timer';
import { exportWorkoutHistoryCsv } from '../workout-csv-export';
import { volume } from '../workout-metrics';
import {
  decodeHistoryWorkout,
  encodeHistoryWorkout,
} from '../sync/history-mapper';
import type { WorkoutSession } from '../workout-model';

jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  digestStringAsync: async (_algorithm: string, value: string) =>
    jest
      .requireActual('node:crypto')
      .createHash('sha256')
      .update(value)
      .digest('hex'),
}));

it('round trips completed sets, drop segments and cardio with original time contexts', async () => {
  const workout: WorkoutSession = {
    id: 'workout-1',
    templateId: 'private-template',
    name: ' =1+1, "Тренировка"\r\nSession',
    currentExerciseIndex: 0,
    restDurationSeconds: 60,
    effort: 8,
    startedAt: 0,
    finishedAt: 60_000,
    startTimeContext: { utcOffsetMinutes: 330, timeZone: 'Asia/Kolkata' },
    finishTimeContext: { utcOffsetMinutes: -180 },
    exercises: [
      {
        id: 'exercise-1',
        libraryId: 'leg-press',
        name: '+Leg Press',
        muscle: 'Quads',
        sets: [
          { id: 'draft', weight: '100', reps: '12' },
          {
            id: 'set-1',
            type: 'working',
            weight: '22,5',
            reps: '8',
            otherSideReps: '7',
            completedAt: 25_000,
            performedToFailure: true,
            observedRestAfterMs: 1200,
            plannedRestAfterSeconds: 60,
            dropSegments: [
              { id: 'drop-1', weight: '15', reps: '10', otherSideReps: '9' },
            ],
          },
        ],
      },
      {
        id: 'exercise-2',
        libraryId: Object.values(cardioExerciseIds)[0],
        name: 'Cardio',
        muscle: 'Cardio',
        cardio: {
          exerciseId: Object.values(cardioExerciseIds)[0],
          elapsedMs: 12_345,
          goalSeconds: 60,
        },
        sets: [],
      },
    ],
  };
  const original = JSON.stringify(workout);
  const csv = exportWorkoutHistoryCsv([
    workout,
    { ...workout, id: 'active', finishedAt: undefined },
  ]);
  const prefix = `"workout-1","' =1+1, ""Тренировка""\r\nSession","1970-01-01T00:00:00.000Z",330,"Asia/Kolkata","1970-01-01T00:01:00.000Z",-180,,8`;
  expect(csv.startsWith('\uFEFFworkout_id,workout_name,started_at_utc,')).toBe(
    true,
  );
  expect(csv.split('\r\n', 1)[0].split(',')).toHaveLength(26);
  expect(csv).toContain(
    prefix +
      `,"exercise-1","leg-press","'+Leg Press","set","set-1",2,,,"working","1970-01-01T00:00:25.000Z",22.5,8,7,1,1200,,60\r\n`,
  );
  expect(csv).toContain(
    prefix +
      `,"exercise-1","leg-press","'+Leg Press","drop_segment","set-1",2,"drop-1",1,"working","1970-01-01T00:00:25.000Z",15,10,9,,,,\r\n`,
  );
  expect(csv).toContain(
    prefix +
      `,"exercise-2","${workout.exercises[1].libraryId}","Cardio","cardio",` +
      ','.repeat(11) +
      '12345,\r\n',
  );
  expect(csv).not.toMatch(/draft|active|private-template/);
  expect(JSON.stringify(workout)).toBe(original);
  const preview = previewWorkoutCsv(csv, []);
  expect(preview).toMatchObject({ source: 'CRESUM', issues: [] });
  const review = csvImportReview(preview, [], new Map());
  expect(review).toMatchObject({
    unresolved: 0,
    duplicates: 0,
    skippedRows: 0,
  });
  const [entry] = await finalizeCsvHistory(review.entries);
  expect(entry.originalId).toBe(workout.id);
  expect(entry.workout).toMatchObject({
    name: workout.name,
    startTimeContext: workout.startTimeContext,
    finishTimeContext: workout.finishTimeContext,
    effort: 8,
    exercises: [
      {
        name: '+Leg Press',
        sets: [
          {
            weight: '22.5',
            reps: '8',
            otherSideReps: '7',
            completedAt: 25000,
            observedRestAfterMs: 1200,
            plannedRestAfterSeconds: 60,
            performedToFailure: true,
            dropSegments: [{ weight: '15', reps: '10', otherSideReps: '9' }],
          },
        ],
      },
      { cardio: { elapsedMs: 12345 } },
    ],
  });
  expect(volume(workout)).toBe(622.5);
  expect(volume(entry.workout)).toBe(622.5);
  // The cloud history contract does not carry every local field. Restrict
  // this assertion to the recorded strength values and their volume.
  const strength = {
    ...entry.workout,
    exercises: [entry.workout.exercises[0]],
  };
  const restored = decodeHistoryWorkout(encodeHistoryWorkout(strength));
  const [restoredSet] = restored.exercises[0].sets;
  expect(restoredSet).toMatchObject({
    weight: '22.5',
    reps: '8',
    otherSideReps: '7',
    dropSegments: [{ weight: '15', reps: '10', otherSideReps: '9' }],
  });
  expect(volume(restored)).toBe(622.5);
  expect(
    previewWorkoutCsv(csv, [workout]).workouts[0].possibleHistoryDuplicate,
  ).toBe(true);
  const prepared = await prepareWorkoutCsvPreview(csv, [entry.workout]);
  expect(prepared.workouts[0].possibleHistoryDuplicate).toBe(true);
  expect(csvImportReview(prepared, [entry.workout], new Map()).duplicates).toBe(
    1,
  );

  const apostropheTitle = "'=literal title";
  const apostropheCsv = exportWorkoutHistoryCsv([
    { ...workout, name: apostropheTitle },
  ]);
  expect(previewWorkoutCsv(apostropheCsv, []).workouts[0].title).toBe(
    apostropheTitle,
  );

  const invalid = previewWorkoutCsv(
    csv.replace('"drop-1",1', '"drop-1",2'),
    [],
  );
  expect(invalid.workouts).toHaveLength(0);
  expect(invalid.issues).toHaveLength(1);
  expect(invalid.skippedRows).toBe(3);
  const oldExport = csv
    .replace(',planned_rest_after_seconds', '')
    .replace(',1200,,60\r\n', ',1200,\r\n')
    .replace('15,10,9,,,,\r\n', '15,10,9,,,\r\n')
    .replace('12345,\r\n', '12345\r\n');
  expect(
    previewWorkoutCsv(oldExport, []).workouts[0].cresumSession?.exercises[0]
      .sets[0].completedAt,
  ).toBe(25000);
});

it('retains the original Hevy basis and saved pair on a CRESUM round trip', async () => {
  const workout: WorkoutSession = {
    id: 'w',
    templateId: 'plan',
    name: 'Upper',
    startedAt: 1000,
    finishedAt: 61000,
    restDurationSeconds: 60,
    currentExerciseIndex: 0,
    exercises: [
      {
        id: 'ex',
        name: 'Press',
        muscle: 'Chest',
        libraryId: 'dumbbell-bench-press',
        sets: [
          {
            id: 'p',
            weight: '48',
            reps: '8',
            completedAt: 60000,
            type: 'working',
            loadSetup: { kind: 'pair', display: 'each' },
            csvLoadOrigin: {
              source: 'Hevy',
              value: '24',
              unit: 'kg',
              basis: 'each',
            },
          },
        ],
      },
    ],
  };
  const csv = exportWorkoutHistoryCsv([workout]);
  expect(csv).toContain('load_evidence');
  const preview = previewWorkoutCsv(csv, []);
  expect(preview.issues).toEqual([]);
  const review = csvImportReview(preview, [], new Map());
  const [entry] = await finalizeCsvHistory(review.entries);
  expect(entry.workout.exercises[0].sets[0]).toMatchObject({
    ...workout.exercises[0].sets[0],
    id: expect.stringMatching(/-s-p$/),
  });
  expect(volume(entry.workout)).toBe(384);
  expect(
    previewWorkoutCsv(csv.replace('""24""', '""48""'), []).issues.length,
  ).toBeGreaterThan(0);
});
