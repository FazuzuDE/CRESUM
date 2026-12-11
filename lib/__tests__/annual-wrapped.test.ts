import { groupWrappedHistory, summarizeWrappedYear } from '../annual-wrapped';
import { wrappedCardSvg } from '../wrapped-card';
import { workoutFragmentId } from '../workout-fragment-id';
import type { WorkoutSession } from '../workout-model';

const midnight = Date.UTC(2026, 0, 1);
const now = midnight + 3600000;
const session = (id: string, offset: number): WorkoutSession => ({
  id,
  templateId: 'routine',
  name: 'Routine',
  startedAt: midnight - 600000,
  finishedAt: midnight,
  finishTimeContext: { utcOffsetMinutes: offset },
  currentExerciseIndex: 0,
  restDurationSeconds: 90,
  exercises: [
    {
      id: 'm',
      libraryId: 'barbell-bench-press',
      name: 'Bench',
      muscle: 'Chest',
      sets: [
        { id: 's', reps: '8', weight: '50', completedAt: midnight - 60000 },
      ],
    },
  ],
});

it('groups by original completion year and updates for edited or removed workouts', () => {
  const prior = session('prior', -60);
  const recent = session('recent', 60);
  const fragment = session(workoutFragmentId(recent.id, 'fragment'), 60);
  const draft = { ...recent, id: 'draft', finishedAt: undefined };
  const future = { ...recent, id: 'future', finishedAt: now + 1 };
  const report = groupWrappedHistory(
    [prior, recent, fragment, draft, future],
    now,
  );
  expect(report.get(2025)).toEqual([prior]);
  expect(report.get(2026)).toEqual([recent]);
  expect(summarizeWrappedYear(report.get(2026) ?? [])).toMatchObject({
    count: 1,
    totalDuration: 600000,
    totalVolume: 400,
    hasVolume: true,
    favoriteExercises: [
      { libraryId: 'barbell-bench-press', name: 'Bench', count: 1 },
    ],
  });

  const moved = { ...prior, finishTimeContext: { utcOffsetMinutes: 60 } };
  const revised = groupWrappedHistory([moved], now);
  expect(revised.has(2025)).toBe(false);
  expect(revised.get(2026)).toEqual([moved]);
  expect(summarizeWrappedYear([])).toMatchObject({
    count: 0,
    totalVolume: 0,
    hasVolume: false,
  });
});

it('exports text without interpreting names as SVG elements', () => {
  const output = wrappedCardSvg(
    'CRESUM',
    'Exercises',
    ['<image href="https://example.com"/> & more'],
    '2026',
    false,
  );
  expect(output).not.toContain('<image');
  expect(output).toContain(
    '&lt;image href="https://example.com"/&gt; &amp; more',
  );
});
