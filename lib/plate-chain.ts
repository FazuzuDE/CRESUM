import type { WeightUnit } from './weight-units';

import {
  effectiveMarks,
  maxLevel,
  maxPlates,
  validChain,
  type PlateTemplate,
} from './plate-ranges';
export { maxLevel, maxPlates, validChain } from './plate-ranges';

// The wheel and buttons share a single scale. Stack levels are integer
// hundredths of the selected display unit. Fixed steps stay in display units.
export type WeightStep = number | readonly number[];
export type ChainMode = 'marks' | 'deltas';
export const displayLevel = (n: number) => String(n / 100);
export function chainOptions(levels: readonly number[], current: string) {
  const rows = levels.map(displayLevel);
  const exact = current.trim().replace(',', '.');
  if (exact && Number.isFinite(Number(exact)) && !rows.includes(exact)) {
    const index = rows.findIndex((x) => Number(x) > Number(exact));
    rows.splice(index < 0 ? rows.length : index, 0, exact);
  }
  return rows;
}
export function adjacentLevel(
  levels: readonly number[],
  current: string,
  sign: number,
) {
  const value = Number(current.replace(',', '.'));
  const next =
    sign > 0
      ? levels.find((x) => x / 100 > value)
      : levels.findLast((x) => x / 100 < value);
  return next === undefined ? current : displayLevel(next);
}
export function createChain(
  mode: ChainMode,
  levels: readonly number[],
  first = 900,
) {
  const previous = levels.at(-1),
    gap =
      levels.length > 1
        ? levels[levels.length - 1] - levels[levels.length - 2]
        : 500;
  const amount =
    previous === undefined
      ? first
      : mode === 'marks'
        ? Math.min(maxLevel, previous + gap)
        : gap;
  return {
    mode,
    levels,
    first,
    amount: displayLevel(amount),
    replace: true,
    backup: undefined as readonly number[] | undefined,
  };
}
type Draft = ReturnType<typeof createChain>;
export function proposal(d: Draft) {
  const previous = d.levels.at(-1);
  const amount = Math.round(Number(d.amount) * 100);
  const value = (d.mode === 'deltas' ? (previous ?? 0) : 0) + amount;
  const valid =
    /^\d{1,3}(\.\d{1,2})?$/.test(d.amount) &&
    value <= maxLevel &&
    d.levels.length < maxPlates &&
    value > (previous ?? -1);
  return { previous, value, valid };
}
type Event =
  | { type: 'digit'; key: string }
  | { type: 'set'; amount: number }
  | { type: 'undo' | 'clear' | 'add' };
export function updateChain(d: Draft, event: Event): Draft {
  const { mode, levels, first, backup } = d;
  switch (event.type) {
    case 'add': {
      const { value, valid } = proposal(d);
      return valid
        ? { ...createChain(mode, [...levels, value], first), backup }
        : d;
    }
    case 'undo': {
      if (!levels.length) return backup ? createChain(mode, backup, first) : d;
      const amount =
        levels.at(-1)! - (mode === 'deltas' ? (levels.at(-2) ?? 0) : 0);
      return {
        ...d,
        levels: levels.slice(0, -1),
        amount: displayLevel(amount),
        replace: true,
      };
    }
    case 'clear':
      return levels.length
        ? { ...createChain(mode, [], first), backup: levels }
        : d;
    case 'set':
      return {
        ...d,
        amount: displayLevel(Math.max(0, Math.min(maxLevel, event.amount))),
        replace: true,
      };
    case 'digit': {
      const value = d.replace ? '' : d.amount;
      const amount =
        event.key === 'erase'
          ? d.amount.slice(0, -1)
          : event.key === '.'
            ? (value || '0') + '.'
            : (value + event.key).replace(/^0(?=\d)/, '');
      return /^\d{0,3}(\.\d{0,2})?$/.test(amount)
        ? { ...d, amount, replace: false }
        : d;
    }
  }
}

export const CHAIN_KEY = 'cresum_plate_chains_v1';
export const templateKey = (libraryId: string, unit: WeightUnit) =>
  JSON.stringify([libraryId, unit]);
type Storage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<unknown>;
};
function validStoredTemplate(value: unknown): value is PlateTemplate {
  if (
    !value ||
    typeof value !== 'object' ||
    !('kind' in value) ||
    !('extra' in value) ||
    typeof value.extra !== 'number'
  )
    return false;
  if (value.kind === 'manual' && 'marks' in value && validChain(value.marks)) {
    return !!effectiveMarks({
      kind: 'manual',
      marks: value.marks,
      extra: value.extra,
    });
  }
  return (
    value.kind === 'steps' &&
    'ranges' in value &&
    Array.isArray(value.ranges) &&
    !!effectiveMarks({
      kind: 'steps',
      ranges: value.ranges,
      extra: value.extra,
    })
  );
}

