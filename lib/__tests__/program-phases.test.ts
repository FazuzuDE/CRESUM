import { exerciseLibrary } from '../exercise-library';
import {
  createLocalBackup,
  parseLocalBackup,
  restoreLocalBackup,
} from '../local-backup';
import {
  decodeHistoryWorkout,
  encodeHistoryWorkout,
} from '../sync/history-mapper';
import { makeAssignment } from '../training-programs/assignment';
import { projectDeload } from '../training-programs/deload';
import type {
  ProgramDefinition,
  ProgramPhase,
} from '../training-programs/model';
import { ProgramRepository } from '../training-programs/repository';
import {
  projectProgramWeek,
  templateForProgramSlot,
} from '../training-programs/schedule';
import { selectProgram } from '../training-programs/selectors';
import {
  finishWorkout,
  startWorkout,
  toggleSet,
  updateSet,
} from '../workout-engine';
import { emptyWorkoutState, WorkoutRepository } from '../workout-repository';

const startDate = '2026-12-29';
const program = selectProgram('get_stronger', 'beginner')!;
const first: ProgramPhase = {
  id: 'build',
  name: 'Build',
  goal: 'build_muscle',
  instructions: 'Keep two reps in reserve.',
  startWeekIndex: 0,
  weekCount: 1,
  targets: [
    { dayKey: 'A', exerciseId: 'goblet-squat', sets: 4, repMin: 8, repMax: 12 },
  ],
};
const second: ProgramPhase = {
  id: 'practice',
  name: 'Practice',
  goal: 'get_stronger',
  startWeekIndex: 1,
  weekCount: 1,
  targets: [
    { dayKey: 'A', exerciseId: 'goblet-squat', sets: 3, repMin: 4, repMax: 6 },
  ],
};
const assign = (phases?: ProgramPhase[]) =>
  makeAssignment(
    { ...program, ...(phases && { phases }) },
    'phase-test',
    startDate,
  );

function storage() {
  const values = new Map<string, string>();
  return {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: async (key: string) => {
      values.delete(key);
    },
  };
}

it.each([
  ['overlapping weeks', [first, { ...second, startWeekIndex: 0 }]],
  ['duplicate IDs', [first, { ...second, id: first.id }]],
  [
    'unknown day',
    [{ ...first, targets: [{ ...first.targets[0], dayKey: 'missing' }] }],
  ],
  [
    'repeated exercise target',
    [{ ...first, targets: [...first.targets, ...first.targets] }],
  ],
  [
    'backwards rep range',
    [{ ...first, targets: [{ ...first.targets[0], repMin: 13 }] }],
  ],
  ['empty duration', [{ ...first, weekCount: 0 }]],
] satisfies [string, ProgramPhase[]][])('rejects %s', (_, phases) => {
  expect(() => assign(phases)).toThrow('Program proposal is unavailable');
});

it('projects exact day targets across phases and applies deload after the phase', () => {
  const assignment = assign([second, first]);
  const base = assign();
  const week = projectProgramWeek(assignment, [], startDate);
  const slot = week.slots[0];
  const planned = (date: string, index = 0) => {
    const projection = projectProgramWeek(assignment, [], date);
    return templateForProgramSlot(
      assignment,
      assignment.templates,
      projection.slots[index],
    );
  };
  expect(week.phase).toEqual({
    id: first.id,
    name: first.name,
    goal: first.goal,
    instructions: first.instructions,
  });
  expect(assignment.templates).toEqual(base.templates);
  expect(planned(startDate).plannedExercises?.[0]).toMatchObject({
    sets: 4,
    target: {
      repMin: 8,
      repMax: 12,
      restMin: 120,
      sourceRefs: expect.any(Array),
    },
  });
  expect(planned(startDate, 1)).toEqual(base.templates[1]);
  expect(planned('2027-01-05', 1).plannedExercises?.[0]).toMatchObject({
    sets: 3,
    target: { repMin: 4, repMax: 6 },
  });
  expect(planned('2027-01-12')).toEqual(base.templates[0]);
  expect(
    projectProgramWeek(assignment, [], '2027-01-12').phase,
  ).toBeUndefined();

  const deload = projectDeload(planned(startDate), slot.context, {
    assignmentId: assignment.id,
    weekIndex: 0,
    sessions: [
      {
        date: slot.date,
        slotIndex: 0,
        templateId: slot.templateId,
        changes: [{ exerciseId: 'goblet-squat', baselineSets: 4, sets: 2 }],
      },
    ],
  });
  expect(deload.conflict).toBe(false);
  expect(deload.template.plannedExercises?.[0]).toMatchObject({
    sets: 2,
    target: { repMin: 8, repMax: 12 },
  });
  expect(deload.snapshot?.sessions[0].changes[0].baselineSets).toBe(4);
});

