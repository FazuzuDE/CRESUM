export type WorkoutDisplayContent = {
  sessionId: string;
  startedAt: number;
  title: string;
  exercise?: string;
  set?: string;
  rest?: {
    deadline: number;
    title: string;
    nextExercise?: string;
    extendLabel: string;
    skipLabel: string;
    extendUrl: string;
    skipUrl: string;
  };
};

type RenderRestDisplay = (
  content: WorkoutDisplayContent | null,
) => Promise<void>;

export class RestDisplay {
  private timer?: ReturnType<typeof setTimeout>;
  private revision = 0;
  private rendering = Promise.resolve();

  constructor(private readonly render: RenderRestDisplay) {}

  reconcile(content: WorkoutDisplayContent | null): Promise<void> {
    const revision = ++this.revision;
    clearTimeout(this.timer);
    const remaining = content?.rest ? content.rest.deadline - Date.now() : 0;
    if (remaining > 0) {
      this.timer = setTimeout(
        () => void this.reconcile(content),
        Math.min(remaining, 2_147_483_647),
      );
    }
    this.rendering = this.rendering
      .then(async () => {
        if (revision !== this.revision) return;
        const active =
          content?.rest && content.rest.deadline <= Date.now()
            ? { ...content, rest: undefined }
            : content;
        await this.render(active);
      })
      // System surfaces are optional and cannot fail a workout write.
      .catch(() => undefined);
    return this.rendering;
  }

  dispose() {
    this.revision += 1;
    clearTimeout(this.timer);
  }
}
