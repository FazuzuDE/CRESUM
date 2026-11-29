import { AppPicker } from './AppPicker';
import { changePickerDate, projectDatePicker } from '@/lib/picker-date';
import { formatLocaleTag } from '@/lib/i18n/format';
import { useLocalization } from './LocalizationProvider';

export function AppDatePicker({
  value,
  onChange,
  minimum,
  maximum,
  flexible,
  inline,
}: {
  value: number;
  onChange: (time: number) => void;
  minimum?: number;
  maximum?: number;
  flexible?: boolean;
  inline?: boolean;
}) {
  const { t, locale } = useLocalization();
  const { columns, selected } = projectDatePicker(
    value,
    minimum,
    maximum,
    formatLocaleTag(locale),
  );
  return (
    <AppPicker
      flexible={flexible}
      inline={inline}
      columns={columns}
      selected={selected}
      labels={[t('date.day'), t('date.month'), t('date.year')]}
      onChange={(component, row) =>
        onChange(changePickerDate(value, component, row, minimum, maximum))
      }
    />
  );
}
