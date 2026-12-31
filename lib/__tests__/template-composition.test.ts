import {
  cardioExerciseIds,
  exerciseLibrary,
  isManualWorkoutExercise,
} from '../exercise-library';
import { isCardioExerciseId } from '../cardio-timer';
import { startWorkout } from '../workout-engine';
import { templateDetails } from '../home-dashboard';
import {
  compositionRows,
  moveCompositionRow,
  removeCompositionRow,
} from '../template-composition';
import {
  type TemplateDraft,
  validateTemplateDraft,
} from '../workout-templates';
const group = { id: 'g', name: 'Group', familyId: 'grip' };
const draft: TemplateDraft = {
  name: 'Legs',
  exerciseIds: ['a', 'b', 'c', 'd'],
  plannedExercises: [
    { exerciseId: 'b', sets: 2, exerciseGroup: group },
    { exerciseId: 'c', sets: 3, exerciseGroup: group },
    { exerciseId: 'a', sets: 4, restSeconds: 105 },
  ],
  slots: ['x', 'y'].map((id) => ({
    id,
    before: 2,
    sets: 3,
    intent: { movement: 'vertical-push' },
  })),
};
const ids = (d: TemplateDraft) => compositionRows(d).map((r) => r.id);
const move = (d: TemplateDraft, from: number, to: number) =>
  moveCompositionRow(d, {
    order: ids(d),
    exerciseId: ids(d)[from],
    targetIndex: to,
  });
it('keeps groups intact and reanchors two gym choices around the moved group', () => {
  const copy = JSON.stringify(draft);
  const rows = compositionRows(draft);
  expect(rows.map((r) => r.sets)).toEqual([4, 5, 3, 3, 3]);
  const next = move(draft, 1, 3);
  expect(next.exerciseIds).toEqual(['a', 'b', 'c', 'd']);
  expect(next.slots?.map((s) => s.before)).toEqual([1, 1]);
  expect(move(next, 3, 0).exerciseIds).toEqual(['b', 'c', 'a', 'd']);
  expect(move(next, 2, 1).slots?.map((s) => s.id)).toEqual(['y', 'x']);
  expect(move(draft, 4, 0).slots?.map((s) => s.before)).toEqual([4, 4]);
  expect(removeCompositionRow(draft, rows[1].id)).toMatchObject({
    exerciseIds: ['a', 'd'],
    plannedExercises: [draft.plannedExercises![2]],
    slots: [{ before: 1 }, { before: 1 }],
  });
  expect(
    removeCompositionRow(draft, rows[2].id).slots?.map((s) => s.id),
  ).toEqual(['y']);
  expect(JSON.stringify(draft)).toBe(copy);
});
it('rejects invalid or stale drops and retains the template plans and cover on save', () => {
  const original: TemplateDraft = {
    name: 'Legs',
    coverId: '05',
    exerciseIds: ['barbell-bench-press', 'seated-cable-row'],
    plannedExercises: [
      {
        exerciseId: 'barbell-bench-press',
        sets: 1,
        warmupRestSeconds: 40,
        plannedSets: [{ id: 'one', weight: '40', reps: '12', type: 'working' }],
      },
    ],
  };
  const next = move(original, 0, 1);
  expect(validateTemplateDraft(next)).toMatchObject({
    ok: true,
    draft: { ...original, exerciseIds: [...original.exerciseIds].reverse() },
  });
  for (const target of [-1, 0, 2, 0.5, NaN])
    expect(move(original, 0, target)).toBe(original);
  expect(
    moveCompositionRow(next, {
      order: ids(original),
      exerciseId: ids(original)[0],
      targetIndex: 0,
    }),
  ).toBe(next);
});

it('provides a manual or timer route for every catalog entry', () => {
  expect(
    exerciseLibrary
      .filter(
        (item) =>
          !isManualWorkoutExercise(item) && !isCardioExerciseId(item.id),
      )
      .map((item) => item.id),
  ).toEqual([]);
});
it.each(Object.values(cardioExerciseIds))(
  'keeps %s as a timer from a saved plan through launch',
  (id) => {
    const template = {
      id: 'mixed',
      name: 'Mixed',
      exerciseIds: ['cable-chest-fly', id],
    };
    expect(validateTemplateDraft(template).ok).toBe(true);
    expect(compositionRows(template).map((row) => row.sets)).toEqual([3, 0]);
    expect(templateDetails(template).plannedSetCount).toBe(3);
    const started = startWorkout(template, exerciseLibrary);
    expect(started.exercises[1]).toMatchObject({
      libraryId: id,
      sets: [],
      cardio: { exerciseId: id, elapsedMs: 0 },
    });
  },
);
