import { personalRecordForSet } from '../personal-record';
import { WorkoutRepository, emptyWorkoutState } from '../workout-repository';
import { WorkoutStore } from '../workout-store';
import type { WorkoutSession, WorkoutSet } from '../workout-model';

const set = (
  weight: string,
  reps: string,
  extra?: Partial<WorkoutSet>,
): WorkoutSet => ({
  id: 'set-1',
  weight,
  reps,
  completedAt: 200,
  ...extra,
});
const session = (
  sets: WorkoutSet[],
  libraryId = 'barbell-back-squat',
): WorkoutSession => ({
  id: 'workout-1',
  templateId: 'template-1',
  name: 'Training',
  startedAt: 100,
  currentExerciseIndex: 0,
  restDurationSeconds: 30,
  exercises: [
    { id: 'exercise-1', libraryId, name: 'Squat', muscle: 'Legs', sets },
  ],
});
const target = { exerciseId: 'exercise-1', setId: 'set-1' };
const past = (earlier: WorkoutSet, libraryId?: string): WorkoutSession => ({
  ...session([{ ...earlier, completedAt: 150 }], libraryId),
  id: 'history-1',
  finishedAt: 175,
});

it('requires a prior result per metric for the exact exercise variant', () => {
  const before = session([set('100', '8', { completedAt: undefined })]);
  const after = session([set('100', '8')]);
  const detect = (earlier: WorkoutSession[]) =>
    personalRecordForSet(before, after, earlier, target);
  expect(detect([])).toBeUndefined();
  expect(
    detect([past(set('40', '1'), 'dumbbell-goblet-squat')]),
  ).toBeUndefined();
  expect(detect([past(set('100', '8'))])).toBeUndefined();
  expect(detect([past(set('100', '5'))])).toMatchObject({
    weight: undefined,
    reps: 8,
    estimatedOneRepMax: expect.any(Number),
  });
  expect(detect([past(set('80', '4'))])).toMatchObject({
    weight: 100,
    reps: undefined,
    estimatedOneRepMax: expect.any(Number),
  });
});

it('ignores future-dated history when looking for a record baseline', () => {
  const before = session([set('100', '8', { completedAt: undefined })]);
  const after = session([set('100', '8')]);
  const future = { ...past(set('100', '5')), finishedAt: 250 };
  expect(personalRecordForSet(before, after, [future], target)).toBeUndefined();

  const earlier = { ...past(set('100', '5')), finishedAt: 200 };
  const futureBest = {
    ...past(set('100', '12')),
    id: 'history-2',
    finishedAt: 250,
  };
  expect(
    personalRecordForSet(before, after, [futureBest, earlier], target),
  ).toMatchObject({ reps: 8, estimatedOneRepMax: expect.any(Number) });
});

it('uses earlier completed sets and excludes warm-up, drop and paired-side work', () => {
  const earlier = set('0', '8', { id: 'earlier' });
  const before = session([earlier, set('0', '9', { completedAt: undefined })]);
  const detect = (candidate: WorkoutSet) =>
    personalRecordForSet(before, session([earlier, candidate]), [], target);
  expect(detect(set('0', '9'))).toMatchObject({
    reps: 9,
    weight: undefined,
    estimatedOneRepMax: undefined,
  });
  for (const extra of [
    { type: 'warmup' as const },
    { otherSideReps: '8' },
    { dropSegments: [{ id: 'drop-1', weight: '0', reps: '1' }] },
  ])
    expect(detect(set('0', '9', extra))).toBeUndefined();
});

it('compares repetitions but suppresses load records on an assisted machine', () => {
  const id = 'assisted-pull-up';
  const before = session([set('30', '8', { completedAt: undefined })], id);
  const after = session([set('30', '8')], id);
  expect(
    personalRecordForSet(before, after, [past(set('20', '5'), id)], target),
  ).toBeUndefined();
  expect(
    personalRecordForSet(before, after, [past(set('30', '5'), id)], target),
  ).toMatchObject({
    weight: undefined,
    reps: 8,
    estimatedOneRepMax: undefined,
  });
});

it('announces after successful retry and avoids replay on restore or redo', async () => {
  const before = {
    ...session([set('100', '8', { completedAt: undefined })]),
    startedAt: 400,
  };
  const after = {
    ...session([set('100', '8', { completedAt: 500 })]),
    startedAt: 400,
  };
  let saved = JSON.stringify({
    ...emptyWorkoutState(),
    history: [past(set('100', '5'))],
    activeWorkout: before,
  });
  const write = jest.fn(async (_key: string, value: string) => {
    saved = value;
  });
  const repository = new WorkoutRepository({
    getItem: async () => saved,
    setItem: write,
  });
  const store = new WorkoutStore(repository);
  await store.load();
  const marker = { exerciseId: target.exerciseId, id: target.setId, index: 1 };

  write.mockRejectedValueOnce(Error('write failed'));
  expect(await store.recordSet(() => after, marker)).toBe(false);
  expect(store.getSnapshot().personalRecord).toBeNull();

  const retry = store.retry();
  expect(store.getSnapshot().personalRecord).toBeNull();
  expect(await retry).toBe(true);
  expect(store.getSnapshot().personalRecord).toMatchObject({
    reps: 8,
    setId: target.setId,
  });

  const reopened = new WorkoutStore(repository);
  await reopened.load();
  expect(reopened.getSnapshot().personalRecord).toBeNull();
  expect(await store.recordSet(() => before, marker)).toBe(true);
  expect(store.getSnapshot().personalRecord).toBeNull();
  expect(await store.recordSet(() => after, marker)).toBe(true);
  expect(store.getSnapshot().personalRecord).toBeNull();
});
