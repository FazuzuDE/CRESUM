import { readLoadEvidence } from './load-evidence';
import { isCardioExerciseId } from './cardio-timer';
import {
  canonicalCsvDecimalText,
  cresumCsvColumns,
  expandCsvDecimal,
  isCsvFormulaText,
} from './cresum-csv-format';
import { findExercise } from './exercise-library';
import { muscleLabel } from './exercise-taxonomy';
import { DEFAULT_REST_SECONDS } from './planned-exercise';
import type {
  CsvRecord,
  CsvWorkoutSet,
  WorkoutCsvPreview,
} from './workout-csv-preview';
import {
  isSetType,
  type WorkoutExercise,
  type WorkoutSession,
  type WorkoutSet,
} from './workout-model';
import { readCompletedWorkout } from './workout-repository';

type Group = {
  line: number;
  fields: string[];
  exercises: Map<
    string,
    {
      exercise: WorkoutExercise;
      sets: Map<string, WorkoutSet>;
    }
  >;
  preview: CsvWorkoutSet[];
  invalid: boolean;
  count: number;
};

const decode = (value: string, escapedApostrophes: boolean) =>
  value.startsWith("'") &&
  (isCsvFormulaText(value.slice(1)) ||
    (escapedApostrophes && value.startsWith("''")))
    ? value.slice(1)
    : value;

function utc(value: string) {
  const ms = Date.parse(value);
  return Number.isFinite(ms) && new Date(ms).toISOString() === value ? ms : NaN;
}

function readRow(group: Group, row: CsvRecord): boolean {
  const [
    snapshot,
    library,
    name,
    kind,
    setId,
    order,
    segmentId,
    segmentOrder,
    type,
    completed,
    weight,
    reps,
    otherReps,
    failure,
    observedRest,
    cardioMs,
    plannedRest,
    evidence,
  ] = row.fields.slice(9);
  if (!snapshot || !library || (evidence && kind !== 'set')) return false;
  const escapedApostrophes = row.fields.length > cresumCsvColumns.length;
  const id = decode(snapshot, escapedApostrophes);
  const libraryId = decode(library, escapedApostrophes);
  const exerciseName = decode(name, escapedApostrophes);
  let current = group.exercises.get(id);
  if (!current) {
    const catalog = findExercise(libraryId);
    current = {
      exercise: {
        id,
        libraryId,
        name: exerciseName,
        muscle: catalog ? muscleLabel(catalog.primaryMuscles[0]) : '',
        sets: [],
      },
      sets: new Map(),
    };
    group.exercises.set(id, current);
  }
  const { exercise, sets } = current;
  if (
    exercise.libraryId !== libraryId ||
    exercise.name !== exerciseName ||
    exercise.cardio
  )
    return false;

  if (kind === 'cardio') {
    const elapsedMs = Number(cardioMs);
    if (
      !isCardioExerciseId(libraryId) ||
      sets.size ||
      !/^\d+$/.test(cardioMs) ||
      !Number.isSafeInteger(elapsedMs) ||
      elapsedMs < 1 ||
      elapsedMs > 7_200_000
    )
      return false;
    exercise.cardio = {
      exerciseId: libraryId,
      elapsedMs,
      goalSeconds: Math.max(15, Math.ceil(elapsedMs / 1000)),
    };
    group.preview.push({
      line: row.line,
      exercise: exerciseName,
      type: 'normal',
      seconds: elapsedMs / 1000,
    });
    return true;
  }
  if (
    !setId ||
    !isSetType(type) ||
    !/^[1-9]\d*$/.test(order) ||
    !/^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(weight) ||
    !Number.isFinite(Number(weight)) ||
    !/^\d+$/.test(reps) ||
    Number(reps) <= 0 ||
    !Number.isSafeInteger(Number(reps)) ||
    (otherReps !== '' &&
      (!/^\d+$/.test(otherReps) ||
        Number(otherReps) <= 0 ||
        !Number.isSafeInteger(Number(otherReps)))) ||
    (failure !== '' && failure !== '1')
  )
    return false;
  const completedAt = utc(completed);
  if (!Number.isFinite(completedAt)) return false;
  const entry = {
    // Historical exports could contain exponent notation. Preserve their
    // existing bounded Number conversion, but never round plain decimal text.
    weight: canonicalCsvDecimalText(weight) ?? expandCsvDecimal(Number(weight)),
    reps,
    ...(otherReps ? { otherSideReps: otherReps } : {}),
  };
  const existing = sets.get(decode(setId, escapedApostrophes));
  if (kind === 'set') {
    if (existing || segmentId || segmentOrder || cardioMs) return false;
    const set: WorkoutSet = {
      ...entry,
      id: decode(setId, escapedApostrophes),
      type,
      completedAt,
      ...(plannedRest
        ? {
            plannedRestAfterSeconds: Number(plannedRest),
            observedRestAfterMs: observedRest
              ? Number(observedRest)
              : undefined,
          }
        : {}),
      ...(failure ? { performedToFailure: true } : {}),
    };
    if (evidence) {
      if (evidence.length > 1024) return false;
      try {
        const load = readLoadEvidence(
          JSON.parse(evidence),
          libraryId,
          entry.weight,
        );
        if (!load) return false;
        Object.assign(set, load);
      } catch {
        return false;
      }
    }
    sets.set(set.id, set);
    exercise.sets.push(set);
  } else if (kind === 'drop_segment') {
    if (
      !existing ||
      !segmentId ||
      existing.type !== type ||
      existing.completedAt !== completedAt ||
      Number(segmentOrder) !== (existing.dropSegments?.length ?? 0) + 1 ||
      failure ||
      cardioMs
    )
      return false;
    (existing.dropSegments ??= []).push({
      ...entry,
      id: decode(segmentId, escapedApostrophes),
    });
  } else return false;

  group.preview.push({
    line: row.line,
    exercise: exerciseName,
    type:
      kind === 'drop_segment'
        ? 'dropset'
        : type === 'working'
          ? 'normal'
          : type,
    order: Number(order),
    weight: Number(weight),
    weightUnit: 'kg',
    reps: Number(reps),
  });
  return true;
}

