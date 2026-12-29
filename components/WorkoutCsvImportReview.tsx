import { CsvLoadPage } from './CsvLoadReview';
import { type CsvLoadChoice, type CsvLoadKind, csvLoad } from '@/lib/csv-load';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { presentAppError } from '@/lib/i18n/errors';
import { formatNumber } from '@/lib/i18n/format';
import { radius, spacing, typography } from '@/lib/theme';
import type { WeightUnit } from '@/lib/weight-units';
import {
  csvImportReview,
  finalizeCsvHistory,
  type CsvHistoryEntry,
  type CsvIdentityConflict,
  type CsvIdentityResolution,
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
import { CsvIdentityReview, countIdentityChoices } from './CsvIdentityReview';
import { AppError } from '@/lib/app-error';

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
  const [loadPage, setLoadPage] = useState<CsvLoadKind>();
  const [loads, setLoads] = useState(new Map<string, CsvLoadChoice>());
  const [unit, setUnit] = useState<WeightUnit>();
  const [editing, setEditing] = useState<Review['exercises'][number]>();
  const [query, setQuery] = useState('');
  const [identityOpen, setIdentityOpen] = useState(false);
  const [identityChoices, setIdentityChoices] = useState(
    new Map<string, CsvIdentityResolution>(),
  );
  const [resolutions, setResolutions] = useState(
    new Map<string, CsvIdentityResolution>(),
  );
  const [confirmation, setConfirmation] = useState<Review>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ problem: unknown }>();
  const [result, setResult] = useState<
    Awaited<ReturnType<CommitCsvHistory>> & {
      skippedRows: number;
      identitySkipped: number;
      identityReviewed: boolean;
    }
  >();
  const committing = useRef(false);
  const rawReview = useMemo(
    () => csvImportReview(preview, history, choices, unit, undefined, loads),
    [preview, history, choices, unit, loads],
  );
  const review = useMemo(
    () =>
      resolutions.size
        ? csvImportReview(preview, history, choices, unit, resolutions, loads)
        : rawReview,
    [preview, history, choices, unit, resolutions, rawReview, loads],
  );
  const fileSamples = useMemo(() => {
    const all = [...review.loadSamples.values()];
    return all.filter(
      (sample, i) => all.findIndex((other) => other.kind === sample.kind) === i,
    );
  }, [review]);
  const needsLoad =
    review.needsLoad ||
    fileSamples.some((sample) => {
      const choice = loads.get(sample.kind);
      return !choice || !csvLoad(sample, choice);
    });
  const currentReview = useRef(review);
  const currentDisabled = useRef(disabled);
  useLayoutEffect(() => {
    currentReview.current = review;
    currentDisabled.current = disabled;
    return () => {
      currentDisabled.current = true;
    };
  }, [review, disabled]);
  const clearIdentity = () => {
    setResolutions(new Map());
    setIdentityChoices(new Map());
    setConfirmation(undefined);
    setResult(undefined);
  };
  const chooseIdentity = (
    conflict: CsvIdentityConflict,
    sourceKey: string,
    choice: 'skip' | 'import',
  ) => {
    if (choice === 'import' && !conflict.resolutionSupported) return;
    setIdentityChoices((previous) => {
      const old = previous.get(conflict.legacyId);
      const next = new Map(
        old?.reviewToken === conflict.reviewToken ? old.choices : undefined,
      );
      next.set(sourceKey, choice);
      return new Map(previous).set(conflict.legacyId, {
        reviewToken: conflict.reviewToken,
        choices: next,
      });
    });
  };
  const finishIdentity = () => {
    if (
      !countIdentityChoices(rawReview.identityConflicts, identityChoices)
        .complete
    )
      return;
    setResolutions(
      new Map(
        rawReview.identityConflicts.map((conflict) => [
          conflict.legacyId,
          identityChoices.get(conflict.legacyId)!,
        ]),
      ),
    );
    setIdentityOpen(false);
    setResult(undefined);
    setError(undefined);
  };
  const catalog = useMemo(
    () => (editing ? searchLocalizedExercises({ query }, locale, true) : []),
    [editing, query, locale],
  );
  // Keep the unit selector available after a choice so mistakes can be corrected.
  const showUnits = review.needsUnit || unit !== undefined;
  const blocked = disabled || saving;
  const select = (exerciseId: string | null) => {
    if (!editing) return;
    clearIdentity();
    if (editing.exerciseId !== exerciseId)
      setLoads((prev) => {
        const next = new Map(prev);
        next.delete('exercise:' + editing.key);
        return next;
      });
    setChoices((previous) => new Map(previous).set(editing.key, exerciseId));
    setEditing(undefined);
  };
  const commit = async () => {
    if (!confirmation || blocked || committing.current) return;
    if (
      confirmation !== currentReview.current ||
      confirmation.identityConflicts.length ||
      confirmation.needsUnit ||
      needsLoad ||
      confirmation.unresolved
    ) {
      setConfirmation(undefined);
      setError({
        problem: new AppError(
          'csv_identity_review',
          'CSV review changed before confirmation.',
        ),
      });
      return;
    }
    committing.current = true;
    setSaving(true);
    setResult(undefined);
    setError(undefined);
    try {
      const entries = await finalizeCsvHistory(confirmation.entries);
      if (confirmation !== currentReview.current || currentDisabled.current)
        throw new AppError(
          'csv_identity_review',
          'CSV review changed before confirmation.',
        );
      const committed = entries.length
        ? await onImport(entries)
        : { added: 0, duplicates: 0 };
      // The confirmed review excluded candidates before commit; the store can
      // also reject duplicates that appeared in the meantime. Report the two
      // disjoint sets and the rows skipped in this confirmed attempt, not the
      // recalculated preview after History changes.
      setResult({
        added: committed.added,
        duplicates: confirmation.duplicates + committed.duplicates,
        skippedRows: confirmation.skippedRows,
        identitySkipped: confirmation.identitySkipped,
        identityReviewed: rawReview.identityConflicts.length > 0,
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
      [
        t(
          rawReview.identityConflicts.length
            ? 'csv.identityReady'
            : 'backup.new',
        ),
        value.entries.length,
      ],
      ...(value.identityConflicts.length
        ? [
            [
              t('csv.identityNeedsReview'),
              value.identityConflicts.reduce(
                (sum, conflict) => sum + conflict.incoming.length,
                0,
              ),
            ] as const,
          ]
        : []),
      ...(!rawReview.identityConflicts.length || value.duplicates
        ? [
            [
              rawReview.identityConflicts.length
                ? t('csv.identityVerified')
                : t('csv.possibleDuplicates'),
              value.duplicates,
            ] as const,
          ]
        : []),
      ...(value.identitySkipped
        ? [[t('csv.identitySkipped'), value.identitySkipped] as const]
        : []),
      [t('csv.skippedRows'), value.skippedRows],
    ] as const;
  if (loadPage && fileSamples.some((sample) => sample.kind === loadPage))
    return (
      <CsvLoadPage
        source={preview.source}
        disabled={blocked}
        samples={[...review.loadSamples.values()].filter(
          (sample) => sample.kind === loadPage,
        )}
        names={
          new Map(
            review.exercises.map((item) => [
              item.key,
              item.exerciseId
                ? catalogLabel(locale, 'exercise', item.exerciseId, item.name)
                : item.name,
            ]),
          )
        }
        initial={loads}
        onClose={() => setLoadPage(undefined)}
        onSave={(next) => {
          clearIdentity();
          setError(undefined);
          setLoads(next);
          setLoadPage(undefined);
        }}
      />
    );
  if (identityOpen)
    return (
      <CsvIdentityReview
        conflicts={rawReview.identityConflicts}
        choices={identityChoices}
        disabled={blocked}
        onChoice={chooseIdentity}
        onContinue={finishIdentity}
        onClose={() => setIdentityOpen(false)}
      />
    );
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
        hideScrollReturn={rawReview.identityConflicts.length > 0}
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
            <Text
              style={
                rawReview.identityConflicts.length ? s.conflictTitle : s.title
              }
              accessibilityRole="header"
            >
              {t(preview.source === 'CRESUM' ? 'backup.import' : 'csv.match')}
            </Text>
            <GlassCard
              style={rawReview.identityConflicts.length ? s.summary : s.section}
            >
              {report(review).map(([label, count]) =>
                rawReview.identityConflicts.length ? (
                  <View key={label} style={s.countRow}>
                    <Text style={[s.body, s.flex]}>{label}</Text>
                    <Text style={s.count}>{formatNumber(locale, count)}</Text>
                  </View>
                ) : (
                  <Text key={label} style={s.body}>
                    {label} · {formatNumber(locale, count)}
                  </Text>
                ),
              )}
              {review.unresolved > 0 ? (
                <Text style={s.copy}>{t('csv.matchNeeded')}</Text>
              ) : null}
              {showUnits ? (
                <View
                  style={
                    rawReview.identityConflicts.length ? s.summary : s.section
                  }
                >
                  {rawReview.identityConflicts.length ? (
                    <View style={s.divider} />
                  ) : null}
                  <Text
                    style={rawReview.identityConflicts.length ? s.copy : s.body}
                  >
                    {t(
                      rawReview.identityConflicts.length
                        ? 'csv.identityUnits'
                        : 'csv.units',
                    )}
                  </Text>
                  {(['kg', 'lb'] as const).map((value) => (
                    <AppButton
                      key={value}
                      title={value}
                      presentation="choice"
                      compactChoice={rawReview.identityConflicts.length > 0}
                      selected={unit === value}
                      disabled={blocked}
                      onPress={() => {
                        if (unit !== value) {
                          clearIdentity();
                          setLoads(new Map());
                          setUnit(value);
                        }
                      }}
                    />
                  ))}
                </View>
              ) : null}
            </GlassCard>
            {fileSamples.map((sample) => {
              const equipment = sample.kind === 'bar' ? 'barbell' : 'dumbbell';
              const choice = loads.get(sample.kind);
              const label = {
                each: t('load.each'),
                combined: t('plates.total'),
                unknown: t('csv.unsure'),
                plates: t('csv.platesOnly'),
                inclusive: t('csv.withBar'),
              };
              return (
                <AppButton
                  key={sample.kind}
                  title={catalogLabel(
                    locale,
                    'equipment',
                    equipment,
                    equipment,
                  )}
                  detail={choice ? label[choice.basis] : t('csv.loadQuestion')}
                  presentation="row"
                  forward
                  secondary
                  disabled={blocked}
                  onPress={() => setLoadPage(sample.kind)}
                />
              );
            })}
            {rawReview.identityConflicts.length ? (
              <GlassCard style={s.conflictCard}>
                <Text style={s.conflictHeading}>
                  {t('csv.identityCollision')}
                </Text>
                <Text style={s.copy}>{t('csv.identityHint')}</Text>
                <AppButton
                  title={t('csv.identityReview', {
                    count: rawReview.identityConflicts.reduce(
                      (sum, conflict) => sum + conflict.incoming.length,
                      0,
                    ),
                  })}
                  subtleOutline
                  disabled={
                    blocked ||
                    needsLoad ||
                    review.unresolved > 0 ||
                    review.needsUnit
                  }
                  onPress={() => {
                    setIdentityChoices(new Map(resolutions));
                    setIdentityOpen(true);
                  }}
                />
              </GlassCard>
            ) : null}
            <AppButton
              title={
                review.identityConflicts.length
                  ? t('csv.identityImport')
                  : !review.entries.length && review.identitySkipped
                    ? t('common.done')
                    : t('backup.importCount', { count: review.entries.length })
              }
              secondary={review.identityConflicts.length > 0}
              neutralText={review.identityConflicts.length > 0}
              dimWhenDisabled={!review.identityConflicts.length}
              mutedDisabledText={review.identityConflicts.length > 0}
              disabled={
                blocked ||
                needsLoad ||
                review.unresolved > 0 ||
                review.needsUnit ||
                review.identityConflicts.length > 0 ||
                (!review.entries.length && !review.identitySkipped)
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
                    {result.identityReviewed
                      ? t('csv.identityVerified')
                      : t('csv.possibleDuplicates')}{' '}
                    · {formatNumber(locale, result.duplicates)}
                  </Text>
                ) : null}
                {result.identitySkipped ? (
                  <Text style={s.copy}>
                    {t('csv.identitySkipped')} ·{' '}
                    {formatNumber(locale, result.identitySkipped)}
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
        renderItem={({ item }) =>
          rawReview.identityConflicts.length ? (
            <Pressable
              accessibilityRole="button"
              disabled={blocked}
              accessibilityState={{ disabled: blocked }}
              onPress={() => {
                setQuery('');
                setEditing(item);
              }}
              style={s.mappingCard}
            >
              <Text style={s.copy}>{item.name}</Text>
              <Text style={s.heading}>
                {item.exerciseId
                  ? catalogLabel(
                      locale,
                      'exercise',
                      item.exerciseId,
                      item.exerciseId,
                    )
                  : item.exerciseId === null
                    ? t('csv.skippedExercise')
                    : t('csv.match')}
              </Text>
            </Pressable>
          ) : (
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
          )
        }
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
        confirmLabel={
          confirmation?.entries.length === 0 && confirmation.identitySkipped
            ? t('common.done')
            : t('backup.importCount', {
                count: confirmation?.entries.length ?? 0,
              })
        }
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
  summary: { gap: spacing.xs },
  conflictTitle: {
    ...typography.title1,
    fontSize: 30,
    lineHeight: 36,
    maxWidth: '90%',
    color: colors.textPrimary,
  },
  mappingCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.xs,
    minHeight: 44,
  },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  flex: { flex: 1, minWidth: 0 },
  count: { ...typography.headline, color: colors.textPrimary },
  divider: { height: 1, backgroundColor: colors.separator },
  heading: { ...typography.headline, color: colors.textPrimary },
  conflictHeading: { ...typography.title3, color: colors.textPrimary },
  conflictCard: {
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.separator,
    borderRadius: radius.xl,
  },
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
