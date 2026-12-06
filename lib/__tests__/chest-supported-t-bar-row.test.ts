import { defaultExerciseEquipment } from '../exercise-equipment-catalog';
import { resolveExerciseArtwork } from '../exercise-artwork';
import { findExercise } from '../exercise-library';

const id = 'chest-supported-t-bar-row';
const gear = 'chest-supported-t-bar-row-machine';

it('keeps the plate-loaded row distinct from cable and dumbbell variants', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'horizontal-pull',
    measurement: 'repetitions',
    primaryMuscles: ['upper-back', 'lats'],
    secondaryMuscles: ['rear-delts', 'biceps'],
  });
  expect(defaultExerciseEquipment(id)).toEqual([gear]);
  expect(defaultExerciseEquipment('seated-cable-row')).not.toContain(gear);
  expect(
    defaultExerciseEquipment('chest-supported-dumbbell-row'),
  ).not.toContain(gear);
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
