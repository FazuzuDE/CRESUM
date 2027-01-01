import { isDeloadWeek, type DeloadWeek } from './training-programs/deload';
import {
  futureExerciseOrder,
  moveWorkoutStation,
  programOrderKey,
  projectProgramExerciseOrder,
  type WorkoutOrderMove,
} from './training-programs/exercise-order';
import { editGyms, type GymChange } from './gym-profiles';
import {
  createWorkoutSnapshotId,
  csvSourceWorkoutId,
} from './workout-snapshot-id';
import { sharedPlanDraft } from './workout-sharing/adapter';
import { validPlanOrigin } from './workout-sharing/import';
import type { SharedPlan } from './workout-sharing/contract';
import type { PlanOrigin } from './workout-model';
import { exerciseLibrary } from './workout-catalog';
import { canonicalExerciseId } from './exercise-library';
import { validRestSeconds } from './planned-exercise';
import { pauseCardioTimer } from './cardio-timer';
import {
  appendExerciseGroup,
  finishWorkout,
  removeWorkoutExercises,
  replaceWorkoutExercise,
  startWorkout,
} from './workout-engine';
import {
  isSessionEffort,
  ProgramSlotContext,
  WorkoutSession,
  WorkoutState,
  WorkoutTemplate,
  PlannedExercise,
} from './workout-model';
import {
  emptyWorkoutState,
  readActiveWorkout,
  readCompletedWorkout,
  WorkoutRepository,
} from './workout-repository';
import {
  personalRecordForSet,
  type PersonalRecordNotice,
} from './personal-record';
import { withWorkoutSetSchema } from './workout-set-extensions';
import { AppError, type AppErrorCode } from './app-error';
import type { CsvHistoryEntry } from './workout-csv-import';
import { csvFactSignature, csvHistoryIndex } from './workout-csv-preview';
import { encodeHistoryWorkout } from './sync/history-mapper';
import { canonicalHistoryJson } from './sync/history-ledger';
import {
  createTemplate as createTemplateInList,
  deleteTemplate as deleteTemplateFromList,
  duplicateTemplate as duplicateTemplateInList,
  TemplateDraft,
  TemplateIdFactory,
  updateTemplate as updateTemplateInList,
} from './workout-templates';

async function csvUndoHash(value: unknown): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- Load native crypto only for CSV import and undo.
  const crypto = require('expo-crypto') as typeof import('expo-crypto');
  return (
    await crypto.digestStringAsync(
      crypto.CryptoDigestAlgorithm.SHA256,
      canonicalHistoryJson(value),
    )
  ).toLowerCase();
}

export type TemplateMutationResult =
  | { ok: true; template?: WorkoutTemplate }
  | { ok: false; error: string; code?: 'template_missing' };

export type SetWriteMarker = { id: string; index: number; exerciseId?: string };

export class WorkoutStore {
  private recordSessionId?: string;
  private reportedSets = new Set<string>();
  private pendingSetData: WorkoutState | null = null;
  private csvReloadRequired = false;
  private listeners = new Set<() => void>();
  private revision = 0;
  private finishValidationError = '';
  private finishValidationProblem: unknown = null;
  private errorProblems: readonly unknown[] = [];
  getErrorProblems = () => this.errorProblems;
  private snapshot = {
    data: emptyWorkoutState(),
    ready: false,
    busy: false,
    error: '',
    pendingSet: null as SetWriteMarker | null,
    personalRecord: null as PersonalRecordNotice | null,
  };
  constructor(private readonly repository: WorkoutRepository) {}
  getSnapshot = () => this.snapshot;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private publish(
    update: Partial<typeof this.snapshot>,
    problems: AppErrorCode | readonly unknown[] = [],
  ) {
    if ('error' in update)
      this.errorProblems = update.error
        ? typeof problems === 'string'
          ? [new AppError(problems, update.error)]
          : [...problems]
        : [];
    this.snapshot = { ...this.snapshot, ...update };
    this.listeners.forEach((listener) => listener());
  }
  async load() {
    if (this.snapshot.busy) return;
    this.finishValidationError = '';
    this.finishValidationProblem = null;
    this.pendingSetData = null;
    this.publish({
      busy: true,
      error: '',
      pendingSet: null,
      personalRecord: null,
    });
    try {
      const data = await this.repository.load({
        requireExisting: this.csvReloadRequired,
      });
      this.csvReloadRequired = false;
      this.publish({ data, ready: true });
    } catch {
      this.reportLoadFailure();
    } finally {
      this.publish({ busy: false });
    }
  }
  private reportLoadFailure() {
    this.publish(
      {
        ...(this.csvReloadRequired ? { ready: false } : {}),
        error:
          'Could not load saved workouts. Your saved data has been kept. Retry to continue.',
      },
      'workout_load_failed',
    );
  }
  private persist(next: WorkoutState) {
    const data = withWorkoutSetSchema(next);
    const revision = ++this.revision;
    this.publish({ data });
    return this.repository.save(data).then(
      () => {
        if (revision === this.revision)
          this.publish(
            { error: this.finishValidationError },
            this.finishValidationProblem === null
              ? []
              : [this.finishValidationProblem],
          );
      },
      () => {
        if (revision === this.revision)
          this.publish(
            {
              error: [
                'Changes are not saved yet. Keep the app open and retry.',
                this.finishValidationError,
              ]
                .filter(Boolean)
                .join(' '),
            },
            [
              new AppError(
                'workout_unsaved',
                'Changes are not saved yet. Keep the app open and retry.',
              ),
              ...(this.finishValidationProblem === null
                ? []
                : [this.finishValidationProblem]),
            ],
          );
      },
    );
  }
  private nextWorkout(
    transform: (session: WorkoutSession) => WorkoutSession,
  ): WorkoutState | undefined {
    const { data, ready, busy } = this.snapshot;
    if (!ready || busy || !data.activeWorkout || this.pendingSetData) return;
    const previous = data.activeWorkout;
    const next = transform(previous);
    if (next === previous) return;
    const current = previous.exercises[previous.currentExerciseIndex];
    const exercises =
      current?.cardio?.startedAt !== undefined &&
      next.exercises[next.currentExerciseIndex]?.id !== current.id
        ? next.exercises.map((exercise) =>
            exercise.id === current.id && exercise.cardio
              ? {
                  ...exercise,
                  cardio: pauseCardioTimer(exercise.cardio, Date.now()),
                }
              : exercise,
          )
        : next.exercises;
    return { ...data, activeWorkout: { ...next, exercises } };
  }

