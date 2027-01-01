import { readCsvLoadOrigin } from './csv-load';
import {
  readLoadSetup,
  compatibleEquipment,
  loadValid,
  preferenceOnly,
} from './equipment-load';
import {
  structuredSlot,
  validSlot,
  validSlots,
  copySlots,
  validSlotInventory,
} from './workout-slot';
import { coverFields } from './workout-cover';
import { isDeloadWeek } from './training-programs/deload';
import { csvSourceWorkoutId } from './workout-snapshot-id';
import { isProgramPhaseSnapshot } from './training-programs/phases';
import { validPlanOrigin } from './workout-sharing/import';
import { validLocalDate } from './training-programs/assignment';
import { defaultTemplates } from './workout-catalog';
import {
  isSetType,
  isSessionEffort,
  type ProgramSlotContext,
  type SetRepeatUndo,
  WorkoutSession,
  WorkoutState,
  WorkoutTemplate,
} from './workout-model';
import {
  validPlannedExerciseShape,
  dropsMatchExercise,
  validPlannedTarget,
  validPlannedSet,
  validExerciseGroup,
  DEFAULT_REST_SECONDS,
  validRestSeconds,
} from './planned-exercise';
import { validGroupSequence } from './exercise-groups';
import { canonicalExerciseId, findExercise } from './exercise-library';
import {
  readSetExtensions,
  withWorkoutSetSchema,
} from './workout-set-extensions';
import { isCardioTimer } from './cardio-timer';
import { copyGroups, validTemplateGroups } from './template-supersets';
import { templatePreferences } from './workout-templates';
import { isGymProfile, isGymProfiles } from './gym-profiles';
import { validWorkoutSupersets } from './workout-supersets';
import { readWorkoutTime } from './workout-time';
import {
  isProgramExerciseOrder,
  programOrderKey,
} from './training-programs/exercise-order';

// Stable on-device identifiers survive the CRESUM rebrand; renaming them
// without a data migration would hide existing workouts and history.
export const STATE_KEY = 'fitflow_state_v1';
export const LEGACY_KEYS = [
  'fitflow_history',
  'fitflow_active',
  'fitflow_templates',
] as const;

export type KeyValueStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const number = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;
const optionalNumber = (value: unknown) => value === undefined || number(value);
const string = (value: unknown): value is string => typeof value === 'string';
function readSetRepeatUndo(
  value: unknown,
  perSide: boolean,
): SetRepeatUndo | undefined {
  if (
    !object(value) ||
    (value.source !== 'previous-set' && value.source !== 'history') ||
    !string(value.weight) ||
    !string(value.reps) ||
    (perSide
      ? !string(value.otherSideReps)
      : value.otherSideReps !== undefined) ||
    (value.entered !== undefined && value.entered !== true)
  )
    return;
  return {
    source: value.source,
    weight: value.weight,
    reps: value.reps,
    ...(string(value.otherSideReps)
      ? { otherSideReps: value.otherSideReps }
      : {}),
    ...(value.entered ? { entered: true } : {}),
  };
}
const invalid = (): never => {
  throw new Error(
    'Saved workout data could not be read. No data has been overwritten.',
  );
};

function parse(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return invalid();
  }
}

