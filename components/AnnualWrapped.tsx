import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppButton } from './AppButton';
import { AppScrollView } from './AppScrollView';
import {
  createThemedStyles,
  useAppColors,
  useAppTheme,
} from './AppThemeProvider';
import { GlassCard } from './GlassCard';
import { LocalizedText as Text } from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { MuscleMap } from './MuscleMap';
import { ScreenModal } from './ScreenModal';
import { useWeightUnits } from './WeightUnitsProvider';
import {
  groupWrappedHistory,
  summarizeWrappedYear,
} from '@/lib/annual-wrapped';
import { catalogLabel, workoutExerciseLabel } from '@/lib/i18n/catalog';
import { localeRegistry } from '@/lib/i18n/registry';
import { formatDate, formatNumber } from '@/lib/i18n/format';
import { projectSessionMuscles } from '@/lib/muscle-participation';
import { spacing, typography } from '@/lib/theme';
import type { WorkoutSession } from '@/lib/workout-model';
import { wrappedCardSvg } from '@/lib/wrapped-card';
import { exportWrappedCard } from '@/lib/wrapped-export';

export const wrappedTitle = 'CRESUM Wrapped';
const emptyHistory: readonly WorkoutSession[] = [];

export function AnnualWrapped({
  history,
  now,
}: {
  history: WorkoutSession[];
  now: number;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <AppButton
        title={wrappedTitle}
        presentation="settings"
        icon="calendar-outline"
        onPress={() => setOpen(true)}
      />
      {open ? (
        <AnnualReport
          history={history}
          now={now}
          close={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

function AnnualReport({
  history,
  now,
  close,
}: {
  history: WorkoutSession[];
  now: number;
  close: () => void;
}) {
  const { t, locale } = useLocalization();
  const { palette } = useAppTheme();
  const colors = useAppColors();
  const rtl = localeRegistry[locale].direction === 'rtl';
  const { mass } = useWeightUnits();
  const s = useStyles();
  const years = useMemo(
    () => groupWrappedHistory(history, now),
    [history, now],
  );
  const currentYear = new Date(now).getFullYear();
  const lastYear = Math.max(currentYear, ...years.keys());
  const firstYear = Math.min(currentYear, ...years.keys());
  const [requestedYear, setYear] = useState(lastYear);
  const year = Math.max(firstYear, Math.min(lastYear, requestedYear));
  const selected = years.get(year) ?? emptyHistory;
  const previous = years.get(year - 1) ?? emptyHistory;
  const summary = useMemo(() => summarizeWrappedYear(selected), [selected]);
  const prior = useMemo(() => summarizeWrappedYear(previous), [previous]);
  const muscles = useMemo(
    () => projectSessionMuscles(selected, now),
    [selected, now],
  );
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState(false);
  const noData = t('volume.noData');
  const yearLabel = (value: number) =>
    formatNumber(locale, value, { useGrouping: false });
  const asOf = t('wrapped.asOf', { date: formatDate(locale, now) });
  const time = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    return [
      Math.floor(seconds / 3600),
      Math.floor(seconds / 60) % 60,
      seconds % 60,
    ]
      .map((value) =>
        formatNumber(locale, value, {
          minimumIntegerDigits: 2,
          useGrouping: false,
        }),
      )
      .join(':');
  };
  const load = (weight: number) => t('progress.valueKg', mass(weight));
  const exerciseStats = summary.favoriteExercises
    .slice(0, 5)
    .map(
      (exercise) =>
        `${workoutExerciseLabel(locale, exercise)} · ${t('home.completed', { count: exercise.count })}`,
    );
  const records = summary.records
    .slice(0, 5)
    .map(
      (record) =>
        `${workoutExerciseLabel(locale, { libraryId: record.exerciseId, name: record.name })} · ${load(record.estimatedOneRepMax)}`,
    );
  const muscleRows = muscles.muscles
    .filter((muscle) => muscle.primary + muscle.secondary > 0)
    .sort((a, b) => b.primary + b.secondary - a.primary - a.secondary)
    .slice(0, 5)
    .map(
      (muscle) =>
        `${catalogLabel(locale, 'muscle', muscle.id, muscle.label)} · ${t('common.setCount', { count: muscle.primary + muscle.secondary })}`,
    );
  const heading = `${wrappedTitle} · ${yearLabel(year)}`;
  const lineForYear = (
    item: ReturnType<typeof summarizeWrappedYear>,
    y: number,
  ) =>
    `${yearLabel(y)} · ${item.count ? t('home.completed', { count: item.count }) : noData}`;
  const comparisonRows = [
    lineForYear(summary, year),
    summary.count
      ? t('activity.duration', { time: time(summary.totalDuration) })
      : noData,
    `${t('progress.trainingVolume')} · ${summary.hasVolume ? load(summary.totalVolume) : noData}`,
    lineForYear(prior, year - 1),
    prior.count
      ? t('activity.duration', { time: time(prior.totalDuration) })
      : noData,
    `${t('progress.trainingVolume')} · ${prior.hasVolume ? load(prior.totalVolume) : noData}`,
  ];

  const share = async (label: string, rows: string[]) => {
    if (sharing) return;
    setSharing(true);
    setShareError(false);
    try {
      await exportWrappedCard(
        wrappedCardSvg(
          heading,
          label,
          rows,
          asOf,
          rtl,
          palette === 'limeTempo' ? colors : undefined,
        ),
        label,
      );
    } catch {
      setShareError(true);
    } finally {
      setSharing(false);
    }
  };

  const card = (label: string, rows: string[], empty: string = noData) => (
    <GlassCard style={s.card}>
      <Text style={s.title} accessibilityRole="header">
        {label}
      </Text>
      {(rows.length ? rows : [empty]).map((row, index) => (
        <Text style={s.text} key={index}>
          {row}
        </Text>
      ))}
      {rows.length ? (
        <AppButton
          title={t('wrapped.export')}
          accessibilityLabel={`${t('wrapped.export')} · ${label}`}
          secondary
          disabled={sharing}
          onPress={() => void share(label, rows)}
        />
      ) : null}
    </GlassCard>
  );

  return (
    <ScreenModal
      visible
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={close}
    >
      <AppScrollView
        branded
        back={{ onPress: close }}
        style={s.screen}
        contentContainerStyle={s.content}
      >
        <Text accessibilityRole="header" style={s.title}>
          {heading}
        </Text>
        <Text style={s.meta}>{asOf}</Text>
        <View style={s.actions}>
          <AppButton
            title={t('chart.previous', { item: yearLabel(year - 1) })}
            secondary
            disabled={year <= firstYear}
            onPress={() => setYear(year - 1)}
          />
          <AppButton
            title={t('chart.next', { item: yearLabel(year + 1) })}
            secondary
            disabled={year >= lastYear}
            onPress={() => setYear(year + 1)}
          />
        </View>
        {shareError ? (
          <Text style={s.text} accessibilityRole="alert">
            {t('sharing.error')}
          </Text>
        ) : null}
        {card(
          t('stats.workouts'),
          summary.count || prior.count ? comparisonRows : [],
          t('volume.noData'),
        )}
        {card(t('progress.estimated'), records, t('progress.noRecords'))}
        {card(t('performance.selectorTitle'), exerciseStats)}
        {muscleRows.length ? (
          <MuscleMap
            muscles={muscles.mapMuscles}
            regional={muscles.regional}
            fullWidth
          />
        ) : null}
        {card(t('muscle.setsByMuscle'), muscleRows)}
      </AppScrollView>
    </ScreenModal>
  );
}

const useStyles = createThemedStyles((colors) => ({
  screen: { backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md },
  card: { gap: spacing.sm },
  title: { ...typography.headline, color: colors.textPrimary },
  text: { ...typography.body, color: colors.textPrimary },
  meta: { ...typography.footnote, color: colors.textSecondary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
