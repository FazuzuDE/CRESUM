import {
  displayWeight,
  resolveWeightUnit,
  storedWeight,
} from '../weight-units';
import {
  entryStep,
  applySetEntry,
  weightOptions,
  stepWindow,
  adjustEntry,
  saveSetEntry,
  previousEntry,
  previousExercise,
  previousExerciseSource,
  confirmSetRepeat,
  proposeSetRepeat,
  suggestSetValues,
  undoSetRepeat,
} from '../set-entry';
import {
  startWorkout,
  moveWorkoutExercise,
  toggleSet,
  finishWorkout,
} from '../workout-engine';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
import { cardioExerciseIds } from '../cardio-timer';
import { WorkoutRepository, type KeyValueStorage } from '../workout-repository';

it('confirms a repeat only on the current draft and persists an undo without touching recorded sets', async () => {
  const seed = startWorkout(defaultTemplates[0], exerciseLibrary, 1000);
  Object.assign(seed.exercises[0].sets[0], { weight: '40', reps: '8' });
  const session = toggleSet(seed, 0, 0, 2000).session;
  const exercise = session.exercises[0];
  const [recorded, target] = exercise.sets;
  const values = { weight: '45', reps: '9' };
  expect(
    suggestSetValues(exercise, recorded, { id: 'previous', ...values }),
  ).toEqual({
    weight: '40',
    reps: '8',
  });
  const proposal = proposeSetRepeat(
    session,
    exercise,
    target,
    values,
    'history',
  );
  const edited = saveSetEntry(session, session.id, exercise.id, target.id, {
    weight: '50',
    reps: '10',
  });
  expect(confirmSetRepeat(edited, proposal)).toBe(edited);
  const applied = confirmSetRepeat(session, proposal);
  expect(confirmSetRepeat(applied, proposal)).toBe(applied);
  expect(applied.exercises[0].sets[0]).toEqual(recorded);
  expect(applied.restEndsAt).toBe(session.restEndsAt);
  expect(applied.exercises[0].sets[1]).toMatchObject({
    ...values,
    entered: true,
  });
  expect(applied.exercises[0].sets[1].completedAt).toBeUndefined();
  let saved: string | null = null;
  const storage: KeyValueStorage = {
    getItem: async () => saved,
    setItem: async (_, value) => {
      saved = value;
    },
  };
  await new WorkoutRepository(storage).save({
    schemaVersion: 1,
    activeWorkout: applied,
    history: [],
    templates: [],
  });
  const resumed = (await new WorkoutRepository(storage).load()).activeWorkout!;
  const repeated = resumed.exercises[0].sets[1];
  expect(repeated.repeatUndo?.source).toBe('history');
  const restored = undoSetRepeat(resumed, session.id, exercise.id, repeated);
  expect(restored.exercises[0].sets[1]).toEqual(target);
  expect(restored.exercises[0].sets[0]).toEqual(recorded);
  expect(undoSetRepeat(restored, session.id, exercise.id, repeated)).toBe(
    restored,
  );

  const manual = saveSetEntry(resumed, session.id, exercise.id, target.id, {
    weight: '55',
    reps: '8',
  });
  expect(undoSetRepeat(manual, session.id, exercise.id, repeated)).toBe(manual);
  const completed = toggleSet(resumed, 0, 1, 3000).session;
  expect(confirmSetRepeat(completed, proposal)).toBe(completed);
  expect(undoSetRepeat(completed, session.id, exercise.id, repeated)).toBe(
    completed,
  );
  expect(completed.exercises[0].sets[1].repeatUndo).toBeUndefined();
  expect(
    finishWorkout(resumed, 4000).exercises[0].sets[1].repeatUndo,
  ).toBeUndefined();
});

