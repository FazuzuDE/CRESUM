import { useState, type ComponentProps } from 'react';
import { displayWeight, storedWeight } from '@/lib/weight-units';
import { LocalizedTextInput } from './LayoutDirection';
import { useWeightUnits } from './WeightUnitsProvider';

type Props = Omit<
  ComponentProps<typeof LocalizedTextInput>,
  'value' | 'onChangeText'
> & {
  value: string;
  onChangeText: (kilograms: string) => void;
};

export function WeightInput({ value, onChangeText, ...props }: Props) {
  const { unit } = useWeightUnits();
  const [edit, setEdit] = useState<{
    source: string;
    text: string;
    unit: typeof unit;
  }>();
  return (
    <LocalizedTextInput
      {...props}
      value={
        edit && edit.source === value && edit.unit === unit
          ? edit.text
          : displayWeight(value, unit)
      }
      onChangeText={(text) => {
        const kilograms = storedWeight(text, unit);
        setEdit({ source: kilograms, text, unit });
        onChangeText(kilograms);
      }}
    />
  );
}
