import {
  readPlateBook,
  writePlateBook,
  adjacentLevel,
  chainOptions,
  createChain,
  updateChain,
  validChain,
  proposal,
  readChain,
  saveChain,
  templateKey,
} from '../plate-chain';
it('converts repeated increments without skipping a plate or accumulating rounding error', () => {
  let d = createChain('deltas', []);
  for (const amount of [900, 500, 400, 500, 500, 400, 37]) {
    d = updateChain(updateChain(d, { type: 'set', amount }), { type: 'add' });
  }
  expect(d.levels).toEqual([900, 1400, 1800, 2300, 2800, 3200, 3237]);
  const removed = updateChain(d, { type: 'undo' });
  expect(removed.amount).toBe('0.37');
  expect(updateChain(removed, { type: 'add' }).levels).toEqual(d.levels);
  expect(
    updateChain(updateChain(d, { type: 'clear' }), { type: 'undo' }).levels,
  ).toEqual(d.levels);
  expect(proposal(updateChain(d, { type: 'set', amount: 0 })).valid).toBe(
    false,
  );
});
it('keeps an exact current value on the wheel and limits both directions to configured plates', () => {
  const l = [900, 1400, 1800];
  expect(chainOptions(l, '12,33')).toEqual(['9', '12.33', '14', '18']);
  expect(adjacentLevel(l, '12,33', 1)).toBe('14');
  expect(adjacentLevel(l, '12,33', -1)).toBe('9');
  expect(adjacentLevel(l, '18', 1)).toBe('18');
  expect(adjacentLevel(l, '9', -1)).toBe('9');
  expect(adjacentLevel(l, '0', 1)).toBe('9');
});
it('does not append a partial decimal, duplicate or over-limit value and handles long lists', () => {
  let d = createChain('marks', [900, 1400]);
  for (const key of '14.') d = updateChain(d, { type: 'digit', key });
  expect(updateChain(d, { type: 'add' })).toBe(d);
  d = updateChain(d, { type: 'digit', key: '0' });
  expect(proposal(d).valid).toBe(false);
  d = updateChain(d, { type: 'digit', key: '1' });
  expect(proposal(d).value).toBe(1401);
  for (let i = 0; i < 997; i++) d = updateChain(d, { type: 'add' });
  expect(validChain(d.levels)).toBe(true);
  expect(proposal(d).valid).toBe(false);
  expect(validChain([10, 99901])).toBe(false);
  expect(validChain([100, 100])).toBe(false);
});
it('separates saved templates by exercise and display unit and refuses to overwrite invalid storage', async () => {
  let raw: string | null = null;
  const storage = {
    getItem: async () => raw,
    setItem: async (_: string, v: string) => {
      raw = v;
    },
  };
  const kg = templateKey('lat-pulldown', 'kg'),
    lb = templateKey('lat-pulldown', 'lb');
  await Promise.all([
    saveChain(storage, kg, [900, 1400]),
    saveChain(storage, lb, [2000, 3000]),
  ]);
  expect(await readChain(storage, kg)).toEqual([900, 1400]);
  expect(await readChain(storage, lb)).toEqual([2000, 3000]);
  expect(await readChain(storage, templateKey('leg-press', 'kg'))).toEqual([]);
  raw = 'bad';
  await expect(saveChain(storage, kg, [100, 200])).rejects.toThrow();
  expect(raw).toBe('bad');
});

it('upgrades a legacy scale, keeps selection on reorder and rejects stale positional writes', async () => {
  const key = templateKey('bench', 'kg');
  let raw = JSON.stringify({ [key]: [900, 1400] });
  const storage = {
    getItem: async () => raw,
    setItem: async (_: string, v: string) => {
      raw = v;
    },
  };
  const legacy = await readPlateBook(storage, key);
  expect(legacy.items[0].recipe).toEqual({
    kind: 'manual',
    marks: [900, 1400],
    extra: 0,
  });
  const item = {
    name: ' Gym B ',
    recipe: {
      kind: 'steps' as const,
      extra: 230,
      ranges: [{ low: 900, high: 1800, steps: [500, 400] }],
    },
  };
  const saved = await writePlateBook(
    storage,
    key,
    { type: 'save', item },
    legacy,
  );
  expect(saved.items.map((x) => x.name)).toEqual(['Gym B', '']);
  expect(await readChain(storage, key)).toEqual([1130, 1630, 2030]);
  expect(await writePlateBook(storage, key, { type: 'save', item })).toEqual(
    saved,
  );
  await writePlateBook(storage, key, { type: 'move', index: 0, to: 1 }, saved);
  expect((await readPlateBook(storage, key)).selected).toBe(1);
  await expect(
    writePlateBook(storage, key, { type: 'remove', index: 1 }, saved),
  ).rejects.toThrow();
  await writePlateBook(storage, key, { type: 'select', index: 0 });
  expect(await readChain(storage, key)).toEqual([900, 1400]);
  await writePlateBook(storage, key, {
    type: 'save',
    index: 1,
    item: { ...item, name: 'Second' },
  });
  expect((await readPlateBook(storage, key)).items.map((x) => x.name)).toEqual([
    '',
    'Second',
  ]);
  await writePlateBook(storage, key, { type: 'remove', index: 1 });
  expect(await readChain(storage, key)).toEqual([900, 1400]);
  await writePlateBook(storage, key, { type: 'remove', index: 0 });
  expect(await readPlateBook(storage, key)).toEqual({
    items: [],
    selected: -1,
  });
});
