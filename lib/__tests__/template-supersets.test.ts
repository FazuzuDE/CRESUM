import { exerciseLibrary } from '../workout-catalog';
import { startWorkout, removeWorkoutExercises } from '../workout-engine';
import { emptyWorkoutState, WorkoutRepository } from '../workout-repository';
import {
  createTemplateDraft,
  validateTemplateDraft,
  updateTemplate,
} from '../workout-templates';
import { nextSupersetSet } from '../workout-supersets';
import { arrangeGroup, groupSize, resizeRounds } from '../template-supersets';
import {
  compositionRows,
  moveCompositionRow,
  removeCompositionRow,
} from '../template-composition';
const ids = [
  'leg-press',
  'leg-extension',
  'lying-leg-curl',
  'machine-hack-squat',
];
const base = { name: 'test', exerciseIds: ids };
const group = {
  exerciseIds: [ids[0], ids[2], ids[1]],
  memberRestSeconds: 5,
  roundRestSeconds: 72,
};
it('round trips a triset and maps catalog IDs to session IDs for transitions and removal', async () => {
  const draft = arrangeGroup(base, group);
  expect(draft.exerciseIds).toEqual([...group.exerciseIds, ids[3]]);
  const result = validateTemplateDraft(draft);
  if (!result.ok) throw Error(result.error);
  const template = { id: 'custom', ...result.draft };
  const session = startWorkout(template, exerciseLibrary, 100);
  const members = session.exercises.slice(0, 3).map((e) => e.id);
  expect(session.supersets?.[0].exerciseIds).toEqual(members);
  let raw = '';
  const repo = new WorkoutRepository({
    getItem: async () => raw,
    setItem: async (_, v) => {
      raw = v;
    },
  });
  await repo.save({
    ...emptyWorkoutState(),
    templates: [template],
    activeWorkout: session,
  });
  const loaded = await repo.load();
  expect(
    createTemplateDraft(loaded.templates.find((t) => t.id === 'custom'))
      .supersets,
  ).toEqual([group]);
  expect(loaded.activeWorkout?.supersets).toEqual(session.supersets);
  session.exercises.slice(0, 3).forEach((e, i) => {
    e.sets[0].completedAt = 110;
    expect(nextSupersetSet(session, i, 0)).toEqual({
      exerciseIndex: (i + 1) % 3,
      restSeconds: i === 2 ? 72 : 5,
    });
  });
  expect(
    removeWorkoutExercises(session, [members[1]], false, '').active
      .supersets?.[0].exerciseIds,
  ).toEqual([members[0], members[2]]);
  expect(
    updateTemplate([template], template.id, base)[0].supersets,
  ).toBeUndefined();
});
it('keeps blocks intact, changes symbol in both directions and rejects overlapping groups', () => {
  const draft = arrangeGroup(base, { ...group, exerciseIds: ids });
  const rows = compositionRows(draft);
  const moved = moveCompositionRow(draft, {
    order: rows.map((r) => r.id),
    exerciseId: rows[1].id,
    targetIndex: 0,
  });
  expect(moved.supersets?.[0].exerciseIds).toEqual([
    ids[1],
    ids[0],
    ...ids.slice(2),
  ]);
  const less = removeCompositionRow(moved, rows[2].id);
  const pair = arrangeGroup(
    less,
    { ...group, exerciseIds: ids.slice(0, 2) },
    ids[1],
  );
  expect(pair.exerciseIds).toContain(ids[3]);
  expect([base, draft, less, pair].map((x) => groupSize(x, ids[0]))).toEqual([
    0, 4, 3, 2,
  ]);
  expect(
    validateTemplateDraft({ ...draft, supersets: [group, group] }).ok,
  ).toBe(false);
});
it('resizes working sets separately from warmups and keeps per-set edits and ids', () => {
  const p = {
    exerciseId: ids[0],
    sets: 2,
    plannedSets: [
      { id: 'w', type: 'warmup' as const },
      { id: 'a', weight: '25', reps: '7' },
    ],
  };
  const next = resizeRounds(p, 2, () => 'b');
  expect(next.plannedSets).toEqual([
    ...p.plannedSets,
    { id: 'b', weight: '25', reps: '7' },
  ]);
  expect(resizeRounds(next, 1, () => 'c')).toEqual(p);
});
