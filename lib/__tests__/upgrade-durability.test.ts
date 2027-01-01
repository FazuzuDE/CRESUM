import { cardioElapsed, loadCardioTimers } from '../cardio-timer';
import { LocaleStore } from '../i18n/preference-store';
import { OnboardingRepository } from '../onboarding-repository';
import { resolveWeightUnit } from '../weight-units';
import { remainingRestSeconds, toggleSet } from '../workout-engine';
import { volume } from '../workout-metrics';
import { WorkoutRepository } from '../workout-repository';
import { WorkoutStore } from '../workout-store';

// Use the on-disk keys and v1 field names from 0.3.75 so a rename in the
// current application cannot silently change both the writer and the fixture.
const workoutKey = 'fitflow_state_v1';
const exercise = {
  id: 'active-bench',
  libraryId: 'barbell-bench-press',
  name: 'Bench Press',
  muscle: 'Chest',
  plannedRestSeconds: 75,
  sets: [
    { id: 'active-1', weight: '80.125', reps: '8', completedAt: 20_000 },
    { id: 'active-2', weight: '77.50', reps: '9', entered: true },
  ],
};
const savedWorkout = {
  id: 'active',
  name: 'My plan',
  templateId: 'custom-plan',
  startedAt: 10_000,
  currentExerciseIndex: 0,
  restDurationSeconds: 75,
  restEndsAt: 95_000,
  exercises: [exercise],
};
const savedState = {
  schemaVersion: 1,
  activeWorkout: savedWorkout,
  history: [
    {
      ...savedWorkout,
      id: 'history',
      startedAt: 1000,
      finishedAt: 4000,
      restEndsAt: undefined,
      exercises: [
        {
          ...exercise,
          id: 'history-bench',
          sets: [
            { id: 'history-1', weight: '75.25', reps: '10', completedAt: 3000 },
          ],
        },
      ],
    },
  ],
  templates: [
    {
      id: 'custom-plan',
      name: 'My plan',
      exerciseIds: ['barbell-bench-press'],
      plannedExercises: [
        { exerciseId: 'barbell-bench-press', sets: 2, restSeconds: 75 },
      ],
    },
  ],
  exerciseRestSeconds: { 'barbell-bench-press': 55 },
};
const savedProfile = {
  version: 1,
  status: 'completed',
  step: 'complete',
  answers: {
    displayName: 'Test Athlete',
    dateOfBirth: '1990-01-23',
    heightCm: '182',
    bodyWeightKg: '78.25',
    weightPreference: 'lb',
  },
};
const programTimer = {
  exerciseId: 'treadmill-walking',
  goalSeconds: 120,
  elapsedMs: 12_500,
  startedAt: 40_000,
};

function storageWith(documents: Record<string, unknown>) {
  const values = new Map(
    Object.entries(documents).map(([key, value]) => [
      key,
      JSON.stringify(value),
    ]),
  );
  return {
    values,
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: jest.fn(async (key: string, value: string) => {
      values.set(key, value);
    }),
  };
}

it('loads a saved v1 workout, profile, preferences and timers without rewriting the prior data', async () => {
  const storage = storageWith({
    [workoutKey]: savedState,
    cresum_onboarding_v1: savedProfile,
    cresum_language_preference_v1: { version: 1, preference: 'ru' },
    'cresum.cardio-timers.v1': { 'program-slot': programTimer },
  });
  const before = new Map(storage.values);
  const onCommitted = jest.fn();
  const workouts = new WorkoutStore(
    new WorkoutRepository(storage, onCommitted),
  );
  const locale = new LocaleStore(storage, () => ['de-DE']);

  const [, profile, timers] = await Promise.all([
    workouts.load(),
    new OnboardingRepository(storage).load(),
    loadCardioTimers(storage),
    locale.load(),
  ]);

  const snapshot = workouts.getSnapshot();
  expect(snapshot.ready).toBe(true);
  expect(snapshot.data).toEqual(savedState);
  expect(onCommitted).toHaveBeenCalledTimes(1);
  expect(onCommitted).toHaveBeenCalledWith(savedWorkout);
  expect(remainingRestSeconds(snapshot.data.activeWorkout!, 40_000)).toBe(55);
  expect(profile).toEqual(savedProfile);
  expect(resolveWeightUnit(profile.answers.weightPreference, 'DE')).toBe('lb');
  expect(locale.getSnapshot()).toMatchObject({
    preference: 'ru',
    locale: 'ru',
    error: null,
  });
  expect(timers.get('program-slot')).toEqual(programTimer);
  expect(cardioElapsed(timers.get('program-slot')!, 45_000)).toBe(17_500);
  expect(storage.setItem).not.toHaveBeenCalled();
  expect(storage.values).toEqual(before);
});