  updateWorkout(transform: (session: WorkoutSession) => WorkoutSession) {
    const next = this.nextWorkout(transform);
    if (next) void this.persist(next);
  }

  async saveExerciseOrder(
    move: WorkoutOrderMove,
    futureTemplate?: WorkoutTemplate,
  ) {
    const { data, ready, busy } = this.snapshot;
    const session = data.activeWorkout;
    if (!ready || busy || this.pendingSetData || !session) return false;
    const activeWorkout = moveWorkoutStation(session, move);
    if (activeWorkout === session) return false;
    let programExerciseOrders = data.programExerciseOrders;
    if (futureTemplate) {
      const order = futureExerciseOrder(session, activeWorkout, futureTemplate);
      if (!order) return false;
      programExerciseOrders = [
        ...(programExerciseOrders ?? []).filter(
          (entry) => programOrderKey(entry) !== programOrderKey(order),
        ),
        order,
      ];
    }
    const next = {
      ...data,
      activeWorkout,
      ...(programExerciseOrders ? { programExerciseOrders } : {}),
    };
    ++this.revision;
    this.publish({ busy: true });
    try {
      const result = await this.repository.saveVerified(next);
      if (!result.data) return false;
      this.publish({ data: result.data, error: '' });
      return true;
    } finally {
      this.publish({ busy: false });
    }
  }

  async saveExerciseRest(
    sessionId: string,
    exerciseId: string,
    seconds: number | undefined,
  ): Promise<boolean> {
    const { data, ready, busy } = this.snapshot;
    const session = data.activeWorkout;
    if (!ready || busy || this.pendingSetData || session?.id !== sessionId)
      return false;
    const exercise = session.exercises.find((item) => item.id === exerciseId);
    const id = exercise && canonicalExerciseId(exercise.libraryId);
    if (
      !id ||
      !exercise ||
      exercise.cardio ||
      (seconds !== undefined && !validRestSeconds(seconds))
    )
      return false;

    const exerciseRestSeconds = { ...data.exerciseRestSeconds };
    if (seconds === undefined) delete exerciseRestSeconds[id];
    else exerciseRestSeconds[id] = seconds;
    const next = { ...data, exerciseRestSeconds };
    this.publish({ busy: true });
    try {
      const result = await this.repository.saveVerified(next);
      if (!result.data) return false;
      this.publish({ data: result.data });
      return true;
    } finally {
      this.publish({ busy: false });
    }
  }

  async recordSet(
    transform: (session: WorkoutSession) => WorkoutSession,
    marker: SetWriteMarker,
  ): Promise<boolean> {
    const next = this.nextWorkout(transform);
    return next ? this.writeSet(next, marker) : false;
  }

  private async writeSet(next: WorkoutState, marker: SetWriteMarker) {
    const data = withWorkoutSetSchema(next);
    const previous = this.snapshot.data.activeWorkout;
    const active = data.activeWorkout;
    const target = marker.exerciseId
      ? { exerciseId: marker.exerciseId, setId: marker.id }
      : undefined;
    if (this.recordSessionId !== active?.id) {
      this.recordSessionId = active?.id;
      this.reportedSets.clear();
    }
    const key = target && JSON.stringify([target.exerciseId, target.setId]);
    const record =
      key && target && active && previous && !this.reportedSets.has(key)
        ? personalRecordForSet(previous, active, data.history, target)
        : undefined;
    ++this.revision;
    this.pendingSetData = data;
    // Keep the previous progress visible until the queued write succeeds.
    this.publish({ busy: true });
    try {
      await this.repository.save(data);
      this.pendingSetData = null;
      this.finishValidationError = '';
      this.finishValidationProblem = null;
      if (key && record) this.reportedSets.add(key);
      const currentNotice = this.snapshot.personalRecord;
      const undo =
        currentNotice?.sessionId === active?.id &&
        currentNotice?.exerciseId === target?.exerciseId &&
        currentNotice?.setId === target?.setId &&
        !record;
      this.publish({
        data,
        pendingSet: null,
        error: '',
        personalRecord: record
          ? { ...record, expiresAt: Date.now() + 6000 }
          : undo
            ? null
            : currentNotice,
      });
      return true;
    } catch {
      this.publish(
        {
          pendingSet: marker,
          error: 'Changes are not saved yet. Keep the app open and retry.',
        },
        'workout_unsaved',
      );
      return false;
    } finally {
      this.publish({ busy: false });
    }
  }

