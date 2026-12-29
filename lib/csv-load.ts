import {
  equipmentType,
  preferredLoad,
  initialEquipment,
  validBar,
  addMass,
  type LoadSetup,
} from './equipment-load';
import { normalizeDecimalInput } from './i18n/format';
import { storedWeight, type WeightUnit } from './weight-units';
import { findExercise } from './exercise-library';

export type CsvLoadKind = 'dumbbell' | 'bar';
export type CsvLoadChoice =
  | { basis: 'unknown' | 'each' | 'combined' | 'inclusive' }
  | { basis: 'plates'; bar: string; unit: WeightUnit };
export type CsvLoadChoices = ReadonlyMap<string, CsvLoadChoice>;
export type CsvLoadSample = {
  reps?: number;
  count?: number;
  kind: CsvLoadKind;
  key: string;
  value: string;
  unit: WeightUnit;
};
export type CsvLoadOrigin = {
  source: 'Hevy' | 'Strong';
  value: string;
  unit: WeightUnit;
  basis: CsvLoadChoice['basis'];
};

export function csvLoadKind(id: string): CsvLoadKind | undefined {
  const kind = equipmentType(id);
  if (
    kind === 'dumbbell' &&
    (findExercise(id)?.perSide ||
      preferredLoad(id, initialEquipment)?.kind === 'single')
  )
    return;
  return kind;
}
export function csvLoadChoice(sample: CsvLoadSample, choices: CsvLoadChoices) {
  return choices.get('exercise:' + sample.key) ?? choices.get(sample.kind);
}
export function csvBarKg(choice: CsvLoadChoice) {
  if (choice.basis !== 'plates') return;
  const value = normalizeDecimalInput(choice.bar);
  if (!value || value.length > 32) return;
  const kg = storedWeight(value, choice.unit);
  return validBar(kg) ? kg : undefined;
}

export function csvLoad(
  sample: CsvLoadSample,
  choice: CsvLoadChoice,
): { weight: string; loadSetup?: LoadSetup } | undefined {
  const kg = storedWeight(sample.value, sample.unit);
  if (choice.basis === 'unknown') return { weight: kg };
  if (sample.kind === 'dumbbell') {
    if (choice.basis !== 'each' && choice.basis !== 'combined') return;
    const weight = choice.basis === 'each' ? addMass(kg, kg) : kg;
    if (weight && weight.length <= 48)
      return {
        weight,
        loadSetup: {
          kind: 'pair',
          display: choice.basis === 'each' ? 'each' : 'total',
        },
      };
  } else {
    if (choice.basis === 'inclusive') return { weight: kg };
    const bar = csvBarKg(choice);
    if (!bar) return;
    const weight = addMass(kg, bar);
    if (weight && weight.length <= 48)
      return { weight, loadSetup: { kind: 'bar', bar, perSide: false } };
  }
}

// Keep import evidence only while it still reproduces the saved set.
export function readCsvLoadOrigin(
  raw: unknown,
  id: string,
  weight: string,
  setup?: LoadSetup,
): CsvLoadOrigin | undefined {
  if (!raw || typeof raw !== 'object') return;
  const { source, value, unit, basis } = raw as CsvLoadOrigin;
  if (
    (source !== 'Hevy' && source !== 'Strong') ||
    (unit !== 'kg' && unit !== 'lb') ||
    typeof value !== 'string' ||
    value.length > 350 ||
    !/^\d+(\.\d+)?$/.test(value) ||
    !Number.isFinite(Number(value))
  )
    return;
  const kind = csvLoadKind(id);
  if (!kind) return;
  const expected = csvLoad(
    { kind, key: '', value, unit },
    basis === 'plates'
      ? { basis, bar: setup?.kind === 'bar' ? setup.bar : '', unit: 'kg' }
      : { basis },
  );
  if (expected?.weight === weight && expected.loadSetup?.kind === setup?.kind)
    return { source, value, unit, basis };
}
