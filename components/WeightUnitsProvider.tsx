import { useContext, type ReactNode } from 'react';
import type { WeightUnit } from '@/lib/weight-units';
import { displayWeight, displayWeightNumber } from '@/lib/weight-units';
import { formatEntryNumber } from '@/lib/i18n/format';
import { useLocalization, WeightUnits } from './LocalizationProvider';

import { volumeNumber } from '@/lib/i18n/progress';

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
  return {
    unit,
    label,
    entry: (value: string) =>
      formatEntryNumber(locale, displayWeight(value, unit)),
    number: (value: number) =>
      volumeNumber(locale, displayWeightNumber(value, unit)),
  };
}
