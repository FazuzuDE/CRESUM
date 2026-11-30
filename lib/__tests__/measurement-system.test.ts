import {
  formatDistance,
  formatMass,
  massAxis,
  distanceUnits,
} from '../i18n/measurements';
import { createTranslator } from '../i18n/engine';
import { resolveWeightUnit, storedWeight } from '../weight-units';
import { localeRegistry, type AppLocale } from '../i18n/registry';

it('switches at 1,000 kg before rounding, and gives tonnes exactly three decimals', () => {
  expect(formatMass('ru', 999, 'kg')).toEqual({
    value: '999',
    weightUnit: 'кг',
  });
  expect(formatMass('ru', 999.9, 'kg')).toEqual({
    value: '999,9',
    weightUnit: 'кг',
  });
  expect(formatMass('ru', 1000, 'kg')).toEqual({
    value: '1,000',
    weightUnit: 'т',
  });
  expect(formatMass('ru', 8582.7, 'kg')).toEqual({
    value: '8,583',
    weightUnit: 'т',
  });
  expect(formatMass('de', -1375, 'kg')).toEqual({
    value: '-1,375',
    weightUnit: 't',
  });
  expect(formatMass('en', 0.1 + 0.2, 'kg').value).toBe('0.3');
  expect(formatMass('en', 999.99, 'kg', (n) => n.toFixed(1))).toEqual({
    value: '999.99',
    weightUnit: 'kg',
  });
  expect(formatDistance('en', 999.999, 'kg')).toBe('999.999 m');
});

it('displays pounds from canonical kilograms without rewriting the original measurement', () => {
  const kg = Number(storedWeight('220', 'lb'));
  expect(kg).toBe(99.7903214);
  expect(formatMass('en', kg, 'lb')).toEqual({
    value: '220',
    weightUnit: 'lb',
  });
  expect(formatMass('en', 1000, 'lb')).toEqual({
    value: '2,204.62',
    weightUnit: 'lb',
  });
  expect(resolveWeightUnit('region', 'US')).toBe('lb');
  expect(resolveWeightUnit('region', 'DE')).toBe('kg');
  const t = createTranslator('ru', undefined, 'lb');
  expect(t('progress.valueKg', formatMass('ru', 1000, 'kg'))).toBe('1,000 т');
});

it('uses metres then kilometres, and feet then miles with the same preference', () => {
  expect(formatDistance('ru', 999, 'kg')).toMatch(/^999\s+м$/u);
  expect(formatDistance('ru', 1000, 'kg')).toMatch(/^1,000\s+км$/u);
  expect(formatDistance('de', 1542, 'kg')).toMatch(/^1,542\s+km$/u);
  expect(formatDistance('en', 304.8, 'lb')).toBe('1,000 ft');
  expect(formatDistance('en', 1609.344, 'lb')).toBe('1.000 mi');
  expect(formatDistance('en', 2414.016, 'lb')).toBe('1.500 mi');
});

it('keeps both pathways available in every locale and every chart axis coherent', () => {
  for (const id of Object.keys(localeRegistry) as AppLocale[]) {
    for (const unit of ['kg', 'lb'] as const) {
      expect(distanceUnits(id, unit)).not.toMatch(/[\p{Number}]/u);
      expect(formatDistance(id, 2000, unit)).not.toBe('');
    }
  }
  expect(massAxis('en', 'kg', 1100).unitLabel).toBe('t');
  expect(massAxis('en', 'kg', 1100).tick(250)).toBe('0.25');
  expect(massAxis('en', 'kg', 999).tick(250)).toBe('250');
});
