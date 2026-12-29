import { createLocalBackup, parseLocalBackup } from '../local-backup';
import {
  deloadTargets,
  deloadWeekFor,
  projectDeload,
  type DeloadWeek,
} from '../training-programs/deload';
import { WorkoutRepository } from '../workout-repository';
import { WorkoutStore } from '../workout-store';
import { toggleSet, updateSet } from '../workout-engine';
import type { ProgramSlotContext, WorkoutTemplate } from '../workout-model';

const bench = 'barbell-bench-press';
const template: WorkoutTemplate = {
  id: 'program-1-bench',
  name: 'Bench',
  exerciseIds: [bench],
  plannedExercises: [
    {
      exerciseId: bench,
      sets: 3,
      restSeconds: 100,
      plannedSets: [8, 9, 10].map((reps) => ({
        id: String(reps),
        weight: '50',
        reps: String(reps),
      })),
    },
  ],
};
const context: ProgramSlotContext = {
  assignmentId: 'one',
  weekIndex: 0,
  slotIndex: 0,
  date: '2026-11-30',
};
const plan: DeloadWeek = {
  assignmentId: context.assignmentId,
  weekIndex: context.weekIndex,
  sessions: [
    {
      slotIndex: context.slotIndex,
      date: context.date,
      templateId: template.id,
      changes: [
        {
          exerciseId: bench,
          baselineSets: 3,
          baselineWeight: '50',
          sets: 2,
          weight: '45',
        },
      ],
    },
  ],
};

it('reduces only the selected prescription and leaves ordinary and conflicting slots intact', () => {
  const projected = projectDeload(template, context, plan);
  expect(projected.conflict).toBe(false);
  expect(projected.template.plannedExercises?.[0]).toMatchObject({
    sets: 2,
    restSeconds: 100,
    plannedSets: [
      { id: '8', weight: '45', reps: '8' },
      { id: '9', weight: '45', reps: '9' },
    ],
  });
  expect(template.plannedExercises?.[0].sets).toBe(3);
  expect(
    deloadTargets({
      ...template,
      exerciseIds: ['assisted-pull-up'],
      plannedExercises: [
        { exerciseId: 'assisted-pull-up', sets: 3, weight: '50' },
      ],
    }),
  ).toEqual([{ exerciseId: 'assisted-pull-up', baselineSets: 3 }]);
  expect(projectDeload(template, { ...context, weekIndex: 1 }, plan)).toEqual({
    template,
    conflict: false,
  });
  expect(
    projectDeload(template, { ...context, date: '2026-12-01' }, plan),
  ).toEqual({
    template,
    conflict: true,
  });
  const changed = {
    ...template,
    plannedExercises: [{ exerciseId: bench, sets: 3 }],
  };
  expect(projectDeload(changed, context, plan)).toEqual({
    template: changed,
    conflict: true,
  });
  expect(
    deloadTargets({
      ...template,
      exerciseIds: [bench, 'treadmill-walking'],
      plannedExercises: [
        {
          exerciseId: bench,
          sets: 2,
          exerciseGroup: { id: 'group', familyId: 'family', name: 'Group' },
        },
        { exerciseId: 'treadmill-walking', sets: 3 },
      ],
    }),
  ).toEqual([]);
});

it('keeps a confirmed plan on write failure, restores an active deload, and retains actual sets locally and in backup', async () => {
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
  expect(await store.changeDeloadWeek(plan)).toBe(true);
  const removal = { ...plan, sessions: [] };
  storage.setItem.mockRejectedValueOnce(new Error('Write failed'));
  expect(await store.changeDeloadWeek(removal)).toBe(false);
  expect((await repository.load()).deloadWeeks).toEqual([plan]);

  const projected = projectDeload(
    template,
    context,
    deloadWeekFor(store.getSnapshot().data.deloadWeeks, 'one', 0),
  );
  const clock = jest
    .spyOn(Date, 'now')
    .mockReturnValue(new Date(2026, 10, 30, 12).getTime());
  try {
    store.start(projected.template, context, projected.snapshot);
    await store.waitForPendingWrites();
    const restarted = new WorkoutStore(repository);
    clock.mockReturnValue(new Date(2026, 11, 7, 12).getTime());
    await restarted.load();
    expect(restarted.getSnapshot().data.activeWorkout?.deload).toEqual(plan);
    expect(
      restarted.getSnapshot().data.activeWorkout?.exercises[0].sets,
    ).toHaveLength(2);
    expect(await restarted.changeDeloadWeek(removal)).toBe(true);
    restarted.updateWorkout(
      (active) =>
        toggleSet(updateSet(active, 0, 0, { weight: '42.5', reps: '7' }), 0, 0)
          .session,
    );
    const completed = (await restarted.finish())!;
    expect(completed.deload).toEqual(plan);
    expect(completed.exercises[0].sets[0]).toMatchObject({
      weight: '42.5',
      reps: '7',
    });

    const previous = restarted.getSnapshot().data.history;
    expect(
      await restarted.applyCloudHistory(
        previous,
        [{ ...completed, deload: undefined }],
        () => true,
      ),
    ).toBe(true);
    expect(await restarted.changeDeloadWeek(plan)).toBe(true);
    const backup = await parseLocalBackup(await createLocalBackup(storage));
    const restored = await new WorkoutRepository({
      ...storage,
      getItem: async (key) => backup.values[key] ?? null,
    }).load();
    expect(restored.deloadWeeks).toEqual([plan]);
    expect(restored.history[0].deload).toEqual(plan);
    const ordinary = projectDeload(
      template,
      { ...context, weekIndex: 1, date: '2026-12-07' },
      plan,
    );
    restarted.start(ordinary.template, {
      ...context,
      weekIndex: 1,
      date: '2026-12-07',
    });
    expect(restarted.getSnapshot().data.activeWorkout?.deload).toBeUndefined();
    expect(
      restarted.getSnapshot().data.activeWorkout?.exercises[0].sets,
    ).toHaveLength(3);
    await restarted.waitForPendingWrites();
  } finally {
    clock.mockRestore();
  }
});

it('reduces working volume without changing warm-up rows', () => {
  const original = template.plannedExercises![0];
  const warmup = { id: 'w', weight: '20', reps: '12', type: 'warmup' as const };
  const withWarmup = {
    ...template,
    plannedExercises: [
      { ...original, sets: 4, plannedSets: [warmup, ...original.plannedSets!] },
    ],
  };
  const reduced = projectDeload(withWarmup, context, plan);
  expect(reduced.conflict).toBe(false);
  expect(reduced.template.plannedExercises![0]).toMatchObject({
    sets: 3,
    plannedSets: [
      warmup,
      { weight: '45', reps: '8' },
      { weight: '45', reps: '9' },
    ],
  });
});
