import { normalizeDecimalInput, normalizeInputDigits } from './i18n/format';
import type { AppLocale } from './i18n/registry';
import {
  exerciseSearchScore,
  prepareExerciseQuery,
} from './i18n/search/engine';
import {
  entryIsValid,
  normalizedEntry,
  saveSetEntry,
  type SetValues,
} from './set-entry';
import { storedWeight, type WeightUnit } from './weight-units';
import { isSetComplete, type WorkoutSession } from './workout-model';

type QuickSet = Pick<SetValues, 'weight' | 'reps'>;
type QuickDraft = { unit: WeightUnit; sets: QuickSet[] };

export function parseQuickSets(
  line: string,
  exercise: { libraryId: string; name: string },
  locale: AppLocale,
  kgLabel: string,
  limit: number,
): QuickDraft | undefined {
  // Some localized unit abbreviations contain internal periods (for example ኪ.ግ.).
  const match =
    /^(?:(.+?)\s+)?(\d+(?:[.,]\d+)?)\s*([\p{L}\p{M}״"]+(?:\.[\p{L}\p{M}״"]+)*\.?)\s+(\d+(?:\s+\d+)*)$/u.exec(
      normalizeInputDigits(line).trim(),
    );
  if (!match) return;
  const [, name, weight, suffix, repList] = match;
  const code = suffix.toLocaleLowerCase();
  // Hebrew kg uses gershayim, also commonly typed as a straight quote.
  const localizedKg = kgLabel.toLocaleLowerCase();
  const matchesKg =
    code === localizedKg ||
    (locale === 'he' && code.replace(/"/g, '״') === localizedKg);
  const unit =
    code === 'kg' || code === 'кг' || matchesKg
      ? 'kg'
      : code === 'lb' || code === 'lbs'
        ? 'lb'
        : undefined;
  if (!unit) return;
  if (name) {
    const query = prepareExerciseQuery(name);
    if (
      !query.values.length ||
      exerciseSearchScore(exercise.libraryId, query, locale, exercise.name) <
        960
    )
      return;
  }
  const sets = repList.split(/\s+/).map((reps) => ({ weight, reps }));
  if (
    sets.length > limit ||
    sets.some((set) => !quickSetValues(set, unit, exercise.libraryId))
  )
    return;
  return { unit, sets };
}

export function quickSetValues(
  set: QuickSet,
  unit: WeightUnit,
  libraryId: string,
): SetValues | undefined {
  const weight = normalizeDecimalInput(set.weight);
  if (weight === null || !Number.isFinite(Number(weight))) return;
  const values = normalizedEntry({
    weight: storedWeight(weight, unit),
    reps: set.reps,
  });
  return entryIsValid(values, libraryId) ? values : undefined;
}

export type QuickSetChange = {
  id: string;
  values: SetValues;
};

export function applyQuickSets(
  session: WorkoutSession,
  sessionId: string,
  exerciseId: string,
  changes: readonly QuickSetChange[],
): WorkoutSession {
  if (
    session.id !== sessionId ||
    session.finishedAt !== undefined ||
    new Set(changes.map(({ id }) => id)).size !== changes.length
  )
    return session;
  const exercise = session.exercises.find(({ id }) => id === exerciseId);
  if (
    !exercise ||
    changes.some(({ id, values }) => {
      const set = exercise.sets.find((candidate) => candidate.id === id);
      return (
        !set ||
        isSetComplete(set) ||
        set.otherSideReps !== undefined ||
        values.otherSideReps !== undefined ||
        set.dropSegments ||
        set.performedToFailure ||
        !entryIsValid(values, exercise.libraryId)
      );
    })
  )
    return session;
  return changes.reduce(
    (current, change) =>
      saveSetEntry(
        current,
        sessionId,
        exerciseId,
        change.id,
        change.values,
        'always',
      ),
    session,
  );
}
