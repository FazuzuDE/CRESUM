import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import {
  adjacentLevel,
  chainOptions,
  type WeightStep,
} from '@/lib/plate-chain';
import { adjustEntry, stepWindow } from '@/lib/set-entry';
import { displayWeight, storedWeight } from '@/lib/weight-units';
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
  physicalKg = false,
}: {
  step: WeightStep;
  onPress?: () => void;
  disabled: boolean;
  physicalKg?: boolean;
}) {
  const s = useStyles(),
    colors = useAppColors(),
    { t, locale } = useLocalization();
  const summary =
    typeof step === 'number'
      ? t('entry.stepWeight', {
          step: formatNumber(locale, step),
          ...(physicalKg ? { weightUnit: t('progress.kg') } : {}),
        })
      : t('stack.sequence');
  return onPress ? (
    <Pressable
      style={s.step}
      accessibilityRole="button"
      accessibilityLabel={t('stack.weightStep')}
      accessibilityValue={{ text: summary }}
      disabled={disabled}
      onPress={() => {
        if (!disabled) onPress();
      }}
    >
      <Text style={s.caption}>{summary}</Text>
      <Icon name="chevron-forward" size={16} color={colors.primary} />
    </Pressable>
  ) : (
    <Text style={s.caption}>{summary}</Text>
  );
}

// Exact kilograms travel with the displayed value. Free steps are physical
// 50 g in either display unit; configured equipment steps stay in their unit.
export type ActiveWeightDraft = { display: string; kilograms: string };

// Keep pointer updates local. Only the explicit commit touches the outer draft.
export function ActiveWeightPicker({
  initial,
  step: configured,
  busy,
  preview,
  heading,
  onCommit,
  onStep,
}: {
  initial: ActiveWeightDraft;
  step: WeightStep;
  busy: boolean;
  preview?: (kg: string) => import('react').ReactNode;
  heading?: string;
  onCommit: (value: ActiveWeightDraft) => void;
  onStep?: (value: ActiveWeightDraft) => void;
}) {
  const { t, locale } = useLocalization(),
    { unit, label } = useWeightUnits(),
    s = useStyles(),
    colors = useAppColors(),
    face = useRawFace(true);
  const [free, setFree] = useState(false);
  const step = free ? 0.05 : configured;
  const [moving, setMoving] = useState(false);
  const [value, setValue] = useState(initial);
  const [origin, setOrigin] = useState(initial);
  const coordinate = free ? value.kilograms : value.display;
  const center = free ? origin.kilograms : origin.display;
  const rows = useMemo(
    () =>
      typeof step === 'number'
        ? stepWindow(center, step)
        : chainOptions(step, center),
    [step, center],
  );
  const labels = useMemo(
    () =>
      rows.map((v) =>
        formatEntryNumber(locale, free ? displayWeight(v, unit) : v),
      ),
    [rows, locale, free, unit],
  );
  const position = rows.indexOf(coordinate);
  // Recenter only after settling at an edge, including accessibility nudges.
  if (
    !moving &&
    typeof step === 'number' &&
    coordinate !== center &&
    (position < 5 || position >= rows.length - 5)
  )
    setOrigin(value);
  const disabled = moving || busy;
  const select = (raw: string, recenter = false) => {
    const next = free
      ? { display: displayWeight(raw, unit), kilograms: raw }
      : raw === value.display
        ? value
        : raw === origin.display
          ? origin
          : { display: raw, kilograms: storedWeight(raw, unit) };
    if (recenter) setOrigin(next);
    setValue(next);
  };
  function nudge(sign: number) {
    const next =
      typeof step === 'number'
        ? adjustEntry(coordinate, sign, step, 0)
        : adjacentLevel(step, coordinate, sign);
    const inactive = disabled || next === coordinate;
    return (
      <Pressable
        accessibilityLabel={t(
          sign > 0 ? 'entry.increaseWeight' : 'entry.decreaseWeight',
        )}
        accessibilityRole="button"
        disabled={inactive}
        style={s.button}
        onPress={() => {
          if (inactive) return;
          select(next, true);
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
        {[false, true].map((nextFree) => (
          <Pressable
            key={String(nextFree)}
            testID={nextFree ? 'free-load' : 'configured-load'}
            accessibilityRole="radio"
            accessibilityState={{ checked: free === nextFree }}
            disabled={disabled}
            onPress={() => {
              if (disabled || free === nextFree) return;
              setOrigin(value);
              setFree(nextFree);
            }}
            style={[
              s.tab,
              free === nextFree && { backgroundColor: colors.surfaceSubtle },
            ]}
          >
            <Text
              style={[
                s.caption,
                {
                  color:
                    free === nextFree ? colors.primary : colors.textSecondary,
                },
              ]}
            >
              {t(nextFree ? 'gym.free' : 'stack.weightStep')}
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
        accessibilityLabel={heading ?? t('entry.weightHeading')}
        accessibilityValue={{
          min: 0,
          max: rows.length - 1,
          now: position,
          text: labels[position],
        }}
        onSet={(row) => {
          if (rows[row] !== undefined) select(rows[row]);
        }}
        onActive={setMoving}
      />
      {preview?.(value.kilograms)}
      <View style={s.bottom}>
        <StepAction
          step={step}
          physicalKg={free}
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
