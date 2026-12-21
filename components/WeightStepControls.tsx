import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LocalizedText as Text } from './LayoutDirection';
import { useWorkoutStyles } from './workout-styles';
import { useAppColors } from './AppThemeProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import { useLocalization } from './LocalizationProvider';
import { formatNumber } from '@/lib/i18n/format';
import type { WeightStep } from '@/lib/plate-chain';

export function WeightStepControls({
  step,
  onChange,
  onOpen,
}: {
  step: WeightStep;
  onChange: (value: number) => void;
  onOpen: () => void;
}) {
  const s = useWorkoutStyles(),
    colors = useAppColors(),
    { unit, label: weightLabel } = useWeightUnits(),
    { t, locale } = useLocalization();
  return (
    <View style={s.stepChoices}>
      <Text style={s.stepCaption}>
        {typeof step === 'number'
          ? t('entry.stepWeight', {
              step: formatNumber(locale, step),
            })
          : t('stack.sequence') +
            ' · ' +
            formatNumber(locale, step[0] / 100) +
            '–' +
            formatNumber(locale, step[step.length - 1] / 100) +
            ' ' +
            weightLabel}
      </Text>
      {(unit === 'lb' ? [1, 2.5, 5, 10] : [0.5, 1, 1.25, 2.5, 5]).map(
        (amount) => (
          <Pressable
            key={amount}
            accessibilityRole="button"
            accessibilityLabel={t('entry.stepWeight', {
              step: formatNumber(locale, amount),
            })}
            accessibilityState={{ selected: amount === step }}
            onPress={() => onChange(amount)}
            style={[s.rawStep, amount === step && s.selectedStep]}
          >
            <Text style={s.stepText}>{formatNumber(locale, amount)}</Text>
          </Pressable>
        ),
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('stack.uneven')}
        accessibilityState={{ selected: typeof step !== 'number' }}
        onPress={onOpen}
        style={[
          s.rawStep,
          { flexBasis: '100%', flexDirection: 'row', gap: 8 },
          typeof step !== 'number' && s.selectedStep,
        ]}
      >
        <Ionicons name="layers-outline" size={20} color={colors.primary} />
        <Text style={s.rawNumber}>{t('stack.uneven')}</Text>
      </Pressable>
    </View>
  );
}
