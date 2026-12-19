import { exerciseLibrary } from '../exercise-library';
import { startWorkout } from '../workout-engine';
import { defaultTemplates } from '../workout-catalog';
import {
  groupMuscleResults,
  libraryMatches,
  readFavorites,
  recentExerciseIds,
} from '../library-discovery';
import { searchLocalizedExercises } from '../i18n/catalog';

it('orders finished sessions by recency, resolving aliases without losing saved variants', () => {
  const session = startWorkout(defaultTemplates[0], exerciseLibrary, 1000);
  const history = (ids: string[], finishedAt?: number) => ({
    ...session,
    finishedAt,
    exercises: ids.map((libraryId) => ({ ...session.exercises[0], libraryId })),
  });
  const ids = recentExerciseIds([
    history(['leg-press', 'pulldown'], 2000),
    history(['plank']),
    history(['lat-pulldown', 'kettlebell-goblet-squat', 'unknown'], 4000),
  ]);
  expect(ids).toEqual(['lat-pulldown', 'kettlebell-goblet-squat', 'leg-press']);
  expect(
    libraryMatches(
      searchLocalizedExercises({ equipment: 'kettlebell' }, 'en', true),
      'recent',
      ids,
      true,
      false,
    ).map((e) => e.id),
  ).toEqual(['kettlebell-goblet-squat']);
});
it('does not silently replace corrupted favorites or discard unknown future IDs', () => {
  expect(readFavorites(null)).toEqual([]);
  expect(readFavorites('["pulldown","lat-pulldown","future-id"]')).toEqual([
    'lat-pulldown',
    'future-id',
  ]);
  expect(() => readFavorites('{}')).toThrow();
  expect(() => readFavorites('["valid",1]')).toThrow();
});
it('keeps the approved chest results together and preserves assisting muscle matches', () => {
  const all = searchLocalizedExercises(
    { query: 'жим', muscle: 'chest', equipment: 'machine' },
    'ru',
  );
  const { items, primaryCount } = groupMuscleResults(
    libraryMatches(all, 'all', [], true, true),
    'chest',
  );
  expect(items.slice(0, primaryCount).map((e) => e.id)).toEqual([
    'machine-chest-press',
    'plate-loaded-incline-chest-press',
    'plate-loaded-decline-chest-press',
  ]);
  expect(
    items.slice(primaryCount).some((e) => e.id === 'assisted-dip-machine'),
  ).toBe(true);
  expect(new Set(items)).toEqual(new Set(all));
});
