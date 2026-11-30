import {
  displayWeightNumber,
  kilogramsPerPound,
  type WeightUnit,
} from '../weight-units';
import { createTranslator, metricTonneLabel } from './engine';
import { formatNumber } from './format';
import { volumeNumber } from './progress';
import type { AppLocale } from './registry';

// Persist kilograms and metres. Select the display unit before rounding.
const metresPerFoot = 0.3048;
const metresPerMile = 1609.344;
export const usesTonnes = (kg: number, unit: WeightUnit) =>
  unit === 'kg' && Math.abs(kg) >= 1_000;

const fixedThree: Intl.NumberFormatOptions = {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
};

const smallMassNumber = (locale: AppLocale, value: number) => {
  const magnitude = Math.abs(value);
  // Do not round a value under the transition to “1,000 kg”.
  if (
    magnitude > 0 &&
    (magnitude < 0.000001 || (magnitude >= 999.9999995 && magnitude < 1_000))
  )
    return volumeNumber(locale, value);
  return formatNumber(locale, value, { maximumFractionDigits: 6 });
};

export type WeightDisplay = { value: string; weightUnit: string };

export function formatMass(
  locale: AppLocale,
  kg: number,
  unit: WeightUnit,
  formatSmall: (value: number) => string = (value) =>
    smallMassNumber(locale, value),
): WeightDisplay {
  const tonne = usesTonnes(kg, unit);
  const closeToTonne = unit === 'kg' && !tonne && Math.abs(kg) >= 999.95;
  return {
    value: tonne
      ? formatNumber(locale, kg / 1_000, {
          ...fixedThree,
          ...(Math.abs(kg) >= 1e9 ? { notation: 'scientific' } : {}),
        })
      : closeToTonne
        ? smallMassNumber(locale, kg)
        : formatSmall(displayWeightNumber(kg, unit)),
    weightUnit: tonne
      ? metricTonneLabel(locale)
      : unit === 'kg'
        ? createTranslator(locale)('progress.kg')
        : 'lb',
  };
}

// A chart uses one unit across its scale so tick spacing never misleads.
export function massAxis(
  locale: AppLocale,
  unit: WeightUnit,
  largestKg: number,
) {
  const tonne = usesTonnes(largestKg, unit);
  return {
    unitLabel: formatMass(locale, largestKg, unit).weightUnit,
    tick: (kg: number) => {
      const n = tonne
        ? kg / 1_000
        : unit === 'kg'
          ? kg
          : kg / kilogramsPerPound;
      return formatNumber(locale, n, {
        maximumFractionDigits: 3,
        ...(Math.abs(n) >= 1e6 || (n > 0 && n < 0.001)
          ? { notation: 'scientific' }
          : {}),
      });
    },
  };
}

const distanceUnit = (unit: WeightUnit, large: boolean) =>
  unit === 'kg' ? (large ? 'kilometer' : 'meter') : large ? 'mile' : 'foot';

export function distanceUnits(locale: AppLocale, unit: WeightUnit): string {
  const symbol = (large: boolean) =>
    formatNumber(locale, 2, {
      style: 'unit',
      unit: distanceUnit(unit, large),
      unitDisplay: 'short',
    })
      .replace(/[\p{Number}\u200e\u200f\u061c]/gu, '')
      .trim();
  return `${symbol(false)}/${symbol(true)}`;
}

export function formatDistance(
  locale: AppLocale,
  metres: number,
  unit: WeightUnit,
): string {
  const metric = unit === 'kg';
  const large = Math.abs(metres) >= (metric ? 1_000 : metresPerMile);
  const divisor = metric
    ? large
      ? 1_000
      : 1
    : large
      ? metresPerMile
      : metresPerFoot;
  const value = metres / divisor;
  const nextUnit = metric ? 1_000 : 5_280;
  const nearBoundary = !large && Math.abs(value) >= nextUnit - 0.005;
  return formatNumber(locale, value, {
    style: 'unit',
    unit: distanceUnit(unit, large),
    unitDisplay: 'short',
    ...(large ? fixedThree : { maximumFractionDigits: nearBoundary ? 15 : 2 }),
  });
}
