import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useWorkoutStyles } from './workout-styles';
import { useAppColors } from './AppThemeProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import { useLocalization } from './LocalizationProvider';
import { formatNumber } from '@/lib/i18n/format';
import type { WeightStep } from '@/lib/plate-chain';

export function WeightStepControls({
  step,
  onOpen,
}: {
  step: WeightStep;
  onOpen: () => void;
}) {
  const s = useWorkoutStyles(),
    colors = useAppColors(),
    { label: weightLabel } = useWeightUnits(),
    { t, locale } = useLocalization();
  const value =
    (typeof step === 'number'
      ? formatNumber(locale, step)
      : formatNumber(locale, step[0] / 100) +
        '–' +
        formatNumber(locale, step[step.length - 1] / 100)) +
    ' ' +
    weightLabel;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('stack.weightStep')}
      accessibilityValue={{ text: value }}
      onPress={onOpen}
      style={({ pressed }) => [
        s.stepChoices,
        pressed && { backgroundColor: colors.primaryTint },
      ]}
    >
      <Ionicons name="layers-outline" size={23} color={colors.primary} />
      <Text style={s.stepCaption}>{t('stack.weightStep')}</Text>
      <Text style={s.stepValue} adjustsFontSizeToFit numberOfLines={1}>
        {value}
      </Text>
      <Icon name="chevron-forward" size={20} color={colors.textSecondary} />
    </Pressable>
  );
}
