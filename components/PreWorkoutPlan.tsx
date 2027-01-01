import { isCardioExerciseId } from '@/lib/cardio-timer';
import { TemplateComposition } from './TemplateComposition';
import { moveCompositionRow } from '@/lib/template-composition';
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
  createExercise,
  appendExerciseGroup,
  exerciseIdsMatch,
  setCurrentExercise,
  startWorkout,
  removeWorkoutExercises,
} from '@/lib/workout-engine';
import { ScreenModal } from './ScreenModal';
import { LocalizedText as Text } from './LayoutDirection';
import type {
  WorkoutSession,
  WorkoutExercise,
  PlannedExercise,
} from '@/lib/workout-model';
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

export function PlanLauncher(props: Props & { onClose?: () => void }) {
  const [open, setOpen] = useState(false);
  const { t } = useLocalization();
  return (
    <>
      <AppButton
        title={t('workout.oneOff')}
        outlined
        disabled={props.busy}
        onPress={() => setOpen(true)}
      />
      {open ? (
        <WorkoutDraft
          {...props}
          close={() => {
            setOpen(false);
            props.onClose?.();
          }}
        />
      ) : null}
    </>
  );
}

type StepsByGym = Record<string, Record<string, WeightStep>>;

function emptyPlan(name: string) {
  return startWorkout(
    { id: 'ad-hoc', name, exerciseIds: [] },
    exerciseLibrary,
    0,
    createWorkoutSnapshotId,
  );
}