function template(value: unknown): WorkoutTemplate {
  if (
    !object(value) ||
    !string(value.id) ||
    !string(value.name) ||
    !validSlots(value.slots) ||
    !Array.isArray(value.exerciseIds) ||
    !value.exerciseIds.every(string)
  )
    return invalid();
  if (value.origin !== undefined && !validPlanOrigin(value.origin))
    return invalid();
  const exerciseIds = value.exerciseIds as string[];
  let plannedExercises: WorkoutTemplate['plannedExercises'];
  if (value.plannedExercises !== undefined) {
    if (
      !Array.isArray(value.plannedExercises) ||
      !value.plannedExercises.every(validPlannedExerciseShape) ||
      value.plannedExercises.some(
        (p) => !dropsMatchExercise(p, findExercise(p.exerciseId)),
      )
    )
      return invalid();
    const canonical = (id: string) => canonicalExerciseId(id) ?? id;
    const availableIds = new Set(exerciseIds.map(canonical));
    const ids = value.plannedExercises.map((item) =>
      canonical(item.exerciseId),
    );
    if (
      new Set(ids).size !== ids.length ||
      ids.some((id) => !availableIds.has(id))
    )
      return invalid();
    plannedExercises = value.plannedExercises.map((item) =>
      JSON.parse(JSON.stringify(item)),
    );
    if (
      !validGroupSequence(
        exerciseIds.map(
          (id) =>
            plannedExercises!.find(
              (e) =>
                (canonicalExerciseId(e.exerciseId) ?? e.exerciseId) ===
                (canonicalExerciseId(id) ?? id),
            ) ?? { exerciseId: id },
        ),
      )
    )
      return invalid();
  }
  if (
    value.supersets !== undefined &&
    !validTemplateGroups(value.supersets, exerciseIds, plannedExercises)
  )
    return invalid();
  return {
    ...copyGroups(value.supersets),
    id: value.id,
    ...coverFields(value.coverId),
    ...templatePreferences({
      gymId: value.gymId,
      coverStyle: value.coverStyle,
    }),
    name: value.name,
    ...(value.origin === undefined ? {} : { origin: { ...value.origin } }),
    exerciseIds,
    ...copySlots(value.slots),
    ...(plannedExercises === undefined ? {} : { plannedExercises }),
  };
}

type SessionKind = 'active' | 'history';