function toWorkout(group: Group, escapedApostrophes: boolean): WorkoutSession {
  const [
    id,
    title,
    start,
    startOffset,
    startZone,
    finish,
    finishOffset,
    finishZone,
    effort,
  ] = group.fields;
  const startedAt = utc(start);
  const finishedAt = utc(finish);
  const context = (offset: string, timeZone: string) =>
    offset || timeZone
      ? {
          utcOffsetMinutes:
            offset && /^-?\d+$/.test(offset) ? Number(offset) : NaN,
          timeZone: timeZone || undefined,
        }
      : undefined;
  return readCompletedWorkout({
    id: decode(id, escapedApostrophes),
    name: decode(title, escapedApostrophes),
    startedAt,
    finishedAt,
    startTimeContext: context(startOffset, startZone),
    finishTimeContext: context(finishOffset, finishZone),
    effort: effort ? Number(effort) : undefined,
    templateId: 'csv-import',
    currentExerciseIndex: 0,
    restDurationSeconds: DEFAULT_REST_SECONDS,
    exercises: [...group.exercises.values()].map(({ exercise }) => exercise),
  });
}

export function previewCresumCsv(
  rows: Iterable<CsvRecord>,
  alreadyPresent: (id: string) => boolean,
  columnCount: number,
): WorkoutCsvPreview {
  const groups = new Map<string, Group>();
  let skippedRows = 0;
  const issues: WorkoutCsvPreview['issues'] = [];
  const workouts: WorkoutCsvPreview['workouts'] = [];
  for (const row of rows) {
    const id = row.fields[0];
    if (!id) {
      skippedRows++;
      issues.push({ line: row.line, type: 'invalid' });
      continue;
    }
    const fields = row.fields.slice(0, 9);
    let group = groups.get(id);
    if (!group) {
      group = {
        line: row.line,
        fields,
        exercises: new Map(),
        preview: [],
        invalid: false,
        count: 0,
      };
      groups.set(id, group);
    }
    group.count++;
    if (
      !group.invalid &&
      (row.malformed ||
        row.fields.length !== columnCount ||
        fields.some((value, i) => value !== group.fields[i]) ||
        !readRow(group, row))
    ) {
      group.invalid = true;
      issues.push({ line: row.line, type: 'invalid' });
    }
  }
  for (const group of groups.values()) {
    if (group.invalid) {
      skippedRows += group.count;
      continue;
    }
    try {
      const session = toWorkout(group, columnCount > cresumCsvColumns.length);
      const offsetMinutes = session.startTimeContext?.utcOffsetMinutes ?? 0;
      const start = {
        wallTime: session.startedAt + offsetMinutes * 60_000,
        offsetMinutes,
      };
      workouts.push({
        line: group.line,
        title: session.name,
        start,
        durationSeconds: (session.finishedAt! - session.startedAt) / 1000,
        sets: group.preview,
        cresumSession: session,
        possibleHistoryDuplicate: alreadyPresent(session.id),
        possibleFileDuplicate: false,
      });
    } catch {
      skippedRows += group.count;
      issues.push({ line: group.line, type: 'invalid' });
    }
  }
  return { source: 'CRESUM', workouts, issues, skippedRows };
}
