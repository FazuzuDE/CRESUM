export type RestDisplayContent = {
  deadline: number;
  title: string;
  nextExercise?: string;
};

type RenderRestDisplay = (content: RestDisplayContent | null) => Promise<void>;

export class RestDisplay {
  private timer?: ReturnType<typeof setTimeout>;
  private revision = 0;
  private rendering = Promise.resolve();

  constructor(private readonly render: RenderRestDisplay) {}

  reconcile(content: RestDisplayContent | null): Promise<void> {
    const revision = ++this.revision;
    clearTimeout(this.timer);
    const remaining = content ? content.deadline - Date.now() : 0;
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
          content && content.deadline > Date.now() ? content : null;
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