  cancelSetWrite() {
    const { busy, pendingSet, data } = this.snapshot;
    if (busy || !pendingSet) return;
    this.pendingSetData = null;
    this.publish({ pendingSet: null, error: '' });
    // The set stays in its original state, including any entered values.
    void this.persist(data);
  }
  async removeExercises(
    expectedSessionId: string,
    ids: readonly string[],
    save: boolean,
  ) {
    const { data, ready, busy } = this.snapshot;
    if (
      !ready ||
      busy ||
      this.pendingSetData ||
      data.activeWorkout?.id !== expectedSessionId
    )
      return false;
    const session = data.activeWorkout;
    ++this.revision;
    this.publish({ busy: true, error: '' });
    try {
      const { active, recorded } = removeWorkoutExercises(
        session,
        ids,
        save,
        save ? createWorkoutSnapshotId() : '',
      );
      if (active === session) return true;
      const next = {
        ...data,
        activeWorkout: active,
        history: recorded ? [recorded, ...data.history] : data.history,
      };
      await this.repository.waitForWrites();
      const result = await this.repository.saveVerified(next);
      if (!result.saved && result.data !== next)
        throw new Error('Exercise removal write failed.');
      this.publish({ data: next });
      return true;
    } catch (problem) {
      this.publish(
        { error: 'Could not remove the exercise. The workout is still open.' },
        problem instanceof AppError ? [problem] : 'workout_save_failed',
      );
      return false;
    } finally {
      this.publish({ busy: false });
    }
  }
  async replaceExercise(
    sessionId: string,
    exerciseId: string,
    candidateId: string,
    choice: Parameters<typeof replaceWorkoutExercise>[3],
  ): Promise<boolean> {
    const { data, ready, busy } = this.snapshot;
    if (
      !ready ||
      busy ||
      this.pendingSetData ||
      data.activeWorkout?.id !== sessionId
    )
      return false;
    ++this.revision;
    this.publish({ busy: true, error: '' });
    try {
      const result = replaceWorkoutExercise(
        data.activeWorkout,
        exerciseId,
        candidateId,
        choice,
        choice === 'save' ? createWorkoutSnapshotId() : '',
        createWorkoutSnapshotId,
      );
      if (!result) return false;
      const next = {
        ...data,
        activeWorkout: result.active,
        history: result.recorded
          ? [result.recorded, ...data.history]
          : data.history,
      };
      await this.repository.waitForWrites();
      const write = await this.repository.saveVerified(next);
      if (!write.saved && write.data !== next)
        throw new Error('Exercise replacement write failed.');
      this.publish({ data: next });
      return true;
    } catch (problem) {
      this.publish(
        { error: 'Could not replace the exercise. The workout is still open.' },
        problem instanceof AppError ? [problem] : 'workout_save_failed',
      );
      return false;
    } finally {
      this.publish({ busy: false });
    }
  }

