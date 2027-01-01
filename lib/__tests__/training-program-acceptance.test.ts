import { ONBOARDING_KEY, OnboardingRepository } from '../onboarding-repository';
import { selectProgram } from '../training-programs/selectors';
import { makeAssignment } from '../training-programs/assignment';
import {
  ProgramRepository,
  PROGRAM_KEY,
} from '../training-programs/repository';
import { ProgramAcceptance } from '../training-programs/acceptance';
import { WorkoutRepository, STATE_KEY } from '../workout-repository';
import { WorkoutStore } from '../workout-store';
import { initialOnboardingState } from '../onboarding';
import { exerciseLibrary } from '../exercise-library';
import { projectProgramWeek } from '../training-programs/schedule';
import { finishWorkout, startWorkout } from '../workout-engine';
import { resetLocalData } from '../local-data-reset';
const assignment = () =>
  makeAssignment(
    selectProgram('get_stronger', 'beginner')!,
    'accept-1',
    '2026-10-11',
  );
const complete = {
  ...initialOnboardingState,
  status: 'completed' as const,
  step: 'complete' as const,
  answers: {
    goal: 'get_stronger' as const,
    experience: 'beginner' as const,
    environment: 'gym' as const,
  },
};
async function setup() {
  const values = new Map<string, string>();
  let writes = 0;
  let failAt = 0;
  const storage = {
    getItem: async (k: string) => values.get(k) ?? null,
    setItem: async (k: string, v: string) => {
      values.set(k, v);
      writes++;
      if (writes === failAt) throw Error('interrupted after write');
    },
    removeItem: async (k: string) => {
      values.delete(k);
    },
  };
  const store = new WorkoutStore(new WorkoutRepository(storage));
  await store.load();
  writes = 0;
  const repo = new ProgramRepository(storage);
  const onboarding = new OnboardingRepository(storage);
  const controller = new ProgramAcceptance(repo, store, (next) =>
    onboarding.save(next),
  );
  return {
    values,
    storage,
    store,
    repo,
    controller,
    fail: (n: number) => {
      writes = 0;
      failAt = n;
    },
  };
}
it('two START taps install a single complete batch without touching active/history', async () => {
  const s = await setup();
  s.store.start(s.store.getSnapshot().data.templates[0]);
  await s.store.waitForPendingWrites();
  const before = s.store.getSnapshot().data;
  const [one, two] = await Promise.all([
    s.controller.accept(assignment(), complete),
    s.controller.accept(assignment(), complete),
  ]);
  expect(one.status).toBe('accepted');
  expect(two.status).toBe('accepted');
  expect(s.store.getSnapshot().data.activeWorkout).toEqual(
    before.activeWorkout,
  );
  expect(s.store.getSnapshot().data.history).toEqual(before.history);
  expect(s.store.getSnapshot().data.templates).toHaveLength(
    before.templates.length + 2,
  );
  expect((await s.repo.load()).assignment?.id).toBe('accept-1');
});
it.each([1, 2, 3, 4])(
  'rolls forward interruption after write %i with stable IDs and no duplicate templates',
  async (n) => {
    const s = await setup();
    s.fail(n);
    expect((await s.controller.accept(assignment(), complete)).status).toBe(
      'pending',
    );
    s.fail(0);
    const reopened = new WorkoutStore(new WorkoutRepository(s.storage));
    await reopened.load();
    const recovery = new ProgramAcceptance(
      new ProgramRepository(s.storage),
      reopened,
      (next) => new OnboardingRepository(s.storage).save(next),
    );
    expect((await recovery.recover()).status).toBe('accepted');
    const ids = reopened.getSnapshot().data.templates.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => id.startsWith('program-accept-1-'))).toHaveLength(
      2,
    );
    expect(JSON.parse(s.values.get(STATE_KEY)!).history).toEqual([]);
  },
);
it.each(['edit', 'delete'])(
  'never overwrites a user %s after partially accepted templates',
  async (action) => {
    const s = await setup();
    s.fail(3);
    await s.controller.accept(assignment(), complete);
    s.fail(0);
    const template = s.store
      .getSnapshot()
      .data.templates.find((t) => t.id === 'program-accept-1-A')!;
    if (action === 'edit')
      await s.store.updateTemplate(template.id, {
        ...template,
        name: 'My edited day',
      });
    else await s.store.deleteTemplate(template.id);
    const before = JSON.stringify(s.store.getSnapshot().data);
    expect((await s.controller.recover()).status).toBe('conflict');
    expect(JSON.stringify(s.store.getSnapshot().data)).toBe(before);
  },
);
it('blocks a whole unmapped program and keeps damaged storage untouched', async () => {
  const s = await setup();
  const noCore = exerciseLibrary.filter(
    (e) => e.id !== 'standing-cable-anti-rotation-press',
  );
  const blocked = new ProgramAcceptance(
    s.repo,
    s.store,
    async () => {},
    noCore,
  );
  expect((await blocked.accept(assignment(), complete)).status).toBe('blocked');
  expect(s.values.has(PROGRAM_KEY)).toBe(false);
  s.values.set(PROGRAM_KEY, '{');
  expect((await s.controller.recover()).status).toBe('pending');
  expect(s.values.get(PROGRAM_KEY)).toBe('{');
});
it('drains in-flight acceptance before reset removes its key and installation marker', async () => {
  const s = await setup();
  const saving = s.controller.accept(assignment(), complete);
  s.controller.invalidate();
  await resetLocalData(s.storage, () => s.controller.waitForPendingWrites());
  await saving;
  s.store.resetAfterLocalDataRemoval();
  expect(s.values.has(PROGRAM_KEY)).toBe(false);
  expect(s.store.getSnapshot().data.activeWorkout).toBeNull();
});

