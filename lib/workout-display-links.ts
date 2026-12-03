import type { WorkoutSession } from './workout-model';

const root = 'cresum:///?workoutActivity=';
export const openWorkoutDisplayUrl = root + 'open';

type RestAction = 'extend' | 'skip';
type RestCommand = { action: RestAction; sessionId: string; deadline: number };
export type WorkoutDisplayLink = { action: 'open' } | RestCommand;

export function restDisplayUrl(
  action: RestAction,
  sessionId: string,
  deadline: number,
) {
  return (
    root +
    action +
    '&session=' +
    encodeURIComponent(sessionId) +
    '&deadline=' +
    deadline
  );
}

export function parseWorkoutDisplayLink(
  url: string,
): WorkoutDisplayLink | undefined {
  if (/^cresum:\/\/\/?\?workoutActivity=open$/.test(url))
    return { action: 'open' };
  const command =
    /^cresum:\/\/\/?\?workoutActivity=(extend|skip)&session=([^&#]+)&deadline=(\d+)$/.exec(
      url,
    );
  if (!command) return;
  const [, action, encoded, timestamp] = command;
  const deadline = Number(timestamp);
  if (!Number.isSafeInteger(deadline) || deadline <= 0) return;
  try {
    return {
      action: action === 'extend' ? 'extend' : 'skip',
      sessionId: decodeURIComponent(encoded),
      deadline,
    };
  } catch {
    return;
  }
}

export function isCurrentRestCommand(
  command: RestCommand,
  session: Pick<WorkoutSession, 'id' | 'finishedAt' | 'restEndsAt'>,
  now: number,
) {
  return (
    session.finishedAt === undefined &&
    session.id === command.sessionId &&
    session.restEndsAt === command.deadline &&
    command.deadline > now
  );
}
