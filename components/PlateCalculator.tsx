import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
} from '@/components/LayoutDirection';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import {
  calculatePlateLoad,
  defaultPlateSetup,
  plateWeights,
  type PlateSetup,
} from '@/lib/plate-calculator';
import { radius, spacing, typography } from '@/lib/theme';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { AppButton } from './AppButton';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';

export function PlateCalculator({
  targetWeight,
  initialSetup,
  disabled,
  onCancel,
  onApply,
}: {
  targetWeight: string;
  initialSetup?: PlateSetup;
  disabled: boolean;
  onCancel: () => void;
  onApply: (weight: string, setup: PlateSetup) => void;
}) {
  const s = useStyles();
  const colors = useAppColors();
  const { t, locale } = useLocalization();
  const { unit, label } = useWeightUnits();
  const [target, setTarget] = useState(targetWeight);
  const [setup, setSetup] = useState(
    () => initialSetup ?? defaultPlateSetup(unit),
  );
  const result = useMemo(
    () => calculatePlateLoad(target, setup, unit),
    [target, setup, unit],
  );
  const load = result?.kind === 'load' ? result : undefined;
  const plateLabel = (weight: number) =>
    `${formatNumber(locale, weight)} ${label}`;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={s.container}
    >
      <View style={s.header}>
        <Text accessibilityRole="header" style={s.title}>
          {t('plates.title')}
        </Text>
        <AppButton
          title={t('common.cancel')}
          presentation="text"
          onPress={onCancel}
        />
      </View>
      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={s.fields}>
          <View style={s.field}>
            <Text style={s.label}>{t('plates.target')}</Text>
            <TextInput
              accessibilityLabel={t('plates.target')}
              style={s.input}
              keyboardType="decimal-pad"
              value={target}
              placeholder="0"
              placeholderTextColor={colors.textTertiary}
              onChangeText={setTarget}
            />
          </View>
          <View style={s.field}>
            <Text style={s.label}>{t('plates.bar')}</Text>
            <TextInput
              accessibilityLabel={t('plates.bar')}
              style={s.input}
              keyboardType="decimal-pad"
              value={setup.bar}
              onChangeText={(bar) =>
                setSetup((current) => ({ ...current, bar }))
              }
            />
          </View>
        </View>
        <View style={s.result} accessibilityLiveRegion="polite">
          {load ? (
            <>
              <Text style={s.label}>
                {t(load.exact ? 'plates.total' : 'plates.closest')}
              </Text>
              <Text style={s.total}>
                {`${formatEntryNumber(locale, load.totalWeight)} ${label}`}
              </Text>
              {load.perSide.length ? (
                <>
                  <Text style={s.label}>{t('plates.perSide')}</Text>
                  <View style={s.chips}>
                    {load.perSide.map(({ weight, count }) => (
                      <Text key={weight} style={s.chip}>
                        {`${formatNumber(locale, count)} × ${plateLabel(weight)}`}
                      </Text>
                    ))}
                  </View>
                </>
              ) : (
                <Text style={s.label}>{t('plates.barOnly')}</Text>
              )}
            </>
          ) : (
            <Text style={s.label}>
              {t(
                result?.kind === 'below-bar'
                  ? 'plates.belowBar'
                  : 'plates.invalid',
              )}
            </Text>
          )}
        </View>
        <Text accessibilityRole="header" style={s.section}>
          {t('plates.inventory')}
        </Text>
        <View style={s.inventory}>
          {plateWeights[unit].map((weight, index) => (
            <View key={weight} style={s.stockRow}>
              <Text style={s.stockWeight}>{plateLabel(weight)}</Text>
              <TextInput
                accessibilityLabel={t('plates.pairsFor', {
                  weight: plateLabel(weight),
                })}
                style={[s.input, s.quantity]}
                keyboardType="number-pad"
                maxLength={2}
                value={setup.pairs[index] ?? ''}
                placeholder="0"
                placeholderTextColor={colors.textTertiary}
                onChangeText={(value) =>
                  setSetup((current) => ({
                    ...current,
                    pairs: current.pairs.map((count, i) =>
                      i === index ? value : count,
                    ),
                  }))
                }
              />
            </View>
          ))}
        </View>
      </ScrollView>
      <AppButton
        title={t('plates.useWeight')}
        disabled={disabled || !load}
        onPress={() => {
          if (disabled || !load) return;
          onApply(load.totalWeight, setup);
        }}
      />
    </KeyboardAvoidingView>
  );
}

const useStyles = createThemedStyles((colors) => ({
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { ...typography.title2, flex: 1, color: colors.textPrimary },
  content: { gap: spacing.md, paddingBottom: spacing.sm },
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  field: { minWidth: 120, flex: 1, gap: spacing.xs },
  label: { ...typography.subheadline, color: colors.textSecondary },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  result: {
    padding: spacing.md,
    borderRadius: radius.md,
    gap: spacing.xs,
    backgroundColor: colors.surfaceSubtle,
  },
  total: { ...typography.title2, color: colors.textPrimary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    ...typography.subheadline,
    color: colors.primary,
    backgroundColor: colors.primaryTint,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  section: { ...typography.headline, color: colors.textPrimary },
  inventory: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  stockRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  stockWeight: { ...typography.subheadline, color: colors.textPrimary },
  quantity: { minWidth: 46, textAlign: 'center' },
}));
