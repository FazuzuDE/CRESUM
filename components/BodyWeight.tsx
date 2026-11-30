import { useWeightUnits } from './WeightUnitsProvider';
import { storedWeight } from '@/lib/weight-units';
import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
} from '@/components/LayoutDirection';
import { ScreenModal } from './ScreenModal';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppScrollView } from './AppScrollView';
import { AppButton } from './AppButton';
import { GlassCard } from './GlassCard';
import { VolumeTrendChart } from './VolumeTrendChart';
import { useLocalization } from './LocalizationProvider';
import { formatDate } from '@/lib/i18n/format';
import { periodLabel } from '@/lib/i18n/progress';
import { parseBodyWeight, type BodyWeightEntry } from '@/lib/body-weight';
import {
  progressPeriodStart,
  type ProgressPeriodId,
} from '@/lib/progress-periods';
import { progressTypography, radius, spacing, typography } from '@/lib/theme';
export type BodyWeightProps = {
  entries: BodyWeightEntry[];
  busy: boolean;
  error?: string;
  onRecord: (value: string) => Promise<void>;
  onRetry: () => void;
};
export function BodyWeight({
  entries,
  busy,
  error,
  onRecord,
  onRetry,
  period,
  now,
}: { period: ProgressPeriodId; now: number } & BodyWeightProps) {
  const colors = useAppColors();
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { unit, label: unitLabel, mass } = useWeightUnits();
  const [adding, setAdding] = useState(false),
    [value, setValue] = useState(''),
    [problem, setProblem] = useState(''),
    [saving, setSaving] = useState(false);
  const available = entries.filter((p) => p.recordedAt <= now),
    initial = available[0],
    latest = available.at(-1);
  const firstMass = initial && mass(initial.kg);
  const lastMass = latest && mass(latest.kg);
  const delta = initial && latest ? latest.kg - initial.kg : 0;
  const deltaMass = mass(delta);
  const start = progressPeriodStart(period, now) ?? initial?.recordedAt ?? now;
  const selected = available.filter((p) => p.recordedAt >= start);
  const min = Math.min(...selected.map((p) => p.kg)),
    max = Math.max(...selected.map((p) => p.kg)),
    padding = Math.max(1, (max - min) * 0.2);
  const range = selected.length
    ? {
        lower: Math.max(0, Math.floor((min - padding) * 2) / 2),
        upper: Math.ceil((max + padding) * 2) / 2,
      }
    : undefined;
  const close = () => {
    if (!saving) {
      setAdding(false);
      setProblem('');
    }
  };
  const save = async () => {
    const kg = storedWeight(value, unit);
    try {
      parseBodyWeight(kg);
    } catch {
      setProblem('invalid');
      return;
    }
    try {
      setSaving(true);
      setProblem('');
      await onRecord(kg);
      setAdding(false);
      setValue('');
    } catch {
      setProblem('save');
    } finally {
      setSaving(false);
    }
  };
  return (
    <GlassCard style={s.card}>
      <View style={s.row}>
        <Text accessibilityRole="header" style={s.heading}>
          {t('body.title')}
        </Text>
        <View style={s.addAction}>
          <AppButton
            title={t('body.add')}
            presentation="text"
            disabled={busy}
            onPress={() => {
              setValue('');
              setProblem('');
              setAdding(true);
            }}
          />
        </View>
      </View>
      <Text style={s.sub}>
        {t('body.recorded', { weightUnit: lastMass?.weightUnit ?? unitLabel })}
      </Text>
      {error ? (
        <>
          <Text style={s.error} accessibilityRole="alert">
            {t('body.loadError')}
          </Text>
          <AppButton
            title={t('body.retry')}
            secondary
            onPress={onRetry}
            disabled={busy}
          />
        </>
      ) : null}
      {initial && latest ? (
        <>
          <View style={s.row}>
            <View>
              <Text style={s.label}>{t('body.initial')}</Text>
              <Text style={s.value}>
                {firstMass?.value}{' '}
                <Text style={s.unit}>{firstMass?.weightUnit}</Text>
              </Text>
            </View>
            <View>
              <Text style={s.label}>{t('body.current')}</Text>
              <Text style={s.value}>
                {lastMass?.value}{' '}
                <Text style={s.unit}>{lastMass?.weightUnit}</Text>
              </Text>
            </View>
          </View>
          <Text style={s.sub}>
            {t('body.change', {
              change: (delta >= 0 ? '+' : '') + deltaMass.value,
              weightUnit: deltaMass.weightUnit,
            })}
          </Text>
        </>
      ) : !error ? (
        <Text style={s.sub}>{t('body.empty')}</Text>
      ) : null}
      {selected.length ? (
        <VolumeTrendChart
          workouts={selected.map((p) => ({
            workoutId: p.id,
            workoutName: t('body.title'),
            finishedAt: p.recordedAt,
            volume: p.kg,
            completedSetCount: 0,
          }))}
          start={start}
          end={now}
          measureLabel={t('body.title')}
          itemLabel={t('chart.measurement')}
          valueRange={range}
          formatPoint={(p) =>
            t('body.point', {
              date: formatDate(locale, p.finishedAt),
              ...mass(p.volume),
            })
          }
          singlePointMessage={t('body.one')}
        />
      ) : initial ? (
        <Text style={s.sub}>
          {t('body.noPeriod', { period: periodLabel(t, period) })}
        </Text>
      ) : null}
      <ScreenModal
        visible={adding}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={close}
      >
        <SafeAreaView edges={['left', 'right']} style={s.screen}>
          <KeyboardAvoidingView
            style={s.screen}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <AppScrollView
              contentContainerStyle={s.content}
              keyboardShouldPersistTaps="handled"
            >
              <Text accessibilityRole="header" style={s.title}>
                {t('body.title')}
              </Text>
              <Text style={s.sub}>
                {t('body.addCurrent', { date: formatDate(locale, now) })}
              </Text>
              <View style={s.field}>
                <Text style={s.label}>{t('body.input')}</Text>
                <TextInput
                  accessibilityLabel={t('body.input')}
                  keyboardType="decimal-pad"
                  placeholder={unitLabel}
                  placeholderTextColor={colors.textTertiary}
                  style={s.input}
                  maxLength={32}
                  value={value}
                  editable={!saving}
                  onChangeText={setValue}
                />
              </View>
              {problem ? (
                <Text style={s.error} accessibilityRole="alert">
                  {t(
                    problem === 'invalid'
                      ? unit === 'kg'
                        ? 'body.invalid'
                        : 'error.bodyWeight'
                      : 'body.saveError',
                  )}
                </Text>
              ) : null}
              <AppButton
                title={t(saving ? 'progress.saving' : 'body.save')}
                disabled={saving || busy || !value.trim()}
                onPress={() => void save()}
              />
              <AppButton
                title={t('common.cancel')}
                swipeBack
                secondary
                disabled={saving}
                onPress={close}
              />
            </AppScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </ScreenModal>
    </GlassCard>
  );
}
const useStyles = createThemedStyles((colors) => ({
  addAction: { maxWidth: '100%' },
  card: { gap: spacing.sm, borderRadius: radius.xxl },
  heading: { ...progressTypography.sectionTitle, color: colors.textEmphasis },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sub: { ...typography.footnote, color: colors.textSecondary },
  label: { ...typography.subheadline, color: colors.textPrimary },
  value: {
    ...typography.title1,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  unit: { ...typography.body, color: colors.textSecondary },
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: spacing.md,
    gap: spacing.lg,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  title: { ...typography.largeTitle, color: colors.textPrimary },
  field: { gap: spacing.xs },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceSubtle,
    minHeight: 48,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  error: { ...typography.footnote, color: colors.danger },
}));
