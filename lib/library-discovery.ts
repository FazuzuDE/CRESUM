import { canonicalExerciseId } from './exercise-library';
import type { LibraryExercise, WorkoutSession } from './workout-model';

export const LIBRARY_FAVORITES_KEY = 'cresum_library_favorites_v1';
export type LibraryScope = 'all' | 'recent' | 'favorites';

// A picker may close and another may open while the previous write settles.
// The local data reset also waits for this queue before taking its snapshot.
let pending = Promise.resolve();
export const waitForFavoriteWrites = () => pending;
export function queueFavoriteWrite(write: () => Promise<void>) {
  const next = pending.then(write);
  pending = next.catch(() => {
    /* The caller reports the failure and offers a retry. */
  });
  return next;
}

export function readFavorites(raw: string | null): string[] {
  if (raw === null) return [];
  const saved = JSON.parse(raw);
  if (!Array.isArray(saved) || !saved.every((id) => typeof id === 'string'))
    throw new Error('Invalid exercise favorites');
  return [
    ...new Set<string>(
      saved.map((id: string) => canonicalExerciseId(id) ?? id),
    ),
  ];
}

// Keep the actual exercise variant. The ordinary catalog groups the two goblet
// squats, but a saved kettlebell exercise must never turn into a dumbbell squat.
export function recentExerciseIds(history: readonly WorkoutSession[]) {
  const used = new Map<string, number>();
  for (const session of history) {
    const time = session.finishedAt;
    if (time === undefined || !Number.isFinite(time)) continue;
    for (const exercise of session.exercises) {
      const id = canonicalExerciseId(exercise.libraryId ?? exercise.id);
      if (id && time > (used.get(id) ?? -Infinity)) used.set(id, time);
    }
  }
  return [...used.keys()].sort((a, b) => used.get(b)! - used.get(a)!);
}
const featured = [
  'barbell-bench-press',
  'lat-pulldown',
  'leg-press',
  'cable-chest-fly',
];
const presses = [
  'machine-chest-press',
  'plate-loaded-incline-chest-press',
  'plate-loaded-decline-chest-press',
];

export function libraryMatches(
  matches: LibraryExercise[],
  scope: LibraryScope,
  ids: readonly string[],
  searching: boolean,
  chestMachines: boolean,
) {
  if (scope !== 'all') {
    const byId = new Map(matches.map((e) => [e.id, e]));
    return ids.flatMap((id) => byId.get(id) ?? []);
  }
  // Never remove a matching search result to force the example count.
  if (searching && !chestMachines) return matches;
  const order = chestMachines ? presses : featured;
  const first = order.flatMap((id) => matches.find((e) => e.id === id) ?? []);
  return [...first, ...matches.filter((e) => !order.includes(e.id))];
}

// Keep secondary muscle matches reachable, without counting them as primary.
export function groupMuscleResults(items: LibraryExercise[], muscle?: string) {
  if (!muscle) return { items, primaryCount: items.length };
  const primary: LibraryExercise[] = [],
    secondary: LibraryExercise[] = [];
  for (const item of items) {
    (item.primaryMuscles.some((id) => id === muscle)
      ? primary
      : secondary
    ).push(item);
  }
  return { items: primary.concat(secondary), primaryCount: primary.length };
}