it('keeps all legacy documents after a failed migration write and retries on startup', async () => {
  const legacyActive = {
    id: 'legacy-active',
    name: 'My plan',
    startedAt: 10_000,
    restEndsAt: 95_000,
    exercises: [
      {
        id: 'bench-legacy',
        name: 'Bench',
        muscle: 'Chest',
        sets: [{ id: 'legacy-set', weight: '50,25', reps: '8', done: true }],
      },
    ],
  };
  const storage = storageWith({
    fitflow_active: legacyActive,
    fitflow_history: [
      {
        ...legacyActive,
        id: 'legacy-history',
        restEndsAt: undefined,
        finishedAt: 20_000,
      },
    ],
    fitflow_templates: [
      { id: 'custom-plan', name: 'My plan', exerciseIds: ['bench'] },
    ],
  });
  const legacyBytes = new Map(storage.values);
  storage.setItem.mockRejectedValueOnce(new Error('Storage full'));
  const onCommitted = jest.fn();
  const store = new WorkoutStore(new WorkoutRepository(storage, onCommitted));

  await store.load();
  expect(store.getSnapshot()).toMatchObject({
    ready: false,
    error: expect.any(String),
  });
  expect(store.getSnapshot().error).not.toBe('');
  expect(storage.values).toEqual(legacyBytes);
  expect(onCommitted).not.toHaveBeenCalled();

  await store.load();
  expect(store.getSnapshot().ready).toBe(true);
  const restored = store.getSnapshot().data;
  expect(restored.activeWorkout).toMatchObject({
    id: 'legacy-active',
    restEndsAt: 95_000,
    exercises: [{ sets: [{ id: 'legacy-set', weight: '50.25', reps: '8' }] }],
  });
  expect(restored.history.map(({ id }) => id)).toEqual(['legacy-history']);
  expect(restored.templates.map(({ id }) => id)).toEqual(['custom-plan']);
  expect(onCommitted).toHaveBeenCalledTimes(1);
  const reloaded = await new WorkoutRepository(storage).load();
  expect(reloaded).toEqual(restored);
  expect(storage.setItem).toHaveBeenCalledTimes(2);
  for (const [key, value] of legacyBytes)
    expect(storage.values.get(key)).toBe(value);
});

// Exercise the real record/finish transaction on the unchanged older disk
// fixture. A cold repository load models restart, not an installed binary.
it.each([
  ['running', 40_000, 55],
  ['expired', 100_000, 0],
] as const)(
  'resumes a frozen v1 workout with %s rest after rejected writes and finishes exactly once',
  async (_restState, now, remaining) => {
    const storage = storageWith({
      [workoutKey]: savedState,
      cresum_onboarding_v1: savedProfile,
      cresum_language_preference_v1: { version: 1, preference: 'ru' },
      'cresum.cardio-timers.v1': { 'program-slot': programTimer },
    });
    const original = new Map(storage.values);
    const cold = async () => {
      const store = new WorkoutStore(new WorkoutRepository(storage));
      await store.load();
      expect(store.getSnapshot().ready).toBe(true);
      return store;
    };
    const marker = { id: 'active-2', index: 2, exerciseId: 'active-bench' };
    const record = (session: Parameters<typeof toggleSet>[0]) =>
      toggleSet(session, 0, 1, now).session;
    const store = await cold();
    expect(
      remainingRestSeconds(store.getSnapshot().data.activeWorkout!, now),
    ).toBe(remaining);
    storage.setItem.mockRejectedValueOnce(new Error('Storage full'));
    expect(await store.recordSet(record, marker)).toBe(false);
    expect(store.getSnapshot().pendingSet).toEqual(marker);
    expect(store.getSnapshot().data).toEqual(savedState);
    expect(storage.values).toEqual(original);

    // Simulate process loss before the rejected write is retried: only the
    // previously acknowledged workout, deadline, IDs and preferences survive.
    const restored = await cold();
    expect(restored.getSnapshot().data).toEqual(savedState);
    expect(
      remainingRestSeconds(restored.getSnapshot().data.activeWorkout!, now),
    ).toBe(remaining);
    expect(await restored.recordSet(record, marker)).toBe(true);
    const durable = await cold();
    const recorded = durable.getSnapshot().data;
    expect(recorded.activeWorkout).toMatchObject({
      id: savedWorkout.id,
      templateId: savedWorkout.templateId,
      startedAt: savedWorkout.startedAt,
      exercises: [
        {
          id: exercise.id,
          libraryId: exercise.libraryId,
          sets: [exercise.sets[0], { ...exercise.sets[1], completedAt: now }],
        },
      ],
    });
    expect(recorded.history).toEqual(savedState.history);
    expect(recorded.templates).toEqual(savedState.templates);
    expect(recorded.exerciseRestSeconds).toEqual(
      savedState.exerciseRestSeconds,
    );
    const committed = new Map(storage.values);
    storage.setItem.mockRejectedValueOnce(new Error('Storage full'));
    const clock = jest.spyOn(Date, 'now').mockReturnValue(now + 1000);
    try {
      expect(await durable.finish()).toBeUndefined();
      expect(durable.getSnapshot().data).toEqual(recorded);
      expect(storage.values).toEqual(committed);
      const retry = await cold();
      expect(retry.getSnapshot().data).toEqual(recorded);
      const [finished, duplicate] = await Promise.all([
        retry.finish(),
        retry.finish(),
      ]);
      expect(finished).toMatchObject({
        id: savedWorkout.id,
        startedAt: savedWorkout.startedAt,
        finishedAt: now + 1000,
      });
      expect(duplicate).toBeUndefined();
      expect(finished?.exercises[0].sets).toEqual(
        recorded.activeWorkout!.exercises[0].sets,
      );
      const final = await cold();
      expect(final.getSnapshot().data.activeWorkout).toBeNull();
      expect(final.getSnapshot().data.history).toEqual([
        finished,
        ...savedState.history,
      ]);
      expect(final.getSnapshot().data.templates).toEqual(savedState.templates);
      expect(final.getSnapshot().data.exerciseRestSeconds).toEqual(
        savedState.exerciseRestSeconds,
      );
      for (const [k, v] of original)
        if (k !== workoutKey) expect(storage.values.get(k)).toBe(v);
      expect(await final.finish()).toBeUndefined();
      expect((await cold()).getSnapshot().data).toEqual(
        final.getSnapshot().data,
      );
    } finally {
      clock.mockRestore();
    }
  },
);

