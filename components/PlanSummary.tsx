import type { PlannedSet } from '@/lib/workout-model';
import { formatEntryNumber } from '@/lib/i18n/format';
import { typography } from '@/lib/theme';
import { LocalizedText as Text } from './LayoutDirection';
import { useAppColors } from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';

export function PlanSummary({ rows }: { rows: PlannedSet[] }) {
  const { t, locale } = useLocalization();
  const { label: weightLabel, entry: weightText } = useWeightUnits();
  const colors = useAppColors();
  return (
    <Text
      style={{
        ...typography.footnote,
        color: colors.textSecondary,
        flexShrink: 1,
      }}
    >
      {rows
        .reduce<{ row: PlannedSet; count: number }[]>((groups, row) => {
          const last = groups[groups.length - 1];
          if (
            last &&
            last.row.type === row.type &&
            (row.type === 'warmup' ||
              (last.row.weight === row.weight &&
                last.row.reps === row.reps &&
                last.row.otherSideReps === row.otherSideReps))
          )
            last.count++;
          else groups.push({ row, count: 1 });
          return groups;
        }, [])
        .map(({ row, count }) =>
          row.type === 'warmup'
            ? t('setPlan.warm') +
              '\u00a0×\u00a0' +
              formatEntryNumber(locale, String(count))
            : [
                formatEntryNumber(locale, String(count)) +
                  '\u00a0×\u00a0' +
                  [row.reps, row.otherSideReps]
                    .filter((v, i) => !i || v !== undefined)
                    .map((v) => (v ? formatEntryNumber(locale, v) : '—'))
                    .join(' / '),
                row.weight
                  ? weightText(row.weight) + '\u00a0' + weightLabel
                  : null,
              ]
                .filter(Boolean)
                .join(' · '),
        )
        .join(' · ')}
    </Text>
  );
}
