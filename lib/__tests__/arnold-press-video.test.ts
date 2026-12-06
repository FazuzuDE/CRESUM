import { resolveTechniqueVideo } from '../exercise-technique-video';
import { localeRegistry } from '../i18n/registry';
import { techniqueVideoLabel } from '../i18n/technique-video';
import { findExercise } from '../exercise-library';
import { resolveExerciseArtwork } from '../exercise-artwork';

jest.mock(
  '../../assets/exercise-videos/seated-dumbbell-arnold-press-male.mp4',
  () => 4101,
);
jest.mock(
  '../../assets/exercise-videos/seated-dumbbell-arnold-press-female.mp4',
  () => 4102,
);

const id = 'seated-dumbbell-arnold-press';

it('has a separate video for each profile character and no video for other cards', () => {
  expect(resolveTechniqueVideo(id, 'male')).toBe(4101);
  expect(resolveTechniqueVideo(id, 'female')).toBe(4102);
  expect(
    resolveTechniqueVideo('dumbbell-shoulder-press', 'male'),
  ).toBeUndefined();
  expect(
    resolveTechniqueVideo('dumbbell-shoulder-press', 'female'),
  ).toBeUndefined();
});

it('preserves both Start and Finish for both characters and logs weighted repetitions', () => {
  expect(findExercise(id)).toMatchObject({
    movementPattern: 'vertical-push',
    measurement: 'repetitions',
    primaryMuscles: ['front-delts', 'side-delts'],
    secondaryMuscles: ['triceps'],
    equipment: ['dumbbell', 'bench'],
  });
  const assets = (['male', 'female'] as const).flatMap((model) =>
    (['start', 'finish'] as const).map((phase) =>
      resolveExerciseArtwork(id, phase, model),
    ),
  );
  expect(assets).not.toContain(null);
  expect(new Set(assets).size).toBe(4);
});

it('translates the video control for every registered locale', () => {
  expect(Object.keys(techniqueVideoLabel).sort()).toEqual(
    Object.keys(localeRegistry).sort(),
  );
  expect(
    Object.values(techniqueVideoLabel).every(
      (value) => value.trim().length > 0,
    ),
  ).toBe(true);
});
