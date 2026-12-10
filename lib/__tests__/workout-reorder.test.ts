import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
import {
  appendExercise,
  finishWorkout,
  moveWorkoutExercise,
  startWorkout,
  toggleSet,
  updateSet,
} from '../workout-engine';
import {
  emptyWorkoutState,
  STATE_KEY,
  WorkoutRepository,
} from '../workout-repository';
import { WorkoutStore } from '../workout-store';
import { makeAssignment } from '../training-programs/assignment';
import { selectProgram } from '../training-programs/selectors';
import {
  projectProgramWeek,
  programOrderTemplate,
  templateForProgramSlot,
} from '../training-programs/schedule';

const fixture = () => {
  let id = 0;
  let session = startWorkout(
    defaultTemplates[0],
    exerciseLibrary,
    1000,
    () => `id-${++id}`,
  );
  session = updateSet(session, 0, 0, { weight: '60.5', reps: '8' });
  return toggleSet(session, 0, 0, 2000).session;
};

it.each([false, true])(
  'saves scheduled order atomically with future scope %s',
  async (future) => {
    const program = selectProgram('get_stronger', 'beginner')!;
    const assignment = makeAssignment(
      {
        ...program,
        phases: [
          {
            id: 'build',
            name: 'Build',
            goal: 'get_stronger',
            startWeekIndex: 0,
            weekCount: 1,
            targets: [
              {
                dayKey: 'A',
                exerciseId: 'goblet-squat',
                sets: 4,
                repMin: 8,
                repMax: 10,
              },
            ],
          },
        ],
      },
      'order-test',
      '2026-12-29',
    );
    const slots = projectProgramWeek(
      assignment,
      [],
      assignment.startDate,
    ).slots;
    const template = templateForProgramSlot(
      assignment,
      assignment.templates,
      slots[0],
    );
    const started = startWorkout(
      template,
      exerciseLibrary,
      1000,
      undefined,
      slots[0].context,
    );
    const active = toggleSet(
      updateSet(started, 0, 0, { weight: '50', reps: '8' }),
      0,
      0,
      2000,
    ).session;
    const history = [{ ...finishWorkout(active, 3000), id: 'history-id' }];
    const records = new Map([
      [
        STATE_KEY,
        JSON.stringify({
          ...emptyWorkoutState(),
          templates: assignment.templates,
          activeWorkout: active,
          history,
        }),
      ],
    ]);
    let canWrite = false;
    const storage = {
      getItem: async (key: string) => records.get(key) ?? null,
      setItem: async (key: string, value: string) => {
        if (!canWrite) throw Error('unavailable');
        records.set(key, value);
      },
    };
    const store = new WorkoutStore(new WorkoutRepository(storage));
    await store.load();
    const [first, second] = active.exercises;
    const move = {
      sessionId: active.id,
      order: active.exercises.map(({ id }) => id),
      exerciseId: first.id,
      targetIndex: 1,
    };
    const scope = future
      ? programOrderTemplate(assignment, active, assignment.templates)
      : undefined;
    if (future) expect(scope).toBeDefined();
    expect(await store.saveExerciseOrder(move, scope)).toBe(false);
    expect(store.getSnapshot().data.activeWorkout?.exercises[0].id).toBe(
      first.id,
    );
    canWrite = true;
    expect(await store.saveExerciseOrder(move, scope)).toBe(true);
    expect(await store.saveExerciseOrder(move, scope)).toBe(false);
    const saved = await new WorkoutRepository(storage).load();
    expect(
      saved.activeWorkout?.exercises.map(({ id }) => id).slice(0, 2),
    ).toEqual([second.id, first.id]);
    expect(
      saved.activeWorkout?.exercises[saved.activeWorkout.currentExerciseIndex],
    ).toEqual(first);
    expect(saved.activeWorkout?.restEndsAt).toBe(active.restEndsAt);
    expect(saved.history).toEqual(history);
    expect(saved.templates).toEqual(assignment.templates);
    const next = templateForProgramSlot(
      assignment,
      saved.templates,
      slots[2],
      saved.programExerciseOrders,
    );
    expect(next.exerciseIds.slice(0, 2)).toEqual(
      future
        ? [second.libraryId, first.libraryId]
        : [first.libraryId, second.libraryId],
    );
    expect(
      next.plannedExercises?.find(
        ({ exerciseId }) => exerciseId === 'goblet-squat',
      )?.sets,
    ).toBe(4);
    expect(
      templateForProgramSlot(
        assignment,
        saved.templates,
        slots[0],
        saved.programExerciseOrders,
      ),
    ).toEqual(template);
    expect(
      templateForProgramSlot(
        assignment,
        saved.templates,
        slots[1],
        saved.programExerciseOrders,
      ),
    ).toEqual(templateForProgramSlot(assignment, saved.templates, slots[1]));
    const nextPhase = projectProgramWeek(
      assignment,
      [],
      '2027-01-05',
    ).slots.find(({ dayKey }) => dayKey === 'A')!;
    expect(
      templateForProgramSlot(
        assignment,
        saved.templates,
        nextPhase,
        saved.programExerciseOrders,
      ).exerciseIds,
    ).toEqual(template.exerciseIds);
  },
);

