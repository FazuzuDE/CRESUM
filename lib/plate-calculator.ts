import { normalizeDecimalInput, normalizeInputDigits } from './i18n/format';
import type { WeightUnit } from './weight-units';

export const plateWeights = {
  kg: [25, 20, 15, 10, 5, 2.5, 1.25, 1, 0.5, 0.25],
  lb: [55, 45, 35, 25, 15, 10, 5, 2.5, 1.25, 1, 0.5, 0.25],
} as const;

export type PlateSetup = { bar: string; pairs: readonly string[] };

export const defaultPlateSetup = (unit: WeightUnit): PlateSetup =>
  unit === 'kg'
    ? { bar: '20', pairs: ['0', '2', '1', '1', '1', '1', '1', '0', '0', '0'] }
    : {
        bar: '45',
        pairs: ['0', '2', '1', '1', '0', '1', '1', '1', '0', '0', '0', '0'],
      };

type Combination = {
  count: number;
  previous?: { weightIndex: number; count: number; combination: Combination };
};

export function calculatePlateLoad(
  target: string,
  { bar, pairs }: PlateSetup,
  unit: WeightUnit,
) {
  const targetText = normalizeDecimalInput(target);
  const barText = normalizeDecimalInput(bar);
  const weights = plateWeights[unit];
  const availability = Array.from(weights, (_, index) => {
    const text = normalizeInputDigits(pairs[index] ?? '').trim();
    return /^\d{0,2}$/.test(text) ? Number(text) : NaN;
  });
  if (
    targetText === null ||
    barText === null ||
    !Number.isFinite(Number(targetText)) ||
    !Number.isFinite(Number(barText)) ||
    availability.some(Number.isNaN)
  )
    return;

  // A pair adds twice its per-side weight. Keep the entered total and bar
  // exact, even when their precision differs from the available plates.
  const decimalPlaces = Math.max(
    2,
    targetText.split('.')[1]?.length ?? 0,
    barText.split('.')[1]?.length ?? 0,
  );
  const scale = 10n ** BigInt(decimalPlaces);
  const asInteger = (text: string) => {
    const [whole, fraction = ''] = text.split('.');
    return BigInt(whole + fraction.padEnd(decimalPlaces, '0'));
  };
  const targetMass = asInteger(targetText);
  const barMass = asInteger(barText);
  if (barMass === 0n) return;
  if (targetMass < barMass) return { kind: 'below-bar' } as const;

  // All supported plates are multiples of a quarter unit per side.
  const ticks = weights.map((weight) => weight * 4);
  const maxTicks = ticks.reduce(
    (total, weight, index) => total + weight * availability[index],
    0,
  );
  const requestedTicks = ((targetMass - barMass) * 2n) / scale;
  const limit =
    requestedTicks < BigInt(maxTicks) ? Number(requestedTicks) : maxTicks;
  const best = Array<Combination | undefined>(limit + 1);
  best[0] = { count: 0 };

  ticks.forEach((weight, weightIndex) => {
    // Split a limited stock into groups so each pair can only be used once.
    let remaining = availability[weightIndex];
    for (let group = 1; remaining > 0; group *= 2) {
      const count = Math.min(group, remaining);
      remaining -= count;
      const added = count * weight;
      for (let total = limit; total >= added; total -= 1) {
        const combination = best[total - added];
        const existing = best[total];
        if (
          combination &&
          (!existing || combination.count + count < existing.count)
        )
          best[total] = {
            count: combination.count + count,
            previous: { weightIndex, count, combination },
          };
      }
    }
  });

  let achieved = limit;
  while (!best[achieved]) achieved -= 1;
  const counts = weights.map(() => 0);
  let previous = best[achieved]?.previous;
  while (previous) {
    counts[previous.weightIndex] += previous.count;
    previous = previous.combination.previous;
  }
  const total = barMass + BigInt(achieved) * (scale / 2n);
  const fraction = String(total % scale)
    .padStart(decimalPlaces, '0')
    .replace(/0+$/, '');
  return {
    kind: 'load',
    exact: total === targetMass,
    totalWeight: String(total / scale) + (fraction ? '.' + fraction : ''),
    perSide: weights.flatMap((weight, index) =>
      counts[index] ? [{ weight, count: counts[index] }] : [],
    ),
  } as const;
}
