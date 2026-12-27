import { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { presentAppError } from '@/lib/i18n/errors';
import { formatNumber } from '@/lib/i18n/format';
import { spacing, typography } from '@/lib/theme';
import type { WeightUnit } from '@/lib/weight-units';
import {
  csvImportReview,
  finalizeCsvHistory,
  type CsvHistoryEntry,
} from '@/lib/workout-csv-import';
import type { WorkoutCsvPreview } from '@/lib/workout-csv-preview';
import type { WorkoutSession } from '@/lib/workout-model';
import { AppButton } from './AppButton';
import { AppFlatList } from './AppFlatList';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { BrandHeader } from './BrandHeader';
import { Confirmation } from './Confirmation';
import { CsvUndoAction, type CsvUndoControls } from './CsvUndoAction';
import { GlassCard } from './GlassCard';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';

export type CommitCsvHistory = (
  entries: readonly CsvHistoryEntry[],
) => Promise<{
  added: number;
  duplicates: number;
}>;

type Review = ReturnType<typeof csvImportReview>;

export function WorkoutCsvImportReview({
  preview,
  history,
  disabled,
  onClose,
  onImport,
  undo,
}: {
  preview: WorkoutCsvPreview;
  history: readonly WorkoutSession[];
  disabled: boolean;
  onClose: () => void;
  onImport: CommitCsvHistory;
  undo?: CsvUndoControls;
}) {
  const { t, locale } = useLocalization();
  const colors = useAppColors();
  const s = useStyles();
  const [choices, setChoices] = useState(new Map<string, string | null>());
  const [unit, setUnit] = useState<WeightUnit>();
  const [editing, setEditing] = useState<Review['exercises'][number]>();
  const [query, setQuery] = useState('');
  const [confirmation, setConfirmation] = useState<Review>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ problem: unknown }>();
  const [result, setResult] = useState<
    Awaited<ReturnType<CommitCsvHistory>> & { skippedRows: number }
  >();
  const committing = useRef(false);
  const review = useMemo(
    () => csvImportReview(preview, history, choices, unit),
    [preview, history, choices, unit],
  );
  const catalog = useMemo(
    () => (editing ? searchLocalizedExercises({ query }, locale, true) : []),
    [editing, query, locale],
  );
  // Keep the unit selector available after a choice so mistakes can be corrected.
  const showUnits = review.needsUnit || unit !== undefined;
  const blocked = disabled || saving;
  const select = (exerciseId: string | null) => {
    if (!editing) return;
    setChoices((previous) => new Map(previous).set(editing.key, exerciseId));
    setEditing(undefined);
  };
  const commit = async () => {
    if (!confirmation || blocked || committing.current) return;
    committing.current = true;
    setSaving(true);
    setResult(undefined);
    setError(undefined);
    try {
      const entries = await finalizeCsvHistory(confirmation.entries);
      const committed = await onImport(entries);
      // The confirmed review excluded candidates before commit; the store can
      // also reject duplicates that appeared in the meantime. Report the two
      // disjoint sets and the rows skipped in this confirmed attempt, not the
      // recalculated preview after History changes.
      setResult({
        added: committed.added,
        duplicates: confirmation.duplicates + committed.duplicates,
        skippedRows: confirmation.skippedRows,
      });
      setConfirmation(undefined);
    } catch (problem) {
      setConfirmation(undefined);
      setError({ problem });
    } finally {
      setSaving(false);
      committing.current = false;
    }
  };
  const report = (value: Review) =>
    [
      [t('backup.new'), value.entries.length],
      [t('csv.possibleDuplicates'), value.duplicates],
      [t('csv.skippedRows'), value.skippedRows],
    ] as const;
  if (editing) {
    return (
      <AppFlatList
        key="csv-catalog"
        dockAware
        data={catalog}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.content}
        fixedHeader={
          <BrandHeader
            back={{
              scope: 'csv-catalog',
              accessibilityLabel: t('csv.match'),
              onPress: () => setEditing(undefined),
            }}
          />
        }
        ListHeaderComponent={
          <View style={s.section}>
            <Text style={s.title} accessibilityRole="header">
              {editing.name}
            </Text>
            <TextInput
              value={query}
              onChangeText={setQuery}
              accessibilityLabel={t('library.searchLabel')}
              placeholder={t('library.searchPlaceholder')}
              placeholderTextColor={colors.textSecondary}
              style={s.input}
            />
            <AppButton
              title={t('onboarding.skipForNow')}
              secondary
              disabled={blocked}
              onPress={() => select(null)}
            />
          </View>
        }
        renderItem={({ item }) => (
          <AppButton
            title={catalogLabel(locale, 'exercise', item.id, item.name)}
            secondary
            selected={editing.exerciseId === item.id}
            disabled={blocked}
            onPress={() => select(item.id)}
          />
        )}
      />
    );
  }

  return (
    <>
      <AppFlatList
        key="csv-mapping"
        dockAware
        data={review.exercises}
        keyExtractor={(item) => item.key}
        contentContainerStyle={s.content}
        fixedHeader={
          <BrandHeader
            back={{
              scope: 'csv-mapping',
              accessibilityLabel: t('csv.preview'),
              disabled: saving,
              onPress: onClose,
            }}
          />
        }
        ListHeaderComponent={
          <View style={s.section}>
            <Text style={s.title} accessibilityRole="header">
              {t(preview.source === 'CRESUM' ? 'backup.import' : 'csv.match')}
            </Text>
            <GlassCard style={s.section}>
              {report(review).map(([label, count]) => (
                <Text key={label} style={s.body}>
                  {label} · {formatNumber(locale, count)}
                </Text>
              ))}
              {review.unresolved > 0 ? (
                <Text style={s.copy}>{t('csv.matchNeeded')}</Text>
              ) : null}
              {showUnits ? (
                <View style={s.section}>
                  <Text style={s.body}>{t('csv.units')}</Text>
                  {(['kg', 'lb'] as const).map((value) => (
                    <AppButton
                      key={value}
                      title={value}
                      presentation="choice"
                      selected={unit === value}
                      disabled={blocked}
                      onPress={() => setUnit(value)}
                    />
                  ))}
                </View>
              ) : null}
            </GlassCard>
            <AppButton
              title={t('backup.importCount', { count: review.entries.length })}
              disabled={
                blocked ||
                review.unresolved > 0 ||
                review.needsUnit ||
                !review.entries.length
              }
              onPress={() => setConfirmation(review)}
            />
            {result && (!result.added || !undo || undo.batch?.count) ? (
              <View accessibilityLiveRegion="polite">
                <Text style={s.body}>
                  {t('backup.imported', { count: result.added })}
                </Text>
                {result.duplicates ? (
                  <Text style={s.copy}>
                    {t('csv.possibleDuplicates')} ·{' '}
                    {formatNumber(locale, result.duplicates)}
                  </Text>
                ) : null}
                <Text style={s.copy}>
                  {t('csv.skippedRows')} ·{' '}
                  {formatNumber(locale, result.skippedRows)}
                </Text>
              </View>
            ) : null}
            {result?.added ? (
              <CsvUndoAction undo={undo} disabled={blocked} />
            ) : null}
            {error ? (
              <Text style={s.error} accessibilityRole="alert">
                {presentAppError(t, error.problem, 'error.localOperation')}
              </Text>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <AppButton
            title={item.name}
            detail={
              item.exerciseId
                ? catalogLabel(
                    locale,
                    'exercise',
                    item.exerciseId,
                    item.exerciseId,
                  )
                : item.exerciseId === null
                  ? t('csv.skippedExercise')
                  : t('csv.match')
            }
            presentation="row"
            secondary
            disabled={blocked}
            onPress={() => {
              setQuery('');
              setEditing(item);
            }}
          />
        )}
      />
      <Confirmation
        visible={!!confirmation}
        title={t('backup.import')}
        message={
          confirmation
            ? [
                ...report(confirmation).map(
                  ([label, count]) =>
                    label + ' · ' + formatNumber(locale, count),
                ),
                ...(preview.source === 'CRESUM'
                  ? [t('backup.importHint')]
                  : [t('csv.importScope'), t('csv.timezone')]),
              ].join('\n')
            : ''
        }
        confirmLabel={t('backup.importCount', {
          count: confirmation?.entries.length ?? 0,
        })}
        cancelLabel={t('common.cancel')}
        busy={saving}
        opaque
        onCancel={() => setConfirmation(undefined)}
        onConfirm={() => void commit()}
      />
    </>
  );
}

const useStyles = createThemedStyles((colors) => ({
  content: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  section: { gap: spacing.sm },
  title: { ...typography.largeTitle, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textPrimary },
  copy: { ...typography.footnote, color: colors.textSecondary },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceSubtle,
    minHeight: 44,
    padding: spacing.sm,
  },
  error: { ...typography.body, color: colors.dangerText },
}));
