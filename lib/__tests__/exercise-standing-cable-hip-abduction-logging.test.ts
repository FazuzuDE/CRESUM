import { findExercise } from '../exercise-library';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
import {
  appendExercise,
  finishWorkout,
  startWorkout,
  toggleSet,
  updateSet,
} from '../workout-engine';
import { completedSetMetrics } from '../workout-metrics';
import { WorkoutRepository, type KeyValueStorage } from '../workout-repository';

function memoryStorage(): KeyValueStorage {
  const values = new Map<string, string>();
  return {
    getItem: async (key) => values.get(key) ?? null,
    setItem: async (key, value) => {
      values.set(key, value);
    },
  };
}

const start = () => startWorkout(defaultTemplates[0], exerciseLibrary, 1000);

it('records and restores standing cable hip abduction reps per side', async () => {
  const entry = findExercise('standing-cable-hip-abduction');
  expect(entry?.perSide).toBe(true);
  const added = appendExercise(start(), entry!);
  const ei = added.exercises.length - 1;
  const logged = toggleSet(
    updateSet(added, ei, 0, { weight: '20', reps: '8', otherSideReps: '6' }),
    ei,
    0,
    2000,
  ).session;
  const storage = memoryStorage();
  await new WorkoutRepository(storage).save({
    schemaVersion: 1,
    activeWorkout: logged,
    history: [],
    templates: [],
  });
  const active = (await new WorkoutRepository(storage).load()).activeWorkout!;
  await new WorkoutRepository(storage).save({
    schemaVersion: 1,
    activeWorkout: null,
    history: [finishWorkout(active, 6000)],
    templates: [],
  });
  const history = (await new WorkoutRepository(storage).load()).history[0];
  for (const workout of [active, history]) {
    const exercise = workout.exercises.find(
      (candidate) => candidate.libraryId === entry!.id,
    );
    expect(exercise?.sets[0]).toMatchObject({
      weight: '20',
      reps: '8',
      otherSideReps: '6',
    });
    expect(completedSetMetrics(exercise!.sets[0])).toEqual({
      weight: 20,
      reps: 8,
      otherSideReps: 6,
      volume: 280,
    });
  }
});