  async appendEquipmentGroup(
    entries: readonly PlannedExercise[],
    expectedSessionId: string,
  ): Promise<boolean> {
    const { data, ready, busy } = this.snapshot;
    if (
      !ready ||
      busy ||
      this.pendingSetData ||
      !data.activeWorkout ||
      data.activeWorkout.id !== expectedSessionId
    )
      return false;
    this.publish({ busy: true, error: '' });
    try {
      await this.repository.waitForWrites();
      const next = {
        ...data,
        activeWorkout: appendExerciseGroup(
          data.activeWorkout,
          entries,
          exerciseLibrary,
          createWorkoutSnapshotId,
        ),
      };
      const result = await this.repository.saveVerified(next);
      // A write that threw after committing is safe to accept only after exact readback.
      if (!result.saved && result.data !== next)
        throw Error('Exercise group write failed.');
      this.publish({ data: next, error: '' });
      return true;
    } catch {
      this.publish(
        {
          error: 'Could not save the exercise group. Keep the draft and retry.',
        },
        'workout_save_failed',
      );
      return false;
    } finally {
      this.publish({ busy: false });
    }
  }
  start(
    template: WorkoutTemplate,
    programSlot?: ProgramSlotContext,
    deload?: DeloadWeek,
  ) {
    this.startSession(template, false, programSlot, deload);
  }
  startEmpty(name: string) {
    this.startSession({ id: 'ad-hoc', name, exerciseIds: [] }, true);
  }
  startPrepared(draft: WorkoutSession) {
    return this.startSession(
      { id: 'ad-hoc', name: draft.name, exerciseIds: [] },
      false,
      undefined,
      undefined,
      draft,
    );
  }
  private startSession(
    template: WorkoutTemplate,
    allowEmpty: boolean,
    programSlot?: ProgramSlotContext,
    deload?: DeloadWeek,
    prepared?: WorkoutSession,
  ) {
    const { data, ready, busy } = this.snapshot;
    if (!ready || busy) return;
    if (data.activeWorkout)
      throw new Error('Resume your active workout before starting another.');
    if (
      programSlot &&
      template.exerciseIds.some(
        (id) => !exerciseLibrary.some((e) => e.id === id),
      )
    )
      throw Error('Required program exercises are unavailable.');
    const activeWorkout = startWorkout(
      programSlot
        ? projectProgramExerciseOrder(
            template,
            programSlot,
            data.programExerciseOrders,
          )
        : template,
      exerciseLibrary,
      Date.now(),
      createWorkoutSnapshotId,
      programSlot,
    );
    if (prepared) {
      // Reuse only the prescription. Session identity, timing, gym and position
      // belong to the actual start, even after a long editing session.
      const plan = readActiveWorkout({
        ...activeWorkout,
        exercises: prepared.exercises,
        supersets: prepared.supersets,
        setTypeRestSeconds: prepared.setTypeRestSeconds,
      });
      if (
        prepared.finishedAt !== undefined ||
        plan.exercises.some(
          // readActiveWorkout already checks timer identity and empty sets.
          // Only a fresh, paused timer is a prescription.
          (e) =>
            e.cardio
              ? e.cardio.startedAt !== undefined || e.cardio.elapsedMs !== 0
              : !e.sets.length ||
                e.sets.some((set) => set.completedAt !== undefined),
        )
      )
        throw new AppError(
          'invalid_set_values',
          'Invalid planned exercise rows.',
        );
      for (const exercise of plan.exercises) {
        for (const set of exercise.sets) {
          delete set.entered;
          delete set.repeatUndo;
          if (set.weight.trim()) set.plannedWeight = true;
          if (set.reps.trim()) set.plannedReps = true;
          set.type ??= 'working';
        }
      }
      activeWorkout.exercises = plan.exercises;
      if (plan.supersets) activeWorkout.supersets = plan.supersets;
      if (plan.setTypeRestSeconds)
        activeWorkout.setTypeRestSeconds = plan.setTypeRestSeconds;
    }
    if (
      !allowEmpty &&
      !activeWorkout.exercises.length &&
      !activeWorkout.pendingSlots?.length
    )
      throw new Error('This template has no available exercises.');
    const gymId =
      template.gymId === undefined ? data.gyms?.selectedId : template.gymId;
    const gym = data.gyms?.profiles.find(({ id }) => id === gymId);
    this.persist({
      ...data,
      activeWorkout: {
        ...activeWorkout,
        ...(gym ? { gym } : {}),
        ...(deload ? { deload } : {}),
      },
    });
    return activeWorkout.id;
  }

  async changeDeloadWeek(week: DeloadWeek) {
    const { data, ready, busy } = this.snapshot;
    if (
      !ready ||
      busy ||
      this.pendingSetData ||
      (week.sessions.length > 0 && !isDeloadWeek(week))
    )
      return false;
    const deloadWeeks = (data.deloadWeeks ?? []).filter(
      ({ assignmentId, weekIndex }) =>
        assignmentId !== week.assignmentId || weekIndex !== week.weekIndex,
    );
    if (week.sessions.length) deloadWeeks.push(week);

    ++this.revision;
    this.publish({ busy: true });
    try {
      const result = await this.repository.saveVerified({
        ...data,
        deloadWeeks,
      });
      if (!result.data) return false;
      this.publish({ data: result.data });
      return true;
    } finally {
      this.publish({ busy: false });
    }
  }

  async changeGyms(change: GymChange) {
    const { data, ready, busy } = this.snapshot;
    if (!ready || busy || this.pendingSetData) return false;
    const gyms = editGyms(
      data.gyms ?? { profiles: [] },
      change,
      createWorkoutSnapshotId,
    );
    if (!gyms) return false;
    ++this.revision;
    this.publish({ busy: true });
    try {
      const result = await this.repository.saveVerified({ ...data, gyms });
      if (!result.data) return false;
      this.publish({ data: result.data });
      return true;
    } finally {
      this.publish({ busy: false });
    }
  }

  async setSessionEffort(workoutId: string, effort: number | undefined) {
    const { data, ready, busy } = this.snapshot;
    if (
      !ready ||
      busy ||
      this.pendingSetData ||
      (effort !== undefined && !isSessionEffort(effort))
    )
      return false;
    const completed = data.history.find(({ id }) => workoutId === id);
    if (!completed || completed.finishedAt === undefined) return false;
    if (completed.effort === effort) return true;

    const corrected = { ...completed };
    if (effort === undefined) delete corrected.effort;
    else corrected.effort = effort;

    this.publish({ busy: true });
    try {
      await this.repository.waitForWrites();
      if (this.snapshot.error) return false;
      ++this.revision;
      const result = await this.repository.saveVerified({
        ...data,
        history: data.history.map((workout) =>
          workout === completed ? corrected : workout,
        ),
      });
      if (!result.data) return false;
      this.publish({ data: result.data });
      return true;
    } finally {
      this.publish({ busy: false });
    }
  }