it('rejects an incomplete supplied template batch before saving any proposal', async () => {
  const s = await setup();
  const forged = { ...assignment(), templates: [] };
  expect((await s.controller.accept(forged, complete)).status).toBe('blocked');
  expect(s.values.has(PROGRAM_KEY)).toBe(false);
});

it('queues a new proposal behind recovery without acknowledging the old assignment as the new one', async () => {
  const s = await setup();
  await s.controller.accept(assignment(), complete);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const load = jest.spyOn(s.repo, 'load');
  load.mockImplementationOnce(async () => {
    await gate;
    return { version: 1, assignment: assignment(), pending: null };
  });
  const recovering = s.controller.recover();
  const next = makeAssignment(
    selectProgram('general_fitness', 'beginner')!,
    'accept-2',
    '2026-10-11',
  );
  const accepting = s.controller.accept(next, {
    ...complete,
    answers: { ...complete.answers, goal: 'general_fitness' },
  });
  release();
  expect((await recovering).assignment?.id).toBe('accept-1');
  expect((await accepting).assignment?.id).toBe('accept-2');
  expect((await s.repo.load()).assignment?.id).toBe('accept-2');
  expect(
    s.store
      .getSnapshot()
      .data.templates.filter((t) => t.id.startsWith('program-accept-2-')),
  ).toHaveLength(2);
});
it.each([
  null,
  { offset: 7, minutes: 20, intensity: 'moderate' },
  { offset: 0, minutes: 0, intensity: 'moderate' },
  { offset: 0, minutes: 20, intensity: 'vigorous' },
])(
  'rejects malformed cardio guidance without exposing it to Home or overwriting workouts: %p',
  async (entry) => {
    const s = await setup();
    const saved = makeAssignment(
      selectProgram('general_fitness', 'beginner')!,
      'accept-1',
      '2026-10-11',
    );
    const raw = JSON.stringify({
      version: 1,
      assignment: { ...saved, program: { ...saved.program, cardio: [entry] } },
      pending: null,
    });
    s.values.set(PROGRAM_KEY, raw);
    const before = JSON.stringify(s.store.getSnapshot().data);
    await expect(s.repo.load()).rejects.toThrow('Saved program is unavailable');
    expect((await s.controller.recover()).status).toBe('pending');
    expect(s.values.get(PROGRAM_KEY)).toBe(raw);
    expect(JSON.stringify(s.store.getSnapshot().data)).toBe(before);
  },
);
it('blocks a known minor at the acceptance boundary before any writes', async () => {
  const s = await setup();
  expect(
    (
      await s.controller.accept(assignment(), {
        ...complete,
        answers: { ...complete.answers, age: '15' },
      })
    ).status,
  ).toBe('blocked');
  expect(s.values.has(PROGRAM_KEY)).toBe(false);
});
it('blocks recovery of an ineligible pending adult program while keeping saved workouts accessible', async () => {
  const s = await setup();
  await s.repo.save({
    version: 1,
    assignment: null,
    pending: {
      assignment: assignment(),
      onboarding: { ...complete, answers: { ...complete.answers, age: '15' } },
    },
  });
  const before = JSON.stringify(s.store.getSnapshot().data);
  expect((await s.controller.recover()).status).toBe('blocked');
  expect(JSON.stringify(s.store.getSnapshot().data)).toBe(before);
  expect((await s.repo.load()).pending).not.toBeNull();
});

it('saves phases once across stale edits and recognizes an interrupted write that committed', async () => {
  const { controller, store, repo, fail } = await setup();
  const original = assignment();
  await controller.accept(original, complete);
  const before = store.getSnapshot().data;
  const phase = {
    id: 'phase',
    name: 'Strength block',
    goal: 'get_stronger' as const,
    startWeekIndex: 1,
    weekCount: 2,
    targets: [],
  };
  fail(1);
  const saved = await controller.changePhases(original, [phase]);
  expect(saved.status).toBe('accepted');
  expect((await repo.load()).assignment?.program.phases).toEqual([phase]);
  expect((await controller.changePhases(original, [])).status).toBe('conflict');
  expect(store.getSnapshot().data).toEqual(before);
  fail(0);
  expect((await controller.changePhases(saved.assignment!, [])).status).toBe(
    'accepted',
  );
  expect((await repo.load()).assignment?.program.phases).toEqual([]);
});