// Keep the same native presentation while switching between stations and the
// catalogue. A set editor is a transaction on top of that mounted catalogue.
function WorkoutDraft({
  start,
  history,
  busy,
  close,
  exerciseRestSeconds,
}: Props & { close: () => void }) {
  const { t } = useLocalization();
  const s = useWorkoutStyles();
  const gym = useNextGym();
  const [draft, update] = useState(() => emptyPlan(t('setPlan.title')));
  const [steps, setSteps] = useState<StepsByGym>({});
  const [picker, setPicker] = useState(false);
  const [item, configure] = useState<WorkoutExercise>();
  const [group, compose] = useState<string>();
  const [discard, setDiscard] = useState(false);
  const selected = draft.exercises.map((e) => e.libraryId);
  // The composition uses library IDs for dragging. Only project the rows for
  // display; always reorder the original instances with their stable set IDs.
  const composition = {
    name: draft.name,
    supersets: draft.supersets?.map((g) => ({
      ...g,
      exerciseIds: g.exerciseIds.map(
        (id) => draft.exercises.find((e) => e.id === id)!.libraryId,
      ),
    })),
    exerciseIds: selected,
    plannedExercises: draft.exercises.map((e) => ({
      exerciseId: e.libraryId,
      restSeconds: e.plannedRestSeconds,
      warmupRestSeconds: e.plannedWarmupRestSeconds,
      sets: e.sets.length,
      plannedSets: e.sets.map(({ id, type, weight, reps, otherSideReps }) => ({
        id,
        type,
        ...(weight ? { weight } : {}),
        ...(reps ? { reps } : {}),
        ...(otherSideReps ? { otherSideReps } : {}),
      })),
      exerciseGroup: e.exerciseGroup,
    })),
  };
  const cancel = () => {
    configure(undefined);
    compose(undefined);
  };
  const back = () => {
    if (item || group) cancel();
    else if (picker) setPicker(false);
    else if (selected.length) setDiscard(true);
    else close();
  };
  const editor = item ? (
    <PreWorkoutPlan
      key={item.id}
      busy={busy}
      exerciseRestSeconds={exerciseRestSeconds}
      close={cancel}
      station={{
        initial: item,
        editing: !picker,
        existing: draft.exercises
          .filter((x) => x.id !== item.id)
          .map((x) => x.libraryId),
        steps,
        members: item.exerciseGroup
          ? draft.exercises.filter(
              (x) => x.exerciseGroup?.id === item.exerciseGroup?.id,
            )
          : undefined,
        apply: (entries, settings) => {
          if (busy) return;
          update((current) => {
            if (
              picker &&
              current.exercises.some((x) =>
                exerciseIdsMatch(x.libraryId, entries[0].libraryId),
              )
            )
              return current;
            return {
              ...current,
              exercises: picker
                ? [...current.exercises, ...entries]
                : current.exercises.map(
                    (e) => entries.find((x) => x.id === e.id) ?? e,
                  ),
            };
          });
          setSteps(settings);
          cancel();
        },
      }}
    />
  ) : null;
  return (
    <ScreenModal
      visible
      animationType="slide"
      onRequestClose={back}
      swipeBack={{ onPress: back, disabled: !!item || !!group }}
    >
      {picker ? (
        <ExerciseLibrary
          visible
          presentation="embedded"
          allowCardio
          history={history}
          selectedIds={selected}
          onClose={back}
          onDone={back}
          onAdd={(exercise) => {
            if (
              busy ||
              selected.some((id) => exerciseIdsMatch(id, exercise.id))
            )
              return;
            if (isCardioExerciseId(exercise.id)) {
              const cardio = createExercise(exercise, createWorkoutSnapshotId);
              update((current) =>
                current.exercises.some((e) => e.libraryId === exercise.id)
                  ? current
                  : { ...current, exercises: [...current.exercises, cardio] },
              );
            } else if (equipmentPolicyFor(exercise.id)?.supportsSetGroups)
              compose(exercise.id);
            else configure(createExercise(exercise, createWorkoutSnapshotId));
          }}
          onCloseOverlay={cancel}
          overlay={
            group ? (
              <AppScrollView contentContainerStyle={s.content}>
                <NextGymPicker disabled={busy} />
                <ExerciseGroupComposer
                  editPlanRest
                  initialExerciseId={group}
                  existingOutsideIds={selected}
                  busy={busy}
                  onCancel={cancel}
                  onApply={async (entries) => {
                    if (busy) return false;
                    update(
                      appendExerciseGroup(
                        draft,
                        entries,
                        exerciseLibrary,
                        createWorkoutSnapshotId,
                      ),
                    );
                    cancel();
                    return true;
                  }}
                />
              </AppScrollView>
            ) : (
              editor
            )
          }
        />
      ) : (
        (editor ?? (
          <TemplateComposition
            Editor={PreWorkoutPlan}
            history={history}
            setComposition={(next) => {
              const exercises = next.exerciseIds.map((id) => {
                const existing = draft.exercises.find(
                  (e) => e.libraryId === id,
                );
                const plan = next.plannedExercises?.find(
                  (p) => p.exerciseId === id,
                );
                if (
                  existing &&
                  (!plan ||
                    composition.plannedExercises.some(
                      (previous) => previous === plan,
                    ))
                )
                  return existing;
                const row = createExercise(
                  exerciseLibrary.find((e) => e.id === id)!,
                  createWorkoutSnapshotId,
                  plan,
                );
                if (!existing) return row;
                return {
                  ...existing,
                  plannedRestSeconds: row.plannedRestSeconds,
                  plannedWarmupRestSeconds: row.plannedWarmupRestSeconds,
                  sets: row.sets.map((set, i) => ({
                    ...existing.sets.find(
                      (r) => r.id === plan?.plannedSets?.[i]?.id,
                    ),
                    ...set,
                    id: plan?.plannedSets?.[i]?.id ?? set.id,
                  })),
                };
              });
              update({
                ...draft,
                exercises,
                supersets: next.supersets?.map((g) => ({
                  ...g,
                  exerciseIds: g.exerciseIds.map(
                    (id) => exercises.find((e) => e.libraryId === id)!.id,
                  ),
                })),
              });
            }}
            oneOff
            draft={composition}
            disabled={busy}
            saving={false}
            back={back}
            add={() => setPicker(true)}
            edit={(row) =>
              configure(
                draft.exercises.find((e) => e.libraryId === row.exerciseIds[0]),
              )
            }
            move={(request) =>
              update((current) => {
                if (current !== draft) return current;
                const moved = moveCompositionRow(composition, request);
                if (moved === composition) return current;
                const entries = new Map(
                  current.exercises.map((e) => [e.libraryId, e]),
                );
                return {
                  ...current,
                  exercises: moved.exerciseIds.map((id) => entries.get(id)!),
                  supersets: moved.supersets?.map((g) => ({
                    ...g,
                    exerciseIds: g.exerciseIds.map((id) => entries.get(id)!.id),
                  })),
                };
              })
            }
            remove={(row) => {
              const ids = draft.exercises
                .filter((x) => row.exerciseIds.includes(x.libraryId))
                .map((e) => e.id);
              update(
                (current) =>
                  removeWorkoutExercises(current, ids, false, '').active,
              );
            }}
            save={() => {
              if (!busy && selected.length)
                start(draft, steps[JSON.stringify(gym?.id ?? null)] ?? {});
            }}
            gym={<NextGymPicker disabled={busy} />}
          >
            {discard ? (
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
            ) : null}
          </TemplateComposition>
        ))
      )}
    </ScreenModal>
  );
}

