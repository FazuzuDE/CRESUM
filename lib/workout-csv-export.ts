import { loadEvidence } from './load-evidence';
import { cardioElapsed } from './cardio-timer';
import { completedSetTimestamp } from './workout-metrics';
import type { WorkoutSession } from './workout-model';
import { readSetNumbers } from './workout-set-extensions';

import {
  canonicalCsvDecimalText,
  cresumCsvColumns,
  cresumCsvRestColumn,
  cresumCsvLoadColumn,
  isCsvFormulaText,
} from './cresum-csv-format';

type DecimalCell = { decimal: string };
type Cell = string | number | DecimalCell | undefined;

function exactWeightCell(raw: string): DecimalCell | undefined {
  const decimal = canonicalCsvDecimalText(raw);
  return decimal === undefined ? undefined : { decimal };
}

function csvRow(values: readonly Cell[]): string {
  return values
    .map((value) => {
      if (value === undefined) return '';
      if (typeof value === 'number') return String(value);
      if (typeof value === 'object') return value.decimal;
      // Quoting keeps cell boundaries intact. A leading apostrophe also
      // prevents spreadsheets from treating user-authored text as a formula.
      const text =
        isCsvFormulaText(value) || value.startsWith("'") ? "'" + value : value;
      return '"' + text.replaceAll('"', '""') + '"';
    })
    .join(',');
}

function iso(timestamp: number): string | undefined {
  const date = new Date(timestamp);
  return Number.isFinite(date.getTime()) ? date.toISOString() : undefined;
}

export function exportWorkoutHistoryCsv(
  history: readonly WorkoutSession[],
): string {
  const withEvidence = history.some(
    (workout) =>
      workout.finishedAt !== undefined &&
      workout.exercises.some((e) =>
        e.sets.some(
          (s) =>
            s.completedAt !== undefined && (s.loadSetup || s.csvLoadOrigin),
        ),
      ),
  );
  const rows = [
    [
      ...cresumCsvColumns,
      cresumCsvRestColumn,
      ...(withEvidence ? [cresumCsvLoadColumn] : []),
    ].join(','),
  ];
  for (const workout of history) {
    const { finishedAt, startTimeContext, finishTimeContext } = workout;
    if (finishedAt === undefined) continue;
    const workoutFields = [
      workout.id,
      workout.name,
      iso(workout.startedAt),
      startTimeContext?.utcOffsetMinutes,
      startTimeContext?.timeZone,
      iso(finishedAt),
      finishTimeContext?.utcOffsetMinutes,
      finishTimeContext?.timeZone,
      workout.effort,
    ];

    for (const exercise of workout.exercises) {
      const exerciseFields = [
        ...workoutFields,
        exercise.id,
        exercise.libraryId,
        exercise.name,
      ];
      exercise.sets.forEach((set, index) => {
        const completedAt = completedSetTimestamp(set, finishedAt);
        if (completedAt === undefined) return;
        const numbers = readSetNumbers(set);
        const type = set.type ?? 'working';
        const completed = iso(completedAt);
        rows.push(
          csvRow([
            ...exerciseFields,
            'set',
            set.id,
            index + 1,
            undefined,
            undefined,
            type,
            completed,
            numbers ? exactWeightCell(set.weight) : undefined,
            numbers?.reps,
            numbers?.otherSideReps,
            set.performedToFailure ? 1 : undefined,
            set.observedRestAfterMs,
            undefined,
            set.plannedRestAfterSeconds,
            ...(withEvidence ? [JSON.stringify(loadEvidence(set))] : []),
          ]),
        );
        set.dropSegments?.forEach((segment, segmentIndex) => {
          const values = readSetNumbers(segment);
          rows.push(
            csvRow([
              ...exerciseFields,
              'drop_segment',
              set.id,
              index + 1,
              segment.id,
              segmentIndex + 1,
              type,
              completed,
              values ? exactWeightCell(segment.weight) : undefined,
              values?.reps,
              values?.otherSideReps,
              undefined,
              undefined,
              undefined,
              undefined,
              ...(withEvidence ? [undefined] : []),
            ]),
          );
        });
      });
      const elapsed =
        exercise.cardio && cardioElapsed(exercise.cardio, finishedAt);
      if (elapsed) {
        rows.push(
          csvRow([
            ...exerciseFields,
            'cardio',
            ...Array<Cell>(11).fill(undefined),
            elapsed,
            undefined,
            ...(withEvidence ? [undefined] : []),
          ]),
        );
      }
    }
  }
  return '\uFEFF' + rows.join('\r\n') + '\r\n';
}
