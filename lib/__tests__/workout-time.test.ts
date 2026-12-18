import { formatWorkoutCompletion } from '../i18n/format';
import { filterHistory } from '../history-filter';
import {
  captureWorkoutTime,
  duration,
  localCalendarDay,
  readWorkoutTime,
  workoutCompletionDay,
} from '../workout-time';
import type { WorkoutSession } from '../workout-model';

const finishedAt = Date.UTC(2026, 11, 1, 23, 30);
const saved: WorkoutSession = {
  id: 'travel',
  templateId: 'plan',
  name: 'Training',
  startedAt: finishedAt - 3_600_000,
  startTimeContext: { timeZone: 'Europe/Berlin', utcOffsetMinutes: 60 },
  finishedAt,
  finishTimeContext: { timeZone: 'Europe/Berlin', utcOffsetMinutes: 60 },
  currentExerciseIndex: 0,
  restDurationSeconds: 90,
  exercises: [],
};

it('uses the saved completion day for filtering and displays the saved wall time', () => {
  const localPickerDate = new Date(2026, 11, 2).getTime();
  const day = {
    mode: 'range' as const,
    count: 0,
    from: localPickerDate,
    to: localPickerDate,
  };
  const time = {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  } as const;

  expect(workoutCompletionDay(saved)).toBe('2026-12-02');
  expect(filterHistory([saved], day)).toEqual([saved]);
  expect(
    filterHistory([saved], { ...day, to: new Date(2026, 11, 3).getTime() }),
  ).toEqual([saved]);
  expect(formatWorkoutCompletion('en', saved, time)).toBe('00:30');
  expect(saved.finishedAt! - saved.startedAt).toBe(3_600_000);
});

it('uses the previous device-local fallback for a record with unknown completion context', () => {
  const before = { ...saved, finishTimeContext: undefined };
  expect(workoutCompletionDay(before)).toBe(localCalendarDay(finishedAt));
});

it('distinguishes the offsets on both sides of a fall-back transition', () => {
  const first = Date.UTC(2026, 9, 25, 0, 30);
  const second = Date.UTC(2026, 9, 25, 1, 30);
  const options = {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  } as const;
  const before = {
    ...saved,
    finishedAt: first,
    finishTimeContext: { timeZone: 'Europe/Berlin', utcOffsetMinutes: 120 },
  };
  const after = {
    ...saved,
    finishedAt: second,
    finishTimeContext: { timeZone: 'Europe/Berlin', utcOffsetMinutes: 60 },
  };
  expect(formatWorkoutCompletion('en', before, options)).toBe('02:30');
  expect(formatWorkoutCompletion('en', after, options)).toBe('02:30');
  expect(after.finishedAt - before.finishedAt).toBe(3_600_000);
});

it('keeps the offset when the runtime cannot report an IANA zone', () => {
  const offset = jest
    .spyOn(Date.prototype, 'getTimezoneOffset')
    .mockReturnValue(-345);
  const formatter = jest
    .spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions')
    .mockImplementation(() => {
      throw new Error('zone unavailable');
    });
  try {
    expect(captureWorkoutTime(finishedAt)).toEqual({ utcOffsetMinutes: 345 });
    expect(readWorkoutTime({ utcOffsetMinutes: 345 }, finishedAt)).toEqual({
      utcOffsetMinutes: 345,
    });
    expect(
      readWorkoutTime({ utcOffsetMinutes: 1440 }, finishedAt),
    ).toBeUndefined();
    expect(
      readWorkoutTime({ timeZone: 'UTC\n', utcOffsetMinutes: 0 }, finishedAt),
    ).toBeUndefined();
  } finally {
    offset.mockRestore();
    formatter.mockRestore();
  }
});

it.each([
  [-1, '00:00'],
  [0, '00:00'],
  [90_000, '01:30'],
  [3_599_999, '59:59'],
  [3_600_000, '01:00:00'],
  [3_661_999, '01:01:01'],
  [86_400_000, '24:00:00'],
  [(4426 * 60 + 42) * 1000, '73:46:42'],
  [(9901 * 60 + 26) * 1000, '165:01:26'],
] as const)('formats %d milliseconds as elapsed time %s', (ms, expected) => {
  expect(duration(ms)).toBe(expected);
});
