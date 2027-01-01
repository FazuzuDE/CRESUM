import {
  readDropSet,
  readSetNumbers,
  readSetExtensions,
} from './workout-set-extensions';
import { isSetType } from './workout-model';
import type {
  ExerciseTarget,
  LibraryExercise,
  PlannedTarget,
  PlannedExercise,
  ExerciseGroupSnapshot,
  PlannedSet,
} from './workout-model';

export const validExerciseTarget = (
  value: unknown,
): value is ExerciseTarget => {
  if (typeof value !== 'object' || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    ['repMin', 'repMax', 'restMin', 'restMax', 'revision'].every(
      (k) =>
        typeof t[k] === 'number' && Number.isInteger(t[k]) && Number(t[k]) > 0,
    ) &&
    Number(t.repMin) <= Number(t.repMax) &&
    Number(t.restMin) <= Number(t.restMax) &&
    Number(t.restMax) <= 3600 &&
    (t.perSide === undefined || typeof t.perSide === 'boolean') &&
    typeof t.programId === 'string' &&
    t.programId.length > 0 &&
    Array.isArray(t.sourceRefs) &&
    t.sourceRefs.length > 0 &&
    t.sourceRefs.every((s) => typeof s === 'string')
  );
};
export const validPlannedTarget = (value: unknown): value is PlannedTarget => {
  if (typeof value !== 'object' || value === null) return false;
  const t = value as Record<string, unknown>;
  if (t.kind !== 'authored') return validExerciseTarget(value);
  return (
    Object.keys(t).every((k) =>
      ['kind', 'repMin', 'repMax', 'restMin', 'restMax', 'perSide'].includes(k),
    ) &&
    ['repMin', 'repMax', 'restMin', 'restMax'].every(
      (k) => typeof t[k] === 'number' && Number.isSafeInteger(t[k]),
    ) &&
    Number(t.repMin) >= 1 &&
    Number(t.repMax) <= 1000 &&
    Number(t.repMin) <= Number(t.repMax) &&
    Number(t.restMin) >= 0 &&
    Number(t.restMax) <= 3600 &&
    Number(t.restMin) <= Number(t.restMax) &&
    (t.perSide === undefined || typeof t.perSide === 'boolean')
  );
};

export const MAX_PLANNED_SETS = 20;
export const DEFAULT_REST_SECONDS = 90;

export const validRestSeconds = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= 0 &&
  value <= 3600;

export const validPlannedSets = (sets: unknown): sets is number =>
  typeof sets === 'number' &&
  Number.isInteger(sets) &&
  sets >= 1 &&
  sets <= MAX_PLANNED_SETS;

export const normalizePlannedWeight = (weight: string): string | null => {
  const normalized = weight.replace(',', '.').trim();
  if (!/^\d+(\.\d+)?$/.test(normalized) || !Number.isFinite(Number(normalized)))
    return null;
  return normalized;
};

export function validExerciseGroup(
  value: unknown,
): value is ExerciseGroupSnapshot {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    return false;
  const v = value as Record<string, unknown>;
  return (
    Object.keys(v).every((k) => ['id', 'familyId', 'name'].includes(k)) &&
    ['id', 'familyId', 'name'].every(
      (k) =>
        typeof v[k] === 'string' &&
        (v[k] as string).trim().length > 0 &&
        (v[k] as string).length <= 160,
    )
  );
}

function validPlannedDrops(row: Record<string, unknown>) {
  const parent = readSetNumbers(row);
  return (
    !!parent &&
    !!readDropSet(row.dropSegments, parent, row.type) &&
    Array.isArray(row.dropSegments) &&
    row.dropSegments.every((d) =>
      Object.keys(d).every((key) =>
        ['id', 'weight', 'reps', 'otherSideReps'].includes(key),
      ),
    )
  );
}

export function dropsMatchExercise(
  plan: PlannedExercise,
  exercise?: LibraryExercise,
) {
  return !plan.plannedSets?.some(
    (row) =>
      row.dropSegments &&
      (!exercise ||
        !!exercise.perSide !== (row.otherSideReps !== undefined) ||
        !readSetExtensions(row, exercise, false)),
  );
}

export function validPlannedSet(value: unknown): value is PlannedSet {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    return false;
  const v = value as Record<string, unknown>;
  return (
    Object.keys(v).every((k) =>
      [
        'id',
        'weight',
        'reps',
        'type',
        'otherSideReps',
        'dropSegments',
      ].includes(k),
    ) &&
    (v.dropSegments === undefined || validPlannedDrops(v)) &&
    (v.type === undefined || isSetType(v.type)) &&
    typeof v.id === 'string' &&
    v.id.trim().length > 0 &&
    v.id.length <= 160 &&
    (v.weight === undefined ||
      (typeof v.weight === 'string' &&
        normalizePlannedWeight(v.weight) !== null)) &&
    [v.reps, v.otherSideReps].every(
      (reps) =>
        reps === undefined ||
        (typeof reps === 'string' &&
          /^\d+$/.test(reps) &&
          Number.isSafeInteger(Number(reps)) &&
          Number(reps) > 0 &&
          Number(reps) <= 1000),
    )
  );
}

export const validPlannedExerciseShape = (
  value: unknown,
): value is PlannedExercise => {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.exerciseId === 'string' &&
    validPlannedSets(item.sets) &&
    (item.exerciseGroup === undefined ||
      validExerciseGroup(item.exerciseGroup)) &&
    (item.plannedSets === undefined ||
      (Array.isArray(item.plannedSets) &&
        item.plannedSets.length === item.sets &&
        item.plannedSets.every(validPlannedSet) &&
        item.plannedSets.some((row) => row.type !== 'warmup') &&
        new Set(item.plannedSets.map((s) => s.id)).size ===
          item.plannedSets.length)) &&
    (item.target === undefined || validPlannedTarget(item.target)) &&
    (item.warmupRestSeconds === undefined ||
      validRestSeconds(item.warmupRestSeconds)) &&
    (item.restSeconds === undefined || validRestSeconds(item.restSeconds)) &&
    (item.weight === undefined ||
      (typeof item.weight === 'string' &&
        normalizePlannedWeight(item.weight) !== null))
  );
};
