import { gridFrames, snapSize, spans } from '../widget-grid';
import {
  metricSizes,
  parseLayout,
  PROGRESS_WIDGET_LAYOUT,
} from '../widget-layout';

it.each([288, 320, 358, 398, 600])(
  'keeps exact cell spans and avoids collisions at width %i',
  (width) => {
    for (const gap of [4, 8, 12]) {
      const items = [...metricSizes, ...metricSizes.slice().reverse()].map(
        (size, i) => ({ size, visible: true, slots: i % 3 }),
      );
      const { frames, pitch, height } = gridFrames(items, width, gap);
      frames.forEach((f, i) => {
        const [x, y] = spans[items[i].size];
        expect(f!.width).toBeCloseTo(x * pitch - gap);
        expect(f!.height).toBeCloseTo(y * pitch - gap);
        expect(f!.x + f!.width).toBeLessThanOrEqual(width);
        expect(f!.y + f!.height).toBeLessThanOrEqual(height);
        for (const b of frames.slice(0, i)) {
          expect(
            f!.x >= b!.x + b!.width + gap ||
              f!.y >= b!.y + b!.height + gap ||
              b!.x >= f!.x + f!.width + gap,
          ).toBe(true);
        }
      });
    }
  },
);
it('packs four identical squares despite hidden widgets and artwork', () => {
  const items = [true, false, true, true, true].map((visible, i) => ({
    visible,
    size: 'icon' as const,
    artwork: i % 2 ? 'plate' : undefined,
  }));
  const { frames, height } = gridFrames(items, 392, 8);
  expect(height).toBe(92);
  expect(frames.filter(Boolean)).toEqual(
    [0, 100, 200, 300].map((x) => ({ x, y: 0, width: 92, height: 92 })),
  );
});
it.each(metricSizes)(
  'restores %s with reserved space and snaps to its corner',
  (size) => {
    const item = { id: 'volume', visible: true, size, slots: 3 };
    expect(
      parseLayout(
        { version: 2, density: 'regular', widgets: [item] },
        PROGRESS_WIDGET_LAYOUT,
      ).widgets[0],
    ).toEqual(item);
    const [x, y] = spans[size];
    expect(snapSize('icon', metricSizes, (x - 1) * 90, (y - 1) * 90, 90)).toBe(
      size,
    );
  },
);
