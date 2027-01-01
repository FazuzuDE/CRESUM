import type { PlannedExercise, WorkoutSuperset } from './workout-model';
import type { TemplateDraft } from './workout-templates';
import { validGroupIds } from './workout-supersets';
import { isCardioExerciseId } from './cardio-timer';
import { validPlannedSets } from './planned-exercise';

export function validTemplateGroups(
  value: unknown,
  ids: string[],
  plans?: PlannedExercise[],
): value is WorkoutSuperset[] {
  const allowed = new Set(
    ids.filter(
      (id) =>
        !isCardioExerciseId(id) &&
        !plans?.some((p) => p.exerciseId === id && p.exerciseGroup),
    ),
  );
  return (
    validGroupIds(value, allowed) &&
    value.every((g) => {
      const i = ids.indexOf(g.exerciseIds[0]);
      return g.exerciseIds.every((id, j) => ids[i + j] === id);
    })
  );
}
export function copyGroups(groups?: WorkoutSuperset[]) {
  return groups?.length
    ? {
        supersets: groups.map(
          ({ exerciseIds, memberRestSeconds, roundRestSeconds }) => ({
            exerciseIds: [...exerciseIds],
            memberRestSeconds,
            roundRestSeconds,
          }),
        ),
      }
    : {};
}
export const groupFor = (draft: TemplateDraft, id: string) =>
  draft.supersets?.find((g) => g.exerciseIds.includes(id));
export const groupSize = (draft: TemplateDraft, id: string) =>
  groupFor(draft, id)?.exerciseIds.length ?? 0;

export function roundCount(plan?: PlannedExercise) {
  return (
    plan?.plannedSets?.filter((row) => row.type !== 'warmup').length ??
    plan?.sets ??
    3
  );
}

export function resizeRounds(
  plan: PlannedExercise,
  count: number,
  makeId: () => string,
): PlannedExercise {
  const sets = plan.sets - roundCount(plan) + count;
  if (!validPlannedSets(sets) || count < 1 || sets === plan.sets) return plan;
  if (!plan.plannedSets) return { ...plan, sets };
  let left = count;
  const plannedSets = plan.plannedSets.filter(
    (row) => row.type === 'warmup' || left-- > 0,
  );
  const last = plannedSets.filter((row) => row.type !== 'warmup').at(-1);
  while (plannedSets.length < sets) plannedSets.push({ ...last, id: makeId() });
  return { ...plan, sets, plannedSets };
}

// Remove selected rows first, then insert the whole block at the original anchor.
// A deferred station keeps its boundary relative to the remaining rows.
export function arrangeGroup(
  draft: TemplateDraft,
  group: WorkoutSuperset,
  anchor = group.exerciseIds[0],
): TemplateDraft {
  const old = groupFor(draft, anchor);
  const groups = (draft.supersets ?? []).filter((g) => g !== old);
  const original = draft.exerciseIds;
  const index = original.indexOf(old?.exerciseIds[0] ?? anchor);
  if (index < 0) return draft;
  const members = group.exerciseIds;
  if (members.length < 2) return { ...draft, supersets: groups };
  const keep = (id: string) => !members.includes(id);
  const before = (at: number) => original.slice(0, at).filter(keep).length;
  const exerciseIds = original.filter(keep);
  exerciseIds.splice(before(index), 0, ...members);
  const supersets = [...groups, group];
  if (!validTemplateGroups(supersets, exerciseIds, draft.plannedExercises))
    return draft;
  return {
    ...draft,
    exerciseIds,
    supersets,
    ...(draft.slots
      ? {
          slots: draft.slots.map((slot) => ({
            ...slot,
            before:
              before(slot.before ?? original.length) +
              ((slot.before ?? original.length) > index ? members.length : 0),
          })),
        }
      : {}),
  };
}

export function withMemberChange(
  draft: TemplateDraft,
  old: string,
  id: string,
): TemplateDraft {
  if (!draft.supersets?.length || old === id) return draft;
  return {
    ...draft,
    supersets: draft.supersets.map((g) => ({
      ...g,
      exerciseIds: g.exerciseIds.map((x) => (x === old ? id : x)),
    })),
  };
}
