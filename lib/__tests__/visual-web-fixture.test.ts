import { readFileSync } from 'node:fs';
import { STATE_KEY, WorkoutRepository } from '../workout-repository';

const { syntheticState } = JSON.parse(
  readFileSync('scripts/visual-web-fixture.json', 'utf8'),
);

function repositoryFor(state: unknown) {
  const values = new Map([[STATE_KEY, JSON.stringify(state)]]);
  const writes = jest.fn(async (key: string, value: string) => {
    values.set(key, value);
  });
  const repository = new WorkoutRepository({
    getItem: async (key) => values.get(key) ?? null,
    setItem: writes,
  });
  return { repository, values, writes };
}

it('loads the exact synthetic visual fixture through the strict workout reader', async () => {
  const { repository, writes } = repositoryFor(syntheticState);
  const loaded = await repository.load();
  expect(loaded.history).toEqual([]);
  expect(loaded.activeWorkout).toMatchObject({
    id: 'visual-qa-workout',
    templateId: 'visual-qa-template',
    currentExerciseIndex: 0,
    restDurationSeconds: 90,
    exercises: [
      {
        libraryId: 'machine-shoulder-press',
        sets: [
          { weight: '18', reps: '8', type: 'warmup' },
          { weight: '27', reps: '8', type: 'warmup' },
          { weight: '41', reps: '8', type: 'working' },
          { weight: '41', reps: '8', type: 'working' },
          { weight: '41', reps: '8', type: 'working' },
        ],
      },
    ],
  });
  expect(loaded.templates).toHaveLength(1);
  expect(loaded.templates[0].id).toBe(loaded.activeWorkout?.templateId);
  expect(writes).not.toHaveBeenCalled();
});

it('rejects a synthetic session without template identity and preserves storage', async () => {
  const invalid = {
    ...syntheticState,
    activeWorkout: { ...syntheticState.activeWorkout, templateId: undefined },
  };
  const { repository, values, writes } = repositoryFor(invalid);
  const before = values.get(STATE_KEY);
  await expect(repository.load()).rejects.toThrow('Saved workout data');
  expect(values.get(STATE_KEY)).toBe(before);
  expect(writes).not.toHaveBeenCalled();
});
