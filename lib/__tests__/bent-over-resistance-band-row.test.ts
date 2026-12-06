import { defaultExerciseEquipment } from '../exercise-equipment-catalog';
import { resolveExerciseArtwork } from '../exercise-artwork';
import { findExercise } from '../exercise-library';

const id = 'bent-over-resistance-band-row';

it('logs band rows as repetitions with resistance-band equipment', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'horizontal-pull',
    measurement: 'repetitions',
    primaryMuscles: ['upper-back', 'lats'],
    secondaryMuscles: ['rear-delts', 'biceps', 'lower-back'],
    equipment: ['resistance-band'],
  });
  expect(defaultExerciseEquipment(id)).toEqual(['resistance-band']);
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
