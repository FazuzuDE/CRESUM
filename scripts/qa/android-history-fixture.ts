import { defaultTemplates, exerciseLibrary } from '../../lib/workout-catalog';
import {
  finishWorkout,
  startWorkout,
  toggleSet,
  updateSet,
} from '../../lib/workout-engine';
import type { WorkoutState } from '../../lib/workout-model';

export function makeAndroidHistoryFixture() {
  const now = Date.UTC(2025, 0, 5);
  const template = defaultTemplates[0];
  const active = toggleSet(
    updateSet(startWorkout(template, exerciseLibrary, now - 60_000), 0, 0, {
      weight: '60',
      reps: '10',
    }),
    0,
    0,
    now - 30_000,
  ).session;
  const completed = finishWorkout(active, now);
  const history = Array.from({ length: 10_000 }, (_, index) => ({
    ...completed,
    id: 'archive-' + index,
    exercises: completed.exercises.slice(0, 2).map((exercise) => ({
      id: exercise.id,
      libraryId: exercise.libraryId,
      name: exercise.name,
      muscle: exercise.muscle,
      sets: exercise.sets.slice(0, 3),
    })),
  }));
  const empty: WorkoutState = {
    schemaVersion: 1,
    templates: [],
    activeWorkout: null,
    history: [],
  };
  return {
    active,
    completed,
    empty,
    document: { ...empty, history },
    now,
    template,
  };
}
