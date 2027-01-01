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
import { SetToolHeading } from './DropSetEditor';
import { useRawFace } from './RawPerformance';
import { AppButton } from './AppButton';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';

export function PlateCalculator({
  contextLabel,
  targetWeight,
  initialSetup,
  disabled,
  onCancel,
  onApply,
}: {
  contextLabel?: string;
  targetWeight: string;
  initialSetup?: PlateSetup;
  disabled: boolean;
  onCancel: () => void;
  onApply: (weight: string, setup: PlateSetup) => void;
}) {
  const s = useStyles();
  const face = useRawFace(!!contextLabel);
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

  const discs =
    load?.perSide
      .flatMap(
        ({ count, weight }) =>
          Array(Math.min(9, count)).fill(weight) as number[],
      )
      .slice(0, 9) ?? [];
  const fieldStyle = [s.input, contextLabel ? [face, s.highlight] : undefined];
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[s.container, contextLabel ? s.sheet : undefined]}
    >
      {contextLabel ? (
        <SetToolHeading
          caption={contextLabel}
          title={t('plates.title')}
          close={onCancel}
        />
      ) : (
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
      )}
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
              style={fieldStyle}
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
              style={fieldStyle}
              keyboardType="decimal-pad"
              value={setup.bar}
              onChangeText={(bar) =>
                setSetup((current) => ({ ...current, bar }))
              }
            />
          </View>
        </View>
        {contextLabel && load ? (
          <View accessible={false} style={s.bar}>
            <View style={s.rod} />
            {[false, true].map((right) => (
              <View
                key={String(right)}
                style={{
                  flex: 1,
                  flexDirection: right ? 'row' : 'row-reverse',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                {discs.map((weight, i) => (
                  <View
                    key={i}
                    style={{
                      width: 10,
                      height:
                        22 +
                        Math.min(weight / (unit === 'lb' ? 45 : 20), 1) * 56,
                      borderRadius: 4,
                      backgroundColor: colors.primary,
                      opacity: i === 0 ? 1 : 0.6,
                    }}
                  />
                ))}
              </View>
            ))}
          </View>
        ) : null}
        <View style={s.result} accessibilityLiveRegion="polite">
          {load ? (
            <>
              <Text style={s.label}>
                {t(load.exact ? 'plates.total' : 'plates.closest')}
              </Text>
              <Text
                style={[
                  s.total,
                  contextLabel
                    ? [face, { fontSize: 26, color: colors.primary }]
                    : undefined,
                ]}
              >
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
            <View
              key={weight}
              style={[
                s.stockRow,
                contextLabel ? { flexDirection: 'column' } : undefined,
              ]}
            >
              <Text style={s.stockWeight}>{plateLabel(weight)}</Text>
              <TextInput
                accessibilityLabel={t('plates.pairsFor', {
                  weight: plateLabel(weight),
                })}
                style={[
                  s.input,
                  s.quantity,
                  contextLabel ? { width: 53 } : undefined,
                ]}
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
      <View style={contextLabel ? s.footer : undefined}>
        {contextLabel ? (
          <AppButton
            paired
            title={t('common.cancel')}
            secondary
            onPress={onCancel}
          />
        ) : null}
        <AppButton
          paired={!!contextLabel}
          title={t('plates.useWeight')}
          disabled={disabled || !load}
          onPress={() => {
            if (disabled || !load) return;
            onApply(load.totalWeight, setup);
          }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const useStyles = createThemedStyles((colors) => ({
  sheet: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    height: '86%',
    maxHeight: 720,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    backgroundColor: colors.surface,
    gap: 8,
  },
  highlight: {
    fontSize: 24,
    color: colors.primary,
    backgroundColor: colors.primaryTint,
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  bar: {
    flexDirection: 'row',
    height: 80,
    alignItems: 'center',
    gap: 48,
    paddingHorizontal: 8,
  },
  rod: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.textSecondary,
    position: 'absolute',
    left: 0,
    right: 0,
  },
  footer: { flexDirection: 'row', gap: 8 },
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