  private async commitTemplates(
    change: (templates: readonly WorkoutTemplate[]) => {
      templates: WorkoutTemplate[];
      template?: WorkoutTemplate;
    },
  ): Promise<TemplateMutationResult> {
    const { data, ready, busy } = this.snapshot;
    if (!ready) return { ok: false, error: 'Templates are not ready yet.' };
    if (busy)
      return {
        ok: false,
        error: 'Template changes are already being saved. Try again shortly.',
      };

    let changeResult: ReturnType<typeof change>;
    try {
      changeResult = change(data.templates);
    } catch (problem) {
      return { ok: false, error: (problem as Error).message };
    }

    const next = { ...data, templates: changeResult.templates };
    ++this.revision;
    this.publish({ busy: true, error: '' });
    try {
      await this.repository.save(next);
      this.publish({ data: next, error: '' });
      return { ok: true, template: changeResult.template };
    } catch {
      const error = 'Template changes could not be saved. Try again.';
      this.publish({ error }, 'template_save_failed');
      return { ok: false, error };
    } finally {
      this.publish({ busy: false });
    }
  }
  async installProgramTemplates(
    acceptanceId: string,
    templates: WorkoutTemplate[],
  ): Promise<{ ok: true } | { ok: false; error: string; conflict?: boolean }> {
    const { data, ready, busy } = this.snapshot;
    if (!ready || busy)
      return { ok: false, error: 'Workouts are not ready. Try again shortly.' };
    const existing = templates.map((t) =>
      data.templates.filter((saved) => saved.id === t.id),
    );
    const installed = data.programInstallations?.includes(acceptanceId);
    if (installed) {
      return existing.every(
        (matches, i) =>
          matches.length === 1 &&
          JSON.stringify(matches[0]) === JSON.stringify(templates[i]),
      )
        ? { ok: true }
        : {
            ok: false,
            conflict: true,
            error:
              'A generated workout was edited or deleted. Keep your changes and review the pending program.',
          };
    }
    if (existing.some((matches) => matches.length))
      return {
        ok: false,
        conflict: true,
        error: 'Program template IDs already exist. No workouts were replaced.',
      };
    const next = {
      ...data,
      templates: [
        ...data.templates,
        ...(JSON.parse(JSON.stringify(templates)) as WorkoutTemplate[]),
      ],
      programInstallations: [
        ...(data.programInstallations ?? []),
        acceptanceId,
      ],
    };
    ++this.revision;
    this.publish({ busy: true, error: '' });
    try {
      await this.repository.save(next);
      this.publish({ data: next });
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Program workouts could not be saved. Retry the same proposal.',
      };
    } finally {
      this.publish({ busy: false });
    }
  }
  async importSharedPlan(
    plan: SharedPlan,
    origin: PlanOrigin,
    options?: { duplicate?: boolean },
  ): Promise<{ template: WorkoutTemplate; created: boolean }> {
    if (!validPlanOrigin(origin))
      throw new Error('Invalid shared plan origin.');
    const draft = sharedPlanDraft(plan);
    let created = false;
    const result = await this.commitTemplates((templates) => {
      const existing = options?.duplicate
        ? undefined
        : templates.find(
            (t) =>
              t.origin?.publicationId === origin.publicationId &&
              t.origin.version === origin.version,
          );
      if (existing) return { templates: [...templates], template: existing };
      const added = createTemplateInList(
        templates,
        draft,
        createWorkoutSnapshotId,
      );
      const template = { ...added.template, origin: { ...origin } };
      created = true;
      return { templates: [...templates, template], template };
    });
    if (!result.ok || !result.template)
      throw new Error(result.ok ? 'Shared plan missing.' : result.error);
    return { template: result.template, created };
  }
  createTemplate(
    draft: TemplateDraft,
    idFactory?: TemplateIdFactory,
  ): Promise<TemplateMutationResult> {
    return this.commitTemplates((templates) =>
      createTemplateInList(templates, draft, idFactory),
    );
  }
  duplicateTemplate(
    templateId: string,
    idFactory?: TemplateIdFactory,
  ): Promise<TemplateMutationResult> {
    return this.commitTemplates((templates) =>
      duplicateTemplateInList(templates, templateId, idFactory),
    );
  }
  updateTemplate(
    templateId: string,
    draft: TemplateDraft,
  ): Promise<TemplateMutationResult> {
    return this.commitTemplates((templates) => ({
      templates: updateTemplateInList(templates, templateId, draft),
    }));
  }
  deleteTemplate(templateId: string): Promise<TemplateMutationResult> {
    return this.commitTemplates((templates) => ({
      templates: deleteTemplateFromList(templates, templateId),
    }));
  }
  async retry() {
    if (!this.snapshot.ready) return this.load();
    if (this.snapshot.busy) return;
    const { pendingSet, data } = this.snapshot;
    if (pendingSet && this.pendingSetData)
      return this.writeSet(
        { ...data, activeWorkout: this.pendingSetData.activeWorkout },
        pendingSet,
      );
    return this.persist(data);
  }
  waitForPendingWrites(): Promise<void> {
    return this.repository.waitForWrites();
  }
  private async saveCsvChange(next: WorkoutState) {
    const saved = await this.repository.saveVerified(next);
    if (!saved.data) {
      // The write may have landed. Block edits and make Retry read the durable
      // state before any operation can persist the pre-transfer snapshot.
      this.csvReloadRequired = true;
      this.reportLoadFailure();
    }
    return saved;
  }
  async appendCsvHistory(entries: readonly CsvHistoryEntry[]) {
    const { data, ready, busy, error } = this.snapshot;
    if (!ready || busy || error || this.pendingSetData)
      throw new AppError(
        'backup_busy',
        'Workout storage is not ready for import.',
      );

    // Recheck the live snapshot after confirmation and asynchronous ID creation.
    const index = csvHistoryIndex(data.history);
    const existingIndex = entries.some(
      ({ originalId }) => originalId === undefined,
    )
      ? csvHistoryIndex(data.history, true)
      : undefined;
    if (existingIndex) {
      for (const { workout, originalId } of entries) {
        if (existingIndex.hasId(workout.id))
          existingIndex.reserveId(workout.id);
        if (originalId !== undefined && existingIndex.hasId(originalId))
          existingIndex.reserveId(originalId);
      }
    }
    const aliases = new Set(
      entries.flatMap(({ legacyAlias, groupedAlias }) => [
        ...(legacyAlias ? [legacyAlias.id] : []),
        ...(groupedAlias ? [groupedAlias] : []),
      ]),
    );
    const separatelyReviewedIds = new Set<string>();
    const legacyReviewedIds = new Set<string>();
    const groupedDuplicateIds = new Set<string>();
    if (aliases.size) {
      const bySource = new Map<string, WorkoutSession[]>();
      for (const session of data.history) {
        const id = csvSourceWorkoutId(session.id) ?? session.id;
        if (!aliases.has(id)) continue;
        const matches = bySource.get(id) ?? [];
        matches.push(session);
        bySource.set(id, matches);
      }
      // A file-local group number is a candidate, not an immutable provider
      // identity. A prior full-file group may appear after a singleton
      // review, or its facts may have changed before confirmation.
      for (const { workout, groupedAlias } of entries) {
        if (!groupedAlias) continue;
        const candidates = bySource.get(groupedAlias);
        if (!candidates?.length) continue;
        const fact = csvFactSignature(workout);
        if (
          candidates.length !== 1 ||
          fact === undefined ||
          csvFactSignature(candidates[0]) !== fact
        )
          throw new AppError(
            'csv_identity_review',
            'A previously imported workout group changed. Review the matching workouts before importing.',
          );
        groupedDuplicateIds.add(workout.id);
        existingIndex?.reserveId(candidates[0].id);
      }
      for (const { workout, legacyAlias } of entries) {
        if (
          !legacyAlias ||
          existingIndex?.hasId(workout.id) ||
          groupedDuplicateIds.has(workout.id)
        )
          continue;
        const candidates = bySource.get(legacyAlias.id);
        if (!candidates?.length) {
          if (legacyAlias.matched || legacyAlias.explicitSeparate)
            throw new AppError(
              'csv_identity_review',
              'The previous imported workout changed after review.',
            );
          continue;
        }
        const existing = candidates[0];
        if (
          candidates.length !== 1 ||
          !legacyAlias.matched ||
          existing.id !== legacyAlias.matched.id ||
          JSON.stringify(readCompletedWorkout(existing)) !==
            legacyAlias.matched.snapshot
        )
          throw new AppError(
            'csv_identity_review',
            'The previous imported workout cannot be identified safely. Review the matching workouts before importing.',
          );
        existingIndex?.reserveId(existing.id);
        legacyReviewedIds.add(workout.id);
        if (legacyAlias.explicitSeparate) separatelyReviewedIds.add(workout.id);
      }
    }
    const retiredIds = new Set(
      (data.csvUndoneWorkouts ?? []).map(({ id }) => id),
    );
    const added: WorkoutSession[] = [];
    for (const { start, workout, originalId } of entries) {
      if (
        groupedDuplicateIds.has(workout.id) ||
        workout.id === data.activeWorkout?.id ||
        (originalId !== undefined &&
          (originalId === data.activeWorkout?.id || index.hasId(originalId))) ||
        (originalId === undefined
          ? index.hasId(workout.id) ||
            (!separatelyReviewedIds.has(workout.id) &&
              existingIndex?.takeMatchingFacts(workout, start))
          : index.hasId(workout.id))
      )
        continue;
      // Unknown or renumbered exact-time groups from previous imports
      // require an explicit review. Do not silently add an unreviewed
      // singleton if History changed since the user saw the preview.
      if (
        originalId === undefined &&
        !legacyReviewedIds.has(workout.id) &&
        existingIndex?.sameStartImported(workout.name, start).length
      )
        throw new AppError(
          'csv_identity_review',
          'A matching imported workout requires review.',
        );
      let id = workout.id;
      for (let generation = 1; retiredIds.has(id); generation++)
        id = workout.id + '-' + generation;
      const imported =
        id === workout.id
          ? workout
          : {
              ...workout,
              id,
              exercises: workout.exercises.map((exercise) => ({
                ...exercise,
                id: id + exercise.id.slice(workout.id.length),
                sets: exercise.sets.map((set) => ({
                  ...set,
                  id: id + set.id.slice(workout.id.length),
                })),
              })),
            };
      added.push(imported);
      index.add(imported);
    }
    const result = {
      added: added.length,
      duplicates: entries.length - added.length,
    };
    if (!added.length) return result;

    ++this.revision;
    this.publish({ busy: true });
    try {
      // Normalize just as the repository does on reload, including local-only
      // fields which are not covered by the cloud history encoding.
      const localHashes: string[] = [];
      for (let i = 0; i < added.length; i += 32) {
        localHashes.push(
          ...(await Promise.all(
            added
              .slice(i, i + 32)
              .map((w) => csvUndoHash(readCompletedWorkout(w))),
          )),
        );
      }
      if (
        this.snapshot.data !== data ||
        this.pendingSetData ||
        this.snapshot.error
      )
        throw new AppError(
          'backup_busy',
          'Workout history changed during import.',
        );
      const saved = await this.saveCsvChange(
        withWorkoutSetSchema({
          ...data,
          history: [...data.history, ...added],
          csvImportBatch: {
            id: createWorkoutSnapshotId(),
            workoutIds: added.map(({ id }) => id),
            localHashes,
          },
        }),
      );
      if (!saved.data)
        throw new AppError(
          'workout_save_failed',
          'CSV history could not be verified after saving.',
        );
      this.publish({ data: saved.data, error: '' });
      return result;
    } finally {
      this.publish({ busy: false });
    }
  }
  private csvUndoSnapshot(batchId: string, allowed: () => boolean) {
    const { data } = this.snapshot;
    const check = () => {
      const { ready, busy, error, data: latest } = this.snapshot;
      if (
        !allowed() ||
        !ready ||
        busy ||
        error ||
        this.pendingSetData ||
        latest !== data ||
        data.csvImportBatch?.id !== batchId ||
        !data.csvImportBatch.localHashes
      )
        throw new AppError(
          'backup_busy',
          'The CSV import batch has changed or workout storage is busy.',
        );
    };
    check();
    return { data, check };
  }

  private async unchangedCsvWorkouts(
    data: WorkoutState,
  ): Promise<WorkoutSession[]> {
    const receipt = data.csvImportBatch!;
    const original = new Map(
      receipt.workoutIds.map((id, i) => [id, receipt.localHashes![i]]),
    );
    const candidates = data.history.filter(
      ({ id }) => original.has(id) && csvSourceWorkoutId(id),
    );
    const unchanged: WorkoutSession[] = [];
    for (let i = 0; i < candidates.length; i += 32) {
      const matches = await Promise.all(
        candidates
          .slice(i, i + 32)
          .map(async (workout) =>
            (await csvUndoHash(readCompletedWorkout(workout))) ===
            original.get(workout.id)
              ? workout
              : null,
          ),
      );
      for (const workout of matches) if (workout) unchanged.push(workout);
    }
    return unchanged;
  }

  async prepareCsvImportUndo(batchId: string, allowed: () => boolean) {
    const { data, check } = this.csvUndoSnapshot(batchId, allowed);
    const unchanged = await this.unchangedCsvWorkouts(data);
    check();
    return unchanged.map(({ id }) => id);
  }

  async undoCsvImport(
    batchId: string,
    allowed: () => boolean,
    confirmedIds?: readonly string[],
  ) {
    const { data, check } = this.csvUndoSnapshot(batchId, allowed);
    const unchanged = await this.unchangedCsvWorkouts(data);
    const removedIds = new Set(unchanged.map(({ id }) => id));
    if (
      confirmedIds &&
      (confirmedIds.length !== removedIds.size ||
        confirmedIds.some((id) => !removedIds.has(id)))
    )
      throw new AppError(
        'backup_busy',
        'The CSV import batch has changed or workout storage is busy.',
      );
    if (!unchanged.length) {
      check();
      return 0;
    }
    const undone = new Map(
      (data.csvUndoneWorkouts ?? []).map((entry) => [entry.id, entry]),
    );
    for (let i = 0; i < unchanged.length; i += 32) {
      const entries = await Promise.all(
        unchanged.slice(i, i + 32).map(async (workout) => ({
          id: workout.id,
          hash: await csvUndoHash(encodeHistoryWorkout(workout)),
          importVerified: true as const,
        })),
      );
      for (const entry of entries) undone.set(entry.id, entry);
    }
    check();
    const next = {
      ...data,
      csvImportBatch: undefined,
      csvUndoneWorkouts: [...undone.values()],
      history: data.history.filter(({ id }) => !removedIds.has(id)),
    };
    ++this.revision;
    this.publish({ busy: true });
    try {
      const saved = await this.saveCsvChange(next);
      if (!saved.data)
        throw new AppError(
          'workout_save_failed',
          'CSV import undo could not be verified after saving.',
        );
      this.publish({ data: saved.data, error: '' });
      return removedIds.size;
    } finally {
      this.publish({ busy: false });
    }
  }
  async applyCloudHistory(
    expected: readonly WorkoutSession[],
    history: WorkoutSession[],
    allowed: () => boolean,
  ): Promise<boolean> {
    const { data, ready, busy, error } = this.snapshot;
    if (
      !allowed() ||
      !ready ||
      busy ||
      error ||
      data.history !== expected ||
      (data.activeWorkout &&
        history.some((w) => w.id === data.activeWorkout!.id))
    )
      return false;
    ++this.revision;
    this.publish({ busy: true });
    try {
      // The cloud history protocol carries strength sets. Preserve local cardio
      // for matching exercise snapshots when a remote workout replaces them.
      const localById = new Map(
        expected.map((workout) => [workout.id, workout]),
      );
      const mergedHistory = history.map((workout) => {
        const local = localById.get(workout.id);
        if (!local || local === workout) return workout;
        const gym = workout.gym ?? local.gym;
        const deload = workout.deload ?? local.deload;
        const effort = local.effort ?? workout.effort;
        const withLocalContext =
          gym !== workout.gym ||
          deload !== workout.deload ||
          effort !== workout.effort
            ? {
                ...workout,
                ...(gym ? { gym } : {}),
                ...(deload ? { deload } : {}),
                ...(effort === undefined ? {} : { effort }),
              }
            : workout;
        const localExercises = new Map(
          local.exercises.map((exercise) => [exercise.id, exercise]),
        );
        const exercises = workout.exercises.map((exercise) => {
          const previous = localExercises.get(exercise.id);
          if (previous?.libraryId !== exercise.libraryId) return exercise;
          if (
            !exercise.cardio &&
            !exercise.sets.length &&
            previous.cardio?.exerciseId === exercise.libraryId
          )
            return { ...exercise, cardio: previous.cardio };
          const observed = new Map(
            previous.sets.flatMap((set) =>
              set.plannedRestAfterSeconds === undefined
                ? []
                : [[set.id, set] as const],
            ),
          );
          if (!observed.size) return exercise;
          const sets = exercise.sets.map((set) => {
            const prior = observed.get(set.id);
            return prior && prior.completedAt === set.completedAt
              ? {
                  ...set,
                  plannedRestAfterSeconds: prior.plannedRestAfterSeconds,
                  ...(prior.observedRestAfterMs === undefined
                    ? {}
                    : {
                        observedRestAfterMs: prior.observedRestAfterMs,
                      }),
                }
              : set;
          });
          return sets.some((set, index) => set !== exercise.sets[index])
            ? { ...exercise, sets }
            : exercise;
        });
        return exercises.some(
          (exercise, index) => exercise !== workout.exercises[index],
        )
          ? { ...withLocalContext, exercises }
          : withLocalContext;
      });
      const result = await this.repository.saveVerified(
        withWorkoutSetSchema({
          ...data,
          history: mergedHistory.some(
            (workout, index) => workout !== history[index],
          )
            ? mergedHistory
            : history,
        }),
      );
      if (result.data)
        this.publish(
          {
            data: result.data,
            ...(result.saved ? { error: this.finishValidationError } : {}),
          },
          this.finishValidationProblem === null
            ? []
            : [this.finishValidationProblem],
        );
      return result.saved;
    } finally {
      this.publish({ busy: false });
    }
  }
  resetAfterLocalDataRemoval() {
    this.csvReloadRequired = false;
    ++this.revision;
    this.pendingSetData = null;
    this.finishValidationError = '';
    this.finishValidationProblem = null;
    this.publish({
      data: emptyWorkoutState(),
      pendingSet: null,
      ready: true,
      busy: false,
      error: '',
    });
  }
  async discard(expectedSessionId: string): Promise<boolean> {
    const { data, ready, busy } = this.snapshot;
    if (
      !ready ||
      busy ||
      this.pendingSetData ||
      data.activeWorkout?.id !== expectedSessionId
    )
      return false;
    const next = { ...data, activeWorkout: null };
    ++this.revision;
    this.finishValidationError = '';
    this.finishValidationProblem = null;
    this.publish({ busy: true, error: '' });
    try {
      await this.repository.save(next);
      this.publish({ data: next });
      return true;
    } catch {
      this.publish(
        {
          error:
            'Workout could not be discarded. Keep the app open and retry. Your active workout is still here.',
        },
        'workout_discard_failed',
      );
      return false;
    } finally {
      this.publish({ busy: false });
    }
  }
  async finish(
    expectedSessionId?: string,
  ): Promise<WorkoutSession | undefined> {
    const { data, ready, busy } = this.snapshot;
    if (!ready || busy || !data.activeWorkout || this.pendingSetData) return;
    if (
      expectedSessionId !== undefined &&
      data.activeWorkout.id !== expectedSessionId
    )
      return;
    let completed: WorkoutSession;
    try {
      completed = finishWorkout(data.activeWorkout);
    } catch (problem) {
      const previousProblem = this.finishValidationProblem;
      this.finishValidationProblem = problem;
      this.finishValidationError =
        problem instanceof Error
          ? problem.message
          : 'Workout could not be finished. Your active workout is still here.';
      // Keep draft-write errors visible; validation does not supersede a write.
      this.publish(
        {
          error: this.snapshot.error.includes(this.finishValidationError)
            ? this.snapshot.error
            : [this.snapshot.error, this.finishValidationError]
                .filter(Boolean)
                .join(' '),
        },
        [
          ...this.errorProblems.filter((value) => value !== previousProblem),
          problem,
        ],
      );
      return;
    }
    this.finishValidationError = '';
    this.finishValidationProblem = null;
    const next = {
      ...data,
      activeWorkout: null,
      history: [
        completed,
        ...data.history.filter((item) => item.id !== completed.id),
      ],
    };
    ++this.revision;
    this.publish({ busy: true, error: '' });
    try {
      await this.repository.save(next);
      this.publish({ data: next });
      return completed;
    } catch {
      this.publish(
        {
          error:
            'Workout could not be saved. Your active workout is still here. Try Finish again.',
        },
        'workout_save_failed',
      );
      return undefined;
    } finally {
      this.publish({ busy: false });
    }
  }
}
