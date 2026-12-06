import { defaultExerciseEquipment } from '../exercise-equipment-catalog';
import { resolveExerciseArtwork } from '../exercise-artwork';
import { findExercise } from '../exercise-library';

const id = 'barbell-sumo-deadlift';

it('logs sumo deadlifts as weighted sets targeting glutes and quadriceps', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'hinge',
    measurement: 'repetitions',
    primaryMuscles: ['glutes', 'quadriceps'],
    secondaryMuscles: ['adductors', 'hamstrings', 'lower-back', 'abs'],
    equipment: ['barbell'],
  });
  expect(defaultExerciseEquipment(id)).toEqual(['barbell']);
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
