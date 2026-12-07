import { defaultExerciseEquipment } from '../exercise-equipment-catalog';
import { resolveExerciseArtwork } from '../exercise-artwork';
import { findExercise } from '../exercise-library';
import { completedSetMetrics } from '../workout-metrics';

const id = 'single-leg-dumbbell-rdl';

it('keeps the single-leg dumbbell RDL as a distinct weighted hinge with two sides', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'hinge',
    measurement: 'repetitions',
    perSide: true,
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['lower-back', 'forearms'],
    equipment: ['dumbbell'],
  });
  expect(defaultExerciseEquipment(id)).toEqual(['dumbbell']);
  expect(findExercise('dumbbell-romanian-deadlift')?.perSide).not.toBe(true);
});

it('links distinct approved frames for both phases and both characters', () => {
  const frames = (['male', 'female'] as const).flatMap((character) =>
    (['start', 'finish'] as const).map((phase) =>
      resolveExerciseArtwork(id, phase, character),
    ),
  );
  expect(frames).not.toContain(null);
  expect(new Set(frames).size).toBe(4);
});

it('adds asymmetric repetitions without reinterpreting the logged weight', () => {
  expect(
    completedSetMetrics({
      weight: '24',
      reps: '8',
      otherSideReps: '6',
      done: true,
    }),
  ).toEqual({
    weight: 24,
    reps: 8,
    otherSideReps: 6,
    volume: 336,
  });
});
