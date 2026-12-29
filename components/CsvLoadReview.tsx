import { useState } from 'react';
import { LiquidPressable } from './LiquidFeedback';
import { View, useWindowDimensions } from 'react-native';
import {
  csvLoad,
  csvLoadChoice,
  type CsvLoadSample,
  type CsvLoadChoice,
  type CsvLoadChoices,
} from '@/lib/csv-load';
import { catalogLabel } from '@/lib/i18n/catalog';
import { formatNumber } from '@/lib/i18n/format';
import { loadPart } from '@/lib/equipment-load';
import { spacing, typography, radius } from '@/lib/theme';
import { AppButton } from './AppButton';
import { AppScrollView } from './AppScrollView';
import { useRawFace } from './RawPerformance';
import { useAppTheme, createThemedStyles } from './AppThemeProvider';
import {
  DirectionalIcon as Icon,
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';

function CsvLoadReview({
  sample,
  choices,
  onChange,
  disabled,
  exercise,
}: {
  sample: CsvLoadSample;
  choices: CsvLoadChoices;
  onChange: (key: string, choice?: CsvLoadChoice) => void;
  disabled: boolean;
  exercise?: string;
}) {
  const { t, locale } = useLocalization();
  const s = useStyles();
  const [open, setOpen] = useState(false);
  const face = useRawFace(useAppTheme().palette === 'raw');
  const { width, fontScale } = useWindowDimensions();
  const pair = sample.kind === 'dumbbell';
  const key = exercise ? 'exercise:' + sample.key : sample.kind;
  const choice = exercise ? csvLoadChoice(sample, choices) : choices.get(key);
  const result = choice && csvLoad(sample, choice);
  const label = {
    each: t('load.each'),
    combined: t('plates.total'),
    unknown: t('csv.unsure'),
    plates: t('csv.platesOnly'),
    inclusive: t('csv.withBar'),
  };
  const kg = t('progress.kg');
  const number = (v: string) =>
    formatNumber(locale, Number(v), { maximumFractionDigits: 8 });
  const input =
    number(sample.value) + ' ' + (sample.unit === 'kg' ? kg : sample.unit);
  const describe = (result: ReturnType<typeof csvLoad>) =>
    result?.loadSetup?.kind === 'pair'
      ? number(loadPart(result)) +
        ' + ' +
        number(loadPart(result)) +
        ' = ' +
        number(result.weight) +
        ' ' +
        kg
      : result
        ? number(result.weight) + ' ' + kg
        : '';
  const output = describe(result);
  const summary = choice
    ? label[choice.basis] + (output ? ' · ' + input + ' → ' + output : '')
    : t('load.format');
  const options: CsvLoadChoice[] = pair
    ? [{ basis: 'each' }, { basis: 'combined' }]
    : [
        { basis: 'inclusive' },
        choice?.basis === 'plates'
          ? choice
          : { basis: 'plates', bar: '', unit: sample.unit },
      ];
  options.push({ basis: 'unknown' });
  return (
    <View style={s.card}>
      {exercise ? (
        <AppButton
          title={exercise}
          detail={summary}
          accessibilityLabel={exercise + ' · ' + summary}
          presentation="row"
          secondary
          expanded={open}
          disabled={disabled}
          onPress={() => setOpen(!open)}
        />
      ) : (
        <Text style={s.accent}>
          {t('csv.identityFile')} · {input} × {sample.reps}
        </Text>
      )}
      {!exercise || open ? (
        <>
          {options.map((option) => {
            const value = csvLoad(sample, option);
            const selected = choice?.basis === option.basis;
            if (pair) {
              const part = value?.loadSetup ? number(loadPart(value)) : '';
              const resultLabel = part ? part + ' + ' + part + ' ' + kg : '';
              const detail = value?.loadSetup
                ? t('plates.total') + ' · ' + number(value.weight) + ' ' + kg
                : t('volume.noChange') + ' · ' + input;
              const stack =
                width < 360 || fontScale > 1.15 || resultLabel.length > 14;
              return (
                <LiquidPressable
                  key={option.basis}
                  corner={radius.md}
                  accessibilityRole="radio"
                  accessibilityLabel={[label[option.basis], detail, resultLabel]
                    .filter(Boolean)
                    .join(', ')}
                  accessibilityState={{ checked: selected, disabled }}
                  disabled={disabled}
                  onPress={() => onChange(key, option)}
                  style={[s.option, selected && s.selected]}
                >
                  <View style={[s.radio, selected && s.checked]}>
                    {selected ? <View style={s.dot} /> : null}
                  </View>
                  <View style={[s.flex, !stack && s.row]}>
                    <View style={!stack ? s.flex : undefined}>
                      <Text style={s.heading}>{label[option.basis]}</Text>
                      <Text style={s.copy}>{detail}</Text>
                    </View>
                    {resultLabel ? (
                      <Text style={[s.mass, face, selected && s.highlight]}>
                        {resultLabel}
                      </Text>
                    ) : null}
                  </View>
                </LiquidPressable>
              );
            }
            return (
              <AppButton
                key={option.basis}
                title={label[option.basis]}
                detail={
                  option.basis === 'unknown'
                    ? t('volume.noChange') + ' · ' + input
                    : describe(csvLoad(sample, option)) ||
                      input + ' + ' + t('load.bar')
                }
                presentation="choice"
                selected={choice?.basis === option.basis}
                disabled={disabled}
                onPress={() => onChange(key, option)}
              />
            );
          })}
          {choice?.basis === 'plates' ? (
            <>
              <Text style={s.heading}>
                {t('plates.bar', {
                  weightUnit: choice.unit === 'kg' ? kg : choice.unit,
                })}
              </Text>
              <View style={s.units}>
                {(['kg', 'lb'] as const).map((unit) => (
                  <View key={unit} style={s.flex}>
                    <AppButton
                      title={unit}
                      presentation="choice"
                      compactChoice
                      selected={choice.unit === unit}
                      disabled={disabled}
                      onPress={() => {
                        if (choice.unit !== unit)
                          onChange(key, { ...choice, unit, bar: '' });
                      }}
                    />
                  </View>
                ))}
              </View>
              <TextInput
                style={s.input}
                accessibilityLabel={t('plates.bar', {
                  weightUnit: choice.unit === 'kg' ? kg : choice.unit,
                })}
                editable={!disabled}
                value={choice.bar}
                keyboardType="decimal-pad"
                maxLength={32}
                placeholder={choice.unit}
                onChangeText={(bar) => onChange(key, { ...choice, bar })}
              />
              {!result && choice.bar ? (
                <Text style={s.error} accessibilityRole="alert">
                  {t('plates.invalid')}
                </Text>
              ) : null}
            </>
          ) : null}
          {result && choice?.basis === 'plates' ? (
            <Text style={s.heading} accessibilityLiveRegion="polite">
              {input} → {output}
            </Text>
          ) : null}
          {exercise && choices.has(key) ? (
            <AppButton
              title={
                t('csv.identityFile') +
                ' · ' +
                label[choices.get(sample.kind)!.basis]
              }
              secondary
              disabled={disabled}
              onPress={() => onChange(key)}
            />
          ) : null}
        </>
      ) : null}
    </View>
  );
}

export function CsvLoadPage({
  source,
  initial,
  samples,
  names,
  onClose,
  onSave,
  disabled,
}: {
  source: string;
  initial: CsvLoadChoices;
  samples: CsvLoadSample[];
  names: Map<string, string>;
  onClose: () => void;
  onSave: (next: Map<string, CsvLoadChoice>) => void;
  disabled: boolean;
}) {
  const { t, locale } = useLocalization();
  const face = useRawFace(useAppTheme().palette === 'raw');
  const s = useStyles();
  const [choices, setChoices] = useState(() => new Map(initial));
  const [exceptions, setExceptions] = useState(false);
  const sample = samples[0];
  const equipment = sample.kind === 'bar' ? 'barbell' : 'dumbbell';
  const choice = choices.get(sample.kind);
  const valid = !!choice && !!csvLoad(sample, choice);
  const ready =
    valid &&
    samples.every((row) => !!csvLoad(row, csvLoadChoice(row, choices)!));
  const count = samples.filter((row) =>
    choices.has('exercise:' + row.key),
  ).length;
  const onChange = (key: string, value?: CsvLoadChoice) =>
    setChoices((previous) => {
      const next = new Map(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  const close = () => (exceptions ? setExceptions(false) : onClose());
  return (
    <AppScrollView
      key={String(exceptions)}
      dockAware
      branded
      hideScrollReturn
      back={{
        scope: 'csv-load',
        accessibilityLabel: t('csv.match'),
        onPress: close,
        disabled,
      }}
      contentContainerStyle={s.content}
    >
      <View style={s.source}>
        <Icon name="document-text-outline" size={24} style={s.icon} />
        <View style={s.flex}>
          <Text style={[s.heading, face]}>
            {source} · {catalogLabel(locale, 'equipment', equipment, equipment)}
          </Text>
          <Text style={s.copy}>
            {t('profile.exercises', { count: samples.length })} ·{' '}
            {t('common.setCount', {
              count: samples.reduce((n, r) => n + (r.count ?? 0), 0),
            })}
          </Text>
        </View>
      </View>
      <Text accessibilityRole="header" style={[s.title, face]}>
        {t(exceptions ? 'csv.loadExceptions' : 'csv.loadQuestion')}
      </Text>
      {exceptions ? (
        samples.map((row) => (
          <CsvLoadReview
            key={row.key}
            exercise={names.get(row.key) ?? row.key}
            sample={row}
            choices={choices}
            onChange={onChange}
            disabled={disabled}
          />
        ))
      ) : (
        <>
          <Text style={s.copy}>
            {sample.kind === 'dumbbell' ? t('load.pair') + ' · ' : ''}
            {t('csv.identityBeforeConfirm')}
          </Text>
          <CsvLoadReview
            sample={sample}
            choices={choices}
            onChange={onChange}
            disabled={disabled}
          />
          <AppButton
            title={t('csv.loadExceptions') + (count ? ' · ' + count : '')}
            icon="options-outline"
            forward
            presentation="text"
            disabled={disabled || !valid}
            onPress={() => setExceptions(true)}
          />
          <Text style={s.copy}>{t('csv.identityPreserve')}</Text>
        </>
      )}
      <View style={s.flex} />
      <AppButton
        title={t(exceptions ? 'common.done' : 'onboarding.continue')}
        disabled={disabled || !ready}
        onPress={() => {
          if (ready) {
            if (exceptions) setExceptions(false);
            else onSave(choices);
          }
        }}
      />
    </AppScrollView>
  );
}
const useStyles = createThemedStyles((colors) => ({
  card: { gap: spacing.xs },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.separator,
    backgroundColor: colors.surface,
  },
  selected: {
    backgroundColor: colors.primaryTint,
    borderColor: colors.primary,
  },
  radio: {
    width: spacing.lg,
    height: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { borderColor: colors.primary },
  dot: {
    width: spacing.sm,
    height: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  mass: { ...typography.title3, color: colors.textPrimary },
  highlight: { color: colors.accentText },
  content: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    flexGrow: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  source: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderColor: colors.separator,
  },
  title: { ...typography.title1, color: colors.textPrimary },
  icon: { color: colors.accentText },
  accent: { ...typography.footnote, color: colors.accentText },
  units: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  heading: { ...typography.headline, color: colors.textPrimary },
  copy: { ...typography.footnote, color: colors.textSecondary },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    padding: spacing.sm,
    minHeight: 44,
  },
  error: { ...typography.footnote, color: colors.dangerText },
}));
