import type { WidgetSize } from './widget-layout';

export const spans: Record<WidgetSize, readonly [number, number]> = {
  icon: [1, 1],
  strip: [4, 1],
  column: [1, 4],
  small: [2, 2],
  medium: [4, 2],
  large: [4, 4],
};
export type Frame = { x: number; y: number; width: number; height: number };
type Cell = {
  size?: WidgetSize;
  slots?: number;
  spaceBefore?: number;
  visible: boolean;
};
// Row-major placement. Occupied cells include explicit empty slots, never
// intrinsic image or text measurements.
export function gridFrames(items: readonly Cell[], width: number, gap: number) {
  const pitch = (width + gap) / 4;
  const used = new Set<number>();
  let cursor = 0,
    rows = 0;
  const frames = items.map(
    ({ size = 'medium', spaceBefore = 0, slots = spaceBefore, visible }) => {
      if (!visible) return;
      for (let n = 0; n < slots; n++) {
        while (used.has(cursor)) cursor++;
        used.add(cursor++);
      }
      const [w, h] = spans[size];
      const fits = () =>
        (cursor % 4) + w <= 4 &&
        Array.from({ length: w }, (_, i) => cursor + i).every(
          (i) => !used.has(i),
        );
      while (!fits()) cursor++;
      const col = cursor % 4,
        row = Math.floor(cursor / 4);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) used.add(cursor + y * 4 + x);
      cursor += w;
      rows = Math.max(rows, row + h);
      return {
        x: col * pitch,
        y: row * pitch,
        width: w * pitch - gap,
        height: h * pitch - gap,
      };
    },
  );
  return { frames, height: Math.max(0, rows * pitch - gap), pitch };
}

// Compare lower corners in grid units. Keep the current shape on ties.
export function snapSize(
  start: WidgetSize,
  choices: readonly WidgetSize[],
  dx: number,
  dy: number,
  pitch: number,
) {
  const [w, h] = spans[start];
  const distance = (s: WidgetSize) =>
    Math.hypot((spans[s][0] - w) * pitch - dx, (spans[s][1] - h) * pitch - dy);
  return choices.reduce(
    (best, s) => (distance(s) < distance(best) ? s : best),
    start,
  );
}
