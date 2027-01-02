import {
  gymPrograms,
  matchGymPrograms,
  nextGymScheduleStart,
  nextGymWeek,
  peakMinutes,
  proposeGymWeek,
} from '../training-programs/gym-launch';
import { projectProgramWeek } from '../training-programs/schedule';
import { starterProgram } from '../training-programs/starter-programs';
import { makeAssignment } from '../training-programs/assignment';
import type { WorkoutSession } from '../workout-model';
it('ranks available programs and keeps real prescriptions when the budget is too short', () => {
  const programs = gymPrograms('experienced');
  const before = JSON.stringify(programs);
  const best = matchGymPrograms(programs, 'build_muscle', 4, 45)[0];
  expect(best.schedule[0]).toHaveLength(4);
  expect(peakMinutes(best)).toBeGreaterThan(0);
  expect(
    matchGymPrograms(programs, 'general_fitness', 2, 45)[0].schedule[0],
  ).toHaveLength(2);
  expect(JSON.stringify(programs)).toBe(before);
});
it('previews valid dates across a month boundary and rejects partial, duplicate and unsafe schedules', () => {
  const p = gymPrograms('beginner').find(
    (x) => x.revision === 1 && x.goal === 'get_stronger',
  )!;
  const preview = proposeGymWeek(p, [5, 1, 3], '2027-01-30', 'preview');
  expect(
    projectProgramWeek(preview, [], '2027-01-30').slots.map((s) => s.date),
  ).toEqual(['2027-01-31', '2027-02-02', '2027-02-04']);
  for (const offsets of [
    [1, 2],
    [0, 2, 2],
    [0, 1, 2],
  ])
    expect(() => proposeGymWeek(p, offsets, '2027-01-30', 'invalid')).toThrow();
});
it('uses the next real program week when all three sessions are over and leaves skipped schedules unassigned', () => {
  const p = starterProgram('universal', 'some');
  const a = makeAssignment(p, 'week', '2027-01-04');
  const slots = projectProgramWeek(a, [], '2027-01-04').slots;
  const history = slots.map(({ context }) => ({
    id: String(context.slotIndex),
    programSlot: context,
    finishedAt: 123,
    exercises: [{ sets: [{ completedAt: 1 }] }],
  })) as WorkoutSession[];
  expect(nextGymWeek(a, history, '2027-01-08').nextSlot?.date).toBe(
    '2027-01-11',
  );
  expect(
    nextGymWeek({ ...a, scheduleSkipped: true }, [], '2027-01-08').nextSlot,
  ).toBeUndefined();
});

it('keeps the original weekdays when opening schedule settings midweek or before launch', () => {
  const a = makeAssignment(
    starterProgram('universal', 'some'),
    'schedule',
    '2027-01-25',
  );
  expect(nextGymScheduleStart(a, '2027-01-20')).toBe('2027-01-25');
  expect(nextGymScheduleStart(a, '2027-01-25')).toBe('2027-01-25');
  expect(nextGymScheduleStart(a, '2027-01-28')).toBe('2027-02-01');
  expect(nextGymScheduleStart(a, '2027-02-10')).toBe('2027-02-15');
});