export type NamedScale = { name: string; recipe: PlateTemplate };
export type PlateBook = { items: NamedScale[]; selected: number };
type Stored = number[] | PlateTemplate | PlateBook;
function validBook(value: unknown): value is PlateBook {
  if (
    !value ||
    typeof value !== 'object' ||
    !('items' in value) ||
    !Array.isArray(value.items) ||
    !('selected' in value)
  )
    return false;
  const { items, selected } = value;
  return (
    typeof selected === 'number' &&
    Number.isInteger(selected) &&
    (items.length
      ? selected >= 0 && selected < items.length
      : selected === -1) &&
    items.every(
      (item) =>
        item &&
        typeof item.name === 'string' &&
        validStoredTemplate(item.recipe),
    )
  );
}
function unpack(value?: Stored): PlateBook {
  if (!value) return { items: [], selected: -1 };
  if ('items' in value) return value;
  const recipe: PlateTemplate = Array.isArray(value)
    ? { kind: 'manual', marks: value, extra: 0 }
    : value;
  return { items: [{ name: '', recipe }], selected: 0 };
}
export function readPlateTemplates(
  source: string | null,
): Record<string, Stored> {
  if (source === null) return {};
  const data = JSON.parse(source);
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    !Object.values(data).every(
      (x) => validChain(x) || validStoredTemplate(x) || validBook(x),
    )
  )
    throw new Error('Invalid plate templates');
  return data;
}
async function readTemplates(storage: Storage) {
  return readPlateTemplates(await storage.getItem(CHAIN_KEY));
}
let pending = Promise.resolve();
export const waitForChainWrites = () => pending;
export async function readPlateBook(storage: Storage, key: string) {
  await pending;
  return unpack((await readTemplates(storage))[key]);
}
export async function readTemplate(
  storage: Storage,
  key: string,
): Promise<PlateTemplate | undefined> {
  const book = await readPlateBook(storage, key);
  return book.items[book.selected]?.recipe;
}
export async function readChain(storage: Storage, key: string) {
  const saved = await readTemplate(storage, key);
  return saved ? (effectiveMarks(saved) ?? []) : [];
}

export type PlateAction =
  | { type: 'save'; item: NamedScale; index?: number }
  | { type: 'move'; index: number; to: number }
  | { type: 'remove' | 'select'; index: number };

export function editPlateBook(book: PlateBook, action: PlateAction): PlateBook {
  const items = book.items.slice();
  const selected = items[book.selected];
  const { index } = action;
  if (index !== undefined && !items[index]) throw new Error('Missing template');
  if (action.type === 'save') {
    const item = { ...action.item, name: action.item.name.trim() };
    if (!validStoredTemplate(item.recipe))
      throw new Error('Invalid plate chain');
    if (index !== undefined) {
      items[index] = item;
      return { items, selected: index };
    }
    const same = items.findIndex(
      (other) =>
        other.name === item.name &&
        JSON.stringify(other.recipe) === JSON.stringify(item.recipe),
    );
    if (same >= 0) return { items, selected: same };
    return { items: [item, ...items], selected: 0 };
  }
  if (action.type === 'select') return { items, selected: action.index };
  const [entry] = items.splice(action.index, 1);
  if (action.type === 'move') {
    if (
      !Number.isInteger(action.to) ||
      action.to < 0 ||
      action.to > items.length
    )
      throw new Error('Invalid template position');
    items.splice(action.to, 0, entry);
  }
  return {
    items,
    selected: items.length ? Math.max(0, items.indexOf(selected)) : -1,
  };
}

// Serialize all exercise/unit writes under the existing reset-aware storage key.
// Refuse stale positional edits rather than replacing a different scale.
export function writePlateBook(
  storage: Storage,
  key: string,
  action: PlateAction,
  expected?: PlateBook,
) {
  const result = pending.then(async () => {
    const all = await readTemplates(storage),
      book = unpack(all[key]);
    if (expected && JSON.stringify(expected) !== JSON.stringify(book))
      throw new Error('Plate list changed');
    const next = editPlateBook(book, action);
    await storage.setItem(CHAIN_KEY, JSON.stringify({ ...all, [key]: next }));
    return next;
  });
  pending = result.then(
    () => {},
    () => {},
  );
  return result;
}
export async function saveChain(
  storage: Storage,
  key: string,
  chain: readonly number[] | PlateTemplate,
) {
  const recipe: PlateTemplate =
    'kind' in chain ? chain : { kind: 'manual', marks: chain, extra: 0 };
  await writePlateBook(storage, key, {
    type: 'save',
    item: { name: '', recipe },
  });
}