// Current v1 documents are strict: invalid nested data must stay untouched so a
// bad field can never silently reset an in-progress workout. Only the separate
// legacy-key migration below may fill fields that did not exist in that format.
function session(
  value: unknown,
  kind: SessionKind,
  legacy = false,
): WorkoutSession {
  if (
    !object(value) ||
    !string(value.id) ||
    !string(value.name) ||
    !number(value.startedAt) ||
    !optionalNumber(value.finishedAt) ||
    !optionalNumber(value.restEndsAt) ||
    !optionalNumber(value.restOverrideSeconds) ||
    (value.baseRestSeconds !== undefined &&
      (!Number.isInteger(value.baseRestSeconds) ||
        !number(value.baseRestSeconds) ||
        value.baseRestSeconds === 0)) ||
    !Array.isArray(value.exercises)
  )
    return invalid();
  if (value.programSlot !== undefined) {
    const slot = value.programSlot;
    if (
      !object(slot) ||
      !string(slot.assignmentId) ||
      !Number.isSafeInteger(slot.weekIndex) ||
      Number(slot.weekIndex) < 0 ||
      !Number.isSafeInteger(slot.slotIndex) ||
      Number(slot.slotIndex) < 0 ||
      !string(slot.date) ||
      !validLocalDate(slot.date) ||
      (slot.phase !== undefined && !isProgramPhaseSnapshot(slot.phase))
    )
      return invalid();
  }
  const deload = value.deload;
  if (
    deload !== undefined &&
    (!isDeloadWeek(deload) || deload.sessions.length !== 1)
  )
    return invalid();
  const gym = value.gym;
  if (gym !== undefined && !isGymProfile(gym)) return invalid();
  const tracking = value.restTrackingSetId;
  if (tracking !== undefined && !string(tracking)) return invalid();
  const effort = value.effort;
  if (effort !== undefined && (kind !== 'history' || !isSessionEffort(effort)))
    return invalid();
  const startedAt = value.startedAt;
  const typeRest = value.setTypeRestSeconds;
  if (
    typeRest !== undefined &&
    (!object(typeRest) ||
      Array.isArray(typeRest) ||
      Object.entries(typeRest).some(
        ([key, seconds]) => !isSetType(key) || !validRestSeconds(seconds),
      ))
  )
    return invalid();
  const finishedAt = value.finishedAt as number | undefined;
  const startTimeContext = readWorkoutTime(value.startTimeContext, startedAt);
  const finishTimeContext =
    finishedAt === undefined
      ? undefined
      : readWorkoutTime(value.finishTimeContext, finishedAt);
  if (
    (value.startTimeContext !== undefined && !startTimeContext) ||
    (value.finishTimeContext !== undefined && !finishTimeContext)
  )
    return invalid();
  if (
    (kind === 'active' && finishedAt !== undefined) ||
    (kind === 'history' &&
      (finishedAt === undefined ||
        finishedAt < startedAt ||
        value.restEndsAt !== undefined))
  )
    return invalid();
  const pending = value.pendingSlots,
    inventory = value.slotInventory;
  if (
    !validSlots(pending) ||
    (kind === 'history' &&
      (pending !== undefined || inventory !== undefined)) ||
    (inventory !== undefined && !validSlotInventory(inventory))
  )
    return invalid();
  const slotIds = new Set(pending?.map((s) => s.id));
  const exercises = value.exercises.map((exercise) => {
    if (
      !object(exercise) ||
      !string(exercise.id) ||
      !string(exercise.name) ||
      !string(exercise.muscle) ||
      (!legacy && !string(exercise.libraryId)) ||
      (exercise.target !== undefined && !validPlannedTarget(exercise.target)) ||
      (exercise.plannedWarmupRestSeconds !== undefined &&
        !validRestSeconds(exercise.plannedWarmupRestSeconds)) ||
      (exercise.plannedRestSeconds !== undefined &&
        !validRestSeconds(exercise.plannedRestSeconds)) ||
      (exercise.restOverrideSeconds !== undefined &&
        !validRestSeconds(exercise.restOverrideSeconds)) ||
      (exercise.exerciseGroup !== undefined &&
        !validExerciseGroup(exercise.exerciseGroup)) ||
      !Array.isArray(exercise.sets)
    )
      return invalid();
    const intent = exercise.plannedSlot;
    if (intent !== undefined) {
      if (
        !validSlot(intent) ||
        slotIds.has(intent.id) ||
        exercise.cardio ||
        exercise.exerciseGroup ||
        exercise.alternativeTo
      )
        return invalid();
      slotIds.add(intent.id);
    }
    const { alternativeTo, originalPrescription, cardio } = exercise;
    const libraryId = string(exercise.libraryId)
      ? exercise.libraryId
      : exercise.id.split('-')[0];
    const catalogExercise = findExercise(libraryId);
    if (
      alternativeTo !== undefined &&
      (!string(alternativeTo) ||
        !alternativeTo.trim() ||
        alternativeTo === exercise.libraryId)
    )
      return invalid();
    if (
      originalPrescription !== undefined &&
      (kind !== 'active' ||
        alternativeTo === undefined ||
        !object(originalPrescription) ||
        (originalPrescription.target !== undefined &&
          !validPlannedTarget(originalPrescription.target)) ||
        (originalPrescription.plannedRestSeconds !== undefined &&
          !validRestSeconds(originalPrescription.plannedRestSeconds)) ||
        (originalPrescription.plannedWarmupRestSeconds !== undefined &&
          !validRestSeconds(originalPrescription.plannedWarmupRestSeconds)) ||
        (originalPrescription.restOverrideSeconds !== undefined &&
          !validRestSeconds(originalPrescription.restOverrideSeconds)) ||
        !Array.isArray(originalPrescription.sets) ||
        originalPrescription.sets.length !== exercise.sets.length ||
        !originalPrescription.sets.every(
          (row) =>
            object(row) &&
            row.dropSegments === undefined &&
            validPlannedSet({ ...row, id: 'original' }),
        ))
    )
      return invalid();
    if (
      cardio !== undefined &&
      (!isCardioTimer(cardio) ||
        cardio.exerciseId !== exercise.libraryId ||
        exercise.sets.length !== 0 ||
        // Active interval and workout start may come from different wall-clock
        // settings. A completed workout still cannot have a running interval.
        (kind === 'history' && cardio.startedAt !== undefined))
    )
      return invalid();
    const loadDefault = readLoadSetup(exercise.loadDefault);
    if (
      exercise.loadDefault !== undefined &&
      (!loadDefault || !compatibleEquipment(libraryId, loadDefault))
    )
      return invalid();
    return {
      ...(loadDefault ? { loadDefault: preferenceOnly(loadDefault) } : {}),
      id: exercise.id,
      ...(cardio === undefined ? {} : { cardio: { ...cardio } }),
      libraryId,
      ...(intent ? { plannedSlot: structuredSlot(intent) } : {}),
      name: exercise.name,
      muscle: exercise.muscle,
      ...(alternativeTo === undefined ? {} : { alternativeTo }),
      ...(originalPrescription === undefined
        ? {}
        : {
            originalPrescription: JSON.parse(
              JSON.stringify(originalPrescription),
            ),
          }),
      ...(exercise.exerciseGroup === undefined
        ? {}
        : { exerciseGroup: { ...exercise.exerciseGroup } }),
      ...(exercise.target === undefined
        ? {}
        : { target: JSON.parse(JSON.stringify(exercise.target)) }),
      ...(exercise.plannedWarmupRestSeconds === undefined
        ? {}
        : { plannedWarmupRestSeconds: exercise.plannedWarmupRestSeconds }),
      ...(exercise.plannedRestSeconds === undefined
        ? {}
        : { plannedRestSeconds: exercise.plannedRestSeconds }),
      ...(exercise.restOverrideSeconds === undefined
        ? {}
        : { restOverrideSeconds: exercise.restOverrideSeconds }),
      sets: exercise.sets.map((set) => {
        if (
          !object(set) ||
          !string(set.id) ||
          !string(set.weight) ||
          !string(set.reps) ||
          (set.otherSideReps !== undefined && !string(set.otherSideReps)) ||
          !optionalNumber(set.completedAt) ||
          (set.plannedRestAfterSeconds !== undefined &&
            (!validRestSeconds(set.plannedRestAfterSeconds) ||
              set.completedAt === undefined)) ||
          (set.observedRestAfterMs !== undefined &&
            (set.plannedRestAfterSeconds === undefined ||
              !Number.isSafeInteger(set.observedRestAfterMs) ||
              !optionalNumber(set.observedRestAfterMs))) ||
          (set.type !== undefined && !isSetType(set.type)) ||
          (set.entered !== undefined && set.entered !== true) ||
          (set.plannedWeight !== undefined && set.plannedWeight !== true) ||
          (set.plannedReps !== undefined && set.plannedReps !== true) ||
          (legacy
            ? set.done !== undefined && typeof set.done !== 'boolean'
            : set.done !== undefined)
        )
          return invalid();
        const loadSetup = readLoadSetup(set.loadSetup);
        if (
          set.loadSetup !== undefined &&
          (!loadSetup ||
            set.otherSideReps !== undefined ||
            !compatibleEquipment(libraryId, loadSetup) ||
            !loadValid({ weight: set.weight, loadSetup }))
        )
          return invalid();
        const extension = readSetExtensions(
          set,
          catalogExercise,
          Boolean(cardio),
        );
        if (!extension) return invalid();
        const csvLoadOrigin =
          kind === 'history' && libraryId && set.csvLoadOrigin
            ? readCsvLoadOrigin(
                set.csvLoadOrigin,
                libraryId,
                set.weight,
                loadSetup,
              )
            : undefined;
        const repeatUndo =
          kind === 'active' &&
          !legacy &&
          !cardio &&
          set.entered === true &&
          set.completedAt === undefined &&
          !extension.dropSegments &&
          !extension.performedToFailure
            ? readSetRepeatUndo(set.repeatUndo, set.otherSideReps !== undefined)
            : undefined;
        return {
          id: set.id,
          ...extension,
          ...(loadSetup ? { loadSetup } : {}),
          ...(csvLoadOrigin ? { csvLoadOrigin } : {}),
          ...(set.plannedRestAfterSeconds === undefined
            ? {}
            : { plannedRestAfterSeconds: set.plannedRestAfterSeconds }),
          ...(set.observedRestAfterMs === undefined
            ? {}
            : { observedRestAfterMs: set.observedRestAfterMs }),
          weight: legacy ? set.weight.replace(',', '.') : set.weight,
          reps: set.reps,
          ...(set.type === undefined ? {} : { type: set.type }),
          ...(set.otherSideReps === undefined
            ? {}
            : { otherSideReps: set.otherSideReps as string }),
          ...(set.entered === true ? { entered: true as const } : {}),
          ...(repeatUndo ? { repeatUndo } : {}),
          ...(set.plannedWeight === true
            ? { plannedWeight: true as const }
            : {}),
          ...(set.plannedReps === true ? { plannedReps: true as const } : {}),
          completedAt:
            (set.completedAt as number | undefined) ??
            (legacy && set.done === true
              ? (finishedAt ?? startedAt)
              : undefined),
        };
      }),
    };
  });
  if (!validGroupSequence(exercises)) return invalid();
  const supersets = value.supersets;
  if (
    supersets !== undefined &&
    (kind !== 'active' || !validWorkoutSupersets(supersets, exercises))
  )
    return invalid();
  if (
    !legacy &&
    (!Number.isInteger(value.currentExerciseIndex) ||
      !number(value.currentExerciseIndex) ||
      (exercises.length === 0
        ? value.currentExerciseIndex !== 0
        : value.currentExerciseIndex >= exercises.length) ||
      !Number.isInteger(value.restDurationSeconds) ||
      !number(value.restDurationSeconds) ||
      value.restDurationSeconds === 0 ||
      !string(value.templateId))
  )
    return invalid();
  const index = Number.isInteger(value.currentExerciseIndex)
    ? Number(value.currentExerciseIndex)
    : 0;
  const slot = value.programSlot as ProgramSlotContext | undefined;
  return {
    id: value.id,
    ...(pending?.length ? { pendingSlots: pending.map(structuredSlot) } : {}),
    ...(inventory ? { slotInventory: inventory.slice() } : {}),
    ...(gym === undefined ? {} : { gym }),
    ...(deload === undefined ? {} : { deload }),
    ...(slot && {
      programSlot: {
        ...slot,
        ...(slot.phase && { phase: { ...slot.phase } }),
      },
    }),
    ...coverFields(value.coverId),
    name: value.name,
    templateId: string(value.templateId) ? value.templateId : 'legacy',
    startedAt,
    ...(startTimeContext ? { startTimeContext } : {}),
    finishedAt,
    ...(finishTimeContext ? { finishTimeContext } : {}),
    ...(effort === undefined ? {} : { effort }),
    currentExerciseIndex: Math.max(0, Math.min(index, exercises.length - 1)),
    restDurationSeconds: number(value.restDurationSeconds)
      ? value.restDurationSeconds
      : DEFAULT_REST_SECONDS,
    ...(value.baseRestSeconds === undefined
      ? {}
      : { baseRestSeconds: value.baseRestSeconds }),
    restEndsAt: value.restEndsAt as number | undefined,
    ...(kind === 'active' &&
    value.restEndsAt !== undefined &&
    tracking !== undefined &&
    exercises.some(({ sets }) =>
      sets.some(
        (set) =>
          set.id === tracking && set.plannedRestAfterSeconds !== undefined,
      ),
    )
      ? { restTrackingSetId: tracking }
      : {}),
    ...(supersets === undefined
      ? {}
      : {
          supersets: supersets.map(
            ({ exerciseIds, memberRestSeconds, roundRestSeconds }) => ({
              exerciseIds,
              memberRestSeconds,
              roundRestSeconds,
            }),
          ),
        }),
    ...(typeRest === undefined
      ? {}
      : {
          setTypeRestSeconds: {
            ...typeRest,
          } as WorkoutSession['setTypeRestSeconds'],
        }),
    ...(value.restOverrideSeconds === undefined
      ? {}
      : { restOverrideSeconds: value.restOverrideSeconds as number }),
    exercises,
  };
}

