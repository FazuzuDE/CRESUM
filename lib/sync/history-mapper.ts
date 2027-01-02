import {
  loadEvidence,
  readLoadEvidence,
  type LoadEvidence,
} from '../load-evidence';
import type {
  PlannedTarget,
  ProgramSlotContext,
  WorkoutSession,
  ExerciseGroupSnapshot,
  SetType,
  DropSetSegment,
} from '../workout-model';
import { readCompletedWorkout } from '../workout-repository';
import type { WorkoutTimeContext } from '../workout-time';

export type CloudHistoryWorkout = {
  workout_id: string;
  template_id: string;
  name: string;
  started_at_ms: number;
  finished_at_ms: number;
  start_time_context?: WorkoutTimeContext;
  finish_time_context?: WorkoutTimeContext;
  current_exercise_index: number;
  rest_duration_seconds: number;
  rest_override_seconds: number | null;
  program_slot: ProgramSlotContext | null;
  supersets?: WorkoutSession['supersets'];
  exercises: {
    exercise_index: number;
    exercise_id: string;
    library_id: string;
    name: string;
    muscle: string;
    target: PlannedTarget | null;
    exercise_group?: ExerciseGroupSnapshot;
    sets: {
      set_index: number;
      set_id: string;
      weight: string;
      reps: string;
      other_side_reps: string | null;
      completed_at_ms: number | null;
      set_type?: SetType;
      load_evidence?: LoadEvidence;
      drop_segments?: DropSetSegment[];
      performed_to_failure?: true;
    }[];
  }[];
};
const invalid = (): never => {
  throw new Error('Invalid completed history snapshot.');
};
const record = (v: unknown): Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : invalid();
const array = (v: unknown): unknown[] => (Array.isArray(v) ? v : invalid());

export function encodeHistoryWorkout(
  value: WorkoutSession,
): CloudHistoryWorkout {
  const w = readCompletedWorkout(value);
  return {
    workout_id: w.id,
    template_id: w.templateId,
    name: w.name,
    started_at_ms: w.startedAt,
    finished_at_ms: w.finishedAt!,
    ...(w.startTimeContext === undefined
      ? {}
      : { start_time_context: w.startTimeContext }),
    ...(w.finishTimeContext === undefined
      ? {}
      : { finish_time_context: w.finishTimeContext }),
    current_exercise_index: w.currentExerciseIndex,
    rest_duration_seconds: w.restDurationSeconds,
    rest_override_seconds: w.restOverrideSeconds ?? null,
    program_slot: w.programSlot ?? null,
    ...(w.supersets?.length ? { supersets: w.supersets } : {}),
    exercises: w.exercises.map((e, exercise_index) => ({
      exercise_index,
      exercise_id: e.id,
      library_id: e.libraryId,
      name: e.name,
      muscle: e.muscle,
      target: e.target ?? null,
      ...(e.exerciseGroup ? { exercise_group: { ...e.exerciseGroup } } : {}),
      sets: e.sets.map((s, set_index) => ({
        set_index,
        ...(s.loadSetup || s.csvLoadOrigin
          ? { load_evidence: loadEvidence(s) }
          : {}),
        set_id: s.id,
        weight: s.weight,
        reps: s.reps,
        other_side_reps: s.otherSideReps ?? null,
        completed_at_ms: s.completedAt ?? null,
        ...(s.type === undefined ? {} : { set_type: s.type }),
        ...(s.dropSegments === undefined
          ? {}
          : { drop_segments: s.dropSegments }),
        ...(s.performedToFailure === undefined
          ? {}
          : { performed_to_failure: s.performedToFailure }),
      })),
    })),
  };
}
export function decodeHistoryWorkout(value: unknown): WorkoutSession {
  const w = record(value);
  return readCompletedWorkout({
    id: w.workout_id,
    templateId: w.template_id,
    name: w.name,
    startedAt: w.started_at_ms,
    finishedAt: w.finished_at_ms,
    ...(w.start_time_context === undefined
      ? {}
      : { startTimeContext: w.start_time_context }),
    ...(w.finish_time_context === undefined
      ? {}
      : { finishTimeContext: w.finish_time_context }),
    currentExerciseIndex: w.current_exercise_index,
    restDurationSeconds: w.rest_duration_seconds,
    ...(w.rest_override_seconds == null
      ? {}
      : { restOverrideSeconds: w.rest_override_seconds }),
    ...(w.program_slot == null ? {} : { programSlot: w.program_slot }),
    ...(w.supersets === undefined ? {} : { supersets: w.supersets }),
    exercises: array(w.exercises).map((item, i) => {
      const e = record(item);
      if (e.exercise_index !== i) return invalid();
      return {
        id: e.exercise_id,
        libraryId: e.library_id,
        name: e.name,
        muscle: e.muscle,
        ...(e.exercise_group == null
          ? {}
          : { exerciseGroup: e.exercise_group }),
        ...(e.target == null ? {} : { target: e.target }),
        sets: array(e.sets).map((item, j) => {
          const s = record(item);
          if (s.set_index !== j) return invalid();
          const evidence =
            s.load_evidence === undefined
              ? undefined
              : typeof e.library_id === 'string' && typeof s.weight === 'string'
                ? readLoadEvidence(s.load_evidence, e.library_id, s.weight)
                : undefined;
          if (s.load_evidence !== undefined && !evidence) return invalid();
          return {
            id: s.set_id,
            ...evidence,
            weight: s.weight,
            reps: s.reps,
            ...(s.set_type == null ? {} : { type: s.set_type }),
            ...(s.drop_segments === undefined
              ? {}
              : { dropSegments: s.drop_segments }),
            ...(s.performed_to_failure === undefined
              ? {}
              : { performedToFailure: s.performed_to_failure }),
            ...(s.other_side_reps == null
              ? {}
              : { otherSideReps: s.other_side_reps }),
            ...(s.completed_at_ms == null
              ? {}
              : { completedAt: s.completed_at_ms }),
          };
        }),
      };
    }),
  });
}
