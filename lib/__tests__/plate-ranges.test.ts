import {
  buildRanges,
  plateExceptions,
  correctPlate,
  effectiveMarks,
  nextRange,
  restoreTemplate,
  type PlateTemplate,
} from '../plate-ranges';
import {
  saveChain,
  readTemplate,
  readChain,
  adjacentLevel,
  chainOptions,
} from '../plate-chain';

const first = nextRange();
const second = { ...nextRange(first), high: 12000 };
const ranges = [first, second];

it('restarts each cycle at the exact next plate and ends at the physical stop', () => {
  const values = buildRanges(ranges)!;
  expect(values.map((x) => x / 100)).toEqual([
    9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 55, 60, 64, 69, 73, 78, 82, 87, 91,
    96, 100, 105, 109, 114, 118, 120,
  ]);
  expect(
    buildRanges([{ low: 900, high: 3600, steps: [400, 500, 300] }]),
  ).toEqual([900, 1300, 1800, 2100, 2500, 3000, 3300, 3600]);
  expect(buildRanges([{ low: 9, high: 27, steps: [4, 5, 5, 4] }])).toEqual([
    9, 13, 18, 23, 27,
  ]);
});
it('rejects overlaps, non-integer hundredths, invalid gaps, overflow and excessive plate counts', () => {
  for (const bad of [
    { low: 5000 },
    { low: 4900 },
    { low: 12000 },
    { high: 99901 },
    { high: 9000.01 },
    { steps: [] },
    { steps: [0] },
    { steps: [-1] },
    { steps: [NaN] },
    { steps: [1] },
  ]) {
    expect(buildRanges([first, { ...second, ...bad }])).toBeNull();
  }
  expect(buildRanges([{ low: 0, high: 998, steps: [1] }])).toHaveLength(999);
  expect(buildRanges([{ low: 0, high: 999, steps: [1] }])).toBeNull();
  expect(effectiveMarks({ kind: 'steps', ranges, extra: 87901 })).toBeNull();
});
it('loads legacy arrays, restores recipes and applies the add-on exactly once to both controls', async () => {
  let raw = JSON.stringify({ old: [900, 1400] });
  const storage = {
    getItem: async () => raw,
    setItem: async (_: string, s: string) => {
      raw = s;
    },
  };
  const template: PlateTemplate = { kind: 'steps', ranges, extra: 230 };
  await saveChain(storage, 'current', template);
  expect(await readTemplate(storage, 'old')).toEqual({
    kind: 'manual',
    marks: [900, 1400],
    extra: 0,
  });
  const saved = await readTemplate(storage, 'current');
  expect(saved).toEqual(template);
  const scale = await readChain(storage, 'current');
  expect(restoreTemplate(saved, scale)).toEqual(template);
  expect(effectiveMarks(restoreTemplate(saved, scale))).toEqual(scale);
  expect(restoreTemplate(saved, [300, 400])).toEqual({
    kind: 'manual',
    marks: [300, 400],
    extra: 0,
  });
  expect(chainOptions(scale, '52.3').slice(8, 12)).toEqual([
    '47.3',
    '52.3',
    '57.3',
    '62.3',
  ]);
  expect(adjacentLevel(scale, '57.3', -1)).toBe('52.3');
  expect(adjacentLevel(scale, '57.3', 1)).toBe('62.3');
  expect(scale.at(-1)).toBe(12230);
  const before = raw;
  await expect(
    saveChain(storage, 'current', { ...template, extra: -1 }),
  ).rejects.toThrow();
  expect(raw).toBe(before);
  raw = JSON.stringify({ bad: { kind: 'steps', ranges: [null], extra: 0 } });
  await expect(readTemplate(storage, 'bad')).rejects.toThrow();
});

it('keeps corrections local, restarts each cycle and flags only unexpected increments', () => {
  const corrected = correctPlate(ranges, 3, 2400);
  expect(buildRanges(corrected)!.slice(0, 6)).toEqual([
    900, 1400, 1800, 2400, 2700, 3200,
  ]);
  expect(buildRanges(ranges)![3]).toBe(2300);
  expect([...plateExceptions(corrected)]).toEqual([3, 4, 25]);
  expect(plateExceptions(ranges).has(10)).toBe(false);
  expect(buildRanges(correctPlate(ranges, 3, 2800))).toBeNull();
  expect(buildRanges([{ ...first, marks: [900, 4900] }])).toBeNull();
  expect(buildRanges([{ ...first, marks: [900, 900, 5000] }])).toBeNull();
});
