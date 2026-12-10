import {
  compareProgramWorkingSet,
  programAssignmentId,
  projectProgramBaselines,
} from '../training-programs/baseline';
import { workoutFragmentId } from '../workout-fragment-id';
import type {
  WorkoutExercise,
  WorkoutSession,
  WorkoutSet,
} from '../workout-model';

const set = (
  weight: string,
  reps: string,
  completedAt?: number,
  details: Partial<WorkoutSet> = {},
): WorkoutSet => ({ id: weight, weight, reps, completedAt, ...details });

const exercise = (
  libraryId: string,
  ...sets: WorkoutSet[]
): WorkoutExercise => ({
  id: libraryId,
  libraryId,
  name: libraryId,
  muscle: 'Chest',
  sets,
});

function workout(
  id: string,
  startedAt: number,
  performed: WorkoutExercise,
  assignmentId = 'program-a',
): WorkoutSession {
  return {
    id,
    templateId: 'routine-a',
    name: id,
    startedAt,
    finishedAt: startedAt + 100,
    restDurationSeconds: 90,
    currentExerciseIndex: 0,
    exercises: [performed],
    programSlot: {
      assignmentId,
      weekIndex: 0,
      slotIndex: 0,
      date: '2026-12-10',
      phase: { id: 'one', name: 'Initial phase', goal: 'get_stronger' },
    },
  };
}

it('uses the earliest actual working set across phases and leaves history untouched', () => {
  const beginning = workout(
    'early',
    100,
    exercise(
      'bench',
      set('10', '20', 120, { type: 'warmup' }),
      set('50', '8', 130),
    ),
  );
  const subsequent = workout(
    'later',
    300,
    exercise('barbell-bench-press', set('65', '9', 350, { type: 'working' })),
  );
  const current = workout(
    'current',
    500,
    exercise(
      'barbell-bench-press',
      set('999', '20'),
      set('72.5', '7', 550, { type: 'working' }),
    ),
  );
  current.programSlot!.phase = {
    id: 'two',
    name: 'Next phase',
    goal: 'build_muscle',
  };
  const history = [current, subsequent, beginning];
  const before = structuredClone(history);

  const samples = projectProgramBaselines(
    history,
    programAssignmentId(current),
    current.id,
    current.startedAt,
  );
  expect(compareProgramWorkingSet(samples, current.exercises[0])).toEqual({
    initial: { weight: 50, reps: 8 },
    current: { weight: 72.5, reps: 7 },
    change: { weight: 22.5, reps: -1 },
  });
  expect(history).toEqual(before);
});

it('excludes substitutes, other assignments, deload baselines, fragments and future sessions', () => {
  const move = 'barbell-bench-press';
  const original = workout(
    'original',
    120,
    exercise(move, set('40', '8', 150)),
  );
  const deload = {
    ...workout('deload', 50, exercise(move, set('25', '8', 80))),
    deload: { assignmentId: 'program-a', weekIndex: 0, sessions: [] },
  };
  const unrelated = workout(
    'other',
    20,
    exercise(move, set('80', '8', 50)),
    'program-b',
  );
  const fragment = workout(
    workoutFragmentId('early', 'set-1'),
    10,
    exercise(move, set('22', '8', 30)),
  );
  const future = workout('future', 700, exercise(move, set('98', '8', 730)));
  const samples = projectProgramBaselines(
    [future, fragment, unrelated, deload, original],
    'program-a',
    'current',
    500,
  );
  const substitute = {
    ...exercise('dumbbell-bench-press', set('12', '8', 550)),
    alternativeTo: move,
  };
  expect(compareProgramWorkingSet(samples, substitute)).toEqual({
    initial: undefined,
    current: { weight: 12, reps: 8 },
    change: undefined,
  });
  expect(
    compareProgramWorkingSet(samples, exercise(move, set('30', '12', 540))),
  ).toEqual({
    initial: { weight: 40, reps: 8 },
    current: { weight: 30, reps: 12 },
    change: { weight: -10, reps: 4 },
  });
});

it('keeps zero and compares each side independently while ignoring warm-ups, drafts and drop sets', () => {
  const move = 'dumbbell-biceps-curl';
  const single = workout('single', 50, exercise(move, set('4', '10', 70)));
  const both = workout(
    'both',
    200,
    exercise(move, set('0', '8', 240, { otherSideReps: '9' })),
  );
  const sets = [
    set('2', '8', 510, { otherSideReps: '8', type: 'warmup' }),
    set('10', '8', 520, {
      otherSideReps: '8',
      type: 'working',
      dropSegments: [],
    }),
    set('20', '8', undefined, { otherSideReps: '8', plannedWeight: true }),
    set('5', '10', 530, { otherSideReps: '8' }),
  ];
  const samples = projectProgramBaselines(
    [single, both],
    'program-a',
    'current',
    500,
  );
  expect(compareProgramWorkingSet(samples, exercise(move, ...sets))).toEqual({
    initial: { weight: 0, reps: 8, otherSideReps: 9 },
    current: { weight: 5, reps: 10, otherSideReps: 8 },
    change: { weight: 5, reps: 2, otherSideReps: -1 },
  });
});

it('matches installed unscheduled templates, without inferring an assignment from an arbitrary ID', () => {
  const move = 'barbell-bench-press';
  const prior = {
    ...workout('prior', 100, exercise(move, set('50', '8', 150))),
    programSlot: undefined,
  };
  const assignments = new Map([[prior.templateId, 'program-a']]);
  expect(programAssignmentId(prior)).toBeUndefined();
  expect(programAssignmentId(prior, assignments)).toBe('program-a');
  const samples = projectProgramBaselines(
    [prior],
    'program-a',
    'current',
    500,
    assignments,
  );
  expect(
    compareProgramWorkingSet(samples, exercise(move, set('60', '9'))),
  ).toEqual({
    initial: { weight: 50, reps: 8 },
    current: undefined,
    change: undefined,
  });
  expect(
    compareProgramWorkingSet(samples, exercise('plank', set('0', '30', 600))),
  ).toBeUndefined();
});
