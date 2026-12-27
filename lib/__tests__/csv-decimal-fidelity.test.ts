import { exportWorkoutHistoryCsv } from '../workout-csv-export';
import { previewWorkoutCsv } from '../workout-csv-preview';
import { csvImportReview, finalizeCsvHistory } from '../workout-csv-import';
import { entryIsValid, saveSetEntry } from '../set-entry';
import { canonicalCsvDecimalText } from '../cresum-csv-format';
import { storedWeight } from '../weight-units';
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

it('keeps accepted exact decimal pounds converted to kg across CRESUM CSV export and import', async () => {
  const expected = '11.3958083034327686';
  const values = { weight: storedWeight('25.12345678', 'lb'), reps: '8' };
  expect(values.weight).toBe(expected);
  expect(entryIsValid(values, 'leg-press')).toBe(true);
  const workout: WorkoutSession = {
    id: 'precise-session',
    templateId: 'private-template',
    name: 'Precision',
    currentExerciseIndex: 0,
    restDurationSeconds: 60,
    startedAt: 1000,
    exercises: [
      {
        id: 'exercise',
        libraryId: 'leg-press',
        name: 'Leg Press',
        muscle: 'Quads',
        sets: [{ id: 'set', weight: '', reps: '' }],
      },
    ],
  };
  const saved = saveSetEntry(
    workout,
    workout.id,
    'exercise',
    'set',
    values,
    'always',
  );
  expect(saved.exercises[0].sets[0].weight).toBe(expected);
  const complete = {
    ...saved,
    finishedAt: 100000,
    exercises: saved.exercises.map((exercise) => ({
      ...exercise,
      sets: exercise.sets.map((set) => ({ ...set, completedAt: 50000 })),
    })),
  };
  const immutable = JSON.stringify(complete);
  const csv = exportWorkoutHistoryCsv([complete]);
  expect(csv).toContain(',' + expected + ',8,');
  expect(JSON.stringify(complete)).toBe(immutable);
  const preview = previewWorkoutCsv(csv, []);
  expect(preview.issues).toEqual([]);
  const review = csvImportReview(preview, [], new Map());
  expect(review.skippedRows).toBe(0);
  expect(review.entries).toHaveLength(1);
  const [entry] = await finalizeCsvHistory(review.entries);
  expect(entry.workout.exercises[0].sets[0].weight).toBe(expected);
  expect(entry.originalId).toBe(workout.id);
  const dropWeight = '2.34567890123456789';
  const withDrop: WorkoutSession = {
    ...complete,
    exercises: complete.exercises.map((exercise) => ({
      ...exercise,
      sets: exercise.sets.map((set) => ({
        ...set,
        type: 'working',
        dropSegments: [{ id: 'drop', weight: dropWeight, reps: '9' }],
      })),
    })),
  };
  const dropCsv = exportWorkoutHistoryCsv([withDrop]);
  expect(dropCsv).toContain(',' + dropWeight + ',9,');
  const dropReview = csvImportReview(
    previewWorkoutCsv(dropCsv, []),
    [],
    new Map(),
  );
  const [dropEntry] = await finalizeCsvHistory(dropReview.entries);
  expect(dropEntry.workout.exercises[0].sets[0].dropSegments?.[0].weight).toBe(
    dropWeight,
  );

  // Keep the historical exponent-number path bounded and compatible.
  for (const [raw, canonical] of [
    ['1e-8', '0.00000001'],
    ['1e-999999', '0'],
    ['00012.3400', '12.34'],
  ]) {
    const oldCsv = csv.replace(',' + expected + ',8,', ',' + raw + ',8,');
    const oldPreview = previewWorkoutCsv(oldCsv, []);
    expect(oldPreview.issues).toEqual([]);
    const [oldEntry] = await finalizeCsvHistory(
      csvImportReview(oldPreview, [], new Map()).entries,
    );
    expect(oldEntry.workout.exercises[0].sets[0].weight).toBe(canonical);
  }
});

it('only emits validated non-negative decimal text and canonical zeros', () => {
  expect(canonicalCsvDecimalText('000.0000')).toBe('0');
  expect(canonicalCsvDecimalText('00012,3400')).toBe('12.34');
  expect(canonicalCsvDecimalText('0.000000000000000123456789')).toBe(
    '0.000000000000000123456789',
  );
  for (const invalid of [
    '=1+1',
    '-1',
    '1,2,3',
    '1\n2',
    'Infinity',
    '1e100',
    '9'.repeat(400),
  ])
    expect(canonicalCsvDecimalText(invalid)).toBeUndefined();
});
