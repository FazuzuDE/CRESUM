import { findExercise } from './exercise-library';
import { gymStep } from './gym-profiles';
import { isPriorWorkout } from './set-entry';
import type { WeightUnit } from './weight-units';
import { completedSetMetrics } from './workout-metrics';
import {
  isSessionEffort,
  isSetComplete,
  type WorkoutExercise,
  type WorkoutSession,
} from './workout-model';

function workingRows(exercise: WorkoutExercise) {
  return exercise.sets.filter((row) => row.type !== 'warmup');
}

function manual(exercise: WorkoutExercise) {
  return (
    !exercise.cardio &&
    !exercise.alternativeTo &&
    (!exercise.target || 'kind' in exercise.target)
  );
}

// Evidence only. The caller must explicitly enable this particular plan.
// Do not derive reserve from session effort, or turn a missing set into a zero.
export function authoredProgressionEvidence(
  active: WorkoutSession,
  exerciseId: string,
  history: readonly WorkoutSession[],
  enabledTemplateId: string | undefined,
  unit: WeightUnit,
) {
  if (
    !enabledTemplateId ||
    enabledTemplateId !== active.templateId ||
    active.templateId === 'ad-hoc' ||
    active.finishedAt !== undefined ||
    active.programSlot ||
    active.deload ||
    !active.gym
  )
    return;
  const exercise = active.exercises.find((e) => e.id === exerciseId);
  if (!exercise || !manual(exercise)) return;
  const id = exercise.libraryId;
  const definition = findExercise(id);
  if (
    !definition ||
    definition.id !== id ||
    definition.measurement !== 'repetitions' ||
    !definition.equipment.some(
      (item) => item === 'barbell' || item === 'dumbbell',
    ) ||
    active.exercises.filter((e) => e.libraryId === id).length !== 1
  )
    return;
  const equipped = (session: WorkoutSession) =>
    definition.equipment.every((item) => session.gym?.equipment.includes(item));
  const perSide = !!definition.perSide;
  const plan = workingRows(exercise);
  if (
    !equipped(active) ||
    !plan.length ||
    plan.some((row) => (row.otherSideReps !== undefined) !== perSide)
  )
    return;

  // Choose the latest comparable context before evaluating results. Never
  // cherry-pick an older success because the latest attempt was incomplete.
  let previous: WorkoutSession | undefined;
  let tied = false;
  for (const session of history) {
    if (
      !isPriorWorkout(session, active) ||
      session.templateId !== active.templateId ||
      session.gym?.id !== active.gym.id ||
      session.deload ||
      session.programSlot ||
      !equipped(session) ||
      !session.exercises.some((e) => e.libraryId === id)
    )
      continue;
    if (!previous || session.finishedAt! > previous.finishedAt!) {
      previous = session;
      tied = false;
    } else if (session.finishedAt === previous.finishedAt) tied = true;
  }
  if (!previous || tied) return;
  const matches = previous.exercises.filter((e) => e.libraryId === id);
  if (matches.length !== 1 || !manual(matches[0])) return;
  const rows = workingRows(matches[0]);
  if (rows.length !== plan.length) return;
  const sets = [];
  for (const [index, row] of rows.entries()) {
    if (!isSetComplete(row)) {
      sets.push(null);
      continue;
    }
    const metrics = completedSetMetrics(row);
    if (
      !metrics ||
      metrics.weight <= 0 ||
      row.dropSegments ||
      (metrics.otherSideReps !== undefined) !== perSide
    )
      return;
    sets.push({
      plannedSetId: plan[index].id,
      recordedSetId: row.id,
      weightKg: row.weight,
      reps: metrics.reps,
      otherSideReps: metrics.otherSideReps,
      performedToFailure: row.performedToFailure,
    });
  }
  if (!sets.some(Boolean)) return;
  const step = gymStep(active.gym, id, unit);
  return {
    sessionId: previous.id,
    exerciseId: matches[0].id,
    sessionEffort: isSessionEffort(previous.effort)
      ? previous.effort
      : undefined,
    sets,
    unit,
    step: step === undefined || typeof step === 'number' ? step : [...step],
  };
}
