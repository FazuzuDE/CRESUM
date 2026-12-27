import { Pressable, View, useWindowDimensions } from 'react-native';
import { catalogLabel } from '@/lib/i18n/catalog';
import {
  formatEntryNumber,
  formatNumber,
  formatWorkoutTime,
} from '@/lib/i18n/format';
import { radius, spacing, typography } from '@/lib/theme';
import type {
  CsvIdentityConflict,
  CsvIdentityResolution,
} from '@/lib/workout-csv-import';
import type { WorkoutSession, WorkoutSetEntry } from '@/lib/workout-model';
import { AppButton } from './AppButton';
import { AppScrollView } from './AppScrollView';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { GlassCard } from './GlassCard';
import {
  LocalizedText as Text,
  DirectionalIcon as Ionicons,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';

export type IdentityChoices = ReadonlyMap<string, CsvIdentityResolution>;

export function countIdentityChoices(
  conflicts: readonly CsvIdentityConflict[],
  choices: IdentityChoices,
) {
  let added = 0;
  let skipped = 0;
  let total = 0;
  for (const conflict of conflicts) {
    const resolution = choices.get(conflict.legacyId);
    for (const incoming of conflict.incoming) {
      total++;
      if (resolution?.reviewToken !== conflict.reviewToken) continue;
      const choice = resolution.choices.get(incoming.sourceKey);
      if (choice === 'skip') skipped++;
      if (choice === 'import' && conflict.resolutionSupported) added++;
    }
  }
  return {
    added,
    skipped,
    total,
    complete: total > 0 && total === added + skipped,
  };
}

export function CsvIdentityReview({
  conflicts,
  choices,
  disabled,
  onChoice,
  onContinue,
  onClose,
}: {
  conflicts: readonly CsvIdentityConflict[];
  choices: IdentityChoices;
  disabled: boolean;
  onChoice: (
    conflict: CsvIdentityConflict,
    sourceKey: string,
    choice: 'skip' | 'import',
  ) => void;
  onContinue: () => void;
  onClose: () => void;
}) {
  const { t, locale } = useLocalization();
  const s = useStyles();
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 360 || fontScale > 1.15;
  const count = countIdentityChoices(conflicts, choices);
  const number = (v: number) => formatNumber(locale, v);
  const at = (session: Omit<WorkoutSession, 'id'>) => {
    const date = formatWorkoutTime(
      locale,
      session.startedAt,
      session.startTimeContext,
      { day: 'numeric', month: 'long', year: 'numeric' },
    );
    const clock = formatWorkoutTime(
      locale,
      session.startedAt,
      session.startTimeContext,
      { hour: '2-digit', minute: '2-digit', second: '2-digit' },
    );
    const time = [date, clock].join(' · ');
    const offset = session.startTimeContext?.utcOffsetMinutes;
    if (offset === undefined) return time;
    const hours = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0');
    const minutes = String(Math.abs(offset) % 60).padStart(2, '0');
    return `${time} · UTC${offset < 0 ? '−' : '+'}${hours}:${minutes}`;
  };
  // Compare canonical kg text, not rounded presentation or a newly converted value.
  const setSummary = (entry: WorkoutSetEntry) =>
    t(
      entry.otherSideReps === undefined
        ? 'entry.singleSummary'
        : 'entry.bilateralSummary',
      {
        weight: formatEntryNumber(locale, entry.weight),
        weightUnit: t('progress.kg'),
        reps: formatEntryNumber(locale, entry.reps),
        other: formatEntryNumber(locale, entry.otherSideReps ?? ''),
      },
    );
  const exerciseFacts = (
    session: Omit<WorkoutSession, 'id'>,
    existing: boolean,
  ) =>
    session.exercises.map((exercise) => {
      const name = catalogLabel(
        locale,
        'exercise',
        exercise.libraryId,
        exercise.name,
      );
      const sets = exercise.sets.filter((set) => set.completedAt !== undefined);
      const single =
        sets.length === 1 &&
        !exercise.cardio &&
        !sets[0].dropSegments?.length &&
        sets[0].otherSideReps === undefined &&
        sets[0].type !== 'warmup' &&
        !sets[0].performedToFailure;
      return (
        <View key={exercise.id} style={s.facts}>
          {single && !existing ? (
            <View style={s.row}>
              <Text style={[s.body, s.flex]}>{name}</Text>
              <Text style={s.value}>{setSummary(sets[0])}</Text>
            </View>
          ) : (
            <>
              <Text style={existing ? s.copy : s.body}>
                {name}
                {sets.length
                  ? ` · ${t('common.setCount', { count: sets.length })}`
                  : ''}
              </Text>
              {sets.map((set, index) => (
                <View key={set.id} style={s.facts}>
                  <Text style={s.value}>
                    {sets.length > 1 ? `${number(index + 1)} · ` : ''}
                    {setSummary(set)}
                  </Text>
                  {set.type === 'warmup' || set.performedToFailure ? (
                    <Text style={s.copy}>
                      {[
                        set.type === 'warmup' ? t('workout.setWarmup') : '',
                        set.performedToFailure ? t('workout.toFailure') : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  ) : null}
                  {set.dropSegments?.map((drop, i) => (
                    <Text key={drop.id} style={s.body}>
                      {t('workout.dropStage', { index: i + 1 })} ·{' '}
                      {setSummary(drop)}
                    </Text>
                  ))}
                </View>
              ))}
              {exercise.cardio ? (
                <Text style={s.value}>
                  {formatNumber(locale, exercise.cardio.elapsedMs / 1000, {
                    style: 'unit',
                    unit: 'second',
                    maximumFractionDigits: 3,
                  })}
                </Text>
              ) : null}
            </>
          )}
        </View>
      );
    });
  return (
    <AppScrollView
      dockAware
      hideScrollReturn
      branded
      back={{
        scope: 'csv-identity-review',
        accessibilityLabel: t('csv.match'),
        onPress: onClose,
        disabled,
      }}
      contentContainerStyle={s.content}
    >
      <Text style={s.title} accessibilityRole="header">
        {t('csv.identityTitle')}
      </Text>
      {conflicts.map((conflict) => {
        const resolution = choices.get(conflict.legacyId);
        const durations = new Set(
          [
            ...conflict.existing,
            ...conflict.incoming.map((value) => value.session),
          ].map((session) =>
            session.finishedAt === undefined
              ? undefined
              : session.finishedAt - session.startedAt,
          ),
        );
        const differingDuration = durations.size > 1;
        const durationLabel = (session: Omit<WorkoutSession, 'id'>) =>
          session.finishedAt === undefined
            ? undefined
            : t('activity.duration', {
                time: formatNumber(
                  locale,
                  (session.finishedAt - session.startedAt) / 1000,
                  { style: 'unit', unit: 'second', maximumFractionDigits: 3 },
                ),
              });
        const selected =
          resolution?.reviewToken === conflict.reviewToken
            ? resolution.choices
            : undefined;
        return (
          <View key={conflict.legacyId} style={s.section}>
            <Text style={s.copy}>{at(conflict.incoming[0].session)}</Text>
            {conflict.existing.map((saved) => (
              <GlassCard key={saved.id} style={s.existingCard}>
                <Text style={s.caption}>{t('csv.identityHistory')}</Text>
                <View style={s.row}>
                  <Text style={[s.heading, s.flex]}>{saved.name}</Text>
                  <Text style={s.accent}>{t('csv.identitySaved')}</Text>
                </View>
                {at(saved) !== at(conflict.incoming[0].session) ? (
                  <Text style={s.copy}>{at(saved)}</Text>
                ) : null}
                {differingDuration && durationLabel(saved) ? (
                  <Text style={s.copy}>{durationLabel(saved)}</Text>
                ) : null}
                {exerciseFacts(saved, true)}
                <View style={s.divider} />
                <Text style={s.copy}>{t('csv.identityPreserve')}</Text>
              </GlassCard>
            ))}
            {conflict.incoming.map((incoming) => (
              <GlassCard key={incoming.sourceKey} style={s.card}>
                <Text style={s.caption}>
                  {t('csv.identityFile')}
                  {incoming.groupNumber === undefined
                    ? ''
                    : ` · №${incoming.groupNumber}`}
                </Text>
                {incoming.session.name !== conflict.existing[0]?.name ? (
                  <Text style={s.heading}>{incoming.session.name}</Text>
                ) : null}
                {at(incoming.session) !== at(conflict.incoming[0].session) ? (
                  <Text style={s.copy}>{at(incoming.session)}</Text>
                ) : null}
                {differingDuration && durationLabel(incoming.session) ? (
                  <Text style={s.copy}>{durationLabel(incoming.session)}</Text>
                ) : null}
                {exerciseFacts(incoming.session, false)}
                {!conflict.resolutionSupported ? (
                  <>
                    <View style={s.divider} />
                    <Text style={s.heading}>{t('csv.identityChanged')}</Text>
                    <Text style={s.copy}>{t('csv.identityUncertain')}</Text>
                  </>
                ) : null}
                <View
                  style={[
                    s.choices,
                    (!conflict.resolutionSupported || stacked) && s.stacked,
                  ]}
                >
                  <Choice
                    label={t('csv.identitySkip')}
                    selected={selected?.get(incoming.sourceKey) === 'skip'}
                    disabled={disabled}
                    onPress={() =>
                      onChoice(conflict, incoming.sourceKey, 'skip')
                    }
                    paired={conflict.resolutionSupported && !stacked}
                  />
                  <Choice
                    label={t('csv.identitySeparate')}
                    selected={selected?.get(incoming.sourceKey) === 'import'}
                    disabled={disabled || !conflict.resolutionSupported}
                    onPress={() =>
                      onChoice(conflict, incoming.sourceKey, 'import')
                    }
                    paired={conflict.resolutionSupported && !stacked}
                  />
                </View>
                {!conflict.resolutionSupported ? (
                  <Text style={s.copy}>{t('csv.identityFurtherReview')}</Text>
                ) : null}
              </GlassCard>
            ))}
          </View>
        );
      })}
      <Text style={s.copy} accessibilityLiveRegion="polite">
        {count.complete
          ? t('csv.identitySelected', {
              added: number(count.added),
              skipped: number(count.skipped),
            })
          : t('csv.identityChoose')}
      </Text>
      <AppButton
        title={t('onboarding.continue')}
        secondary={!count.complete || disabled}
        neutralText={!count.complete || disabled}
        mutedDisabledText
        dimWhenDisabled={false}
        disabled={disabled || !count.complete}
        onPress={onContinue}
      />
      <Text style={s.copy}>{t('csv.identityBeforeConfirm')}</Text>
    </AppScrollView>
  );
}

function Choice({
  label,
  selected,
  disabled,
  onPress,
  paired,
}: {
  label: string;
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
  paired: boolean;
}) {
  const s = useStyles();
  const colors = useAppColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.choice,
        paired && s.flex,
        selected && s.selected,
        disabled && s.disabled,
        pressed && s.disabled,
      ]}
    >
      <Text style={[s.choiceLabel, s.flex]}>{label}</Text>
      {!disabled || selected ? (
        <Ionicons
          name={selected ? 'radio-button-on' : 'radio-button-off'}
          size={22}
          color={selected ? colors.primary : colors.textSecondary}
          accessible={false}
        />
      ) : null}
    </Pressable>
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
  title: { ...typography.title1, color: colors.textPrimary },
  section: { gap: spacing.sm },
  card: { gap: 10 },
  existingCard: { gap: spacing.sm },
  facts: { gap: spacing.xxs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  flex: { flex: 1, minWidth: 0 },
  heading: { ...typography.headline, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textPrimary },
  value: { ...typography.title2, color: colors.textPrimary, flexShrink: 1 },
  copy: { ...typography.footnote, color: colors.textSecondary },
  accent: { ...typography.footnote, color: colors.accentText },
  caption: {
    ...typography.footnote,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  divider: { height: 1, backgroundColor: colors.separator },
  choices: { flexDirection: 'row', gap: spacing.xs },
  stacked: { flexDirection: 'column' },
  choice: {
    minHeight: 44,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.separator,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  choiceLabel: {
    ...typography.subheadline,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  selected: {
    backgroundColor: colors.primaryTint,
    borderColor: colors.primary,
  },
  disabled: { opacity: 0.5 },
}));
