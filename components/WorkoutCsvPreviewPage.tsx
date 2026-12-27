import { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { pickWorkoutCsv } from '@/lib/workout-csv-file';
import { prepareWorkoutCsvPreview } from '@/lib/workout-csv-import';
import {
  WorkoutCsvError,
  type CsvWorkout,
  type CsvWorkoutSet,
  type WorkoutCsvPreview,
} from '@/lib/workout-csv-preview';
import type { WorkoutSession } from '@/lib/workout-model';
import { formatDate, formatNumber } from '@/lib/i18n/format';
import { spacing, typography } from '@/lib/theme';
import { AppButton } from './AppButton';
import { AppFlatList } from './AppFlatList';
import { createThemedStyles } from './AppThemeProvider';
import { BrandHeader } from './BrandHeader';
import { GlassCard } from './GlassCard';
import { LocalizedText as Text } from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { CsvUndoAction, type CsvUndoControls } from './CsvUndoAction';
import {
  CsvTransferSourceChooser,
  type CsvTransferSource,
} from './CsvTransferSourceChooser';
import {
  WorkoutCsvImportReview,
  type CommitCsvHistory,
} from './WorkoutCsvImportReview';

type PreviewEntry =
  | { kind: 'workout'; workout: CsvWorkout }
  | { kind: 'issue'; issue: WorkoutCsvPreview['issues'][number] }
  | { kind: 'set'; set: CsvWorkoutSet };

export function WorkoutCsvPreviewPage({
  history,
  onImport,
  undo,
  disabled = false,
  onClose,
}: {
  history: readonly WorkoutSession[];
  onImport?: CommitCsvHistory;
  undo?: CsvUndoControls;
  disabled?: boolean;
  onClose: () => void;
}) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const [sourceChoice, setSourceChoice] = useState<CsvTransferSource>('auto');
  type SelectedFile = { name: string; preview: WorkoutCsvPreview };
  const [file, setFile] = useState<SelectedFile>();
  const verifiedFile = useRef<SelectedFile | undefined>(undefined);
  const [error, setError] = useState<WorkoutCsvError['code']>();
  const [loading, setLoading] = useState(false);
  const [showIssues, setShowIssues] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [selected, setSelected] = useState<CsvWorkout>();
  const picking = useRef(false);
  const choose = async () => {
    if (picking.current) return;
    picking.current = true;
    setLoading(true);
    setError(undefined);
    try {
      const result = await pickWorkoutCsv();
      if (result) {
        const next = {
          name: result.name,
          preview: await prepareWorkoutCsvPreview(result.text, history),
        };
        verifiedFile.current = next;
        setFile(next);
        setShowIssues(false);
        setSelected(undefined);
        setReviewOpen(false);
      }
    } catch (problem) {
      // A replacement that cannot be read/validated is not the previous
      // selected file. Cancellation above is the only way to keep its preview.
      verifiedFile.current = undefined;
      setFile(undefined);
      setSelected(undefined);
      setShowIssues(false);
      setReviewOpen(false);
      setError(problem instanceof WorkoutCsvError ? problem.code : 'read');
    } finally {
      picking.current = false;
      setLoading(false);
    }
  };
  const preview = file?.preview;
  const sourceMismatch =
    preview && sourceChoice !== 'auto' && sourceChoice !== preview.source;
  const chooseSource = (source: CsvTransferSource) => {
    if (picking.current || verifiedFile.current) return;
    setSourceChoice(source);
    setReviewOpen(false);
    setError(undefined);
  };
  const duplicates = useMemo(
    () =>
      preview?.workouts.filter(
        (workout) =>
          workout.possibleFileDuplicate || workout.possibleHistoryDuplicate,
      ).length ?? 0,
    [preview],
  );
  const entries = useMemo<PreviewEntry[]>(() => {
    if (selected) return selected.sets.map((set) => ({ kind: 'set', set }));
    if (!preview) return [];
    if (showIssues)
      return preview.issues.map((issue) => ({ kind: 'issue', issue }));
    return preview.workouts.map((workout) => ({ kind: 'workout', workout }));
  }, [preview, selected, showIssues]);
  const summary = (workout: CsvWorkout) =>
    [
      formatDate(locale, workout.start.wallTime, {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'UTC',
      }),
      t('common.setCount', { count: workout.sets.length }),
      workout.durationSeconds === undefined
        ? undefined
        : formatNumber(locale, workout.durationSeconds, {
            style: 'unit',
            unit: 'second',
          }),
    ]
      .filter(Boolean)
      .join(' · ');
  const errorLabel =
    error === 'unsupported'
      ? t('csv.unsupported')
      : error === 'tooLarge'
        ? t('csv.limit')
        : t('error.backupRead');

  if (preview && !sourceMismatch && reviewOpen && onImport)
    return (
      <WorkoutCsvImportReview
        preview={preview}
        history={history}
        disabled={disabled}
        onClose={() => setReviewOpen(false)}
        onImport={onImport}
        undo={undo}
      />
    );

  return (
    <AppFlatList
      key={
        selected ? String(selected.line) : showIssues ? 'issues' : 'workouts'
      }
      dockAware
      hideScrollReturn={!file}
      data={entries}
      keyExtractor={(item) =>
        String(
          item.kind === 'workout'
            ? item.workout.line
            : item.kind === 'issue'
              ? item.issue.line
              : item.set.line,
        )
      }
      contentContainerStyle={s.content}
      fixedHeader={
        <BrandHeader
          back={{
            scope: selected
              ? 'csv-workout'
              : showIssues
                ? 'csv-issues'
                : 'csv-preview',
            accessibilityLabel:
              selected || showIssues ? t('csv.preview') : t('backup.back'),
            disabled: loading,
            onPress: selected
              ? () => setSelected(undefined)
              : showIssues
                ? () => setShowIssues(false)
                : onClose,
          }}
        />
      }
      ListHeaderComponent={
        <View style={s.section}>
          <Text style={s.title} accessibilityRole="header">
            {selected?.title ?? t(file ? 'csv.preview' : 'csv.transferTitle')}
          </Text>
          {selected ? (
            <GlassCard style={s.section}>
              <Text style={s.body}>{summary(selected)}</Text>
              {selected.notes ? (
                <Text style={s.copy}>{selected.notes}</Text>
              ) : null}
            </GlassCard>
          ) : (
            <>
              {file ? <Text style={s.copy}>{t('csv.readOnly')}</Text> : null}
              <CsvUndoAction undo={undo} disabled={loading || disabled} />
              {!file ? (
                <CsvTransferSourceChooser
                  source={sourceChoice}
                  onSource={chooseSource}
                  onChoose={() => void choose()}
                  loading={loading}
                  error={error ? errorLabel : undefined}
                />
              ) : (
                <>
                  <AppButton
                    title={
                      loading
                        ? t('backup.checkingFile')
                        : t('backup.chooseAnother')
                    }
                    onPress={() => void choose()}
                    disabled={loading}
                  />
                </>
              )}
              {file ? (
                <GlassCard style={s.section}>
                  <Text style={s.body}>{file.name}</Text>
                  <Text style={s.copy}>{file.preview.source}</Text>
                  {sourceMismatch ? (
                    <View style={s.section}>
                      <Text accessibilityRole="alert" style={s.copy}>
                        {t('csv.transferMismatch', {
                          expected: sourceChoice,
                          actual: file.preview.source,
                        })}
                      </Text>
                      <AppButton
                        title={t('csv.transferUseDetected', {
                          source: file.preview.source,
                        })}
                        disabled={loading}
                        onPress={() => {
                          if (
                            !picking.current &&
                            verifiedFile.current === file
                          ) {
                            setReviewOpen(false);
                            setSourceChoice(file.preview.source);
                          }
                        }}
                      />
                    </View>
                  ) : null}
                  <Text style={s.body}>
                    {t('backup.total')} ·{' '}
                    {formatNumber(locale, file.preview.workouts.length)}
                  </Text>
                  <Text style={s.body}>
                    {t('csv.possibleDuplicates')} ·{' '}
                    {formatNumber(locale, duplicates)}
                  </Text>
                  <Text style={s.body}>
                    {t('csv.issues')} ·{' '}
                    {formatNumber(locale, file.preview.issues.length)}
                  </Text>
                  {file.preview.issues.length ? (
                    <AppButton
                      title={showIssues ? t('backup.total') : t('csv.issues')}
                      onPress={() => setShowIssues(!showIssues)}
                      secondary
                      disabled={loading}
                    />
                  ) : null}
                  {onImport &&
                  !sourceMismatch &&
                  file.preview.workouts.length ? (
                    <AppButton
                      title={t(
                        preview?.source === 'CRESUM'
                          ? 'backup.import'
                          : 'csv.match',
                      )}
                      onPress={() => {
                        if (
                          !picking.current &&
                          !disabled &&
                          verifiedFile.current === file
                        )
                          setReviewOpen(true);
                      }}
                      disabled={loading || disabled}
                    />
                  ) : null}
                </GlassCard>
              ) : null}
            </>
          )}
        </View>
      }
      renderItem={({ item }) => {
        switch (item.kind) {
          case 'workout': {
            const { workout } = item;
            const possibleDuplicate =
              workout.possibleFileDuplicate || workout.possibleHistoryDuplicate;
            return (
              <GlassCard style={s.section}>
                <AppButton
                  title={workout.title}
                  detail={summary(workout)}
                  presentation="row"
                  onPress={() => setSelected(workout)}
                  secondary
                  disabled={loading}
                />
                {possibleDuplicate ? (
                  <Text style={s.copy}>{t('csv.possibleDuplicate')}</Text>
                ) : null}
              </GlassCard>
            );
          }
          case 'issue': {
            const { issue } = item;
            return (
              <GlassCard>
                <Text style={s.body}>
                  {t(
                    issue.type === 'repeated'
                      ? 'csv.repeatedRow'
                      : 'csv.invalidRow',
                    { line: formatNumber(locale, issue.line) },
                  )}
                  {issue.column ? ' · ' + issue.column : ''}
                </Text>
              </GlassCard>
            );
          }
          case 'set': {
            const { set } = item;
            const metrics = [
              set.weight === undefined
                ? undefined
                : formatNumber(locale, set.weight, {
                    maximumFractionDigits: 8,
                  }) +
                  ' ' +
                  (set.weightUnit ?? t('csv.unknownUnit')),
              set.reps === undefined
                ? undefined
                : t('csv.reps', { reps: formatNumber(locale, set.reps) }),
              set.seconds === undefined
                ? undefined
                : formatNumber(locale, set.seconds, {
                    style: 'unit',
                    unit: 'second',
                  }),
              set.distance === undefined
                ? undefined
                : formatNumber(locale, set.distance) +
                  ' ' +
                  (set.distanceUnit ?? t('csv.unknownUnit')),
              set.rpe === undefined
                ? undefined
                : 'RPE ' + formatNumber(locale, set.rpe),
            ]
              .filter(Boolean)
              .join(' · ');
            return (
              <GlassCard style={s.section}>
                <Text style={s.body}>{set.exercise}</Text>
                {metrics ? <Text style={s.copy}>{metrics}</Text> : null}
                {set.notes ? <Text style={s.copy}>{set.notes}</Text> : null}
              </GlassCard>
            );
          }
        }
      }}
    />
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
  error: { ...typography.body, color: colors.dangerText },
}));
