import { LiquidPressable } from '@/components/LiquidFeedback';
import { ProgramBaseline } from './ProgramBaseline';
import type { ProgramBaselines } from '@/lib/training-programs/baseline';
import { useWeightUnits } from './WeightUnitsProvider';
import { previousExercise } from '@/lib/set-entry';
import { LocalizedText as Text } from '@/components/LayoutDirection';
import { Pressable, View } from 'react-native';
import { useLocalization } from './LocalizationProvider';
import { ExerciseEquipmentRow } from './ExerciseEquipmentRow';
import { ExerciseArtwork } from './ExerciseArtwork';
import { AppButton } from './AppButton';
import {
  ExerciseRestControls,
  type SaveExerciseRest,
} from './ExerciseRestControls';
import { useWorkoutStyles } from './workout-styles';
import { setNumberInGroup } from '@/lib/exercise-groups';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import { findExercise } from '@/lib/exercise-library';
import { addSet } from '@/lib/workout-engine';
import {
  isSetComplete,
  type WorkoutSession,
  type LibraryExercise,
} from '@/lib/workout-model';
import { spacing } from '@/lib/theme';
export function ExerciseAttachmentBlock({
  session,
  pendingSetId,
  baselines,
  restPreference,
  saveExerciseRest,
  index,
  history,
  busy,
  update,
  onEdit,
  onTechnique,
  onToggle,
  onRemove,
}: {
  session: WorkoutSession;
  pendingSetId?: string;
  baselines?: ProgramBaselines;
  restPreference?: number;
  saveExerciseRest?: SaveExerciseRest;
  index: number;
  history: WorkoutSession[];
  busy: boolean;
  update: (transform: (session: WorkoutSession) => WorkoutSession) => void;
  onEdit: (entry: {
    sessionId: string;
    exerciseId: string;
    setId: string;
  }) => void;
  onTechnique: (exercise: LibraryExercise | null) => void;
  onToggle: (index: number) => void;
  onRemove: (index: number) => void;
}) {
  const s = useWorkoutStyles();
  const { t, locale } = useLocalization();
  const { entry: weightText } = useWeightUnits();
  const exercise = session.exercises[index];
  const previous = previousExercise(
    history,
    exercise.libraryId,
    session,
  )?.sets.filter(isSetComplete);
  const toggle = onToggle,
    remove = onRemove;
  return (
    <View style={{ gap: spacing.xs }}>
      <ExerciseEquipmentRow exerciseId={exercise.libraryId} />
      <View style={s.exerciseHeading}>
        <Text style={[s.heading, s.exerciseName]} accessibilityRole="header">
          {exercise.name}
        </Text>
        {findExercise(exercise.libraryId) ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('library.techniqueFor', {
              name: exercise.name,
            })}
            onPress={() =>
              onTechnique(findExercise(exercise.libraryId) ?? null)
            }
            style={s.techniqueEntry}
          >
            <ExerciseArtwork
              imageKey={findExercise(exercise.libraryId)!.imageKey}
              size={76}
            />
            <Text style={s.techniqueLabel}>{t('library.technique')}</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={s.previous}>
        {previous?.length
          ? t('workout.last', {
              summary: previous
                .map((set) =>
                  set.otherSideReps === undefined
                    ? t('entry.singleSummary', {
                        weight: weightText(set.weight),
                        reps: formatEntryNumber(locale, set.reps),
                      })
                    : t('entry.bilateralSummary', {
                        weight: weightText(set.weight),
                        reps: formatEntryNumber(locale, set.reps),
                        other: formatEntryNumber(locale, set.otherSideReps),
                      }),
                )
                .join(' · '),
            })
          : t('workout.first')}
      </Text>
      {exercise.target ? (
        <View style={{ gap: spacing.sm }}>
          <Text style={s.previous}>
            {t(
              exercise.target.perSide
                ? 'workout.targetPerSide'
                : 'workout.target',
              {
                min: formatNumber(locale, exercise.target.repMin),
                max: formatNumber(locale, exercise.target.repMax),
                restMin: formatNumber(locale, exercise.target.restMin),
                restMax: formatNumber(locale, exercise.target.restMax),
              },
            )}
          </Text>
          <Text style={s.previous}>{t('workout.warmup')}</Text>
        </View>
      ) : null}
      <ProgramBaseline baselines={baselines} exercise={exercise} />
      <ExerciseRestControls
        session={session}
        exercise={exercise}
        preference={restPreference}
        busy={busy || !!pendingSetId}
        update={update}
        save={saveExerciseRest}
      />
      {exercise.libraryId === 'bodyweight-step-up' ? (
        <Text style={s.previous}>{t('workout.stepUp')}</Text>
      ) : null}
      <View style={s.tableHeader}>
        <Text style={s.number} accessibilityLabel={t('workout.tableSet')}>
          #
        </Text>
        <Text style={s.column}>{t('workout.tableKg')}</Text>
        <Text style={s.column}>{t('workout.tableReps')}</Text>
        <Text style={s.number} accessibilityLabel={t('workout.tableDone')}>
          ✓
        </Text>
      </View>
      {exercise.sets.map((set, i) => {
        const done = isSetComplete(set);
        return (
          <View key={set.id} style={s.setRow}>
            <Pressable
              style={({ pressed }) => [s.target, pressed && s.dim]}
              disabled={busy || exercise.sets.length === 1}
              accessibilityLabel={t('workout.removeNamed', {
                index: setNumberInGroup(session, index, i),
              })}
              accessibilityHint={t('workout.confirmHint')}
              onPress={() => remove(i)}
            >
              <Text style={s.setNumber}>
                {setNumberInGroup(session, index, i)}
              </Text>
            </Pressable>
            {[
              {
                field: 'weight',
                value: weightText(set.weight),
                placeholder: '0',
              },
              {
                field:
                  set.otherSideReps === undefined
                    ? 'repetitions'
                    : 'left repetitions',
                value: set.reps,
                placeholder: t(
                  set.otherSideReps === undefined
                    ? 'entry.phReps'
                    : 'entry.phLeft',
                ),
              },
              ...(set.otherSideReps === undefined
                ? []
                : [
                    {
                      field: 'right repetitions',
                      value: set.otherSideReps,
                      placeholder: t('entry.phRight'),
                    },
                  ]),
            ].map((cell) => (
              <Pressable
                key={cell.field}
                accessibilityRole="button"
                accessibilityLabel={t(
                  cell.field === 'weight'
                    ? 'workout.editWeight'
                    : cell.field === 'right repetitions'
                      ? 'workout.editRight'
                      : cell.field === 'left repetitions'
                        ? 'workout.editLeft'
                        : 'workout.editReps',
                  { index: setNumberInGroup(session, index, i) },
                )}
                accessibilityValue={{
                  text: cell.value
                    ? formatEntryNumber(locale, cell.value)
                    : t('workout.notEntered'),
                }}
                accessibilityState={{ disabled: done || busy }}
                disabled={done || busy}
                style={[s.input, s.valueCell, done && s.completed]}
                onPress={() =>
                  onEdit({
                    sessionId: session.id,
                    exerciseId: exercise.id,
                    setId: set.id,
                  })
                }
              >
                <Text style={s.valueText}>
                  {cell.value
                    ? formatEntryNumber(locale, cell.value)
                    : cell.placeholder}
                </Text>
              </Pressable>
            ))}
            <LiquidPressable
              accessibilityRole="checkbox"
              accessibilityLabel={t('workout.completeNamed', {
                index: setNumberInGroup(session, index, i),
              })}
              accessibilityState={{ checked: done, disabled: busy }}
              disabled={busy}
              onPress={() => toggle(i)}
              style={({ pressed }) => [
                s.target,
                s.check,
                done && s.checked,
                pendingSetId === set.id && s.unsavedSet,
                (pressed || busy) && s.dim,
              ]}
            >
              <Text style={[s.checkText, done && s.checkedText]}>
                {pendingSetId === set.id ? '!' : done ? '✓' : '○'}
              </Text>
            </LiquidPressable>
          </View>
        );
      })}
      <AppButton
        title={t('workout.addSet')}
        secondary
        disabled={busy || exercise.sets.length >= 20}
        onPress={() => update((current) => addSet(current, index))}
      />
    </View>
  );
}
