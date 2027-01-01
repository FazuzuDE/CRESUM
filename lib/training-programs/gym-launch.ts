import { exerciseLibrary } from '../exercise-library';
import type { TrainingGoal, TrainingExperience } from '../onboarding';
import type { WorkoutSession } from '../workout-model';
import { makeAssignment, type ProgramAssignment } from './assignment';
import { trainingPrograms } from './catalog';
import type { ProgramDefinition } from './model';
import { projectProgramReadiness } from './readiness';
import { starterProgram, starterProgramGoals } from './starter-programs';
import {
  addCalendarDays,
  adjustProgramSchedule,
  projectProgramWeek,
} from './schedule';

// Approximate gym time only. Never change prescriptions to meet a time budget.
export function gymMinutes(program: ProgramDefinition, key: string) {
  const day = program.days.find((d) => d.key === key)!;
  const seconds = day.movements.reduce(
    (sum, m) =>
      sum +
      90 +
      m.sets * (m.repMax * 4 * (m.perSide ? 2 : 1)) +
      (m.sets - 1) * m.restMax,
    0,
  );
  const slot = program.schedule[0].find((s) => s.dayKey === key);
  const cardio = slot
    ? program.cardio
        .filter((c) => c.offset === slot.offset && c.activity)
        .reduce((n, c) => n + c.minutes, 0)
    : 0;
  return (
    Math.ceil(
      (5 +
        seconds / 60 +
        cardio +
        (day.hold ? (day.hold.sets * day.hold.maxSeconds) / 60 : 0)) /
        5,
    ) * 5
  );
}
export function gymPrograms(experience: TrainingExperience) {
  return [
    ...trainingPrograms.filter((p) => p.experience === experience),
    ...starterProgramGoals.map((goal) => starterProgram(goal, experience)),
  ].filter((p) => projectProgramReadiness(p, exerciseLibrary).ready);
}
export function peakMinutes(p: ProgramDefinition) {
  return Math.max(...p.days.map((d) => gymMinutes(p, d.key)));
}
export function matchGymPrograms(
  programs: ProgramDefinition[],
  goal: TrainingGoal,
  count: number,
  budget: number,
) {
  // Show alternatives from the same goal explicitly when there is no exact fit.
  const rank = (p: ProgramDefinition) =>
    Math.abs(p.schedule[0].length - count) * 1000 +
    Math.max(0, peakMinutes(p) - budget) * 10 +
    Math.abs(peakMinutes(p) - budget);
  return programs
    .filter((p) => p.goal === goal)
    .sort((a, b) => rank(a) - rank(b));
}
export function proposeGymWeek(
  program: ProgramDefinition,
  dates: number[],
  startDate: string,
  id: string,
) {
  const adjusted = adjustProgramSchedule(
    program,
    [...dates].sort((a, b) => a - b),
  );
  return makeAssignment(adjusted, id, startDate);
}
// Offsets belong to assignment weeks. Rebasing them on today shifts weekdays.
export function nextGymScheduleStart(a: ProgramAssignment, today: string) {
  const start = projectProgramWeek(a, [], today).days[0].date;
  return start < today ? addCalendarDays(start, 7) : start;
}
export function nextGymWeek(
  a: ProgramAssignment,
  history: WorkoutSession[],
  today: string,
) {
  const week = projectProgramWeek(a, history, today);
  if (week.nextSlot || a.scheduleSkipped) return week;
  return projectProgramWeek(a, history, addCalendarDays(week.days[0].date, 7));
}
export function gymCover(goal: TrainingGoal, key?: string) {
  if (['L', 'universal-2'].includes(key ?? '')) return '12';
  if (key === 'universal-3') return '13';
  return goal === 'general_fitness'
    ? '02'
    : goal === 'lose_weight'
      ? '03'
      : goal === 'build_muscle'
        ? '12'
        : '09';
}
