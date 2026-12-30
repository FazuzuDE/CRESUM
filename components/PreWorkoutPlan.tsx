import { openTemplatePlan, readTemplatePlan } from '@/lib/template-set-plan';
import { TemplatePlanEquipment } from './TemplatePlanEquipment';
import { NextGymPicker, useNextGym } from './ExerciseGym';
import { gymStep, gymPlates } from '@/lib/gym-profiles';
import { useRef, useState } from 'react';
import { AppButton } from './AppButton';
import { AppScrollView } from './AppScrollView';
import { Confirmation } from './Confirmation';
import { ExerciseLibrary } from './ExerciseLibrary';
import { ExerciseGroupComposer } from './ExerciseGroupComposer';
import { RawSetPlan } from './RawSetPlan';
import { SetEntrySheet } from './SetEntrySheet';
import { PlateChainSheet } from './PlateChainSheet';
import { WeightStepControls } from './WeightStepControls';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import { useWorkoutStyles } from './workout-styles';
import { equipmentPolicyFor } from '@/lib/exercise-equipment';
import { exerciseLibrary } from '@/lib/workout-catalog';
import { workoutExerciseLabel } from '@/lib/i18n/catalog';
import type { WeightStep } from '@/lib/plate-chain';
import { entryStep, saveSetEntry } from '@/lib/set-entry';
import { setNumberInGroup } from '@/lib/exercise-groups';
import {
  appendExercise,
  appendExerciseGroup,
  exerciseIdsMatch,
  setCurrentExercise,
  startWorkout,
  removeWorkoutExercises,
} from '@/lib/workout-engine';
import type { WorkoutSession, PlannedExercise } from '@/lib/workout-model';
import { createWorkoutSnapshotId } from '@/lib/workout-snapshot-id';

export type StartPrepared = (
  draft: WorkoutSession,
  steps: Record<string, WeightStep>,
) => void;
type Props = {
  exerciseRestSeconds?: Readonly<Record<string, number>>;
  start: StartPrepared;
  history: WorkoutSession[];
  busy: boolean;
};

export function PlanLauncher(props: Props) {
  const [open, setOpen] = useState(false);
  const { t } = useLocalization();
  return (
    <>
      <AppButton
        title={t('setPlan.title')}
        outlined
        disabled={props.busy}
        onPress={() => setOpen(true)}
      />
      {open ? <PreWorkoutPlan {...props} close={() => setOpen(false)} /> : null}
    </>
  );
}