it('preserves active and completed phase snapshots through edits, relaunch, backup and cloud history mapping', async () => {
  const assignment = assign([first, second]);
  const store = storage();
  const workouts = new WorkoutRepository(store);
  const programs = new ProgramRepository(store);
  const slot = projectProgramWeek(assignment, [], startDate).slots[0];
  const template = templateForProgramSlot(
    assignment,
    assignment.templates,
    slot,
  );
  const session = startWorkout(
    template,
    exerciseLibrary,
    1000,
    undefined,
    slot.context,
  );
  const completed = finishWorkout(
    toggleSet(
      updateSet(session, 0, 0, { weight: '25', reps: '10' }),
      0,
      0,
      2000,
    ).session,
    3000,
  );
  const active = { ...session, id: 'active' };
  await workouts.save({
    ...emptyWorkoutState(),
    templates: assignment.templates,
    activeWorkout: active,
    history: [completed],
  });
  await programs.save({ version: 1, assignment, pending: null });
  expect((await new ProgramRepository(store).load()).assignment).toEqual(
    assignment,
  );

  const revised = assign([
    {
      ...first,
      name: 'Revised',
      instructions: 'Revised notes',
      targets: [{ ...first.targets[0], sets: 5 }],
    },
    second,
  ]);
  await programs.save({ version: 1, assignment: revised, pending: null });
  const reloaded = (await new ProgramRepository(store).load()).assignment!;
  const saved = await new WorkoutRepository(store).load();
  const projected = projectProgramWeek(reloaded, saved.history, startDate);
  expect(projected.slots[0].completedWorkoutIds).toEqual([completed.id]);
  expect(projected.phase?.name).toBe('Revised');
  expect(
    templateForProgramSlot(reloaded, saved.templates, projected.slots[0])
      .plannedExercises?.[0].sets,
  ).toBe(5);
  expect(saved.activeWorkout?.programSlot?.phase).toEqual(slot.context.phase);
  expect(saved.history[0].programSlot?.phase).toEqual(slot.context.phase);
  expect(saved.history[0].exercises[0]).toMatchObject({
    target: { repMin: 8, repMax: 12 },
    sets: { length: 4 },
  });

  await workouts.save({ ...saved, activeWorkout: null });
  const restored = storage();
  await restoreLocalBackup(
    restored,
    await parseLocalBackup(await createLocalBackup(store)),
  );
  expect(
    (await new ProgramRepository(restored).load()).assignment?.program.phases,
  ).toEqual(revised.program.phases);
  const archive = (await new WorkoutRepository(restored).load()).history[0];
  expect(archive.programSlot?.phase).toEqual(slot.context.phase);
  expect(
    decodeHistoryWorkout(encodeHistoryWorkout(archive)).programSlot?.phase,
  ).toEqual(slot.context.phase);
});

it('accepts a legacy assignment without phases and applies a first-session cap after overrides', async () => {
  const starter: ProgramDefinition = selectProgram(
    'general_fitness',
    'beginner',
  )!;
  const phase = {
    ...first,
    targets: [
      {
        ...first.targets[0],
        dayKey: starter.days[0].key,
        exerciseId: starter.days[0].movements[0].exerciseId,
      },
    ],
  };
  const a = makeAssignment(
    { ...starter, phases: [phase] },
    'phase-reduced',
    startDate,
    true,
  );
  const slot = projectProgramWeek(a, [], startDate).slots[0];
  expect(
    templateForProgramSlot(a, a.templates, slot).plannedExercises?.[0],
  ).toMatchObject({
    sets: starter.firstSessionSetCap,
    target: { repMin: 8, repMax: 12 },
  });
  const legacy = assign();
  const repo = new ProgramRepository(storage());
  await repo.save({ version: 1, assignment: legacy, pending: null });
  expect((await repo.load()).assignment).toEqual(legacy);
  expect(
    projectProgramWeek(legacy, [], startDate).slots[0].context.phase,
  ).toBeUndefined();
});
