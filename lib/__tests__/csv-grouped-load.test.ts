import {
  csvImportReview,
  finalizeCsvHistory,
  prepareWorkoutCsvPreview,
} from '../workout-csv-import';
import { WorkoutStore } from '../workout-store';
import { emptyWorkoutState, WorkoutRepository } from '../workout-repository';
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
it('10000 numbered Strong sessions survive actual import and exact repeat including two same-start groups', async () => {
  const header =
    'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
  const size = 10000;
  const rows = Array.from({ length: size }, (_, i) => {
    const date = new Date(
      Date.UTC(2025, 0, 1) + (i === 1001 ? 1000 : i) * 60_000,
    ).toISOString();
    return [
      i + 1,
      date,
      'Upper',
      '45m',
      'Bench Press (Barbell)',
      1,
      20 + (i % 80),
      8 + (i % 6),
    ].join(',');
  });
  const csv = [header, ...rows].join('\n');
  const times: Record<string, number> = {};
  let t = Date.now();
  const preview = await prepareWorkoutCsvPreview(csv, []);
  times.preview = Date.now() - t;
  t = Date.now();
  expect(preview.workouts).toHaveLength(size);
  const review = csvImportReview(preview, [], new Map(), 'kg');
  times.review = Date.now() - t;
  t = Date.now();
  expect(review.identityConflicts).toEqual([]);
  expect(review.entries).toHaveLength(size);
  const entries = await finalizeCsvHistory(review.entries);
  times.finalize = Date.now() - t;
  t = Date.now();
  expect(new Set(entries.map((e) => e.workout.id)).size).toBe(size);
  let durable = JSON.stringify(emptyWorkoutState());
  const storage = {
    getItem: async () => durable,
    setItem: async (_key: string, value: string) => {
      durable = value;
    },
  };
  const store = new WorkoutStore(new WorkoutRepository(storage));
  await store.load();
  await expect(store.appendCsvHistory(entries)).resolves.toEqual({
    added: size,
    duplicates: 0,
  });
  times.commit = Date.now() - t;
  t = Date.now();
  const reopened = new WorkoutStore(new WorkoutRepository(storage));
  await reopened.load();
  const history = reopened.getSnapshot().data.history;
  times.reopen = Date.now() - t;
  t = Date.now();
  expect(history).toHaveLength(size);
  const repeat = await prepareWorkoutCsvPreview(csv, history);
  times.repeatPrepare = Date.now() - t;
  t = Date.now();
  const again = csvImportReview(repeat, history, new Map(), 'kg');
  times.repeatReview = Date.now() - t;
  t = Date.now();
  expect(again.identityConflicts).toEqual([]);
  expect(again.duplicates).toBe(size);
  expect(again.entries).toHaveLength(0);
  await expect(reopened.appendCsvHistory(entries)).resolves.toEqual({
    added: 0,
    duplicates: size,
  });
  times.repeatCommit = Date.now() - t;
  if (process.env.CRESUM_PORTABILITY_LOAD_REPORT === '1')
    console.info(
      JSON.stringify({
        size,
        bytes: Buffer.byteLength(csv),
        times,
        rssKiB: process.resourceUsage().maxRSS,
      }),
    );
}, 120000);
