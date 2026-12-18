import type { WorkoutSession } from './workout-model';

// Elapsed time is an interval. Keep total hours even across multiple days.
export function workoutClockParts(milliseconds: number) {
  const total = Number.isFinite(milliseconds)
    ? Math.max(0, Math.floor(milliseconds / 1000))
    : 0;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = total % 60;
  return hours ? [hours, minutes, seconds] : [minutes, seconds];
}

export const duration = (milliseconds: number) =>
  workoutClockParts(milliseconds)
    .map((value) => String(value).padStart(2, '0'))
    .join(':');

export type WorkoutTimeContext = {
  utcOffsetMinutes: number;
  timeZone?: string;
};

const validOffset = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  Math.abs(value) < 1440;

const validZoneName = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.length <= 128 &&
  value === value.trim() &&
  /^[A-Za-z][A-Za-z0-9._+-]*(?:\/[A-Za-z0-9._+-]+)*$/.test(value);

export function captureWorkoutTime(
  epochMs: number,
): WorkoutTimeContext | undefined {
  const offset = -new Date(epochMs).getTimezoneOffset();
  if (
    !validOffset(offset) ||
    !Number.isFinite(new Date(epochMs + offset * 60_000).getTime())
  )
    return undefined;

  let timeZone: string | undefined;
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (validZoneName(zone)) timeZone = zone;
  } catch {
    // The device offset still preserves the wall-clock time without an IANA ID.
  }
  return timeZone
    ? { utcOffsetMinutes: offset || 0, timeZone }
    : { utcOffsetMinutes: offset || 0 };
}

export function readWorkoutTime(
  value: unknown,
  epochMs: number,
): WorkoutTimeContext | undefined {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value) ||
    !('utcOffsetMinutes' in value) ||
    !validOffset(value.utcOffsetMinutes) ||
    !Number.isFinite(
      new Date(epochMs + value.utcOffsetMinutes * 60_000).getTime(),
    )
  )
    return undefined;
  const { utcOffsetMinutes } = value;
  if (!('timeZone' in value) || value.timeZone === undefined)
    return { utcOffsetMinutes };
  return validZoneName(value.timeZone)
    ? { utcOffsetMinutes, timeZone: value.timeZone }
    : undefined;
}

export const workoutCompletionAt = (session: WorkoutSession): number =>
  session.finishedAt ?? session.startedAt;

export const workoutCompletionContext = (session: WorkoutSession) =>
  session.finishedAt === undefined
    ? session.startTimeContext
    : session.finishTimeContext;

export const workoutWallTime = (epochMs: number, time: WorkoutTimeContext) =>
  epochMs + time.utcOffsetMinutes * 60_000;

function calendarDay(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function localCalendarDay(epochMs: number): string {
  const date = new Date(epochMs);
  return calendarDay(date.getFullYear(), date.getMonth(), date.getDate());
}

export function workoutCompletionDay(session: WorkoutSession): string {
  const epochMs = workoutCompletionAt(session);
  const time = workoutCompletionContext(session);
  if (!time) return localCalendarDay(epochMs);
  const date = new Date(workoutWallTime(epochMs, time));
  return calendarDay(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
}
