import {
  confirmSlotChoice,
  slotCandidates,
  slotBoundary,
  withWorkoutSlots,
  type WorkoutSlot,
} from '../workout-slot';
import {
  startWorkout,
  finishWorkout,
  removeWorkoutExercises,
  resolveWorkoutSlot,
  toggleSet,
  workoutIsComplete,
} from '../workout-engine';
import {
  readActiveWorkout,
  readCompletedWorkout,
  WorkoutRepository,
  emptyWorkoutState,
} from '../workout-repository';
import {
  createTemplate,
  duplicateTemplate,
  validateTemplateDraft,
} from '../workout-templates';
import { finishReview } from '../finish-review';
import { exportSharedPlan } from '../workout-sharing/adapter';
import { templateDetails } from '../home-dashboard';

import { exerciseLibrary } from '../exercise-library';
import type { WorkoutSession } from '../workout-model';

const slot: WorkoutSlot = {
  id: 'second',
  sets: 3,
  intent: { movement: 'vertical-push' },
};
function setup(): WorkoutSession {
  return {
    ...startWorkout(
      { id: 'manual', name: 'Plan', exerciseIds: ['barbell-bench-press'] },
      exerciseLibrary,
      100,
    ),
    gym: {
      id: 'local',
      name: 'Gym',
      settings: {},
      equipment: [
        'barbell',
        'bench',
        'dumbbell',
        'selectorized-shoulder-press-machine',
      ],
    },
  };
}
const machine = 'machine-shoulder-press';
it('previews actual vertical presses without changing the workout, then validates one exact choice', () => {
  const s = setup(),
    before = JSON.stringify(s);
  expect(slotCandidates(s, slot, []).map((e) => e.id)).toEqual(
    expect.arrayContaining([
      'dumbbell-shoulder-press',
      machine,
      'barbell-overhead-press',
    ]),
  );
  const choice = { sessionId: s.id, slot, libraryId: machine };
  expect(confirmSlotChoice(s, [slot], choice, [])).toEqual({
    slot,
    planned: { exerciseId: machine, sets: 3 },
  });
  expect(JSON.stringify(s)).toEqual(before);
  expect(confirmSlotChoice(s, [slot], choice, [machine])).toBeUndefined();
  s.gym!.equipment = ['machine'];
  expect(confirmSlotChoice(s, [slot], choice, [])).toBeUndefined();
  s.gym!.equipment = [];
  expect(slotCandidates(s, slot, [])).toEqual([]);
});
it('matches only primary muscles and excludes already present variants', () => {
  const s = setup();
  const arms = slotCandidates(
    s,
    { ...slot, intent: { muscle: 'triceps' } },
    [],
  );
  expect(arms.some((e) => e.id === machine)).toBe(false);
  expect(
    slotCandidates(s, { ...slot, intent: { muscle: 'chest' } }, []).some(
      (e) => e.id === 'barbell-bench-press',
    ),
  ).toBe(false);
});
it('rejects cancelled, changed, duplicated, stale and finished requests', () => {
  const s = setup(),
    choice = { sessionId: s.id, slot, libraryId: machine };
  for (const pending of [
    [],
    [slot, slot],
    [{ ...slot, sets: 2 }],
    [{ ...slot, intent: { muscle: 'chest' as const } }],
  ])
    expect(confirmSlotChoice(s, pending, choice, [])).toBeUndefined();
  expect(
    confirmSlotChoice({ ...s, id: 'different' }, [slot], choice, []),
  ).toBeUndefined();
  expect(
    confirmSlotChoice({ ...s, finishedAt: 200 }, [slot], choice, []),
  ).toBeUndefined();
});

