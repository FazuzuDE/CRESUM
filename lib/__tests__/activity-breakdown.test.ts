import { projectActivityBreakdown } from '../activity-breakdown';
import type { CardioTimer } from '../cardio-timer';
import { filterProgressWorkouts } from '../progress-periods';
import type { WorkoutSession } from '../workout-model';

const set = { id: 'one', weight: '50', reps: '10', completedAt: 2000 };
const bench = {
  id: 'strength',
  libraryId: 'barbell-bench-press',
  name: 'Bench',
  muscle: 'Chest',
  sets: [set, set, { ...set, id: 'draft', completedAt: undefined }],
};
const timer: CardioTimer = {
  exerciseId: 'treadmill-running',
  goalSeconds: 30,
  elapsedMs: 21_000,
  intervals: { workSeconds: 10, restSeconds: 10, rounds: 2, cues: false },
};
const workout: WorkoutSession = {
  id: 'mixed',
  templateId: 'ad-hoc',
  name: 'Mixed',
  startedAt: 1000,
  finishedAt: 25_000,
  currentExerciseIndex: 0,
  restDurationSeconds: 90,
  exercises: [
    bench,
    { ...bench, id: 'legacy', libraryId: 'removed-legacy-id', sets: [set] },
    { ...bench, id: 'plank', libraryId: 'plank', sets: [set] },
    {
      id: 'run',
      libraryId: timer.exerciseId,
      name: 'Run',
      muscle: 'Legs',
      sets: [],
      cardio: timer,
    },
  ],
};

it('separates mixed sessions and keeps unknown legacy or unsupported measurements out of strength volume', () => {
  const timers = new Map([[workout.id, { ...timer, elapsedMs: 30_000 }]]);
  expect(projectActivityBreakdown([workout, workout], timers)).toEqual({
    strengthSets: 1,
    strengthVolume: 500,
    cardioMs: 21_000,
    unclassifiedSets: 2,
  });
});

it('includes scheduled cardio and independent fragments within the selected period only', () => {
  const now = new Date(2026, 11, 2, 12).getTime();
  const oldest = new Date(2026, 10, 25, 12).getTime();
  const main = { ...workout, finishedAt: oldest, exercises: [bench] };
  const fragment = { ...main, id: 'saved-fragment', finishedAt: oldest + 1 };
  const earlier = { ...main, id: 'older', finishedAt: oldest - 1 };
  const draft = { ...main, id: 'draft', finishedAt: undefined };
  const future = { ...main, id: 'future', finishedAt: now + 1 };
  const timers = new Map([
    [main.id, { ...timer, elapsedMs: 0, startedAt: oldest - 15_000 }],
    [earlier.id, timer],
    [draft.id, timer],
    [future.id, timer],
  ]);
  const filtered = filterProgressWorkouts(
    [main, fragment, earlier, draft, future],
    '1W',
    now,
  );
  expect(projectActivityBreakdown(filtered, timers)).toEqual({
    strengthSets: 2,
    strengthVolume: 1000,
    cardioMs: 15_000,
    unclassifiedSets: 0,
  });
});
