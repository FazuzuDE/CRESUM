import type { RestDeadline } from './rest-notifications';

/** A single in-process foreground cue for the committed active rest deadline.
 * Native notifications retain responsibility for background delivery.
 */
export class RestExpiryFeedback {
  private foreground = false;
  private current?: { id: string; deadline: number; consumed: boolean };
  private timer?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly notify: () => void,
    private readonly clock: () => number = Date.now,
  ) {}

  observe = (rest: RestDeadline | null) => {
    const deadline = rest?.restEndsAt;
    const valid =
      rest &&
      rest.finishedAt === undefined &&
      deadline !== undefined &&
      Number.isFinite(deadline)
        ? { id: rest.id, deadline }
        : undefined;
    if (
      valid?.id === this.current?.id &&
      valid?.deadline === this.current?.deadline
    )
      return;
    this.clear();
    this.current = valid
      ? { ...valid, consumed: valid.deadline <= this.clock() }
      : undefined;
    this.arm();
  };

  setForeground = (foreground: boolean) => {
    if (foreground === this.foreground) return;
    this.foreground = foreground;
    this.clear();
    // Never replay a deadline that expired while the app was suspended.
    if (foreground && this.current && this.current.deadline <= this.clock())
      this.current.consumed = true;
    this.arm();
  };

  private clear() {
    clearTimeout(this.timer);
    this.timer = undefined;
  }

  private arm() {
    const current = this.current;
    if (!this.foreground || !current || current.consumed) return;
    this.timer = setTimeout(
      () => {
        this.timer = undefined;
        if (!this.foreground || this.current !== current || current.consumed)
          return;
        if (this.clock() < current.deadline) {
          this.arm();
          return;
        }
        // A clock adjustment or a repeated repository callback cannot replay it.
        current.consumed = true;
        try {
          this.notify();
        } catch {
          // Optional feedback must not interfere with persistence or navigation.
        }
      },
      Math.min(1000, Math.max(0, current.deadline - this.clock())),
    );
  }
}