it('round trips a slot-only plan and an offline choice without rewriting the plan', async () => {
  const { template } = createTemplate([], {
    name: 'Plan',
    exerciseIds: [],
    slots: [{ ...slot, before: 0 }],
  });
  const copy = duplicateTemplate([template], template.id).template;
  expect(copy.slots?.[0].intent).not.toBe(template.slots?.[0].intent);
  expect(templateDetails(template)).toMatchObject({
    stationCount: 1,
    plannedSetCount: 3,
    availableCount: 0,
  });
  const session = startWorkout(template, exerciseLibrary, 100);
  expect(session.exercises).toEqual([]);
  expect(() => finishWorkout(session, 200)).toThrow();
  session.slotInventory = ['selectorized-shoulder-press-machine'];
  const data = new Map<string, string>();
  const repo = new WorkoutRepository({
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => {
      data.set(key, value);
    },
  });
  await repo.save({
    ...emptyWorkoutState(),
    activeWorkout: session,
    templates: [template],
  });
  const state = await repo.load();
  const reopened = state.activeWorkout!;
  const req = {
    sessionId: session.id,
    slot: reopened.pendingSlots![0],
    libraryId: machine,
  };
  const resolved = resolveWorkoutSlot(reopened, req, reopened.slotInventory);
  expect(resolved.exercises).toHaveLength(1);
  expect(resolved.exercises[0].sets).toHaveLength(3);
  expect(resolved.exercises[0].sets.map((s) => s.reps)).toEqual([
    '8',
    '8',
    '8',
  ]);
  expect(
    resolved.exercises[0].sets.some((s) => s.entered || s.completedAt),
  ).toBe(false);
  expect(resolved.pendingSlots).toBeUndefined();
  expect(resolved.slotInventory).toBeUndefined();
  expect(resolveWorkoutSlot(resolved, req)).toBe(resolved);
  await repo.save({ ...state, activeWorkout: resolved });
  const resumed = await repo.load();
  expect(resumed.templates[0]).toEqual(template);
  expect(resumed.activeWorkout?.exercises[0]).toMatchObject({
    libraryId: machine,
    plannedSlot: slot,
  });
  expect(reopened.exercises).toEqual([]);
});
it('requires the full free inventory and current exclusions at confirmation', () => {
  const s = setup();
  s.exercises = [];
  const chest: WorkoutSlot = { ...slot, intent: { muscle: 'chest' } };
  s.pendingSlots = [chest];
  const req = {
    sessionId: s.id,
    slot: chest,
    libraryId: 'barbell-bench-press',
  };
  for (const free of [[], ['bench'], ['barbell']] as const)
    expect(resolveWorkoutSlot(s, req, free)).toBe(s);
  expect(
    resolveWorkoutSlot(s, req, ['bench', 'barbell']).exercises[0]?.libraryId,
  ).toBe(req.libraryId);
  s.pendingSlots = [{ ...chest, excluded: [req.libraryId] }];
  expect(resolveWorkoutSlot(s, req)).toBe(s);
  s.pendingSlots = [chest];
  s.slotInventory = ['bench'];
  expect(resolveWorkoutSlot(s, req, ['barbell', 'bench'])).toBe(s);
});
it('keeps neighbouring intent in order, preserves existing sets and adjusts for removal', () => {
  const s = setup(),
    one = { ...slot, before: 0 },
    two = { ...slot, id: 'other', before: 0 };
  s.pendingSlots = [one, two];
  const withSecond = resolveWorkoutSlot(s, {
    slot: two,
    sessionId: s.id,
    libraryId: machine,
  });
  expect(withSecond.pendingSlots).toEqual([one]);
  const first = resolveWorkoutSlot(withSecond, {
    slot: one,
    sessionId: s.id,
    libraryId: 'dumbbell-shoulder-press',
  });
  expect(first.exercises.map((x) => x.libraryId)).toEqual([
    'dumbbell-shoulder-press',
    machine,
    'barbell-bench-press',
  ]);
  expect(first.exercises[2]).toBe(s.exercises[0]);
  s.pendingSlots = [{ ...one, before: 1 }];
  expect(
    removeWorkoutExercises(s, [s.exercises[0].id], false, 'fragment').active
      .pendingSlots?.[0].before,
  ).toBe(0);
  const group = { exerciseGroup: { id: 'g' } };
  expect(slotBoundary({ ...one, before: 1 }, [group, group, {}])).toBe(2);
});
it('retains the chosen identity in history and counts remaining plans only in finish review', () => {
  const s = setup();
  s.exercises = [];
  s.pendingSlots = [
    { ...slot, sets: 1, excluded: ['other'] },
    { ...slot, id: 'pending' },
  ];
  s.slotInventory = s.gym!.equipment;
  const resolved = resolveWorkoutSlot(s, {
    sessionId: s.id,
    slot: s.pendingSlots[0],
    libraryId: machine,
  });
  Object.assign(resolved.exercises[0].sets[0], { weight: '30', reps: '8' });
  const done = toggleSet(resolved, 0, 0, 250).session;
  expect(workoutIsComplete(done)).toBe(false);
  expect(finishReview(done)).toMatchObject({ done: 1, total: 4, percent: 25 });
  const finished = readCompletedWorkout(finishWorkout(done, 500));
  expect(finished.pendingSlots).toBeUndefined();
  expect(finished.slotInventory).toBeUndefined();
  expect(finished.exercises).toHaveLength(1);
  expect(finished.exercises[0].plannedSlot).toEqual({ ...slot, sets: 1 });
  expect(finished.exercises[0].sets[0]).toMatchObject({
    weight: '30',
    reps: '8',
    completedAt: 250,
  });
  expect(() =>
    readCompletedWorkout({ ...finished, pendingSlots: [slot] }),
  ).toThrow();
});
it('rejects duplicate IDs, ambiguous intents, invalid inventory and invalid prescriptions', () => {
  const s = setup();
  expect(
    validateTemplateDraft({ name: 'x', exerciseIds: [], slots: [slot, slot] })
      .ok,
  ).toBe(false);
  for (const fields of [
    { pendingSlots: [slot, slot] },
    { pendingSlots: [{ ...slot, sets: 0 }] },
    {
      pendingSlots: [
        { ...slot, intent: { movement: 'squat', muscle: 'chest' } },
      ],
    },
    { slotInventory: ['unknown'] },
  ])
    expect(() => readActiveWorkout({ ...s, ...fields })).toThrow();
});
it('pauses automatic advancement at the next planned choice', () => {
  const s = setup();
  s.pendingSlots = [{ ...slot, before: 1 }];
  const exercise = s.exercises[0];
  exercise.sets = exercise.sets.slice(0, 1);
  Object.assign(exercise.sets[0], { weight: '30', reps: '8' });
  s.exercises.push({
    ...setup().exercises[0],
    libraryId: 'barbell-overhead-press',
  });
  expect(toggleSet(s, 0, 0, 250).session.currentExerciseIndex).toBe(0);
});

it('renders all choices in order without splitting stations or silently omitting a slot during sharing', () => {
  const rows = [
    { exerciseGroup: { id: 'g' } },
    { exerciseGroup: { id: 'g' } },
    {},
  ];
  const slots = [
    { ...slot, before: 1 },
    { ...slot, id: 'third', before: 2 },
  ];
  expect(
    withWorkoutSlots(
      slots,
      rows,
      (i) => String(i),
      (q) => q.id,
    ),
  ).toEqual(['0', '1', 'second', 'third', '2']);
  expect(() =>
    exportSharedPlan(
      { id: 'mine', name: 'Plan', exerciseIds: ['barbell-bench-press'], slots },
      true,
    ),
  ).toThrow();
});
