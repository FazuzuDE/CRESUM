import { findExercise } from './exercise-library';
import type { WorkoutExercise, WorkoutSet } from './workout-model';
import { storedWeight, type WeightUnit } from './weight-units';

// The existing weight is always the total external mass for confirmed
// simultaneous lifts. A missing setup means a legacy scalar, never a pair.
export type DumbbellMode = 'single' | 'pair' | 'split';
export type PairDisplay = 'each' | 'pair' | 'total';
export type LoadSetup =
  | { kind: 'single' }
  | { kind: 'pair'; display: PairDisplay }
  | { kind: 'split'; left: string }
  | { kind: 'bar'; bar: string; perSide: boolean };
export type EquipmentDefaults = {
  mode: DumbbellMode;
  display: PairDisplay;
  bar: string;
  perSide: boolean;
  remember: boolean;
  overrides: Record<string, LoadSetup>;
};
export const initialEquipment: EquipmentDefaults = {
  mode: 'pair',
  display: 'pair',
  bar: '20',
  perSide: false,
  remember: true,
  overrides: {},
};
export type LoadEntry = { weight: string; loadSetup?: LoadSetup };
const decimal = (v: unknown): v is string =>
  typeof v === 'string' &&
  v.length <= 48 &&
  /^\d+(\.\d+)?$/.test(v) &&
  Number.isFinite(Number(v));
const displayMode = (v: unknown): v is PairDisplay =>
  v === 'each' || v === 'pair' || v === 'total';
const obj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
export const validBar = (v: unknown): v is string =>
  decimal(v) && Number(v) > 0 && Number(v) <= 200;
export function readLoadSetup(v: unknown): LoadSetup | undefined {
  if (!obj(v)) return;
  if (v.kind === 'bar' && validBar(v.bar) && typeof v.perSide === 'boolean')
    return { kind: 'bar', bar: v.bar, perSide: v.perSide };
  if (v.kind === 'pair' && displayMode(v.display))
    return { kind: 'pair', display: v.display };
  if (v.kind === 'single') return { kind: 'single' };
  if (v.kind === 'split' && decimal(v.left))
    return { kind: 'split', left: v.left };
}
export function equipmentType(id: string) {
  const e = findExercise(id);
  if (!e || e.measurement !== 'repetitions') return;
  if (e.equipment.includes('barbell')) return 'bar';
  if (e.equipment.includes('dumbbell')) return 'dumbbell';
}
export function compatibleEquipment(id: string, setup: LoadSetup) {
  return equipmentType(id) === (setup.kind === 'bar' ? 'bar' : 'dumbbell');
}
export function readEquipment(v: unknown): EquipmentDefaults {
  if (
    !obj(v) ||
    !validBar(v.bar) ||
    !displayMode(v.display) ||
    typeof v.perSide !== 'boolean' ||
    typeof v.remember !== 'boolean' ||
    (v.mode !== 'pair' && v.mode !== 'single' && v.mode !== 'split')
  )
    return initialEquipment;
  const overrides: Record<string, LoadSetup> = {};
  if (v.remember && obj(v.overrides))
    for (const [id, value] of Object.entries(v.overrides)) {
      const setup = readLoadSetup(value);
      if (setup && compatibleEquipment(id, setup))
        overrides[id] = preferenceOnly(setup);
    }
  return {
    mode: v.mode,
    bar: v.bar,
    display: v.display,
    perSide: v.perSide,
    remember: v.remember,
    overrides,
  };
}
export const preferenceOnly = (v: LoadSetup): LoadSetup =>
  v.kind === 'split' ? { kind: 'split', left: '0' } : v;