it('uses equipment-aware increments and preserves off-grid exact weights in wheels', () => {
  expect(entryStep('barbell-bench-press')).toBe(2.5);
  expect(entryStep('one-arm-dumbbell-row')).toBe(1);
  expect(entryStep('seated-cable-row')).toBe(5);
  expect(weightOptions('63.75', 2.5)).toContain('63.75');
  expect(weightOptions('1250', 2.5)).toContain('1250');
  expect(weightOptions('63.750000000000001', 2.5)).toContain(
    '63.750000000000001',
  );
  expect(adjustEntry('0', -1, 2.5, 0)).toBe('0');
  expect(adjustEntry('1', -1, 1, 1)).toBe('1');
  expect(adjustEntry('60,5', 1, 2.5, 0)).toBe('63');
  expect(adjustEntry('63.750000000000001', 1, 2.5, 0)).toBe(
    '66.250000000000001',
  );
});
it('commits by snapshot IDs without completing sets or changing the rest deadline', () => {
  const session = startWorkout(defaultTemplates[0], exerciseLibrary, 1000);
  session.restEndsAt = 99999;
  const exercise = session.exercises[0],
    set = exercise.sets[0];
  const reordered = moveWorkoutExercise(session, exercise.id, 2);
  const next = saveSetEntry(reordered, session.id, exercise.id, set.id, {
    weight: '63,75',
    reps: '9',
  });
  expect(next.exercises[2].sets[0]).toMatchObject({
    weight: '63.75',
    reps: '9',
  });
  expect(next.exercises[2].sets[0].completedAt).toBeUndefined();
  expect(next.restEndsAt).toBe(99999);
  expect(session.exercises[0].sets[0].weight).toBe('');
});
it('rejects invalid and stale drafts, locks completed sets and preserves bilateral values', () => {
  const s = startWorkout(defaultTemplates[0], exerciseLibrary, 1000),
    e = s.exercises[0],
    v = e.sets[0];
  expect(
    saveSetEntry(s, 'old-session', e.id, v.id, { weight: '60', reps: '8' }),
  ).toBe(s);
  expect(
    saveSetEntry(s, s.id, e.id, 'deleted-set', { weight: '60', reps: '8' }),
  ).toBe(s);
  for (const weight of ['-1', '', 'NaN'])
    expect(() =>
      saveSetEntry(s, s.id, e.id, v.id, { weight, reps: '8' }),
    ).toThrow();
  expect(() =>
    saveSetEntry(s, s.id, e.id, v.id, { weight: '60', reps: '0' }),
  ).toThrow();
  v.otherSideReps = '8';
  expect(() =>
    saveSetEntry(s, s.id, e.id, v.id, { weight: '60', reps: '9' }),
  ).toThrow();
  expect(
    saveSetEntry(s, s.id, e.id, v.id, {
      weight: '60',
      reps: '9',
      otherSideReps: '7',
    }).exercises[0].sets[0].otherSideReps,
  ).toBe('7');
  v.completedAt = 2000;
  expect(
    saveSetEntry(s, s.id, e.id, v.id, {
      weight: '60',
      reps: '9',
      otherSideReps: '7',
    }),
  ).toBe(s);
});
it('finds the same completed set ordinal in the newest finished matching session, never fabricates a prior', () => {
  const old = startWorkout(defaultTemplates[0], exerciseLibrary, 1000),
    recent = startWorkout(defaultTemplates[0], exerciseLibrary, 2000);
  old.finishedAt = 1500;
  recent.finishedAt = 2500;
  old.exercises[0].sets[0] = {
    id: 'old',
    weight: '55',
    reps: '8',
    completedAt: 1400,
  };
  recent.exercises[0].sets[0] = {
    id: 'new',
    weight: '60',
    reps: '10',
    completedAt: 2400,
  };
  expect(previousEntry([old, recent], 'barbell-bench-press', 0)?.weight).toBe(
    '60',
  );
  expect(
    previousEntry([old, recent], 'barbell-bench-press', 2),
  ).toBeUndefined();
});

it('does not let a skipped exercise hide the last recorded result', () => {
  const first = startWorkout(defaultTemplates[0], exerciseLibrary, 1000);
  first.exercises[0].sets[0] = {
    id: 'recorded',
    weight: '60',
    reps: '8',
    completedAt: 1900,
  };

  const previous = finishWorkout(first, 2000);
  const exercise = previous.exercises[0];

  const second = startWorkout(defaultTemplates[0], exerciseLibrary, 3000);
  second.exercises[1].sets[0] = {
    id: 'other-recorded',
    weight: '20',
    reps: '10',
    completedAt: 3900,
  };
  const skipped = finishWorkout(second, 4000);
  const id = exercise.libraryId;
  expect(previousExerciseSource([skipped, previous], id)?.workout).toBe(
    previous,
  );
  expect(previousEntry([skipped, previous], id, 0)).toBe(exercise.sets[0]);
  expect(previousEntry([skipped, previous], id, 1)).toBeUndefined();
  expect(previousExerciseSource([skipped], id)).toBeUndefined();

  const duplicate = {
    ...exercise,
    id: 'repeated-exercise',
    sets: exercise.sets.map((set) =>
      set.completedAt === undefined ? set : { ...set, completedAt: 3900 },
    ),
  };
  const repeated = {
    ...skipped,
    exercises: [...skipped.exercises, duplicate],
  };
  expect(previousExerciseSource([repeated, previous], id)?.exercise).toBe(
    duplicate,
  );
});

