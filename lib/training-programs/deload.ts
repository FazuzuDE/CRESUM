import { findExercise } from '../exercise-library';
import { normalizePlannedWeight, validPlannedSets } from '../planned-exercise';
import type {
  PlannedExercise,
  ProgramSlotContext,
  WorkoutTemplate,
} from '../workout-model';
import { validLocalDate } from './assignment';

export type DeloadChange = {
  exerciseId: string;
  baselineSets: number;
  baselineWeight?: string;
  sets?: number;
  weight?: string;
};

export type DeloadSession = {
  slotIndex: number;
  date: string;
  templateId: string;
  changes: DeloadChange[];
};

export type DeloadWeek = {
  assignmentId: string;
  weekIndex: number;
  sessions: DeloadSession[];
};

type DeloadTarget = Pick<
  DeloadChange,
  'exerciseId' | 'baselineSets' | 'baselineWeight'
>;

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const id = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= 200;
const index = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
const weight = (value: unknown): value is string =>
  typeof value === 'string' && normalizePlannedWeight(value) === value;

export function isDeloadChange(value: unknown): value is DeloadChange {
  return (
    record(value) &&
    id(value.exerciseId) &&
    validPlannedSets(value.baselineSets) &&
    (value.baselineWeight === undefined || weight(value.baselineWeight)) &&
    (value.sets === undefined ||
      (validPlannedSets(value.sets) && value.sets < value.baselineSets)) &&
    (value.weight === undefined ||
      (weight(value.weight) &&
        weight(value.baselineWeight) &&
        Number(value.weight) < Number(value.baselineWeight))) &&
    (value.sets !== undefined || value.weight !== undefined)
  );
}

function isDeloadSession(value: unknown): value is DeloadSession {
  return (
    record(value) &&
    index(value.slotIndex) &&
    typeof value.date === 'string' &&
    validLocalDate(value.date) &&
    id(value.templateId) &&
    Array.isArray(value.changes) &&
    value.changes.length > 0 &&
    value.changes.every(isDeloadChange) &&
    new Set(value.changes.map(({ exerciseId }) => exerciseId)).size ===
      value.changes.length
  );
}

export function isDeloadWeek(value: unknown): value is DeloadWeek {
  return (
    record(value) &&
    id(value.assignmentId) &&
    index(value.weekIndex) &&
    Array.isArray(value.sessions) &&
    value.sessions.length > 0 &&
    value.sessions.every(isDeloadSession) &&
    new Set(value.sessions.map(({ slotIndex }) => slotIndex)).size ===
      value.sessions.length
  );
}

export const deloadWeekFor = (
  plans: readonly DeloadWeek[] | undefined,
  assignmentId: string,
  weekIndex: number,
) =>
  plans?.find(
    (plan) =>
      plan.assignmentId === assignmentId && plan.weekIndex === weekIndex,
  );

export function deloadTargets(template: WorkoutTemplate): DeloadTarget[] {
  return (template.plannedExercises ?? []).flatMap((item) => {
    const exercise = findExercise(item.exerciseId);
    if (
      !exercise ||
      exercise.movementPattern === 'cardio' ||
      (exercise.measurement && exercise.measurement !== 'repetitions') ||
      item.exerciseGroup ||
      template.exerciseIds.filter((id) => id === item.exerciseId).length !==
        1 ||
      !validPlannedSets(item.sets)
    )
      return [];

    const rows = item.plannedSets?.filter((row) => row.type !== 'warmup');
    const baselineSets = rows?.length ?? item.sets;
    if (!baselineSets) return [];
    const first = rows ? rows[0]?.weight : item.weight;
    const baselineWeight = normalizePlannedWeight(first ?? '');
    const uniform =
      exercise.id !== 'assisted-pull-up' &&
      exercise.id !== 'assisted-dip-machine' &&
      !exercise.equipment.includes('bodyweight') &&
      baselineWeight !== null &&
      Number(baselineWeight) > 0 &&
      (!rows ||
        rows.every(
          (row) => normalizePlannedWeight(row.weight ?? '') === baselineWeight,
        ));
    if (!uniform && baselineSets === 1) return [];
    return [
      {
        exerciseId: item.exerciseId,
        baselineSets,
        ...(uniform ? { baselineWeight } : {}),
      },
    ];
  });
}

function reducePrescription(item: PlannedExercise, change: DeloadChange) {
  let remaining = change.sets ?? item.sets;
  const plannedSets = item.plannedSets
    ?.filter((row) => row.type === 'warmup' || remaining-- > 0)
    .map((row) =>
      change.weight === undefined || row.type === 'warmup'
        ? row
        : { ...row, weight: change.weight },
    );

  return {
    ...item,
    sets: plannedSets?.length ?? change.sets ?? item.sets,
    ...(plannedSets
      ? { plannedSets }
      : change.weight === undefined
        ? {}
        : { weight: change.weight }),
  };
}

export function projectDeload(
  template: WorkoutTemplate,
  context: ProgramSlotContext,
  plan: DeloadWeek | undefined,
): { template: WorkoutTemplate; snapshot?: DeloadWeek; conflict: boolean } {
  if (
    !plan ||
    plan.assignmentId !== context.assignmentId ||
    plan.weekIndex !== context.weekIndex
  )
    return { template, conflict: false };
  const session = plan.sessions.find(
    ({ slotIndex }) => slotIndex === context.slotIndex,
  );
  if (!session) return { template, conflict: false };
  if (session.date !== context.date || session.templateId !== template.id)
    return { template, conflict: true };

  const targets = deloadTargets(template);
  const changes = session.changes.filter((change) =>
    targets.some(
      (target) =>
        target.exerciseId === change.exerciseId &&
        target.baselineSets === change.baselineSets &&
        target.baselineWeight === change.baselineWeight,
    ),
  );
  const conflict = changes.length !== session.changes.length;
  if (!changes.length) return { template, conflict };
  return {
    template: {
      ...template,
      plannedExercises: template.plannedExercises?.map((item) => {
        const change = changes.find(
          ({ exerciseId }) => exerciseId === item.exerciseId,
        );
        return change ? reducePrescription(item, change) : item;
      }),
    },
    snapshot: { ...plan, sessions: [{ ...session, changes }] },
    conflict,
  };
}