it('protects an active program workout and keeps logged history and completion on restore', async () => {
  const s = await setup();
  const current = assignment();
  await s.controller.accept(current, complete);
  const slot = projectProgramWeek(current, [], current.startDate).slots[0];
  const template = current.templates.find(({ id }) => id === slot.templateId)!;
  s.store.start(template, slot.context);
  await s.store.waitForPendingWrites();
  const active = s.store.getSnapshot().data.activeWorkout;
  expect((await s.controller.changeArchive(current.id, 'archive')).status).toBe(
    'conflict',
  );
  expect(s.store.getSnapshot().data.activeWorkout).toBe(active);

  const started = Date.now() - 60000;
  const session = {
    ...startWorkout(template, exerciseLibrary, started),
    programSlot: slot.context,
  };
  Object.assign(session.exercises[0].sets[0], {
    weight: '35',
    reps: '8',
    completedAt: started + 1000,
  });
  const workout = finishWorkout(session, started + 2000);
  const state = {
    ...s.store.getSnapshot().data,
    history: [workout],
    activeWorkout: null,
  };
  await new WorkoutRepository(s.storage).save(state);
  await s.store.load();
  const storedState = s.values.get(STATE_KEY);
  expect((await s.controller.changeArchive(current.id, 'archive')).status).toBe(
    'accepted',
  );
  expect(s.values.get(STATE_KEY)).toBe(storedState);
  expect((await s.controller.recover()).archived).toEqual([current]);
  expect(await s.controller.changeArchive(current.id, 'archive')).toMatchObject(
    {
      status: 'accepted',
      archived: [current],
    },
  );
  const restored = await s.controller.changeArchive(current.id, 'restore');
  expect(restored.assignment).toEqual(current);
  expect(await s.controller.changeArchive(current.id, 'restore')).toEqual(
    restored,
  );
  expect(s.values.get(STATE_KEY)).toBe(storedState);
  expect(
    projectProgramWeek(restored.assignment!, state.history, current.startDate)
      .slots[0].completedWorkoutIds,
  ).toEqual([workout.id]);
});

it('keeps replaced programs and never silently switches the current assignment on restore', async () => {
  const s = await setup();
  const current = assignment();
  const next = makeAssignment(current.program, 'accept-2', current.startDate);
  await s.controller.accept(current, complete);
  expect((await s.controller.accept(next, complete)).archived).toEqual([
    current,
  ]);
  expect((await s.controller.changeArchive(current.id, 'restore')).status).toBe(
    'conflict',
  );
  expect((await s.repo.load()).assignment).toEqual(next);
  await s.controller.changeArchive(next.id, 'archive');
  expect(await s.controller.changeArchive(current.id, 'restore')).toMatchObject(
    {
      assignment: current,
      archived: [next],
    },
  );
});

it('reconciles an archive write that committed before reporting an error', async () => {
  const s = await setup();
  const current = assignment();
  await s.controller.accept(current, complete);
  s.fail(1);
  expect(await s.controller.changeArchive(current.id, 'archive')).toMatchObject(
    {
      status: 'accepted',
      archived: [current],
    },
  );
  expect((await s.repo.load()).assignment).toBeNull();
});

it('keeps the assignment current when archive storage fails and allows retry', async () => {
  const s = await setup();
  const current = assignment();
  await s.controller.accept(current, complete);
  jest.spyOn(s.repo, 'save').mockRejectedValueOnce(Error('write failed'));
  expect((await s.controller.changeArchive(current.id, 'archive')).status).toBe(
    'pending',
  );
  expect((await s.repo.load()).assignment).toEqual(current);
  expect(await s.controller.changeArchive(current.id, 'archive')).toMatchObject(
    {
      status: 'accepted',
      archived: [current],
    },
  );
});

it('assigns from Gym without replaying onboarding, even on recovery, and rejects stale replacements', async () => {
  const { controller, repo, values, fail, store } = await setup();
  const next = assignment();
  const profile = JSON.stringify({
    ...complete,
    answers: { displayName: 'Person' },
  });
  values.set(ONBOARDING_KEY, profile);
  fail(1);
  expect(
    (await controller.accept(next, complete, { expected: null })).status,
  ).toBe('pending');
  expect((await repo.load()).pending?.preserveProfile).toBe(true);
  const restarted = new ProgramAcceptance(repo, store, async () => {
    throw Error('must not save profile');
  });
  expect((await restarted.recover()).assignment).toEqual(next);
  const replacement = makeAssignment(
    next.program,
    'replacement',
    next.startDate,
  );
  expect(
    (await restarted.accept(replacement, complete, { expected: null })).status,
  ).toBe('conflict');
  expect(
    (await restarted.accept(replacement, complete, { expected: next }))
      .archived,
  ).toEqual([next]);
  expect((await repo.load()).assignment?.id).toBe('replacement');
  expect(values.get(ONBOARDING_KEY)).toEqual(profile);
});
