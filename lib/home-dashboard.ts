import { isCardioExerciseId } from './cardio-timer';
import { findExercise } from './exercise-library';
import { volume } from './workout-metrics';
import { localCalendarDay, workoutCompletionDay } from './workout-time';
import { filterProgressWorkouts } from './progress-periods';
import { exerciseIdsMatch } from './workout-engine';
import type { ProgramAssignment } from './training-programs/assignment';
import type { ProgramExerciseOrder } from './training-programs/exercise-order';
import {
  addCalendarDays,
  localDate,
  projectProgramWeek,
  templateForProgramSlot,
} from './training-programs/schedule';
import { validPlannedSets } from './planned-exercise';
import type { WorkoutSession, WorkoutTemplate } from './workout-model';

export const HOME_WIDGET_LAYOUT = [
  {
    id: 'week',
    supportedSizes: ['icon', 'strip', 'column', 'small', 'medium'],
    defaultSize: 'medium',
  },
  { id: 'primary', supportedSizes: ['medium'], defaultSize: 'medium' },
  {
    id: 'summary',
    supportedSizes: ['icon', 'strip', 'column', 'small', 'medium'],
    defaultSize: 'medium',
  },
  {
    id: 'latest',
    supportedSizes: ['icon', 'strip', 'column', 'small', 'medium'],
    defaultSize: 'medium',
  },
  {
    id: 'templates',
    supportedSizes: ['icon', 'strip', 'column', 'small', 'medium'],
    defaultSize: 'medium',
  },
] as const;

export type HomeTemplateDetails = {
  template: WorkoutTemplate;
  availableCount: number;
  stationCount?: number;
  count: string;
  preview: string;
  plannedSetCount: number;
};

export function templateDetails(
  template: WorkoutTemplate,
): HomeTemplateDetails {
  const available = template.exerciseIds.flatMap((id) => {
    const exercise = findExercise(id);
    return exercise ? [exercise] : [];
  });
  const unavailable = template.exerciseIds.length - available.length;
  const grouped = template.plannedExercises?.some((e) => e.exerciseGroup);
  const stationCount = grouped
    ? new Set(
        available.map(
          (e) =>
            template.plannedExercises?.find((p) => p.exerciseId === e.id)
              ?.exerciseGroup?.id ?? e.id,
        ),
      ).size
    : undefined;
  return {
    template,
    availableCount: available.length,
    ...(template.slots?.length
      ? {
          stationCount:
            (stationCount ?? available.length) + template.slots.length,
        }
      : stationCount === undefined
        ? {}
        : { stationCount }),
    plannedSetCount: available.reduce(
      (total, exercise) => {
        if (isCardioExerciseId(exercise.id)) return total;
        const planned = template.plannedExercises?.find((item) =>
          exerciseIdsMatch(item.exerciseId, exercise.id),
        );
        return (
          total + (planned && validPlannedSets(planned.sets) ? planned.sets : 3)
        );
      },
      template.slots?.reduce((n, s) => n + s.sets, 0) ?? 0,
    ),
    count: unavailable
      ? `${available.length} available · ${unavailable} unavailable`
      : `${available.length} exercise${available.length === 1 ? '' : 's'}`,
    preview: available
      .slice(0, 3)
      .map((exercise) => exercise.name)
      .join(' · '),
  };
}

export function projectHomeProgram(
  assignment: ProgramAssignment | null | undefined,
  history: WorkoutSession[],
  templates: WorkoutTemplate[],
  now: number,
  exerciseOrders?: readonly ProgramExerciseOrder[],
) {
  if (!assignment || assignment.scheduleSkipped) return null;
  const today = localDate(new Date(now));
  const findUpcoming = (
    slots: ReturnType<typeof projectProgramWeek>['slots'],
  ) =>
    slots.find(
      (slot) => slot.date >= today && !slot.completedWorkoutIds.length,
    );
  const slot =
    findUpcoming(projectProgramWeek(assignment, history, today).slots) ??
    findUpcoming(
      projectProgramWeek(assignment, history, addCalendarDays(today, 7)).slots,
    );
  if (!slot) return null;
  const isToday = slot.date === today;
  try {
    return {
      slot,
      isToday,
      details: templateDetails(
        templateForProgramSlot(assignment, templates, slot, exerciseOrders),
      ),
    };
  } catch {
    return { slot, isToday, details: null };
  }
}

export function shouldShowLatestWorkout(
  latestId: string | undefined,
  primaryResultId: string | undefined,
): boolean {
  return latestId === undefined || latestId !== primaryResultId;
}

export function projectHomeDashboard(
  history: WorkoutSession[],
  activeWorkout: WorkoutSession | null,
  templates: WorkoutTemplate[],
  now = Date.now(),
) {
  const completed = filterProgressWorkouts(history, 'ALL', now);
  const fourWeeksStart = new Date(now);
  fourWeeksStart.setDate(fourWeeksStart.getDate() - 28);
  const recent = completed.filter(
    (session) => session.finishedAt! >= fourWeeksStart.getTime(),
  );
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const today = new Date(now);
  const completionsByDay = new Map<string, number>();
  for (const session of completed) {
    const day = workoutCompletionDay(session);
    completionsByDay.set(day, (completionsByDay.get(day) ?? 0) + 1);
  }
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return {
      timestamp: date.getTime(),
      dayOfMonth: date.getDate(),
      isToday: date.toDateString() === today.toDateString(),
      completedCount:
        completionsByDay.get(localCalendarDay(date.getTime())) ?? 0,
    };
  });
  const detailedTemplates = templates.map(templateDetails);
  const featuredIndex = detailedTemplates.findIndex(
    (item) => item.availableCount > 0 || !!item.template.slots?.length,
  );
  const latest = completed.reduce<WorkoutSession | undefined>(
    (last, session) =>
      !last || (session.finishedAt ?? 0) > (last.finishedAt ?? 0)
        ? session
        : last,
    undefined,
  );
  return {
    fourWeeks: {
      totalVolume: recent.reduce(
        (total, session) => total + volume(session),
        0,
      ),
      completedCount: recent.length,
    },
    week: {
      days,
      completedCount: days.reduce(
        (total, day) => total + day.completedCount,
        0,
      ),
    },
    totalVolume: history.reduce((total, session) => total + volume(session), 0),
    completedCount: history.length,
    latestWorkout: latest ? { session: latest, volume: volume(latest) } : null,
    primaryTemplate: detailedTemplates[featuredIndex],
    otherTemplates: detailedTemplates.filter(
      (_, index) => activeWorkout || index !== featuredIndex,
    ),
  };
}
