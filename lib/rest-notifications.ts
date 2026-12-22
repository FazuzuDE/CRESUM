import type { WorkoutSession } from './workout-model';

export const REST_NOTIFICATION_PREFIX = 'cresum.rest.';
export type RestDeadline = Pick<
  WorkoutSession,
  'id' | 'restEndsAt' | 'finishedAt'
>;

type ScheduledRest = { identifier: string; title?: string | null };
type NotificationPort = {
  list: () => Promise<readonly ScheduledRest[]>;
  cancel: (identifier: string) => Promise<void>;
  schedule: (
    identifier: string,
    deadline: number,
    title: string,
  ) => Promise<void>;
};

export class RestNotifications {
  private pending: Promise<void> = Promise.resolve();
  private revision = 0;

  constructor(
    private readonly port: NotificationPort,
    private readonly clock: () => number = Date.now,
  ) {}

  reconcile(rest: RestDeadline | null, title: string, allowed: boolean) {
    const revision = ++this.revision;
    this.pending = this.pending
      .then(async () => {
        if (revision !== this.revision) return;
        const scheduled = (await this.port.list()).filter(({ identifier }) =>
          identifier.startsWith(REST_NOTIFICATION_PREFIX),
        );
        if (revision !== this.revision) return;
        const deadline = rest?.restEndsAt;
        const identifier =
          allowed &&
          rest &&
          rest.finishedAt === undefined &&
          deadline !== undefined &&
          deadline > this.clock()
            ? REST_NOTIFICATION_PREFIX + rest.id + '.' + deadline
            : undefined;
        const retained = scheduled.some(
          (item) => item.identifier === identifier && item.title === title,
        );
        let canceledObsolete = true;
        for (const item of scheduled) {
          if (revision !== this.revision) return;
          if (item.identifier === identifier && item.title === title) continue;
          try {
            await this.port.cancel(item.identifier);
          } catch {
            canceledObsolete = false;
          }
        }
        if (
          canceledObsolete &&
          !retained &&
          identifier &&
          deadline !== undefined &&
          deadline > this.clock() &&
          revision === this.revision
        )
          await this.port.schedule(identifier, deadline, title);
      })
      .catch(() => {
        // Delivery failures must never interfere with workout persistence.
      });
    return this.pending;
  }
}
