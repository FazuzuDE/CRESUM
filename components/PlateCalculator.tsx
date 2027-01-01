import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
} from '@/components/LayoutDirection';
import {
  formatEntryNumber,
  formatNumber,
  normalizeInputDigits,
} from '@/lib/i18n/format';
import {
  calculatePlateLoad,
  defaultPlateSetup,
  plateWeights,
  type PlateSetup,
} from '@/lib/plate-calculator';
import { radius, spacing, typography } from '@/lib/theme';
import { useMemo, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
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
  const [remembered, remember] = useState(() =>
    setup.pairs.map((v) => Number(normalizeInputDigits(v)) || 1),
  );
  const [editing, edit] = useState<{ index: number; count: string }>();
  function setCount(index: number, count: number) {
    if (disabled || !Number.isInteger(count) || count < 0 || count > 99) return;
    if (count) remember((old) => old.map((n, i) => (i === index ? count : n)));
    setSetup((old) => ({
      ...old,
      pairs: old.pairs.map((n, i) => (i === index ? String(count) : n)),
    }));
  }
  const result = useMemo(
    () => calculatePlateLoad(target, setup, unit),
    [target, setup, unit],
  );
  const load = result?.kind === 'load' ? result : undefined;
  const plateLabel = (weight: number) =>
    `${formatNumber(locale, weight)} ${label}`;

  const pairLabel = (index: number) =>
    t('plates.pairsFor', { weight: plateLabel(plateWeights[unit][index]) });
  if (editing) {
    const { index, count } = editing;
    const valid = /^\d{1,2}$/.test(count);
    const back = () => {
      Keyboard.dismiss();
      edit(undefined);
    };
    const apply = () => {
      if (!valid || disabled) return;
      setCount(index, Number(count));
      back();
    };
    const step = (delta: number) => (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          (delta < 0 ? '−1' : '+1') + ' · ' + pairLabel(index)
        }
        disabled={
          disabled ||
          (!valid && count !== '') ||
          (delta < 0 ? Number(count) <= 0 : Number(count) >= 99)
        }
        onPress={() => edit({ index, count: String(Number(count) + delta) })}
        style={s.step}
      >
        <Text style={[s.total, { color: colors.primary }]}>
          {delta < 0 ? '−' : '+'}
        </Text>
      </Pressable>
    );
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[s.container, contextLabel ? s.countSheet : undefined]}
      >
        <SetToolHeading
          title={pairLabel(index)}
          caption={t('plates.inventory')}
          close={back}
        />
        <View style={s.header}>
          {step(-1)}
          <TextInput
            accessibilityLabel={pairLabel(index)}
            style={[
              s.input,
              s.highlight,
              face,
              { textAlign: 'center', flex: 1, minWidth: 0, width: 0 },
            ]}
            value={count}
            editable={!disabled}
            keyboardType="number-pad"
            maxLength={2}
            selectTextOnFocus
            onSubmitEditing={apply}
            onChangeText={(value) =>
              edit({ index, count: normalizeInputDigits(value).trim() })
            }
          />
          {step(1)}
        </View>
        <View style={s.footer}>
          <AppButton
            paired
            title={t('common.cancel')}
            secondary
            onPress={back}
          />
          <AppButton
            paired
            title={t('common.done')}
            disabled={!valid || disabled}
            onPress={apply}
          />
        </View>
      </KeyboardAvoidingView>
    );
  }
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
        <View
          style={[s.result, contextLabel ? s.compactResult : undefined]}
          accessibilityLiveRegion="polite"
        >
          {load ? (
            <>
              <View style={s.resultLine}>
                <Text style={[s.label, { flexShrink: 1 }]}>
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
              </View>
              {load.perSide.length ? (
                <View style={s.resultLine}>
                  <Text style={s.label}>{t('plates.perSide')}</Text>
                  <View style={s.chips}>
                    {load.perSide.map(({ weight, count }) => (
                      <Text key={weight} style={s.chip}>
                        {`${formatNumber(locale, count)} × ${plateLabel(weight)}`}
                      </Text>
                    ))}
                  </View>
                </View>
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
        <Text style={s.label}>{t('plates.pairHint')}</Text>
        <View style={s.inventory}>
          {plateWeights[unit].map((weight, index) => {
            const count =
              Number(normalizeInputDigits(setup.pairs[index] ?? '')) || 0;
            const change = () => {
              Keyboard.dismiss();
              edit({ index, count: String(count || remembered[index] || 1) });
            };
            return (
              <Pressable
                key={weight}
                accessibilityRole="checkbox"
                accessibilityLabel={pairLabel(index)}
                accessibilityState={{ checked: count > 0 }}
                accessibilityValue={{ min: 0, max: 99, now: count }}
                accessibilityHint={t('plates.pairHint')}
                accessibilityActions={[
                  { name: 'longpress', label: pairLabel(index) },
                ]}
                onAccessibilityAction={({ nativeEvent }) => {
                  if (!disabled && nativeEvent.actionName === 'longpress')
                    change();
                }}
                disabled={disabled}
                onPress={() =>
                  setCount(index, count ? 0 : remembered[index] || 1)
                }
                onLongPress={change}
                style={[
                  s.stockRow,
                  count > 0 && {
                    backgroundColor: colors.primaryTint,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text
                  style={[
                    s.stockWeight,
                    count > 0 && { color: colors.primary },
                  ]}
                >
                  {formatNumber(locale, weight)}
                </Text>
                {count > 1 ? (
                  <Text style={s.count}>×{formatNumber(locale, count)}</Text>
                ) : null}
              </Pressable>
            );
          })}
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
  content: { gap: spacing.sm, paddingBottom: spacing.sm },
  compactResult: {
    paddingHorizontal: 0,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface,
  },
  resultLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.xs,
  },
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    maxWidth: '100%',
  },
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
  stockRow: {
    flexDirection: 'row',
    borderRadius: radius.md,
    minHeight: 44,
    minWidth: 48,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: colors.separator,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 3,
  },
  stockWeight: {
    ...typography.subheadline,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  count: { fontSize: 12, color: colors.primary },
  step: {
    width: 52,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
  },
  countSheet: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    backgroundColor: colors.surface,
  },
}));
