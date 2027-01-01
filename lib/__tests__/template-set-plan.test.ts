import { openTemplatePlan, readTemplatePlan } from '../template-set-plan';
import { exerciseLibrary } from '../exercise-library';
import { startWorkout, toggleSet } from '../workout-engine';
import { readActiveWorkout } from '../workout-repository';
import { validateTemplateDraft } from '../workout-templates';
import { validPlannedExerciseShape } from '../planned-exercise';
const id = 'barbell-bench-press';
const rows = [
  { id: 'a', weight: '20', reps: '12', type: 'warmup' as const },
  { id: 'b', weight: '45', reps: '8', type: 'working' as const },
  { id: 'c', weight: '47.5', reps: '6', type: 'working' as const },
];
const plan = {
  exerciseId: id,
  sets: 3,
  plannedSets: rows,
  restSeconds: 105,
  warmupRestSeconds: 45,
};
const template = {
  id: 'custom',
  name: 'Test',
  exerciseIds: [id, 'seated-cable-row'],
  plannedExercises: [plan],
};
it('round trips a template and cold session without completing rows or leaking rests', () => {
  const result = validateTemplateDraft(template);
  if (!result.ok) throw Error(result.error);
  const workout = startWorkout(
    { ...result.draft, id: 'test' },
    exerciseLibrary,
    1000,
  );
  const restored = readActiveWorkout(JSON.parse(JSON.stringify(workout)));
  const [first, second] = restored.exercises;
  expect(
    first.sets.map((s) => [s.type, s.weight, s.reps, s.completedAt]),
  ).toEqual(rows.map((s) => [s.type, s.weight, s.reps, undefined]));
  expect(first.sets[0].id).not.toBe(rows[0].id);
  expect(second.plannedWarmupRestSeconds).toBeUndefined();
  expect(restored.setTypeRestSeconds).toBeUndefined();
  const warm = toggleSet(restored, 0, 0, 2000).session;
  expect(warm.restEndsAt).toBe(47000);
  expect(toggleSet(warm, 0, 1, 50000).session.restEndsAt).toBe(155000);
  expect(
    toggleSet({ ...restored, setTypeRestSeconds: { warmup: 0 } }, 0, 0, 2000)
      .startedRest,
  ).toBe(false);
});
it('rejects invalid planned types, intervals and completion data', () => {
  for (const bad of [
    { type: 'done' },
    { completedAt: 1 },
    { otherSideReps: '-1' },
  ])
    expect(
      validPlannedExerciseShape({
        ...plan,
        plannedSets: [{ ...rows[0], ...bad }, ...rows.slice(1)],
      }),
    ).toBe(false);
  for (const bad of [-1, 0.5, 3601])
    expect(validPlannedExerciseShape({ ...plan, warmupRestSeconds: bad })).toBe(
      false,
    );
});
it('preserves legacy scalar targets without inferring completion or type', () => {
  const s = startWorkout(
    {
      ...template,
      plannedExercises: [{ exerciseId: id, sets: 2, weight: '12' }],
    },
    exerciseLibrary,
  );
  expect(
    s.exercises[0].sets.map((x) => [x.weight, x.type, x.completedAt]),
  ).toEqual([
    ['12', undefined, undefined],
    ['12', undefined, undefined],
  ]);
});

it('projects only prescription fields and retains stable row ids across edits', () => {
  const session = openTemplatePlan(plan, () => 'tmp');
  const row = session.exercises[0].sets[1];
  row.entered = true;
  row.weight = '48';
  row.completedAt = 2000;
  session.setTypeRestSeconds = { working: 0 };
  expect(readTemplatePlan(session)).toEqual({
    exerciseId: id,
    sets: 3,
    plannedSets: [rows[0], { ...rows[1], weight: '48' }, rows[2]],
    restSeconds: 0,
  });
  expect(rows[1].weight).toBe('45');
  session.exercises[0].sets = [session.exercises[0].sets[0]];
  expect(readTemplatePlan(session)).toBeUndefined();
});

describe('planned drop sets', () => {
  const segments = [
    { id: 'd1', weight: '35', reps: '6' },
    { id: 'd2', weight: '25', reps: '5' },
  ];
  const drop = { ...rows[1], dropSegments: segments };
  const prescription = { ...plan, plannedSets: [rows[0], drop, rows[2]] };
  it('keeps a planned chain in the editor and cold session, without recording failure or adding sets', () => {
    const draft = validateTemplateDraft({
      ...template,
      plannedExercises: [prescription],
    });
    if (!draft.ok) throw Error(draft.error);
    const session = startWorkout(
      { ...draft.draft, id: 'test' },
      exerciseLibrary,
    );
    const restored = readActiveWorkout(JSON.parse(JSON.stringify(session)));
    const working = restored.exercises[0].sets[1];
    expect(restored.exercises[0].sets).toHaveLength(3);
    expect(working.dropSegments).toEqual(segments);
    expect(working.completedAt).toBeUndefined();
    expect(working.entered).toBeUndefined();
    expect(working.performedToFailure).toBeUndefined();
    const editor = openTemplatePlan(prescription, () =>
      Math.random().toString(),
    );
    editor.exercises[0].sets[1].performedToFailure = true;
    const reread = readTemplatePlan(editor)!.plannedSets![1];
    expect(reread).toEqual(drop);
    expect(reread.dropSegments).not.toBe(segments);
  });
  it.each([
    { ...drop, type: 'warmup' },
    { ...drop, performedToFailure: true },
    { ...drop, dropSegments: [] },
    { ...drop, dropSegments: [...segments, segments[0]] },
    { ...drop, dropSegments: [{ ...segments[0], weight: '45' }] },
    { ...drop, dropSegments: [{ ...segments[0], performedToFailure: true }] },
    {
      ...drop,
      dropSegments: Array.from({ length: 6 }, (_, i) => ({
        id: String(i),
        weight: String(30 - i),
        reps: '4',
      })),
    },
  ])('rejects malformed or recorded steps %#', (bad) => {
    expect(
      validPlannedExerciseShape({
        ...plan,
        plannedSets: [rows[0], bad, rows[2]],
      }),
    ).toBe(false);
  });
});
