import { HistorySuperset } from './HistorySuperset';
import { useRawFace } from './RawPerformance';
import { CoverThumbnail, WorkoutCover } from './WorkoutCover';
import { ProgramBaseline } from './ProgramBaseline';
import {
  programAssignmentId,
  projectProgramBaselines,
} from '@/lib/training-programs/baseline';
import {
  SessionEffortEditor,
  type SessionEffortControls,
} from './SessionEffortEditor';
import { gymSetting } from '@/lib/gym-profiles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  cardioElapsed,
  cardioIntervalProgress,
  loadCardioTimers,
  type CardioTimer,
} from '@/lib/cardio-timer';
import { findExercise } from '@/lib/exercise-library';
import { catalogLabel, workoutExerciseLabel } from '@/lib/i18n/catalog';
import {
  createThemedStyles,
  useAppTheme,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon,
} from '@/components/LayoutDirection';
import { ExerciseEquipmentCatalog } from './ExerciseEquipmentCatalog';
import { ExerciseEquipmentRow } from './ExerciseEquipmentRow';
import { setNumberInGroup } from '@/lib/exercise-groups';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { HistoryFilterModal } from './HistoryFilterModal';
import {
  defaultHistoryFilter,
  filterHistory,
  type HistoryFilter,
} from '@/lib/history-filter';
import { AppButton } from './AppButton';
import { GlassCard } from './GlassCard';
import { duration, workoutCompletionDay } from '@/lib/workout-time';
import { completedSetCount } from '@/lib/workout-engine';
import { volume } from '@/lib/workout-metrics';
import { isSetComplete, type WorkoutSession } from '@/lib/workout-model';
import { radius, spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import {
  formatWorkoutCompletion,
  formatEntryNumber,
  formatNumber,
} from '@/lib/i18n/format';
import { localizedHistoryFilterLabel } from '@/lib/i18n/history';
import { goalMessage } from '@/lib/i18n/program';
import type { WeightDisplay } from '@/lib/i18n/measurements';
import type { Translate } from '@/lib/i18n/messages';

const completedAt = (workout: WorkoutSession): number =>
  workout.finishedAt ?? workout.startedAt;

const workoutMetadata = (
  workout: WorkoutSession,
  t: Translate,
  mass: (value: number) => WeightDisplay,
): string => {
  if (
    workout.exercises.length &&
    workout.exercises.every(({ cardio }) => cardio)
  ) {
    return duration(
      workout.exercises.reduce(
        (sum, { cardio }) => sum + (cardio?.elapsedMs ?? 0),
        0,
      ),
    );
  }
  const completed = completedSetCount(workout);
  const displayed = mass(volume(workout));
  return t('history.metadata', {
    time: duration(completedAt(workout) - workout.startedAt),
    sets: t('history.completedSets', { count: completed }),
    volume: displayed.value,
    weightUnit: displayed.weightUnit,
  });
};

export function WorkoutHistory({
  history,
  initialWorkoutId,
  assignmentsByTemplate,
  onCloseDetails,
  effortControls,
}: {
  history: readonly WorkoutSession[];
  initialWorkoutId?: string;
  assignmentsByTemplate?: ReadonlyMap<string, string>;
  onCloseDetails?: () => void;
  effortControls?: SessionEffortControls;
}) {
  const s = useStyles();
  const raw = useAppTheme().palette === 'raw';
  const face = useRawFace(raw);
  const colors = useAppColors();
  const { t, locale } = useLocalization();
  const { mass, recordedWeight, entry: weightText } = useWeightUnits();
  const [selectedId, setSelectedId] = useState(initialWorkoutId);
  const [cardioHistory, setCardioHistory] =
    useState<ReadonlyMap<string, CardioTimer>>();
  const [filter, setFilter] = useState<HistoryFilter>(() =>
    defaultHistoryFilter(Date.now()),
  );
  const [filterOpen, setFilterOpen] = useState(false);
  const visible = useMemo(
    () => filterHistory(history, filter),
    [history, filter],
  );
  const { selected, baselines } = useMemo(() => {
    const workout = selectedId
      ? history.find((item) => item.id === selectedId)
      : undefined;
    return {
      selected: workout,
      baselines: projectProgramBaselines(
        history,
        programAssignmentId(workout, assignmentsByTemplate),
        selectedId,
        workout?.startedAt,
        assignmentsByTemplate,
      ),
    };
  }, [history, selectedId, assignmentsByTemplate]);

  useEffect(() => {
    let active = true;
    if (selectedId)
      void loadCardioTimers(AsyncStorage)
        .then((timers) => {
          if (active) setCardioHistory(timers);
        })
        .catch(() => {
          if (active) setCardioHistory(undefined);
        });
    return () => {
      active = false;
    };
  }, [selectedId]);

  if (selected) {
    const phase = selected.programSlot?.phase;
    const timer = cardioHistory?.get(selected.id);
    const cardio = timer && findExercise(timer.exerciseId);
    const elapsed = timer && cardioElapsed(timer, completedAt(selected));
    const intervalSummary = (cardioTimer: CardioTimer) => {
      const completed = cardioIntervalProgress(
        cardioTimer,
        completedAt(selected),
      )?.completed;
      return cardioTimer.intervals && completed !== undefined
        ? t('workout.hiitProgress', {
            completed,
            total: cardioTimer.intervals.rounds,
          })
        : undefined;
    };
    const renderExercise = (
      exerciseIndex: number,
      grouped = false,
      round?: number,
    ) => {
      const exercise = selected.exercises[exerciseIndex];
      const setting = gymSetting(selected.gym, exercise.libraryId);
      if (exercise.cardio) {
        return exercise.cardio.elapsedMs > 0 ? (
          <View key={exercise.id} style={s.exercise}>
            <Text style={s.exerciseName}>
              {workoutExerciseLabel(locale, exercise)}
            </Text>
            <Text style={s.setValue}>
              {duration(exercise.cardio.elapsedMs)}
              {exercise.cardio.intervals ? (
                <> · {intervalSummary(exercise.cardio)}</>
              ) : null}
            </Text>
            {setting ? (
              <Text style={s.metadata}>
                {t('gym.setup')} · {setting}
              </Text>
            ) : null}
          </View>
        ) : null;
      }
      const working = exercise.sets.filter((set) => set.type !== 'warmup');
      const completedSets = grouped
        ? round === undefined
          ? exercise.sets.filter(
              (set) => set.type !== 'warmup' || isSetComplete(set),
            )
          : working.slice(round, round + 1)
        : exercise.sets.filter(isSetComplete);
      const original = exercise.alternativeTo
        ? findExercise(exercise.alternativeTo)
        : undefined;
      return (
        <View key={exercise.id} style={s.exercise}>
          {exercise.exerciseGroup &&
          selected.exercises[exerciseIndex - 1]?.exerciseGroup?.id !==
            exercise.exerciseGroup.id ? (
            <Text accessibilityRole="header" style={s.detailTitle}>
              {exercise.exerciseGroup.name}
            </Text>
          ) : null}
          {grouped ? (
            <View style={s.memberTitle}>
              <Text style={[s.exerciseName, { flex: 1 }]}>
                {workoutExerciseLabel(locale, exercise)}
              </Text>
              <ExerciseEquipmentCatalog
                compact
                exerciseId={exercise.libraryId}
              />
            </View>
          ) : (
            <Text style={s.exerciseName}>
              {workoutExerciseLabel(locale, exercise)}
            </Text>
          )}
          {original ? (
            <Text style={s.metadata}>
              {t('workout.originalExercise', {
                name: catalogLabel(
                  locale,
                  'exercise',
                  original.id,
                  original.name,
                ),
              })}
            </Text>
          ) : null}
          {setting ? (
            <Text style={s.metadata}>
              {t('gym.setup')} · {setting}
            </Text>
          ) : null}
          {grouped ? null : exercise.exerciseGroup ? (
            <ExerciseEquipmentRow exerciseId={exercise.libraryId} />
          ) : (
            <ExerciseEquipmentCatalog exerciseId={exercise.libraryId} />
          )}
          <ProgramBaseline
            baselines={baselines}
            exercise={exercise}
            recordedThrough={completedAt(selected)}
          />
          {completedSets.length ? (
            completedSets.map((set) =>
              !isSetComplete(set) ? (
                <Text key={set.id} style={s.metadata}>
                  {formatNumber(locale, working.indexOf(set) + 1)} · —
                </Text>
              ) : (
                <Text key={set.id} style={s.setValue}>
                  {grouped && set.type !== 'warmup'
                    ? formatNumber(locale, working.indexOf(set) + 1) + ' · '
                    : set.type
                      ? (set.type === 'warmup'
                          ? t('workout.setWarmup')
                          : t('workout.setWorking')) + ' · '
                      : ''}
                  {grouped
                    ? set.otherSideReps === undefined
                      ? t('entry.singleSummary', {
                          weight: weightText(set.weight),
                          reps: formatEntryNumber(locale, set.reps),
                        })
                      : t('entry.bilateralSummary', {
                          weight: weightText(set.weight),
                          reps: formatEntryNumber(locale, set.reps),
                          other: formatEntryNumber(locale, set.otherSideReps),
                        })
                    : set.otherSideReps === undefined
                      ? t('history.set', {
                          index: setNumberInGroup(
                            selected,
                            exerciseIndex,
                            exercise.sets.findIndex((row) => row.id === set.id),
                          ),
                          ...recordedWeight(set.weight),
                          reps: formatEntryNumber(locale, set.reps),
                        })
                      : t('history.bilateralSet', {
                          index: setNumberInGroup(
                            selected,
                            exerciseIndex,
                            exercise.sets.findIndex((row) => row.id === set.id),
                          ),
                          ...recordedWeight(set.weight),
                          reps: formatEntryNumber(locale, set.reps),
                          other: formatEntryNumber(locale, set.otherSideReps),
                        })}
                  {set.dropSegments?.map((segment, index) => (
                    <Fragment key={segment.id}>
                      {'\n'}
                      {t('workout.dropStage', {
                        index: formatNumber(locale, index + 1),
                      })}
                      {' · '}
                      {segment.otherSideReps === undefined
                        ? t('entry.singleSummary', {
                            weight: weightText(segment.weight),
                            reps: formatEntryNumber(locale, segment.reps),
                          })
                        : t('entry.bilateralSummary', {
                            weight: weightText(segment.weight),
                            reps: formatEntryNumber(locale, segment.reps),
                            other: formatEntryNumber(
                              locale,
                              segment.otherSideReps,
                            ),
                          })}
                    </Fragment>
                  ))}
                  {set.performedToFailure ? (
                    <>
                      {'\n'}
                      {t('workout.toFailure')}
                    </>
                  ) : null}
                  {set.plannedRestAfterSeconds === undefined ? null : (
                    <>
                      {'\n'}
                      {t('workout.observedRest', {
                        planned: duration(set.plannedRestAfterSeconds * 1000),
                        actual:
                          set.observedRestAfterMs === undefined
                            ? t('workout.unknownRest')
                            : duration(set.observedRestAfterMs),
                      })}
                    </>
                  )}
                </Text>
              ),
            )
          ) : (
            <Text style={s.metadata}>
              {round !== undefined ? '—' : t('history.noSets')}
            </Text>
          )}
        </View>
      );
    };
    return (
      <View style={s.section}>
        <View style={s.detailHeader}>
          <Text style={s.sectionTitle}>{t('history.details')}</Text>
          <AppButton
            title={onCloseDetails ? t('common.done') : t('history.back')}
            swipeBack
            secondary
            onPress={onCloseDetails ?? (() => setSelectedId(undefined))}
          />
        </View>
        <GlassCard style={s.detailCard}>
          <Text style={s.detailTitle}>{selected.name}</Text>
          {phase ? (
            <>
              <Text style={s.exerciseName}>{phase.name}</Text>
              <Text style={s.metadata}>{t(goalMessage[phase.goal])}</Text>
              {phase.instructions ? (
                <Text style={s.metadata}>{phase.instructions}</Text>
              ) : null}
            </>
          ) : null}
          {selected.deload ? (
            <Text style={s.metadata}>{t('deload.title')}</Text>
          ) : null}
          {selected.gym ? (
            <Text style={s.metadata}>{selected.gym.name}</Text>
          ) : null}
          <Text style={s.metadata}>
            {formatWorkoutCompletion(locale, selected, {
              year: 'numeric',
              month: 'numeric',
              day: 'numeric',
              hour: 'numeric',
              minute: 'numeric',
              second: 'numeric',
            })}
          </Text>
          <Text style={s.metadata}>{workoutMetadata(selected, t, mass)}</Text>
          {effortControls ? (
            <SessionEffortEditor
              key={selected.id}
              effort={selected.effort}
              disabled={effortControls.disabled}
              save={(effort) => effortControls.update(selected.id, effort)}
            />
          ) : null}
          {cardio && elapsed ? (
            <Text style={s.metadata}>
              {catalogLabel(locale, 'exercise', cardio.id, cardio.name)} ·{' '}
              {duration(elapsed)}
              {timer?.intervals ? <> · {intervalSummary(timer)}</> : null}
            </Text>
          ) : null}
          {selected.exercises.map((exercise, index) => {
            const group = selected.supersets?.find((g) =>
              g.exerciseIds.includes(exercise.id),
            );
            if (!group) return renderExercise(index);
            if (
              selected.exercises
                .slice(0, index)
                .some((e) => group.exerciseIds.includes(e.id))
            )
              return null;
            return (
              <HistorySuperset
                key={selected.id + ':' + group.exerciseIds[0]}
                session={selected}
                group={group}
                renderMember={(i, round) => renderExercise(i, true, round)}
              />
            );
          })}
        </GlassCard>
      </View>
    );
  }

  const filterLabel = localizedHistoryFilterLabel(t, locale, filter);
  const year = String(new Date().getFullYear());
  return (
    <View style={s.section}>
      <Text
        style={[s.sectionTitle, face, raw && { fontSize: 40, lineHeight: 56 }]}
      >
        {t('history.title')}
      </Text>
      {raw ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('history.filter')}
          accessibilityValue={{ text: filterLabel }}
          style={s.rawFilter}
          onPress={() => setFilterOpen(true)}
        >
          <Text
            style={[
              s.summaryTitle,
              face,
              { flex: 1, fontSize: 21, lineHeight: 30 },
            ]}
          >
            {filterLabel}
          </Text>
          <DirectionalIcon
            name="chevron-down"
            size={18}
            color={colors.textPrimary}
          />
        </Pressable>
      ) : (
        <AppButton
          title={t('history.filterButton', { filter: filterLabel })}
          accessibilityLabel={t('history.filter')}
          secondary
          onPress={() => setFilterOpen(true)}
        />
      )}

      {visible.length ? (
        visible.map((workout, index) => {
          const day = raw ? workoutCompletionDay(workout) : '';
          const showDay =
            raw &&
            (index === 0 || day !== workoutCompletionDay(visible[index - 1]));
          const load = raw ? mass(volume(workout)) : undefined;
          return (
            <Pressable
              key={workout.id}
              accessibilityRole="button"
              accessibilityLabel={t('history.open', { name: workout.name })}
              accessibilityHint={t('history.hint')}
              onPress={() => setSelectedId(workout.id)}
              style={({ pressed }) => [s.summaryButton, pressed && s.pressed]}
            >
              <GlassCard style={raw ? s.rawRow : s.summaryCard}>
                {showDay ? (
                  <Text style={s.rawDate}>
                    {formatWorkoutCompletion(locale, workout, {
                      day: 'numeric',
                      month: 'long',
                      year: day.startsWith(year) ? undefined : 'numeric',
                    })}
                  </Text>
                ) : null}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing.sm,
                  }}
                >
                  {raw ? (
                    <WorkoutCover
                      coverId={workout.coverId}
                      style={{ width: 88, height: 88, borderRadius: radius.sm }}
                    />
                  ) : workout.coverId ? (
                    <CoverThumbnail coverId={workout.coverId} />
                  ) : null}
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        s.summaryTitle,
                        face,
                        raw && { fontSize: 22, lineHeight: 31 },
                      ]}
                      numberOfLines={2}
                    >
                      {workout.name}
                    </Text>
                    {raw && load ? (
                      <>
                        <Text style={s.metadata}>
                          {duration(completedAt(workout) - workout.startedAt)} ·{' '}
                          {t('library.count', {
                            count: workout.exercises.length,
                          })}
                          {workout.deload ? <> · {t('deload.title')}</> : null}
                        </Text>
                        <Text
                          style={[s.summaryTitle, { color: colors.accentText }]}
                        >
                          {load.value} {load.weightUnit}
                        </Text>
                      </>
                    ) : (
                      <>
                        <Text style={s.metadata}>
                          {formatWorkoutCompletion(locale, workout, {
                            year: 'numeric',
                            month: 'numeric',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: 'numeric',
                            second: 'numeric',
                          })}
                        </Text>
                        <Text style={s.metadata}>
                          {workoutMetadata(workout, t, mass)}
                          {workout.deload ? <> · {t('deload.title')}</> : null}
                        </Text>
                      </>
                    )}
                  </View>
                  {raw ? (
                    <DirectionalIcon
                      name="chevron-forward"
                      size={20}
                      color={colors.textPrimary}
                    />
                  ) : null}
                </View>
              </GlassCard>
            </Pressable>
          );
        })
      ) : (
        <GlassCard>
          <Text style={s.metadata}>
            {history.length ? t('history.noRange') : t('history.empty')}
          </Text>
        </GlassCard>
      )}
      {filterOpen && (
        <HistoryFilterModal
          initial={filter}
          maximum={history.length}
          onClose={() => setFilterOpen(false)}
          onApply={(next) => {
            setFilter(next);
            setFilterOpen(false);
          }}
        />
      )}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  section: { gap: spacing.sm },
  sectionTitle: { ...typography.title3, color: colors.textPrimary },
  detailHeader: { gap: spacing.sm },
  summaryButton: { minHeight: 44 },
  pressed: { opacity: 0.65 },
  rawFilter: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    minHeight: 50,
    borderBottomWidth: 1,
    borderColor: colors.separator,
  },
  rawDate: {
    ...typography.headline,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  rawRow: {
    paddingTop: spacing.sm,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderColor: colors.separator,
    borderRadius: 0,
    shadowOpacity: 0,
    elevation: 0,
  },
  summaryCard: { width: '100%', gap: spacing.xxs },
  summaryTitle: { ...typography.headline, color: colors.textPrimary },
  metadata: { ...typography.footnote, color: colors.textSecondary },
  detailCard: { gap: spacing.md },
  detailTitle: { ...typography.title2, color: colors.textPrimary },
  exercise: {
    gap: spacing.xxs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.separator,
  },
  memberTitle: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  exerciseName: { ...typography.headline, color: colors.textPrimary },
  setValue: {
    ...typography.body,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
}));
