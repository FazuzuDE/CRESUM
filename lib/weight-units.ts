import { normalizeDecimalInput } from './i18n/format';

export type WeightUnit = 'kg' | 'lb';
export type WeightPreference = 'region' | WeightUnit;

export const kilogramsPerPound = 0.45359237;

export function resolveWeightUnit(
  preference: WeightPreference = 'region',
  region?: string | null,
): WeightUnit {
  return preference === 'region'
    ? region?.toUpperCase() === 'US'
      ? 'lb'
      : 'kg'
    : preference;
}

export function displayWeight(value: string, unit: WeightUnit): string {
  const normalized = normalizeDecimalInput(value);
  if (unit === 'kg' || normalized === null) return value;
  const pounds = displayWeightNumber(Number(normalized), unit);
  const [significand, exponent] = String(pounds).split('e');
  if (exponent === undefined) return significand;
  const [integer, fraction = ''] = significand.split('.');
  const digits = integer + fraction;
  const point = integer.length + Number(exponent);
  if (point <= 0) return '0.' + '0'.repeat(-point) + digits;
  if (point >= digits.length) return digits.padEnd(point, '0');
  return digits.slice(0, point) + '.' + digits.slice(point);
}

export function displayWeightNumber(value: number, unit: WeightUnit): number {
  if (unit === 'kg') return value;
  const pounds = value / kilogramsPerPound;
  if (!Number.isFinite(pounds)) return value;
  // Keep tiny positive loads visible even when they round below 0.01 lb.
  return Number(pounds.toFixed(2)) || pounds;
}

export function storedWeight(value: string, unit: WeightUnit): string {
  const normalized = normalizeDecimalInput(value);
  if (unit === 'kg' || normalized === null) return value;
  const [integer, fraction = ''] = normalized.split('.');
  // 1 lb is exactly 0.45359237 kg. Preserve decimal input through storage.
  const precision = fraction.length + 8;
  const digits = (BigInt(integer + fraction) * 45359237n)
    .toString()
    .padStart(precision + 1, '0');
  const decimal = digits.slice(-precision).replace(/0+$/, '');
  return digits.slice(0, -precision) + (decimal ? '.' + decimal : '');
}
