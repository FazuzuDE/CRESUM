import {
  isMetric,
  readMetric,
  type Metric,
  type MetricId,
} from './widget-metrics';
export const metricSizes = [
  'icon',
  'strip',
  'column',
  'small',
  'medium',
  'large',
] as const;
export type WidgetSize = (typeof metricSizes)[number];
export const dimensions = {
  icon: '1×1',
  strip: '4×1',
  column: '1×4',
  small: '2×2',
  medium: '4×2',
  large: '4×4',
} as const;
export type Widget<Id extends string> = {
  id: Id;
  visible: boolean;
  metric?: Metric;
  size?: WidgetSize;
  slots?: number;
  spaceBefore?: 1 | 2 | 4;
};
export type WidgetLayout<Id extends string> = {
  version: 2;
  density: 'regular' | 'compact';
  widgets: Widget<Id | MetricId>[];
};
export type Definition<Id extends string> = {
  id: Id;
  supportedSizes: readonly WidgetSize[];
};
export const PROGRESS_WIDGET_LAYOUT = [
  {
    id: 'wrapped',
    supportedSizes: ['icon', 'strip', 'column', 'small', 'medium'],
  },
  {
    id: 'volume',
    supportedSizes: ['icon', 'strip', 'column', 'small', 'medium', 'large'],
  },
  {
    id: 'activity',
    supportedSizes: ['icon', 'strip', 'column', 'small', 'medium'],
  },
  {
    id: 'records',
    supportedSizes: ['icon', 'strip', 'column', 'small', 'medium'],
  },
  {
    id: 'performance',
    supportedSizes: ['icon', 'strip', 'column', 'small', 'medium'],
  },
  {
    id: 'body-weight',
    supportedSizes: ['icon', 'strip', 'column', 'small', 'medium', 'large'],
  },
  {
    id: 'history',
    supportedSizes: ['icon', 'strip', 'column', 'small', 'medium'],
  },
] as const;
export type ProgressWidgetId = (typeof PROGRESS_WIDGET_LAYOUT)[number]['id'];
export const PROGRESS_LAYOUT_KEY = 'cresum_progress_layout_v2';
export const createLayout = <Id extends string>(
  definitions: readonly Definition<Id>[],
): WidgetLayout<Id> => ({
  version: 2,
  density: 'regular',
  widgets: definitions.map(({ id }) => ({ id, visible: true })),
});
export const defaultProgressLayout = () => createLayout(PROGRESS_WIDGET_LAYOUT);

export function parseLayout<Id extends string>(
  raw: unknown,
  definitions: readonly Definition<Id>[],
  required?: Id,
): WidgetLayout<Id> {
  const invalid = () => new Error('Invalid widget preferences');
  if (
    !raw ||
    typeof raw !== 'object' ||
    !('version' in raw) ||
    !(raw.version === 2 || (required && raw.version === 1)) ||
    !('widgets' in raw) ||
    !Array.isArray(raw.widgets) ||
    (raw.version === 2 &&
      (!raw.widgets.length ||
        !('density' in raw) ||
        (raw.density !== 'compact' && raw.density !== 'regular')))
  )
    throw invalid();
  const result = createLayout(definitions);
  if ('density' in raw && raw.density === 'compact') result.density = 'compact';
  const saved: Widget<Id | MetricId>[] = [];
  for (const row of raw.widgets) {
    if (
      !row ||
      typeof row !== 'object' ||
      typeof row.id !== 'string' ||
      typeof row.visible !== 'boolean'
    )
      throw invalid();
    if (saved.some((w) => w.id === row.id)) continue;
    const offset =
      raw.version === 2 &&
      Number.isInteger(row.slots) &&
      row.slots > 0 &&
      row.slots <= 32
        ? { slots: row.slots }
        : {};
    if (raw.version === 2 && isMetric(row.id)) {
      const metric = readMetric(row.metric);
      if (metric)
        saved.push({
          id: row.id,
          metric,
          ...offset,
          visible: row.visible,
          ...(metricSizes.includes(row.size) ? { size: row.size } : {}),
          ...([1, 2, 4].includes(row.spaceBefore)
            ? { spaceBefore: row.spaceBefore }
            : {}),
        });
      continue;
    }
    const def = definitions.find((d) => d.id === row.id);
    if (!def) continue;
    const item: Widget<Id> = {
      id: def.id,
      ...offset,
      visible: def.id === required || row.visible,
    };
    if (raw.version === 2) {
      if (def.supportedSizes.includes(row.size)) item.size = row.size;
      if ([1, 2, 4].includes(row.spaceBefore))
        item.spaceBefore = row.spaceBefore;
    }
    saved.push(item);
  }
  if (raw.version === 2 && !saved.length) throw invalid();
  result.widgets = [
    ...saved,
    ...result.widgets.filter((w) => !saved.some((s) => s.id === w.id)),
  ];
  return result;
}
export function moveWidget<Id extends string>(
  layout: WidgetLayout<Id>,
  from: number,
  to: number,
) {
  if (from === to || !layout.widgets[from] || !layout.widgets[to])
    return layout;
  const widgets = [...layout.widgets];
  widgets.splice(to, 0, widgets.splice(from, 1)[0]);
  return { ...layout, widgets };
}
type Storage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<unknown>;
  removeItem: (key: string) => Promise<unknown>;
};
export class LayoutRepository<Id extends string> {
  private writes: Promise<void> = Promise.resolve();

  constructor(
    private storage: Storage,
    private key: string,
    private definitions: readonly Definition<Id>[],
    private required?: Id,
  ) {}
  async read() {
    // A remount must not read an intermediate failed write/rollback.
    await this.writes;
    const raw = await this.storage.getItem(this.key);
    return raw === null
      ? null
      : parseLayout(JSON.parse(raw), this.definitions, this.required);
  }
  async load() {
    return (await this.read()) ?? createLayout(this.definitions);
  }
  async save(layout: WidgetLayout<Id>) {
    const clean = parseLayout(layout, this.definitions, this.required);
    const target = JSON.stringify(clean);
    const write = this.writes.then(async () => {
      // Preserve the exact prior bytes, including legacy or invalid documents
      // that the user explicitly chose to reset. Do not write if unreadable.
      const prior = await this.storage.getItem(this.key);
      if (prior === target) return clean;
      let writeFailure: unknown;
      try {
        await this.storage.setItem(this.key, target);
      } catch (problem) {
        writeFailure = problem;
      }
      const readback = await this.readback();
      // A late exception is not a failed save if the intended bytes persisted.
      if (readback === target) return clean;
      if (readback !== prior) {
        try {
          if (prior === null) await this.storage.removeItem(this.key);
          else await this.storage.setItem(this.key, prior);
        } catch {
          // A restoration may also report an error after committing.
        }
        if ((await this.readback()) !== prior)
          throw Error(
            'Widget layout write and previous copy could not be verified.',
          );
      }
      throw writeFailure ?? Error('Widget layout write could not be verified.');
    });
    this.writes = write.then(
      () => undefined,
      () => undefined,
    );
    return write;
  }

  private async readback(): Promise<string | null | undefined> {
    try {
      return await this.storage.getItem(this.key);
    } catch {
      return undefined;
    }
  }
}
