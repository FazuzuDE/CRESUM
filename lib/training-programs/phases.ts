import { validPlannedSets } from '../planned-exercise';
import type { TrainingGoal } from '../onboarding';
import type { ProgramDefinition, ProgramPhaseSnapshot } from './model';

const goals: readonly TrainingGoal[] = [
  'build_muscle',
  'get_stronger',
  'general_fitness',
  'lose_weight',
  'universal',
];

export const isProgramGoal = (value: unknown): value is TrainingGoal =>
  goals.includes(value as TrainingGoal);

export function isProgramPhaseSnapshot(
  value: unknown,
): value is ProgramPhaseSnapshot {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const phase = value as Partial<ProgramPhaseSnapshot>;
  return (
    typeof phase.id === 'string' &&
    /^[a-zA-Z0-9-]+$/.test(phase.id) &&
    typeof phase.name === 'string' &&
    Boolean(phase.name.trim()) &&
    isProgramGoal(phase.goal) &&
    (phase.instructions === undefined ||
      (typeof phase.instructions === 'string' &&
        Boolean(phase.instructions.trim())))
  );
}

export function validProgramPhases({ phases, days }: ProgramDefinition) {
  if (phases === undefined) return true;
  if (
    !Array.isArray(phases) ||
    phases.some(
      (phase) =>
        !isProgramPhaseSnapshot(phase) ||
        !Number.isSafeInteger(phase.startWeekIndex) ||
        phase.startWeekIndex < 0 ||
        !Number.isSafeInteger(phase.weekCount) ||
        phase.weekCount < 1 ||
        !Number.isSafeInteger(phase.startWeekIndex + phase.weekCount) ||
        !Array.isArray(phase.targets) ||
        phase.targets.some(
          (target) =>
            !target ||
            typeof target.dayKey !== 'string' ||
            typeof target.exerciseId !== 'string' ||
            !validPlannedSets(target.sets) ||
            !Number.isSafeInteger(target.repMin) ||
            !Number.isSafeInteger(target.repMax) ||
            target.repMin < 1 ||
            target.repMax < target.repMin ||
            target.repMax > 1000 ||
            days
              .find((day) => day.key === target.dayKey)
              ?.movements.filter(
                (movement) => movement?.exerciseId === target.exerciseId,
              ).length !== 1,
        ) ||
        new Set(
          phase.targets.map(({ dayKey, exerciseId }) =>
            JSON.stringify([dayKey, exerciseId]),
          ),
        ).size !== phase.targets.length,
    )
  )
    return false;
  const ordered = [...phases].sort(
    (left, right) => left.startWeekIndex - right.startWeekIndex,
  );
  return (
    new Set(ordered.map(({ id }) => id)).size === ordered.length &&
    ordered.every((phase, index) => {
      const previous = ordered[index - 1];
      return (
        !previous ||
        previous.startWeekIndex + previous.weekCount <= phase.startWeekIndex
      );
    })
  );
}

export const phaseForProgramWeek = (
  program: ProgramDefinition,
  weekIndex: number,
) =>
  program.phases?.find(
    ({ startWeekIndex, weekCount }) =>
      weekIndex >= startWeekIndex && weekIndex < startWeekIndex + weekCount,
  );
