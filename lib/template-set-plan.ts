import { validPlannedExerciseShape } from './planned-exercise';
import { exerciseLibrary } from './workout-catalog';
import { startWorkout, type IdFactory } from './workout-engine';
import type { PlannedExercise, WorkoutSession } from './workout-model';

// The shared controls write session-wide rest overrides. This session contains
// exactly one exercise and never enters the workout store.
export function openTemplatePlan(plan: PlannedExercise, makeId: IdFactory) {
  const session = startWorkout(
    {
      id: 'ad-hoc',
      name: '',
      exerciseIds: [plan.exerciseId],
      plannedExercises: [plan],
    },
    exerciseLibrary,
    0,
    makeId,
  );
  const exercise = session.exercises[0];
  exercise.sets.forEach((row, i) => {
    row.type ??= 'working';
    row.id = plan.plannedSets?.[i]?.id ?? row.id;
  });
  session.setTypeRestSeconds = {
    warmup: exercise.plannedWarmupRestSeconds,
    working: exercise.plannedRestSeconds,
  };
  delete exercise.plannedWarmupRestSeconds;
  delete exercise.plannedRestSeconds;
  return session;
}

export function readTemplatePlan(
  session: WorkoutSession,
): PlannedExercise | undefined {
  const [exercise] = session.exercises;
  if (!exercise || exercise.cardio || session.exercises.length !== 1) return;
  const { warmup, working } = session.setTypeRestSeconds ?? {};
  const result: PlannedExercise = {
    exerciseId: exercise.libraryId,
    ...(exercise.target ? { target: exercise.target } : {}),
    ...(warmup === undefined ? {} : { warmupRestSeconds: warmup }),
    ...(working === undefined ? {} : { restSeconds: working }),
    sets: exercise.sets.length,
    plannedSets: exercise.sets.map(
      ({ id, type, weight, reps, otherSideReps, dropSegments }) => ({
        ...(dropSegments
          ? { dropSegments: dropSegments.map((d) => ({ ...d })) }
          : {}),
        id,
        type: type ?? 'working',
        ...(weight ? { weight } : {}),
        ...(reps ? { reps } : {}),
        ...(otherSideReps ? { otherSideReps } : {}),
      }),
    ),
  };
  return validPlannedExerciseShape(result) ? result : undefined;
}
