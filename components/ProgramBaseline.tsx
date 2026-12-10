import { memo } from 'react';
import { View } from 'react-native';
import { createThemedStyles } from './AppThemeProvider';
import { LocalizedText as Text } from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import { formatNumber } from '@/lib/i18n/format';
import { spacing, typography } from '@/lib/theme';
import type { WorkoutExercise } from '@/lib/workout-model';
import {
  compareProgramWorkingSet,
  type ProgramBaselines,
} from '@/lib/training-programs/baseline';

export const ProgramBaseline = memo(function ProgramBaseline({
  baselines,
  exercise,
  recordedThrough,
}: {
  baselines: ProgramBaselines | undefined;
  exercise: WorkoutExercise;
  recordedThrough?: number;
}) {
  const { t, locale } = useLocalization();
  const { mass } = useWeightUnits();
  const s = useStyles();
  const comparison = compareProgramWorkingSet(
    baselines,
    exercise,
    recordedThrough,
  );
  if (!comparison) return null;
  const { initial, current, change } = comparison;
  const summary = (sample: NonNullable<typeof initial>, signed = false) => {
    const number = (value: number) =>
      signed
        ? formatNumber(locale, value, { signDisplay: 'exceptZero' })
        : formatNumber(locale, value);
    const display = mass(sample.weight);
    const values = {
      weight: signed && sample.weight > 0 ? '+' + display.value : display.value,
      weightUnit: display.weightUnit,
      reps: number(sample.reps),
    };
    return sample.otherSideReps === undefined
      ? t('entry.singleSummary', values)
      : t('entry.bilateralSummary', {
          ...values,
          other: number(sample.otherSideReps),
        });
  };
  return (
    <View style={s.comparison}>
      <View style={s.line}>
        <Text style={s.label}>{t('plan.baselineStart')}</Text>
        <Text style={s.value}>
          {initial ? summary(initial) : t('plan.baselineMissing')}
        </Text>
      </View>
      {current ? (
        <View style={s.line}>
          <Text style={s.label}>{t('plan.baselineCurrent')}</Text>
          <Text style={s.value}>{summary(current)}</Text>
        </View>
      ) : null}
      {change ? (
        <View style={s.line}>
          <Text style={s.label}>{t('plan.baselineChange')}</Text>
          <Text style={s.value}>{summary(change, true)}</Text>
        </View>
      ) : null}
    </View>
  );
});

const useStyles = createThemedStyles((colors) => ({
  comparison: { gap: spacing.xxs, paddingVertical: spacing.xs },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    columnGap: spacing.sm,
  },
  label: { ...typography.footnote, color: colors.textSecondary, flexShrink: 1 },
  value: { ...typography.footnote, color: colors.textPrimary, flexShrink: 1 },
}));
