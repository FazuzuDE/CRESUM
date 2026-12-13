import { cardioElapsed } from './cardio-timer';
import { completedSetTimestamp } from './workout-metrics';
import type { WorkoutSession } from './workout-model';
import { readSetNumbers } from './workout-set-extensions';

const columns = [
  'workout_id',
  'workout_name',
  'started_at_utc',
  'start_utc_offset_minutes',
  'start_time_zone',
  'finished_at_utc',
  'finish_utc_offset_minutes',
  'finish_time_zone',
  'workout_effort',
  'exercise_snapshot_id',
  'exercise_library_id',
  'exercise_name',
  'row_type',
  'set_id',
  'set_number',
  'drop_segment_id',
  'drop_segment_number',
  'set_type',
  'completed_at_utc',
  'weight_kg',
  'reps',
  'other_side_reps',
  'performed_to_failure',
  'observed_rest_after_ms',
  'cardio_duration_ms',
];

type Cell = string | number | undefined;

function csvRow(values: readonly Cell[]): string {
  return values
    .map((value) => {
      if (value === undefined) return '';
      if (typeof value === 'number') return String(value);
      // Quoting keeps cell boundaries intact. A leading apostrophe also
      // prevents spreadsheets from treating user-authored text as a formula.
      const text =
        /^[\t\r\n]/.test(value) || /^\s*[=+\-@＝＋－＠]/u.test(value)
          ? "'" + value
          : value;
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
  const rows = [columns.join(',')];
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
            numbers?.weight,
            numbers?.reps,
            numbers?.otherSideReps,
            set.performedToFailure ? 1 : undefined,
            set.observedRestAfterMs,
            undefined,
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
              values?.weight,
              values?.reps,
              values?.otherSideReps,
              undefined,
              undefined,
              undefined,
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
          ]),
        );
      }
    }
  }
  return '\uFEFF' + rows.join('\r\n') + '\r\n';
}