export const readActiveWorkout = (value: unknown): WorkoutSession =>
  session(value, 'active');

// Shared strict Core reader for completed-history adapters; no storage access.
export const readCompletedWorkout = (value: unknown): WorkoutSession =>
  session(value, 'history');

export const emptyWorkoutState = (): WorkoutState => ({
  schemaVersion: 1,
  activeWorkout: null,
  history: [],
  templates: defaultTemplates,
});

function normalize(value: unknown, legacy = false): WorkoutState {
  if (
    !object(value) ||
    (value.schemaVersion !== 1 && value.schemaVersion !== 2) ||
    (value.programInstallations !== undefined &&
      (!Array.isArray(value.programInstallations) ||
        !value.programInstallations.every(string))) ||
    !Array.isArray(value.history) ||
    !Array.isArray(value.templates)
  )
    return invalid();
  const deloadWeeks = value.deloadWeeks;
  const programExerciseOrders = value.programExerciseOrders;
  if (
    programExerciseOrders !== undefined &&
    (!Array.isArray(programExerciseOrders) ||
      !programExerciseOrders.every(isProgramExerciseOrder) ||
      new Set(programExerciseOrders.map(programOrderKey)).size !==
        programExerciseOrders.length)
  )
    return invalid();
  if (
    deloadWeeks !== undefined &&
    (!Array.isArray(deloadWeeks) ||
      !deloadWeeks.every(isDeloadWeek) ||
      new Set(
        deloadWeeks.map(({ assignmentId, weekIndex }) =>
          JSON.stringify([assignmentId, weekIndex]),
        ),
      ).size !== deloadWeeks.length)
  )
    return invalid();
  const gyms = value.gyms;
  if (gyms !== undefined && !isGymProfiles(gyms)) return invalid();
  const csvImportBatch = value.csvImportBatch;
  const csvUndoneWorkouts = value.csvUndoneWorkouts;
  if (
    csvImportBatch !== undefined &&
    (!object(csvImportBatch) ||
      typeof csvImportBatch.id !== 'string' ||
      !csvImportBatch.id ||
      !Array.isArray(csvImportBatch.workoutIds) ||
      !csvImportBatch.workoutIds.length ||
      !csvImportBatch.workoutIds.every(
        (id) => typeof id === 'string' && csvSourceWorkoutId(id),
      ) ||
      new Set(csvImportBatch.workoutIds).size !==
        csvImportBatch.workoutIds.length ||
      (csvImportBatch.localHashes !== undefined &&
        (!Array.isArray(csvImportBatch.localHashes) ||
          csvImportBatch.localHashes.length !==
            csvImportBatch.workoutIds.length ||
          !csvImportBatch.localHashes.every(
            (hash) => typeof hash === 'string' && /^[a-f0-9]{64}$/.test(hash),
          ))))
  )
    return invalid();
  if (
    csvUndoneWorkouts !== undefined &&
    (!Array.isArray(csvUndoneWorkouts) ||
      !csvUndoneWorkouts.every(
        (entry) =>
          object(entry) &&
          typeof entry.id === 'string' &&
          csvSourceWorkoutId(entry.id) &&
          typeof entry.hash === 'string' &&
          /^[a-f0-9]{64}$/.test(entry.hash) &&
          (entry.importVerified === undefined || entry.importVerified === true),
      ) ||
      new Set(csvUndoneWorkouts.map((entry) => entry.id)).size !==
        csvUndoneWorkouts.length)
  )
    return invalid();
  const history = value.history.map((item) => session(item, 'history', legacy));
  const active =
    value.activeWorkout === null
      ? null
      : session(value.activeWorkout, 'active', legacy);
  const historyIds = new Set(history.map((item) => item.id));
  const exerciseRest = value.exerciseRestSeconds;
  if (
    exerciseRest !== undefined &&
    (!object(exerciseRest) ||
      Array.isArray(exerciseRest) ||
      Object.entries(exerciseRest).some(
        ([id, seconds]) => !id || id.length > 160 || !validRestSeconds(seconds),
      ))
  )
    return invalid();
  if (historyIds.size !== history.length) return invalid();
  if (!legacy && active && historyIds.has(active.id)) return invalid();
  // A duplicated active/history session can only be recovered while importing
  // the pre-v1 multi-key format, where an interrupted finish was non-atomic.
  const state: WorkoutState = {
    schemaVersion: value.schemaVersion,
    ...(csvImportBatch === undefined
      ? {}
      : {
          csvImportBatch: {
            id: csvImportBatch.id as string,
            workoutIds: [...(csvImportBatch.workoutIds as string[])],
            ...(csvImportBatch.localHashes === undefined
              ? {}
              : { localHashes: [...(csvImportBatch.localHashes as string[])] }),
          },
        }),
    ...(csvUndoneWorkouts === undefined
      ? {}
      : {
          csvUndoneWorkouts: csvUndoneWorkouts.map(
            ({ id, hash, importVerified }) => ({
              id,
              hash,
              ...(importVerified === true ? { importVerified: true } : {}),
            }),
          ),
        }),
    ...(gyms === undefined ? {} : { gyms }),
    ...(deloadWeeks === undefined ? {} : { deloadWeeks }),
    ...(programExerciseOrders === undefined ? {} : { programExerciseOrders }),
    ...(value.programInstallations === undefined
      ? {}
      : {
          programInstallations: [...(value.programInstallations as string[])],
        }),
    history,
    ...(exerciseRest === undefined
      ? {}
      : {
          exerciseRestSeconds: { ...(exerciseRest as Record<string, number>) },
        }),
    activeWorkout: active && !historyIds.has(active.id) ? active : null,
    templates: value.templates.map(template),
  };
  if (withWorkoutSetSchema(state) !== state) return invalid();
  return state;
}

