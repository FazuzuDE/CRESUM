import { useContext, type ReactNode } from 'react';
import type { WeightUnit } from '@/lib/weight-units';
import { displayWeight } from '@/lib/weight-units';
import { normalizeDecimalInput, formatEntryNumber } from '@/lib/i18n/format';
import { useLocalization, WeightUnits } from './LocalizationProvider';

import { volumeNumber } from '@/lib/i18n/progress';
import { formatDistance, formatMass } from '@/lib/i18n/measurements';

export function WeightUnitsProvider({
  children,
  unit,
}: {
  children: ReactNode;
  unit: WeightUnit;
}) {
  return <WeightUnits.Provider value={unit}>{children}</WeightUnits.Provider>;
}

export function useWeightUnits() {
  const unit = useContext(WeightUnits);
  const { t, locale } = useLocalization();
  const label = unit === 'kg' ? t('progress.kg') : 'lb';
  const mass = (kg: number) => formatMass(locale, kg, unit);
  return {
    unit,
    label,
    mass,
    recordedWeight: (kg: number | string) => {
      const decimal = typeof kg === 'string' ? normalizeDecimalInput(kg) : kg;
      if (decimal === null)
        return {
          weight: formatEntryNumber(locale, String(kg)),
          weightUnit: label,
        };
      const displayed = formatMass(locale, Number(decimal), unit, (n) =>
        typeof decimal === 'string' && unit === 'kg'
          ? formatEntryNumber(locale, decimal)
          : volumeNumber(locale, n),
      );
      return { weight: displayed.value, weightUnit: displayed.weightUnit };
    },
    distance: (metres: number) => formatDistance(locale, metres, unit),
    entry: (value: string) =>
      formatEntryNumber(locale, displayWeight(value, unit)),
  };
}