const singleIds = new Set([
  'one-arm-dumbbell-row',
  'dumbbell-overhead-triceps-extension',
  'goblet-squat',
  'dumbbell-floor-glute-bridge',
]);
export function preferredLoad(
  id: string,
  p: EquipmentDefaults,
  gymBar?: string,
  unit: WeightUnit = 'kg',
): LoadSetup | undefined {
  const type = equipmentType(id);
  if (!type) return;
  const remembered = p.remember ? p.overrides[id] : undefined;
  if (remembered && compatibleEquipment(id, remembered)) return remembered;
  if (type === 'bar') {
    const bar = gymBar && storedWeight(gymBar, unit);
    return {
      kind: 'bar',
      bar: validBar(bar) ? bar : p.bar,
      perSide: p.perSide,
    };
  }
  if (singleIds.has(findExercise(id)?.id ?? id) || p.mode === 'single')
    return { kind: 'single' };
  return p.mode === 'pair'
    ? { kind: 'pair', display: p.display }
    : { kind: 'split', left: '0' };
}
// Use decimal integers for kg and exact lb conversions. Never round a saved
// value to the precision of the localized string.
function combine(x: string, y: string, sign: 1 | -1, halve = false) {
  if (!decimal(x) || !decimal(y)) return '';
  const places = Math.max(
    x.split('.')[1]?.length ?? 0,
    y.split('.')[1]?.length ?? 0,
  );
  const integer = (s: string) => {
    const [w, f = ''] = s.split('.');
    return BigInt(w + f.padEnd(places, '0'));
  };
  let n = integer(x) + BigInt(sign) * integer(y);
  if (n < 0n) return '';
  if (halve) n *= 5n;
  const digits = places + Number(halve);
  if (!digits) return String(n);
  const raw = String(n).padStart(digits + 1, '0'),
    fraction = raw.slice(-digits).replace(/0+$/, '');
  return raw.slice(0, -digits) + (fraction ? '.' + fraction : '');
}
export const addMass = (a: string, b: string) => combine(a, b, 1);
export function loadValid(v: LoadEntry) {
  const s = v.loadSetup;
  if (!s) return true;
  if (!readLoadSetup(s)) return false;
  if (!v.weight) return s.kind !== 'split' || Number(s.left) === 0;
  if (!decimal(v.weight)) return false;
  if (s.kind === 'bar') return combine(v.weight, s.bar, -1) !== '';
  if (s.kind === 'split') return combine(v.weight, s.left, -1) !== '';
  return true;
}
// Allow one unfinished side in the editor, never in the log.
export function readyToLog(v: LoadEntry) {
  return (
    loadValid(v) &&
    (v.loadSetup?.kind !== 'split' ||
      (Number(v.loadSetup.left) > 0 && Number(loadPart(v, true)) > 0))
  );
}
export function loadPart(v: LoadEntry, right = false, forcePlates = false) {
  const s = v.loadSetup;
  if (!s || !v.weight) return v.weight;
  if (s.kind === 'split') return right ? combine(v.weight, s.left, -1) : s.left;
  if (s.kind === 'pair') return combine(v.weight, '0', 1, true);
  if (s.kind === 'bar' && (s.perSide || forcePlates))
    return combine(v.weight, s.bar, -1, true);
  return v.weight;
}
export function changePart(
  v: LoadEntry,
  kg: string,
  right = false,
): LoadEntry | undefined {
  if (!decimal(kg)) return;
  const s = v.loadSetup;
  let weight = kg,
    loadSetup = s;
  if (s?.kind === 'split') {
    const left = right ? s.left : kg;
    weight = combine(left, right ? kg : loadPart(v, true) || '0', 1);
    loadSetup = { kind: 'split', left };
  } else if (s?.kind === 'pair') weight = combine(kg, kg, 1);
  else if (s?.kind === 'bar' && s.perSide)
    weight = combine(s.bar, combine(kg, kg, 1), 1);
  const result = { weight, loadSetup };
  if (weight && loadValid(result)) return result;
}
export function configureLoad(
  v: LoadEntry,
  next: LoadSetup,
  fromRight = false,
): LoadEntry | undefined {
  if (!v.weight) return { weight: '', loadSetup: preferenceOnly(next) };
  if (next.kind === 'bar') {
    const old = v.loadSetup;
    if (next.perSide && old?.kind === 'bar')
      return changePart(
        { weight: '', loadSetup: next },
        loadPart(v, false, true),
      );
    const result = { weight: v.weight, loadSetup: next };
    return loadValid(result) ? result : undefined;
  }
  const w = loadPart(v, fromRight);
  if (next.kind === 'split') {
    if (v.loadSetup?.kind === 'split') return v;
    return { weight: combine(w, w, 1), loadSetup: { kind: 'split', left: w } };
  }
  return changePart({ weight: '', loadSetup: next }, w);
}
export function sameLoad(a?: LoadSetup, b?: LoadSetup) {
  if (a?.kind !== b?.kind) return false;
  return !(
    a?.kind === 'bar' &&
    b?.kind === 'bar' &&
    Number(a.bar) !== Number(b.bar)
  );
}
export function formatLoad(v: LoadEntry, entry: (kg: string) => string) {
  const s = v.loadSetup;
  if (!v.weight) return '—';
  if (s?.kind === 'split' || (s?.kind === 'pair' && s.display === 'pair'))
    return entry(loadPart(v)) + ' + ' + entry(loadPart(v, true));
  return entry(
    s?.kind === 'pair' && s.display === 'each' ? loadPart(v) : v.weight,
  );
}
export function configureExercise(
  e: WorkoutExercise,
  index: number,
  value: LoadEntry,
  next: LoadSetup,
  all: boolean,
  fromRight = false,
): WorkoutExercise | undefined {
  if (
    !compatibleEquipment(e.libraryId, next) ||
    !e.sets[index] ||
    e.sets[index].completedAt !== undefined
  )
    return;
  const sets = e.sets.slice();
  for (let i = index; i < (all ? sets.length : index + 1); i++) {
    const row = sets[i];
    if (
      row.completedAt !== undefined ||
      row.otherSideReps !== undefined ||
      row.dropSegments ||
      row.performedToFailure
    ) {
      if (i === index) return;
      continue;
    }
    const changed = configureLoad(i === index ? value : row, next, fromRight);
    if (!changed || !loadValid(changed)) return;
    const set: WorkoutSet = { ...row, ...changed };
    delete set.repeatUndo;
    sets[i] = set;
  }
  return { ...e, sets, ...(all ? { loadDefault: preferenceOnly(next) } : {}) };
}
