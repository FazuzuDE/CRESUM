import { findExercise } from '../exercise-library';
import { searchLocalizedExercises } from '../i18n/catalog';
import { createLocalBackup, parseLocalBackup } from '../local-backup';
import { exerciseLibrary } from '../workout-catalog';
import {
  isWorkoutAlternative,
  replaceWorkoutExercise,
  startWorkout,
  updateSet,
  toggleSet,
} from '../workout-engine';
import { volume } from '../workout-metrics';
import type { WorkoutTemplate } from '../workout-model';
import {
  emptyWorkoutState,
  STATE_KEY,
  WorkoutRepository,
} from '../workout-repository';
import { WorkoutStore } from '../workout-store';

const bench = 'barbell-bench-press';
const dumbbell = 'dumbbell-bench-press';
const machine = 'machine-chest-press';
const template: WorkoutTemplate = {
  id: 'plan',
  name: 'Program',
  exerciseIds: [bench, 'seated-cable-row'],
  plannedExercises: [
    {
      exerciseId: bench,
      sets: 3,
      restSeconds: 120,
      plannedSets: [
        { id: 'first', weight: '50', reps: '10' },
        { id: 'second', weight: '55', reps: '8' },
        { id: 'third', weight: '60', reps: '6' },
      ],
    },
  ],
};

const start = () =>
  startWorkout(template, exerciseLibrary, 1000, undefined, {
    assignmentId: 'program',
    weekIndex: 0,
    slotIndex: 0,
    date: '2026-11-30',
  });

it('uses exact compatible movements and excludes already selected alternatives', () => {
  const session = start();
  const row = session.exercises[0];
  expect(isWorkoutAlternative(session, row, findExercise(dumbbell)!)).toBe(
    true,
  );
  expect(
    isWorkoutAlternative(session, row, findExercise('cable-chest-fly')!),
  ).toBe(false);
  expect(
    isWorkoutAlternative(session, row, findExercise('treadmill-walking')!),
  ).toBe(false);
  session.exercises[1].libraryId = dumbbell;
  expect(isWorkoutAlternative(session, row, findExercise(dumbbell)!)).toBe(
    false,
  );
  expect(
    searchLocalizedExercises({ equipment: 'kettlebell' }, 'en', true).map(
      ({ id }) => id,
    ),
  ).toContain('kettlebell-goblet-squat');
  expect(
    searchLocalizedExercises({ equipment: 'kettlebell' }, 'en', true).map(
      ({ id }) => id,
    ),
  ).not.toContain('goblet-squat');
});

it('switches only the selected snapshot and restores the original planned values', () => {
  const session = start();
  const row = session.exercises[0];
  session.exercises[1] = { ...row, id: 'another-bench' };
  const { active } = replaceWorkoutExercise(
    session,
    row.id,
    dumbbell,
    'untouched',
    '',
  )!;
  expect(active.programSlot).toEqual(session.programSlot);
  expect(active.exercises[1]).toBe(session.exercises[1]);
  const changed = active.exercises[0];
  expect(changed).toMatchObject({ libraryId: dumbbell, alternativeTo: bench });
  expect(changed.sets.map((set) => set.weight)).toEqual(['', '', '']);
  expect(changed.plannedRestSeconds).toBeUndefined();
  expect(template.plannedExercises?.[0].plannedSets?.[0].weight).toBe('50');
  const second = replaceWorkoutExercise(
    active,
    changed.id,
    machine,
    'untouched',
    '',
  )!.active;
  const restored = replaceWorkoutExercise(
    second,
    second.exercises[0].id,
    bench,
    'untouched',
    '',
  )!.active.exercises[0];
  expect(restored).toMatchObject({ libraryId: bench, plannedRestSeconds: 120 });
  expect(restored.alternativeTo).toBeUndefined();
  expect(restored.sets.map(({ weight, reps }) => [weight, reps])).toEqual([
    ['50', '10'],
    ['55', '8'],
    ['60', '6'],
  ]);
});

it('requires a choice after partial completion and saves performed sets to the correct history identity', () => {
  const session = toggleSet(
    updateSet(start(), 0, 0, { weight: '55', reps: '8' }),
    0,
    0,
    2000,
  ).session;
  const row = session.exercises[0];
  expect(
    replaceWorkoutExercise(session, row.id, dumbbell, 'untouched', ''),
  ).toBeUndefined();
  const { active, recorded } = replaceWorkoutExercise(
    session,
    row.id,
    dumbbell,
    'save',
    'fragment',
  )!;
  expect(recorded?.exercises[0]).toMatchObject({
    libraryId: bench,
    sets: [{ weight: '55', reps: '8', completedAt: 2000 }],
  });
  expect(volume(recorded!)).toBe(440);
  expect(active.exercises[0].sets).toHaveLength(2);
  expect(
    active.exercises[0].sets.every((set) => !set.weight && !set.completedAt),
  ).toBe(true);
  const discarded = replaceWorkoutExercise(
    session,
    row.id,
    dumbbell,
    'discard',
    '',
  )!;
  expect(discarded.recorded).toBeUndefined();
  expect(discarded.active.exercises[0].sets).toHaveLength(3);
});

it('persists the replacement and V7 history together, including recovery from a rejected write and backup', async () => {
  const original = toggleSet(
    updateSet(start(), 0, 0, { weight: '50', reps: '10' }),
    0,
    0,
    2000,
  ).session;
  const values = new Map([
    [
      STATE_KEY,
      JSON.stringify({
        ...emptyWorkoutState(),
        activeWorkout: original,
        templates: [template],
      }),
    ],
  ]);
  const storage = {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: jest.fn(async (key: string, value: string) => {
      values.set(key, value);
    }),
    removeItem: async (key: string) => {
      values.delete(key);
    },
  };
  const store = new WorkoutStore(new WorkoutRepository(storage));
  await store.load();
  storage.setItem.mockRejectedValueOnce(new Error('Storage unavailable'));
  const id = original.exercises[0].id;
  expect(await store.replaceExercise(original.id, id, dumbbell, 'save')).toBe(
    false,
  );
  expect(store.getSnapshot().data.history).toHaveLength(0);
  expect(store.getSnapshot().data.activeWorkout?.exercises[0].id).toBe(id);
  expect(await store.replaceExercise(original.id, id, dumbbell, 'save')).toBe(
    true,
  );
  expect(await store.replaceExercise(original.id, id, dumbbell, 'save')).toBe(
    false,
  );

  const backup = await parseLocalBackup(await createLocalBackup(storage));
  const restored = await new WorkoutRepository({
    ...storage,
    getItem: async (key) => backup.values[key] ?? null,
  }).load();
  expect(restored.templates).toContainEqual(template);
  expect(restored.history).toHaveLength(1);
  expect(restored.history[0].exercises[0].libraryId).toBe(bench);
  expect(restored.activeWorkout?.exercises[0]).toMatchObject({
    libraryId: dumbbell,
    alternativeTo: bench,
    originalPrescription: { sets: [{ weight: '55' }, { weight: '60' }] },
  });
});
