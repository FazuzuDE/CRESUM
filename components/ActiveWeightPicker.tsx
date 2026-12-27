import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import {
  adjacentLevel,
  chainOptions,
  type WeightStep,
} from '@/lib/plate-chain';
import { adjustEntry, stepWindow } from '@/lib/set-entry';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import { radius, spacing, typography } from '@/lib/theme';
import { AppButton } from './AppButton';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import {
  DirectionalIcon as Icon,
  LocalizedText as Text,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { useRawFace } from './RawPerformance';
import { useWeightUnits } from './WeightUnitsProvider';
import { WeightRuler } from './WeightRuler';

export function StepAction({
  step,
  onPress,
  disabled,
}: {
  step: WeightStep;
  onPress?: () => void;
  disabled: boolean;
}) {
  const s = useStyles(),
    colors = useAppColors(),
    { t, locale } = useLocalization();
  const summary =
    typeof step === 'number'
      ? t('entry.stepWeight', { step: formatNumber(locale, step) })
      : t('stack.sequence');
  return onPress ? (
    <Pressable
      style={s.step}
      accessibilityRole="button"
      accessibilityLabel={t('stack.weightStep')}
      accessibilityValue={{ text: summary }}
      disabled={disabled}
      onPress={onPress}
    >
      <Text style={s.caption}>{summary}</Text>
      <Icon name="chevron-forward" size={16} color={colors.primary} />
    </Pressable>
  ) : (
    <Text style={s.caption}>{summary}</Text>
  );
}

// Keep pointer updates local. Only the explicit commit touches the outer draft.
export function ActiveWeightPicker({
  initial,
  step: configured,
  busy,
  onCommit,
  onStep,
}: {
  initial: string;
  step: WeightStep;
  busy: boolean;
  onCommit: (value: string) => void;
  onStep?: (value: string) => void;
}) {
  const { t, locale } = useLocalization(),
    { label } = useWeightUnits(),
    s = useStyles(),
    colors = useAppColors(),
    face = useRawFace(true);
  const [free, setFree] = useState(false);
  const step = free ? 0.05 : configured;
  const [moving, setMoving] = useState(false);
  const [value, setValue] = useState(initial);
  const [origin, setOrigin] = useState(initial);
  const rows = useMemo(
    () =>
      typeof step === 'number'
        ? stepWindow(origin, step)
        : chainOptions(step, origin),
    [step, origin],
  );
  const labels = useMemo(
    () => rows.map((v) => formatEntryNumber(locale, v)),
    [rows, locale],
  );
  const position = rows.indexOf(value);
  // Recenter only after settling at an edge, including accessibility nudges.
  if (
    !moving &&
    typeof step === 'number' &&
    value !== origin &&
    (position < 5 || position >= rows.length - 5)
  )
    setOrigin(value);
  const disabled = moving || busy;
  function nudge(sign: number) {
    const next =
      typeof step === 'number'
        ? adjustEntry(value, sign, step, 0)
        : adjacentLevel(step, value, sign);
    const inactive = disabled || next === value;
    return (
      <Pressable
        accessibilityLabel={t(
          sign > 0 ? 'entry.increaseWeight' : 'entry.decreaseWeight',
        )}
        accessibilityRole="button"
        disabled={inactive}
        style={s.button}
        onPress={() => {
          setOrigin(next);
          setValue(next);
        }}
      >
        <Icon
          name={sign > 0 ? 'add' : 'remove'}
          size={25}
          color={inactive ? colors.textTertiary : colors.textPrimary}
        />
      </Pressable>
    );
  }
  return (
    <>
      <View style={s.switcher}>
        {[false, true].map((value) => (
          <Pressable
            key={String(value)}
            testID={value ? 'free-load' : 'configured-load'}
            accessibilityRole="radio"
            accessibilityState={{ checked: free === value }}
            disabled={disabled}
            onPress={() => {
              setOrigin((current) => rows[position] ?? current);
              setFree(value);
            }}
            style={[
              s.tab,
              free === value && { backgroundColor: colors.surfaceSubtle },
            ]}
          >
            <Text
              style={[
                s.caption,
                {
                  color: free === value ? colors.primary : colors.textSecondary,
                },
              ]}
            >
              {t(value ? 'gym.free' : 'stack.weightStep')}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={s.row}>
        {nudge(-1)}
        <Text style={[s.value, face]} numberOfLines={1} adjustsFontSizeToFit>
          {labels[position]} <Text style={s.unit}>{label}</Text>
        </Text>
        {nudge(1)}
      </View>
      <WeightRuler
        key={String(free)}
        minimum={0}
        maximum={rows.length - 1}
        position={position}
        values={labels}
        accessibilityLabel={t('entry.weightHeading')}
        accessibilityValue={{
          min: 0,
          max: rows.length - 1,
          now: position,
          text: labels[position],
        }}
        onSet={(row) => setValue(rows[row])}
        onActive={setMoving}
      />
      <View style={s.bottom}>
        <StepAction
          step={step}
          onPress={!free && onStep ? () => onStep(value) : undefined}
          disabled={disabled}
        />
        <AppButton
          title={t('stack.save')}
          accessibilityLabel={t('entry.saveValues')}
          confirmMark
          disabled={disabled}
          onPress={() => {
            if (!disabled) onCommit(value);
          }}
        />
      </View>
    </>
  );
}
const useStyles = createThemedStyles((c) => ({
  switcher: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    backgroundColor: c.background,
    marginHorizontal: spacing.md,
  },
  tab: {
    flex: 1,
    minHeight: 44,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  value: {
    flex: 1,
    fontSize: 46,
    lineHeight: 62,
    textAlign: 'center',
    color: c.primary,
    fontVariant: ['tabular-nums'],
  },
  unit: { ...typography.title3, color: c.primary },
  button: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: c.surfaceSubtle,
  },
  bottom: { paddingHorizontal: spacing.md, gap: spacing.sm },
  step: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    flexGrow: 1,
    flexShrink: 1,
  },
  caption: {
    ...typography.footnote,
    color: c.primary,
    textAlign: 'center',
    flexShrink: 1,
  },
}));
