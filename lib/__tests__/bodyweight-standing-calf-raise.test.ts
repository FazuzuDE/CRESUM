import { defaultExerciseEquipment } from '../exercise-equipment-catalog';
import { resolveExerciseArtwork } from '../exercise-artwork';
import { canonicalExerciseId, findExercise } from '../exercise-library';

const id = 'bodyweight-standing-calf-raise';

it('logs unweighted calf raises as repetitions on a step', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'isolation',
    measurement: 'repetitions',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    equipment: ['bodyweight', 'step-platform'],
  });
  expect(defaultExerciseEquipment(id)).toEqual(['bodyweight', 'step-platform']);
  expect(canonicalExerciseId('calf')).toBe('standing-calf-raise');
  expect(defaultExerciseEquipment('standing-calf-raise')).toContain('machine');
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