it('moves an exercise downward while retaining current snapshot identity and logged state', () => {
  const before = fixture();
  const [first, second, third, fourth] = before.exercises;
  const next = moveWorkoutExercise(before, first.id, 2);
  expect(next.exercises).toEqual([second, third, first, fourth]);
  expect(next.currentExerciseIndex).toBe(2);
  expect(next.restEndsAt).toBe(before.restEndsAt);
  expect(next.exercises[2].sets).toEqual(first.sets);
  expect(before.exercises[0]).toBe(first);
  expect(before.currentExerciseIndex).toBe(0);
});

it('moves another exercise upward without switching the active exercise', () => {
  const before = fixture();
  const next = moveWorkoutExercise(before, before.exercises[3].id, 0);
  expect(next.exercises.map((item) => item.id)).toEqual([
    before.exercises[3].id,
    ...before.exercises.slice(0, 3).map((item) => item.id),
  ]);
  expect(next.exercises[next.currentExerciseIndex].id).toBe(
    before.exercises[0].id,
  );
});

it('distinguishes repeated library exercises by their session snapshot IDs', () => {
  const before = appendExercise(
    fixture(),
    exerciseLibrary.find(
      (item) => item.id === defaultTemplates[0].exerciseIds[0],
    )!,
    (() => {
      let id = 0;
      return () => `duplicate-${++id}`;
    })(),
  );
  const duplicate = before.exercises.at(-1)!;
  expect(duplicate.libraryId).toBe(before.exercises[0].libraryId);
  const next = moveWorkoutExercise(before, duplicate.id, 0);
  expect(next.exercises[0].id).toBe(duplicate.id);
  expect(next.currentExerciseIndex).toBe(1);
  expect(next.exercises[1].sets[0].completedAt).toBe(2000);
  expect(next.exercises[0].sets[0].completedAt).toBeUndefined();
});

it.each([-1, 4, 0.5, NaN, Infinity])(
  'ignores invalid destination %s',
  (target) => {
    const before = fixture();
    expect(moveWorkoutExercise(before, before.exercises[0].id, target)).toBe(
      before,
    );
  },
);

it('ignores absent IDs, unchanged positions and completed historical sessions', () => {
  const before = fixture();
  expect(moveWorkoutExercise(before, 'missing', 2)).toBe(before);
  expect(moveWorkoutExercise(before, before.exercises[0].id, 0)).toBe(before);
  const finished = { ...before, finishedAt: 5000 };
  expect(moveWorkoutExercise(finished, before.exercises[0].id, 2)).toBe(
    finished,
  );
});

it('automatic progression follows the reordered program', () => {
  let session = fixture();
  const original = session.exercises[0];
  session = moveWorkoutExercise(session, session.exercises[3].id, 1);
  const expectedNext = session.exercises[1].id;
  for (let i = 1; i < original.sets.length; i += 1) {
    session = updateSet(session, 0, i, { weight: '60' });
    session = toggleSet(session, 0, i, 3000 + i).session;
  }
  expect(session.exercises[session.currentExerciseIndex].id).toBe(expectedNext);
});

it('recovers the reordered active workout after reopening without modifying templates or history', async () => {
  const before = fixture();
  const previous = { ...finishWorkout(before, 5000), id: 'history-id' };
  const initial = {
    ...emptyWorkoutState(),
    activeWorkout: before,
    history: [previous],
  };
  const values = new Map([[STATE_KEY, JSON.stringify(initial)]]);
  const storage = {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      values.set(key, value);
    },
  };
  const store = new WorkoutStore(new WorkoutRepository(storage));
  await store.load();
  store.updateWorkout((current) =>
    moveWorkoutExercise(current, before.exercises[0].id, 3),
  );
  await store.waitForPendingWrites();
  const reopened = new WorkoutStore(new WorkoutRepository(storage));
  await reopened.load();
  const data = reopened.getSnapshot().data;
  expect(data.activeWorkout?.exercises[3]).toEqual(before.exercises[0]);
  expect(data.activeWorkout?.currentExerciseIndex).toBe(3);
  expect(data.activeWorkout?.restEndsAt).toBe(before.restEndsAt);
  expect(data.activeWorkout?.restTrackingSetId).toBe(before.restTrackingSetId);
  expect(data.templates).toEqual(initial.templates);
  expect(data.history).toEqual(initial.history);
  expect(data.schemaVersion).toBe(1);
});