export function PreWorkoutPlan({
  template,
  start,
  exerciseRestSeconds,
  history,
  busy,
  close,
}: Omit<Props, 'start' | 'history'> & {
  close: () => void;
  history: readonly WorkoutSession[];
} & (
    | { start: StartPrepared; template?: undefined }
    | {
        start?: undefined;
        template: {
          initial: PlannedExercise;
          editing: boolean;
          existing: readonly string[];
          apply: (value: PlannedExercise) => void;
        };
      }
  )) {
  const { locale, t } = useLocalization(),
    { unit } = useWeightUnits(),
    s = useWorkoutStyles();
  // Local only. No store mutations or timer subscriptions while editing.
  const [draft, update] = useState(() =>
    template
      ? openTemplatePlan(template.initial, createWorkoutSnapshotId)
      : startWorkout(
          { id: 'ad-hoc', name: t('setPlan.title'), exerciseIds: [] },
          exerciseLibrary,
          0,
          createWorkoutSnapshotId,
        ),
  );
  const [byGym, setByGym] = useState<
    Record<string, Record<string, WeightStep>>
  >({});
  const [machines, setMachines] = useState(!template),
    [discard, setDiscard] = useState(false);
  const [picker, setPicker] = useState(false),
    [composition, setComposition] = useState<string>();
  const [editing, edit] = useState<string>(),
    [stack, openStack] = useState(false);
  const entryBack = useRef<(() => void) | null>(null);
  const exercise = draft.exercises[draft.currentExerciseIndex];
  const gym = useNextGym();
  const scope = JSON.stringify(gym?.id ?? null);
  const steps = byGym[scope] ?? {};
  const key = JSON.stringify(
    template ? [exercise.libraryId, unit] : [exercise?.id, unit],
  );
  const step =
    steps[key] ??
    (exercise
      ? (gymStep(gym, exercise.libraryId, unit) ??
        entryStep(exercise.libraryId, unit))
      : 1);
  const change = (amount: WeightStep) =>
    setByGym((current) => ({
      ...current,
      [scope]: { ...current[scope], [key]: amount },
    }));
  const added = (next: WorkoutSession) => {
    update(setCurrentExercise(next, draft.exercises.length));
    setComposition(undefined);
    setPicker(false);
    setMachines(false);
  };
  if (picker)
    return (
      <ExerciseLibrary
        visible
        history={history}
        selectedIds={draft.exercises.map((e) => e.libraryId)}
        onClose={() => {
          setComposition(undefined);
          setPicker(false);
        }}
        onAdd={(item) => {
          if (
            busy ||
            draft.exercises.some((e) => exerciseIdsMatch(e.libraryId, item.id))
          )
            return;
          if (equipmentPolicyFor(item.id)?.supportsSetGroups)
            setComposition(item.id);
          else added(appendExercise(draft, item, createWorkoutSnapshotId));
        }}
        onCloseOverlay={() => setComposition(undefined)}
        overlay={
          composition ? (
            <AppScrollView contentContainerStyle={s.content}>
              <ExerciseGroupComposer
                initialExerciseId={composition}
                existingOutsideIds={draft.exercises.map((e) => e.libraryId)}
                busy={busy}
                onCancel={() => setComposition(undefined)}
                onApply={async (entries) => {
                  if (busy) return false;
                  added(
                    appendExerciseGroup(
                      draft,
                      entries,
                      exerciseLibrary,
                      createWorkoutSnapshotId,
                    ),
                  );
                  return true;
                }}
              />
            </AppScrollView>
          ) : undefined
        }
      />
    );
  const name = exercise && workoutExerciseLabel(locale, exercise);
  if (stack && exercise)
    return (
      <PlateChainSheet
        name={name}
        fixed={{
          step:
            typeof step === 'number'
              ? step
              : entryStep(exercise.libraryId, unit),
          weight:
            exercise.sets.find((row) => row.type !== 'warmup')?.weight || '',
          apply: (amount) => {
            change(amount);
            openStack(false);
          },
        }}
        exerciseId={exercise.libraryId}
        initial={typeof step === 'number' ? undefined : step}
        onApply={(levels) => {
          change(levels);
          openStack(false);
        }}
        onClose={() => openStack(false)}
      />
    );
  const index = exercise?.sets.findIndex((row) => row.id === editing);
  const set = exercise?.sets[index];
  const planned = template ? readTemplatePlan(draft) : undefined;
  const entryOverlay = set ? (
    <SetEntrySheet
      key={set.id}
      templatePlan={!!template}
      planHost={entryBack}
      planWarmNumber={
        exercise.sets.slice(0, index).filter((row) => row.type === 'warmup')
          .length + 1
      }
      set={set}
      libraryId={exercise.libraryId}
      quickExerciseName={name}
      setNumber={setNumberInGroup(draft, draft.currentExerciseIndex, index)}
      plateSetup={gymPlates(gym, exercise.libraryId, unit)}
      weightStep={step}
      onScale={exercise.exerciseGroup ? undefined : change}
      busy={busy}
      onSave={(values, type, extensions) => {
        update((current) =>
          saveSetEntry(
            current,
            draft.id,
            exercise.id,
            set.id,
            values,
            'always',
            { type, ...extensions },
          ),
        );
        edit(undefined);
      }}
      onCancel={() => edit(undefined)}
    />
  ) : null;
  return (
    <RawSetPlan
      exerciseRestSeconds={exerciseRestSeconds}
      entryOverlay={entryOverlay}
      onEntryBack={() => entryBack.current?.()}
      session={draft}
      busy={busy}
      update={update}
      machines={machines || !exercise}
      setMachines={setMachines}
      onClose={() => (exercise && !template ? setDiscard(true) : close())}
      onEdit={edit}
      onAdd={() => setPicker(true)}
      template={
        template
          ? {
              title: template.editing
                ? t('editor.updateExercise')
                : t('editor.addExercise'),
              apply: planned ? () => template.apply(planned) : undefined,
              details: (
                <TemplatePlanEquipment
                  exerciseId={exercise.libraryId}
                  existing={template.existing}
                  select={(variant) =>
                    update((current) => ({
                      ...current,
                      exercises: [
                        {
                          ...current.exercises[0],
                          libraryId: variant.id,
                          name: variant.name,
                        },
                      ],
                    }))
                  }
                />
              ),
            }
          : undefined
      }
      onStart={
        start
          ? () => {
              if (!busy && exercise) start(draft, steps);
            }
          : undefined
      }
      onRemove={(entries) => {
        const ids = entries.map((e) => e.id);
        update(
          (current) => removeWorkoutExercises(current, ids, false, '').active,
        );
      }}
      gymControls={<NextGymPicker disabled={busy} />}
      stepControls={
        exercise &&
        !exercise.exerciseGroup &&
        exercise.libraryId !== 'bodyweight-step-up' ? (
          <WeightStepControls step={step} onOpen={() => openStack(true)} />
        ) : null
      }
      dialog={
        discard ? (
          <Confirmation
            visible
            destructive
            busy={busy}
            title={t('editor.discardTitle')}
            message={t('editor.discardMessage')}
            confirmLabel={t('editor.discard')}
            cancelLabel={t('editor.keep')}
            onConfirm={close}
            onCancel={() => setDiscard(false)}
          />
        ) : null
      }
    />
  );
}
