import {
  compatibleExerciseEquipment,
  illustratedExerciseEquipment,
} from '../exercise-equipment-catalog';
import type { ExerciseMuscleId } from '../exercise-muscle-roles';
import {
  canonicalExerciseId,
  exerciseLibrary,
  filterExercises,
  findExercise,
  type ExerciseFilters,
} from '../exercise-library';
import type { LibraryExercise, WorkoutExercise } from '../workout-model';
import { muscleTaxonomy, muscleLabel } from '../exercise-taxonomy';
import { catalogs, type MessageCatalog } from './messages';
import type { AppLocale } from './registry';
import { exerciseSearchScore, prepareExerciseQuery } from './search/engine';
export function catalogLabel(
  locale: AppLocale,
  kind: 'exercise' | 'muscle' | 'equipment' | 'program' | 'template',
  id: string,
  fallback: string,
): string {
  const canonical = kind === 'exercise' ? canonicalExerciseId(id) : id;
  if (!canonical) return fallback;
  const value = (catalogs[locale] as MessageCatalog)[
    `catalog.${kind}.${canonical}`
  ];
  return typeof value === 'string' ? value : fallback;
}

export function exerciseMuscleLabel(locale: AppLocale, id: ExerciseMuscleId) {
  return catalogLabel(locale, 'muscle', id, muscleLabel(id));
}

export function workoutExerciseLabel(
  locale: AppLocale,
  exercise: Pick<WorkoutExercise, 'libraryId' | 'name'>,
): string {
  const canonical = findExercise(exercise.libraryId);
  return canonical?.name === exercise.name
    ? catalogLabel(locale, 'exercise', canonical.id, exercise.name)
    : exercise.name;
}

export function workoutMuscleLabel(locale: AppLocale, name: string): string {
  const muscle = muscleTaxonomy.find(({ label }) => label === name);
  return muscle ? catalogLabel(locale, 'muscle', muscle.id, name) : name;
}
export function searchLocalizedExercises(
  filters: ExerciseFilters,
  locale: AppLocale,
  exactVariants = false,
): LibraryExercise[] {
  const query = prepareExerciseQuery(filters.query ?? '');
  // Both concrete identities persist normally; only the library listing is grouped.
  const visible = exerciseLibrary.filter(
    (x) => exactVariants || x.id !== 'kettlebell-goblet-squat',
  );
  const equipment = filters.equipment;
  const matching = equipment
    ? visible.filter(
        (item) =>
          item.equipment.includes(equipment) ||
          (!exactVariants &&
            item.id === 'goblet-squat' &&
            equipment === 'kettlebell') ||
          illustratedExerciseEquipment(item.id).includes(equipment) ||
          compatibleExerciseEquipment(item.id, equipment),
      )
    : visible;
  return filterExercises(matching, { muscle: filters.muscle })
    .map((item) => ({
      item,
      score: Math.max(
        exerciseSearchScore(item.id, query, locale),
        !exactVariants && item.id === 'goblet-squat'
          ? exerciseSearchScore('kettlebell-goblet-squat', query, locale)
          : 0,
      ),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}