// Frozen synthetic 0.7.21 storage. Template groups use catalog IDs, while
// live groups and the rest owner refer to this session's exercise and set IDs.
const pairedWorkout = {
  id: 'grouped-session',
  name: 'Push and pull',
  templateId: 'grouped-plan',
  startedAt: 10_000,
  currentExerciseIndex: 1,
  restDurationSeconds: 10,
  baseRestSeconds: 60,
  restEndsAt: 30_000,
  restTrackingSetId: 'press-1',
  supersets: [
    {
      exerciseIds: ['press', 'row'],
      memberRestSeconds: 10,
      roundRestSeconds: 75,
    },
  ],
  exercises: [
    {
      id: 'press',
      libraryId: 'dumbbell-bench-press',
      name: 'Press',
      muscle: 'Chest',
      sets: [
        {
          id: 'press-1',
          weight: '40.5',
          reps: '8',
          loadSetup: { kind: 'pair', display: 'each' },
          completedAt: 20_000,
          plannedRestAfterSeconds: 10,
        },
        {
          id: 'press-2',
          weight: '39.5',
          reps: '6',
          loadSetup: { kind: 'pair', display: 'total' },
          entered: true,
        },
      ],
    },
    {
      id: 'row',
      libraryId: 'seated-cable-row',
      name: 'Row',
      muscle: 'Back',
      sets: [
        { id: 'row-1', weight: '35.25', reps: '10', entered: true },
        { id: 'row-2', weight: '30', reps: '9', entered: true },
      ],
    },
  ],
};
const groupedState = {
  schemaVersion: 1,
  activeWorkout: pairedWorkout,
  history: savedState.history,
  templates: [
    {
      id: 'grouped-plan',
      name: 'Push and pull',
      exerciseIds: ['dumbbell-bench-press', 'seated-cable-row'],
      supersets: [
        {
          exerciseIds: ['dumbbell-bench-press', 'seated-cable-row'],
          memberRestSeconds: 10,
          roundRestSeconds: 75,
        },
      ],
    },
  ],
};

