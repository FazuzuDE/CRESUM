import type { AssetModel } from './exercise-variant-model';

type CharacterVideos = Partial<Record<AssetModel, number>>;

/** Reviewed offline clips per exercise and character. Never substitute another character. */
const techniqueVideos: ReadonlyMap<string, CharacterVideos> = new Map([
  [
    'seated-dumbbell-arnold-press',
    {
      male: require('@/assets/exercise-videos/seated-dumbbell-arnold-press-male.mp4') as number,
      female:
        require('@/assets/exercise-videos/seated-dumbbell-arnold-press-female.mp4') as number,
    },
  ],
]);

export function resolveTechniqueVideo(
  exerciseId: string,
  model: AssetModel,
): number | undefined {
  return techniqueVideos.get(exerciseId)?.[model];
}