type Station = {
  initial: WorkoutExercise;
  members?: WorkoutExercise[];
  editing: boolean;
  existing: readonly string[];
  active?: Pick<WorkoutSession, 'gym'>;
  steps?: StepsByGym;
  apply: (entries: WorkoutExercise[], steps: StepsByGym) => void;
};

function openStation(station: Station) {
  const { plannedRestSeconds: working, plannedWarmupRestSeconds: warmup } =
    station.initial;
  return {
    ...emptyPlan(''),
    exercises: (station.members ?? [station.initial]).map((e) => ({
      ...e,
      ...(e.id === station.initial.id
        ? { plannedRestSeconds: undefined, plannedWarmupRestSeconds: undefined }
        : {}),
      sets: e.sets.map((row) => ({ ...row, type: row.type ?? 'working' })),
    })),
    setTypeRestSeconds: { working, warmup },
  };
}

function plannedEntries(session: WorkoutSession): WorkoutExercise[] {
  return session.exercises.map((e, i) => ({
    ...e,
    ...(i === session.currentExerciseIndex
      ? {
          plannedRestSeconds: session.setTypeRestSeconds?.working,
          plannedWarmupRestSeconds: session.setTypeRestSeconds?.warmup,
        }
      : {}),
    sets: e.sets.map((row) => {
      const next = { ...row };
      delete next.entered;
      delete next.repeatUndo;
      next.plannedWeight = row.weight.trim() ? true : undefined;
      next.plannedReps = row.reps.trim() ? true : undefined;
      return next;
    }),
  }));
}

export function PreWorkoutPlan({
  template,
  station,
  exerciseRestSeconds,
  busy,
  close,
}: Pick<Props, 'busy' | 'exerciseRestSeconds'> & { close: () => void } & (
    | { template?: undefined; station: Station }
    | {
        station?: undefined;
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
  const [draft, update] = useState<WorkoutSession>(() =>
    template
      ? openTemplatePlan(template.initial, createWorkoutSnapshotId)
      : openStation(station),
  );
  const [byGym, setByGym] = useState<StepsByGym>(station?.steps ?? {});
  const [machines, setMachines] = useState(false);
  const [editing, edit] = useState<string>(),
    [stack, openStack] = useState(false);
  const entryBack = useRef<(() => void) | null>(null);
  const exercise = draft.exercises[draft.currentExerciseIndex];
  const nextGym = useNextGym();
  const gym = station?.active ? station.active.gym : nextGym;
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
      onClose={close}
      onEdit={edit}
      onAdd={() => setMachines(true)}
      template={{
        title: (template ?? station).editing
          ? t('editor.updateExercise')
          : t('editor.addExercise'),
        apply: station
          ? () => station.apply(plannedEntries(draft), byGym)
          : planned
            ? () => template.apply(planned)
            : undefined,
        details: exercise.exerciseGroup ? (
          draft.exercises.map((member, index) => (
            <AppButton
              key={member.id}
              title={workoutExerciseLabel(locale, member)}
              onPress={() => {
                update((current) => {
                  if (current.currentExerciseIndex === index) return current;
                  const entries = plannedEntries(current);
                  const {
                    plannedRestSeconds: working,
                    plannedWarmupRestSeconds: warmup,
                    ...next
                  } = entries[index];
                  entries[index] = next;
                  return setCurrentExercise(
                    {
                      ...current,
                      exercises: entries,
                      setTypeRestSeconds: { working, warmup },
                    },
                    index,
                  );
                });
                setMachines(false);
              }}
            />
          ))
        ) : (
          <TemplatePlanEquipment
            exerciseId={exercise.libraryId}
            existing={(template ?? station).existing}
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
      }}
      gymControls={
        station?.active ? (
          <Text style={s.summary}>{gym?.name ?? t('gym.any')}</Text>
        ) : (
          <NextGymPicker disabled={busy} />
        )
      }
      stepControls={
        exercise &&
        !exercise.exerciseGroup &&
        exercise.libraryId !== 'bodyweight-step-up' ? (
          <WeightStepControls step={step} onOpen={() => openStack(true)} />
        ) : null
      }
      dialog={null}
    />
  );
}
