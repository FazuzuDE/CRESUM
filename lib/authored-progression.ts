import { changePart, loadPart, sameLoad } from './equipment-load';
import { findExercise } from './exercise-library';
import { gymSetting, gymStep } from './gym-profiles';
import { calculatePlateLoad, type PlateSetup } from './plate-calculator';
import { adjacentLevel, type WeightStep } from './plate-chain';
import { displayWeight, storedWeight } from './weight-units';
import {
  adjustEntry,
  entryIsValid,
  isPriorWorkout,
  type SetValues,
} from './set-entry';
import type { WeightUnit } from './weight-units';
import { completedSetMetrics } from './workout-metrics';
import {
  isSessionEffort,
  isSetComplete,
  type WorkoutExercise,
  type WorkoutSession,
} from './workout-model';

function machine(item: string) {
  return item === 'machine' || item === 'cable' || item.endsWith('-machine');
}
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
    id.startsWith('assisted-') ||
    definition.equipment.includes('bodyweight') ||
    !definition.equipment.some(
      (item) => item === 'barbell' || item === 'dumbbell' || machine(item),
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
  if (
    !previous ||
    tied ||
    gymSetting(previous.gym, id) !== gymSetting(active.gym, id)
  )
    return;
  const matches = previous.exercises.filter((e) => e.libraryId === id);
  if (matches.length !== 1 || !manual(matches[0])) return;
  if (
    matches[0].target?.repMin !== exercise.target?.repMin ||
    matches[0].target?.repMax !== exercise.target?.repMax ||
    !!matches[0].target?.perSide !== !!exercise.target?.perSide
  )
    return;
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
      ...(row.loadSetup ? { loadSetup: row.loadSetup } : {}),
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

// Only suggest one available increment when every work set reached the ceiling.
// Session effort is a veto, never an estimate of reps in reserve.
export function progressionOffer(
  session: WorkoutSession,
  history: readonly WorkoutSession[],
  enabledTemplateId: string | undefined,
  index: number,
  value: SetValues,
  unit: WeightUnit,
  step: WeightStep,
  configured: boolean,
  plates?: PlateSetup,
) {
  const exercise = session.exercises[session.currentExerciseIndex];
  const row = exercise?.sets[index];
  if (
    !enabledTemplateId ||
    !row ||
    row.type === 'warmup' ||
    row.entered ||
    isSetComplete(row) ||
    exercise.exerciseGroup ||
    row.dropSegments ||
    row.otherSideReps !== undefined ||
    !entryIsValid(value, exercise.libraryId)
  )
    return;
  const equipment = findExercise(exercise.libraryId)?.equipment;
  if (!configured && equipment?.some(machine)) return;
  const evidence = authoredProgressionEvidence(
    session,
    exercise.id,
    history,
    enabledTemplateId,
    unit,
  );
  if (
    !evidence ||
    (evidence.sessionEffort !== undefined && evidence.sessionEffort >= 9)
  )
    return;
  const min = exercise.target?.repMin ?? 8;
  const max = exercise.target?.repMax ?? 12;
  if (Number(value.reps) < min || Number(value.reps) > max) return;
  const results = [];
  for (const set of evidence.sets) {
    if (
      !set ||
      !sameLoad(set.loadSetup, value.loadSetup) ||
      value.loadSetup?.kind === 'split' ||
      set.performedToFailure ||
      set.reps < max ||
      Number(set.weightKg) !== Number(value.weight)
    )
      return;
    results.push(set);
  }
  const part = loadPart(value);
  const base = displayWeight(part, unit);
  if (Number(storedWeight(base, unit)) !== Number(part)) return;
  if (
    typeof step !== 'number' &&
    !step.some((level) => level / 100 === Number(base))
  )
    return;
  const next =
    typeof step === 'number'
      ? adjustEntry(base, 1, step, 0)
      : adjacentLevel(step, base, 1);
  const weight = changePart(value, storedWeight(next, unit))?.weight;
  if (!weight) return;
  if (
    Number(next) <= Number(base) ||
    !entryIsValid({ ...value, weight }, exercise.libraryId)
  )
    return;
  if (plates) {
    const setup =
      value.loadSetup?.kind === 'bar'
        ? { ...plates, bar: displayWeight(value.loadSetup.bar, unit) }
        : plates;
    const load = calculatePlateLoad(displayWeight(weight, unit), setup, unit);
    if (load?.kind !== 'load' || !load.exact) return;
  }
  return {
    weight,
    min,
    max,
    results,
    increment: String(Number((Number(next) - Number(base)).toFixed(8))),
  };
}
