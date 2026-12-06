import { defaultExerciseEquipment } from '../exercise-equipment-catalog';
import { resolveExerciseArtwork } from '../exercise-artwork';
import { findExercise } from '../exercise-library';

const id = 'bodyweight-floor-reverse-crunch';

it('logs floor reverse crunches as repetitions targeting the abs', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'core',
    measurement: 'repetitions',
    primaryMuscles: ['abs'],
    secondaryMuscles: [],
    equipment: ['bodyweight'],
  });
  expect(defaultExerciseEquipment(id)).toEqual(['bodyweight']);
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
