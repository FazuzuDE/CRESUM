import { cardioElapsed, type CardioTimer } from './cardio-timer';
import { findExercise } from './exercise-library';
import type { WorkoutSession } from './workout-model';
import { completedSetMetrics, completedSetTimestamp } from './workout-metrics';

// The caller provides completed workouts in the selected progress period.
export function projectActivityBreakdown(
  workouts: readonly WorkoutSession[],
  programTimers: ReadonlyMap<string, CardioTimer> = new Map(),
) {
  const result = {
    strengthSets: 0,
    strengthVolume: 0,
    cardioMs: 0,
    unclassifiedSets: 0,
  };
  const countedWorkouts = new Set<string>();
  for (const workout of workouts) {
    const finishedAt = workout.finishedAt;
    if (finishedAt === undefined || countedWorkouts.has(workout.id)) continue;
    countedWorkouts.add(workout.id);
    const countedSets = new Map<string, Set<string>>();
    const embeddedCardioIds = new Set<string>();
    const countedCardio = new Set<string>();
    for (const exercise of workout.exercises) {
      if (exercise.cardio) {
        if (countedCardio.has(exercise.id)) continue;
        countedCardio.add(exercise.id);
        const elapsed = cardioElapsed(exercise.cardio, finishedAt);
        if (elapsed > 0) {
          embeddedCardioIds.add(exercise.cardio.exerciseId);
          result.cardioMs += elapsed;
        }
        continue;
      }

      const definition = findExercise(exercise.libraryId);
      const isStrength =
        definition !== undefined &&
        definition.movementPattern !== 'cardio' &&
        (definition.measurement === undefined ||
          definition.measurement === 'repetitions');
      const setIds = countedSets.get(exercise.id) ?? new Set<string>();
      countedSets.set(exercise.id, setIds);
      for (const set of exercise.sets) {
        if (
          setIds.has(set.id) ||
          completedSetTimestamp(set, finishedAt) === undefined
        )
          continue;
        setIds.add(set.id);
        if (!isStrength) {
          result.unclassifiedSets++;
          continue;
        }
        const metrics = completedSetMetrics(set);
        if (!metrics) continue;
        result.strengthSets++;
        const volume = result.strengthVolume + metrics.volume;
        if (Number.isFinite(volume)) result.strengthVolume = volume;
      }
    }

    // Scheduled cardio also has a legacy sidecar. Prefer an actual embedded
    // recording of the same activity if both sources exist for this workout.
    const sidecar = programTimers.get(workout.id);
    if (sidecar && !embeddedCardioIds.has(sidecar.exerciseId))
      result.cardioMs += cardioElapsed(sidecar, finishedAt);
  }
  return result;
}
