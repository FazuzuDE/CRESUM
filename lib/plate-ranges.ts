// Display-unit hundredths throughout, including the optional add-on.
export const maxLevel = 99900;
export const maxPlates = 999;
export type PlateRange = {
  low: number;
  high: number;
  steps: readonly number[];
  // A corrected physical stack retains its cycle for comparison.
  marks?: readonly number[];
};
export type PlateTemplate = {
  extra: number;
} & (
  | { kind: 'steps'; ranges: readonly PlateRange[] }
  | { kind: 'manual'; marks: readonly number[] }
);

const inBounds = (v: number) => Number.isInteger(v) && v >= 0 && v <= maxLevel;
export function validChain(levels: unknown): levels is number[] {
  return (
    Array.isArray(levels) &&
    levels.length >= 2 &&
    levels.length <= maxPlates &&
    levels.every((n, i) => inBounds(n) && (!i || n > levels[i - 1]))
  );
}

export function buildRanges(ranges: readonly PlateRange[]): number[] | null {
  if (!Array.isArray(ranges) || !ranges.length || ranges.length * 2 > maxPlates)
    return null;
  const levels: number[] = [];
  for (const range of ranges) {
    if (!range) return null;
    const { low, high, steps } = range;
    if (
      !inBounds(low) ||
      !inBounds(high) ||
      low >= high ||
      low <= (levels.at(-1) ?? -1) ||
      !Array.isArray(steps) ||
      !steps.length ||
      steps.length >= maxPlates ||
      !steps.every((v) => inBounds(v) && v > 0)
    )
      return null;
    if (range.marks !== undefined) {
      if (
        !validChain(range.marks) ||
        range.marks[0] !== low ||
        range.marks.at(-1) !== high ||
        levels.length + range.marks.length > maxPlates
      )
        return null;
      levels.push(...range.marks);
      continue;
    }
    levels.push(low);
    let at = low;
    let index = 0;
    while (at < high) {
      if (levels.length >= maxPlates) return null;
      // The marked end plate is authoritative even for an incomplete cycle.
      at = Math.min(high, at + steps[index++ % steps.length]);
      levels.push(at);
    }
  }
  return levels;
}

export function baseMarks(template: PlateTemplate) {
  if (template?.kind === 'steps') return buildRanges(template.ranges);
  if (template?.kind === 'manual' && validChain(template.marks))
    return template.marks;
  return null;
}

export function effectiveMarks(template: PlateTemplate) {
  const values = baseMarks(template);
  if (
    !values ||
    !inBounds(template.extra) ||
    values[values.length - 1] + template.extra > maxLevel
  )
    return null;
  return values.map((x) => x + template.extra);
}

export function nextRange(previous?: PlateRange): PlateRange {
  if (!previous) return { low: 900, high: 5000, steps: [500, 400] };
  const low = Math.min(maxLevel, previous.high + previous.steps[0]);
  const high = Math.min(maxLevel, low + previous.high - previous.low);
  return { low, high, steps: previous.steps.slice() };
}

export function restoreTemplate(
  saved?: PlateTemplate,
  active?: readonly number[],
): PlateTemplate {
  if (!active) return saved ?? { kind: 'manual', marks: [], extra: 0 };
  const levels = saved && effectiveMarks(saved);
  // A different session can have a newer template. Always respect the active scale.
  if (
    saved &&
    levels &&
    levels.length === active.length &&
    levels.every((x, i) => x === active[i])
  )
    return saved;
  return { kind: 'manual', marks: active, extra: 0 };
}

// Restart comparison at each stage. The gap between two stages is deliberate.
export function plateExceptions(ranges: readonly PlateRange[]) {
  const indices = new Set<number>();
  let offset = 0;
  for (const range of ranges) {
    const marks = buildRanges([range]);
    if (!marks) break;
    for (let i = 1; i < marks.length; i++) {
      if (marks[i] - marks[i - 1] !== range.steps[(i - 1) % range.steps.length])
        indices.add(offset + i);
    }
    offset += marks.length;
  }
  return indices;
}

export function correctPlate(
  ranges: readonly PlateRange[],
  index: number,
  value: number,
) {
  let offset = 0;
  return ranges.map((range) => {
    const marks = buildRanges([range])!;
    const i = index - offset;
    offset += marks.length;
    if (i < 0 || i >= marks.length || value === marks[i]) return range;
    marks[i] = value;
    return { ...range, low: marks[0], high: marks[marks.length - 1], marks };
  });
}
