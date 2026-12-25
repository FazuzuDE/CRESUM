// V11 resetGlide / settle. Positions are division indices, never floating point loads.
export type Drag = {
  start: number;
  x: number;
  time: number;
  velocity: number;
  moved: boolean;
};
export function dragSample(previous: Drag, x: number, time: number): Drag {
  const dt = time - previous.time;
  return {
    ...previous,
    x,
    time,
    moved: previous.moved || Math.abs(x - previous.start) > 3,
    velocity:
      dt > 0
        ? 0.38 * previous.velocity + (0.62 * (previous.x - x)) / dt
        : previous.velocity,
  };
}
export function rulerRelease(
  s: Drag,
  x: number,
  time: number,
  origin: number,
  pitch: number,
  min: number,
  max: number,
  reduced: boolean,
) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  const distance = s.start - x;
  const from = clamp(origin + distance / pitch);
  const speed = Math.abs(s.velocity);
  const fling =
    !reduced && time - s.time < 65 && speed > 0.48 && Math.abs(distance) > 44
      ? Math.sign(s.velocity) * Math.min(95, ((speed - 0.48) * 120) / pitch)
      : 0;
  return { from, to: Math.round(clamp(from + fling)) };
}

export function settlePosition(from: number, to: number, elapsed: number) {
  const duration = Math.min(490, 115 + Math.sqrt(Math.abs(to - from)) * 40);
  const t = Math.max(0, Math.min(1, elapsed / duration));
  return to + (from - to) * (1 - t) ** 3;
}