export class WorkoutRepository {
  private pending: Promise<void> = Promise.resolve();
  constructor(
    private readonly storage: KeyValueStorage,
    private readonly onCommitted?: (active: WorkoutSession | null) => void,
  ) {}

  async load(options?: { requireExisting?: boolean }): Promise<WorkoutState> {
    const raw = await this.storage.getItem(STATE_KEY);
    if (raw !== null) {
      const state = normalize(parse(raw));
      this.onCommitted?.(state.activeWorkout);
      return state;
    }
    // A verified-write retry already had a current document. A missing read
    // must not initialize a new workout state over a possibly committed batch.
    if (options?.requireExisting) return invalid();
    const [history, active, templates] = await Promise.all(
      LEGACY_KEYS.map((key) => this.storage.getItem(key)),
    );
    const state = normalize(
      {
        schemaVersion: 1,
        history: history === null ? [] : parse(history),
        activeWorkout: active === null ? null : parse(active),
        templates: templates === null ? defaultTemplates : parse(templates),
      },
      true,
    );
    // One document commits history + active atomically; keep legacy keys as a backup.
    await this.save(state);
    return state;
  }

  save(state: WorkoutState): Promise<void> {
    const payload = JSON.stringify(withWorkoutSetSchema(state));
    const write = this.pending
      .catch(() => {})
      .then(async () => {
        await this.storage.setItem(STATE_KEY, payload);
        this.onCommitted?.(state.activeWorkout);
      });
    this.pending = write;
    return write;
  }

  saveVerified(
    state: WorkoutState,
  ): Promise<{ saved: boolean; data: WorkoutState | null }> {
    const payload = JSON.stringify(withWorkoutSetSchema(state));
    const write = this.pending
      .catch(() => {})
      .then(async () => {
        try {
          await this.storage.setItem(STATE_KEY, payload);
          if ((await this.storage.getItem(STATE_KEY)) !== payload)
            throw Error('Readback mismatch');
          return { saved: true, data: state };
        } catch {
          // Recovery reads remain inside the write queue; reset must drain them too.
          try {
            const raw = await this.storage.getItem(STATE_KEY);
            return { saved: false, data: raw === payload ? state : null };
          } catch {
            return { saved: false, data: null };
          }
        }
      });
    const verified = write.then((result) => {
      if (result.data) this.onCommitted?.(result.data.activeWorkout);
      return result;
    });
    this.pending = verified.then(() => {});
    return verified;
  }

  async waitForWrites(): Promise<void> {
    // A failed write is still settled; reset intentionally removes local data.
    await this.pending.catch(() => undefined);
  }
}