it('keeps elapsed cardio eligible but ignores an unused cardio timer', () => {
  const id = Object.values(cardioExerciseIds)[0];
  const template = { id: 'cardio', name: 'Cardio', exerciseIds: [id] };
  const performed = startWorkout(template, exerciseLibrary, 1000);
  performed.exercises[0].cardio!.elapsedMs = 1000;
  const previous = finishWorkout(performed, 2000);
  const skipped = startWorkout(
    { ...template, exerciseIds: [id, 'barbell-bench-press'] },
    exerciseLibrary,
    3000,
  );
  skipped.exercises[1].sets[0] = {
    id: 'recorded',
    weight: '40',
    reps: '8',
    completedAt: 3900,
  };
  const recent = finishWorkout(skipped, 4000);
  expect(previousExerciseSource([recent, previous], id)?.workout).toBe(
    previous,
  );
});

it('applies both repetition counts only to confirmed incomplete sets', () => {
  const session = startWorkout(defaultTemplates[0], exerciseLibrary, 1000);
  session.restEndsAt = 8000;
  const exercise = session.exercises[0];
  const [first, second, third] = exercise.sets;
  first.completedAt = 2000;
  exercise.sets.forEach((set) => {
    set.otherSideReps = '5';
  });
  const next = applySetEntry(
    session,
    session.id,
    exercise.id,
    [first.id, second.id],
    {
      weight: '20',
      reps: '8',
      otherSideReps: '7',
    },
  );
  expect(next.exercises[0].sets[0]).toEqual(first);
  expect(next.exercises[0].sets[1]).toEqual({
    ...second,
    weight: '20',
    reps: '8',
    otherSideReps: '7',
    entered: true,
  });
  expect(next.exercises[0].sets[2]).toEqual(third);
  expect(next.restEndsAt).toBe(8000);
});

it('resolves region independently of language and converts pounds to exact kilograms', () => {
  expect(resolveWeightUnit('region', 'US')).toBe('lb');
  expect(resolveWeightUnit('region', 'GB')).toBe('kg');
  expect(resolveWeightUnit('region')).toBe('kg');
  expect(resolveWeightUnit('kg', 'US')).toBe('kg');
  expect(resolveWeightUnit('lb', 'DE')).toBe('lb');
  expect(displayWeight('78.5', 'lb')).toBe('173.06');
  expect(storedWeight('100,25', 'lb')).toBe('45.4726350925');
  expect(entryStep('barbell-bench-press', 'lb')).toBe(5);
});

it('keeps the newest eligible exercise and the first match on ties without reordering history', () => {
  const active = startWorkout(defaultTemplates[0], exerciseLibrary, 6000);
  const sample = (end: number) => {
    const workout = startWorkout(defaultTemplates[0], exerciseLibrary, 1000);
    workout.exercises[0].sets[0] = {
      id: 'recorded',
      weight: '40',
      reps: '8',
      completedAt: end,
    };
    return { ...workout, finishedAt: end };
  };
  const first = sample(4000);
  const id = first.exercises[0].libraryId;
  const noMatch = { ...sample(5500), exercises: [] };
  const items = Object.freeze([
    sample(1000),
    noMatch,
    first,
    sample(4000),
    sample(8000),
    sample(3000),
  ]);
  const source = previousExerciseSource(items, id, active);
  expect(source?.workout).toBe(first);
  expect(source?.exercise).toBe(first.exercises[0]);
  expect(previousExercise(items, id, active)).toBe(first.exercises[0]);
  expect(previousExercise(items, id)).toBe(items[4].exercises[0]);
  expect(previousExercise([noMatch], id, active)).toBeUndefined();
});

it('keeps a bounded exact step window aligned to an off-grid load', () => {
  const values = stepWindow('27', 5);
  const at = values.indexOf('27');
  expect(values.slice(at - 1, at + 3)).toEqual(['22', '27', '32', '37']);
  for (const [center, step] of [
    ['87.95', 0.35],
    ['63.750000000000001', 0.01],
    ['1100', 0.05],
  ] as const) {
    const choices = stepWindow(center, step);
    const pos = choices.indexOf(center);
    expect(choices.length).toBeLessThanOrEqual(401);
    expect(new Set(choices).size).toBe(choices.length);
    expect(choices[pos - 1]).toBe(adjustEntry(center, -1, step, 0));
    expect(choices[pos + 1]).toBe(adjustEntry(center, 1, step, 0));
  }
  expect(stepWindow('0,00', 5).slice(0, 3)).toEqual(['0.00', '5', '10']);
  expect(stepWindow('', 0.05).slice(0, 4)).toEqual([
    '0',
    '0.05',
    '0.1',
    '0.15',
  ]);
});