it('resumes a 0.7.21 superset, retries the round transition and counts paired loads once after relaunch', async () => {
  const storage = storageWith({ [workoutKey]: groupedState });
  const cold = async () => {
    const store = new WorkoutStore(new WorkoutRepository(storage));
    await store.load();
    expect(store.getSnapshot().ready).toBe(true);
    return store;
  };
  const initial = new Map(storage.values);
  const store = await cold();
  expect(store.getSnapshot().data).toEqual(groupedState);
  expect(storage.setItem).not.toHaveBeenCalled();
  const active = store.getSnapshot().data.activeWorkout!;
  expect(remainingRestSeconds(active, 24_000)).toBe(6);
  expect(volume(active)).toBe(324);

  // The rejected round transition must not advance the durable cursor.
  storage.setItem.mockRejectedValueOnce(new Error('Storage full'));
  const marker = { exerciseId: 'row', id: 'row-1', index: 1 };
  expect(
    await store.recordSet((s) => toggleSet(s, 1, 0, 40_000).session, marker),
  ).toBe(false);
  expect(storage.values).toEqual(initial);
  expect(store.getSnapshot().pendingSet).toEqual(marker);
  expect((await cold()).getSnapshot().data).toEqual(groupedState);
  await store.retry();
  expect(store.getSnapshot().pendingSet).toBeNull();

  const round = await cold();
  const resumed = round.getSnapshot().data.activeWorkout!;
  expect(resumed).toMatchObject({
    id: pairedWorkout.id,
    currentExerciseIndex: 0,
    supersets: pairedWorkout.supersets,
    restTrackingSetId: 'row-1',
    restEndsAt: 115_000,
    restDurationSeconds: 75,
  });
  expect(resumed.exercises[0]).toEqual(pairedWorkout.exercises[0]);
  expect(resumed.exercises[1].sets[0].completedAt).toBe(40_000);
  expect(remainingRestSeconds(resumed, 116_000)).toBe(0);
  expect(
    await round.recordSet((s) => toggleSet(s, 0, 1, 120_000).session, {
      exerciseId: 'press',
      id: 'press-2',
      index: 2,
    }),
  ).toBe(true);
  const last = await cold();
  expect(last.getSnapshot().data.activeWorkout).toMatchObject({
    currentExerciseIndex: 1,
    restTrackingSetId: 'press-2',
    restEndsAt: 130_000,
  });
  expect(
    await last.recordSet((s) => toggleSet(s, 1, 1, 140_000).session, {
      exerciseId: 'row',
      id: 'row-2',
      index: 2,
    }),
  ).toBe(true);
  const completed = last.getSnapshot().data.activeWorkout!;
  expect(completed.restEndsAt).toBeUndefined();
  expect(
    completed.exercises.map((e) => e.sets.map((s) => s.completedAt)),
  ).toEqual([
    [20_000, 120_000],
    [40_000, 140_000],
  ]);
  expect(await last.finish()).toBeDefined();
  const final = await cold();
  const { activeWorkout, history, templates } = final.getSnapshot().data;
  expect(activeWorkout).toBeNull();
  expect(templates).toEqual(groupedState.templates);
  expect(history.slice(1)).toEqual(groupedState.history);
  expect(history[0].id).toBe(pairedWorkout.id);
  expect(history[0].supersets).toBeUndefined();
  expect(history[0].exercises).toEqual(completed.exercises);
  expect(history[0].exercises[0].sets).toMatchObject(
    pairedWorkout.exercises[0].sets.map(({ id, weight, reps, loadSetup }) => ({
      id,
      weight,
      reps,
      loadSetup,
    })),
  );
  expect(volume(history[0])).toBe(40.5 * 8 + 39.5 * 6 + 35.25 * 10 + 30 * 9);
  expect(await final.finish()).toBeUndefined();
  expect((await cold()).getSnapshot().data.history).toEqual(history);
});

it.each(['unknown version', 'missing member', 'invalid pair display'])(
  'preserves a grouped document on startup with %s and retries after recovery',
  async (problem) => {
    const damaged = JSON.parse(
      JSON.stringify(groupedState),
    ) as typeof groupedState;
    if (problem === 'unknown version') damaged.schemaVersion = 999;
    if (problem === 'missing member')
      damaged.activeWorkout.supersets[0].exerciseIds[1] = 'missing';
    if (problem === 'invalid pair display')
      damaged.activeWorkout.exercises[0].sets[0].loadSetup!.display = 'unknown';
    const storage = storageWith({ [workoutKey]: damaged, fitflow_history: [] });
    const before = new Map(storage.values);
    const committed = jest.fn();
    const store = new WorkoutStore(new WorkoutRepository(storage, committed));
    await store.load();
    expect(store.getSnapshot().ready).toBe(false);
    expect(store.getSnapshot().error).toBeTruthy();
    expect(committed).not.toHaveBeenCalled();
    expect(storage.values).toEqual(before);

    // Simulate the original readable document becoming available again.
    storage.values.set(workoutKey, JSON.stringify(groupedState));
    await store.retry();
    expect(store.getSnapshot()).toMatchObject({ ready: true, error: '' });
    expect(store.getSnapshot().data).toEqual(groupedState);
    expect(committed).toHaveBeenCalledTimes(1);
    expect(storage.setItem).not.toHaveBeenCalled();
  },
);
