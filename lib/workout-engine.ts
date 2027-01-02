import { configureLoad, loadValid, readyToLog } from './equipment-load';
import {
  confirmSlotChoice,
  slotBoundary,
  type WorkoutSlot,
} from './workout-slot';
import { coverFields } from './workout-cover';
import { captureWorkoutTime } from './workout-time';
import { workoutFragmentId } from './workout-fragment-id';
import { nextSupersetSet, validWorkoutSupersets } from './workout-supersets';
import {
  isSetComplete,
  LibraryExercise,
  PlannedExercise,
  ProgramSlotContext,
  WorkoutExercise,
  WorkoutSession,
  WorkoutSet,
  WorkoutTemplate,
  type SetType,
  type WorkoutSetEntry,
  type WorkoutSetExtensions,
} from './workout-model';
import { readSetExtensions, readSetNumbers } from './workout-set-extensions';
import { canonicalExerciseId, findExercise } from './exercise-library';
import {
  cardioElapsed,
  isCardioExerciseId,
  pauseCardioTimer,
} from './cardio-timer';
import { AppError } from './app-error';
import { muscleLabel } from './exercise-taxonomy';
import {
  normalizePlannedWeight,
  validPlannedSets,
  validPlannedExerciseShape,
  DEFAULT_REST_SECONDS,
  validRestSeconds,
} from './planned-exercise';
import {
  moveGroupedItems,
  validateExerciseGroupMembers,
  validGroupSequence,
} from './exercise-groups';

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export type IdFactory = () => string;

const defaultIdFactory: IdFactory = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const createExercise = (
  exercise: LibraryExercise,
  idFactory: IdFactory = defaultIdFactory,
  planned?: PlannedExercise,
): WorkoutExercise => {
  if (
    (planned?.plannedSets || planned?.exerciseGroup) &&
    !validPlannedExerciseShape(planned)
  )
    throw new AppError('invalid_set_values', 'Invalid planned exercise rows.');
  const cardio = isCardioExerciseId(exercise.id)
    ? { exerciseId: exercise.id, goalSeconds: 300, elapsedMs: 0 }
    : undefined;
  return {
    id: idFactory(),
    libraryId: exercise.id,
    name: exercise.name,
    muscle: muscleLabel(exercise.primaryMuscles[0]),
    ...(planned?.exerciseGroup
      ? { exerciseGroup: clone(planned.exerciseGroup) }
      : {}),
    ...(planned?.target ? { target: clone(planned.target) } : {}),
    ...(!cardio && validRestSeconds(planned?.restSeconds)
      ? { plannedRestSeconds: planned.restSeconds }
      : {}),
    ...(!cardio && validRestSeconds(planned?.warmupRestSeconds)
      ? { plannedWarmupRestSeconds: planned.warmupRestSeconds }
      : {}),
    ...(cardio ? { cardio } : {}),
    sets: cardio
      ? []
      : Array.from(
          {
            length:
              planned && validPlannedSets(planned.sets) ? planned.sets : 3,
          },
          (_, index) => {
            const row = planned?.plannedSets?.[index];
            const weight =
              normalizePlannedWeight(
                (planned?.plannedSets ? row?.weight : planned?.weight) ?? '',
              ) ?? '';
            return {
              id: idFactory(),
              weight,
              reps:
                row?.reps ?? (exercise.perSide || planned?.target ? '' : '10'),
              ...(weight ? { plannedWeight: true as const } : {}),
              ...(row?.reps !== undefined
                ? { plannedReps: true as const }
                : {}),
              ...(row?.type ? { type: row.type } : {}),
              ...(row?.dropSegments
                ? { dropSegments: clone(row.dropSegments) }
                : {}),
              ...(exercise.perSide
                ? { otherSideReps: row?.otherSideReps ?? '' }
                : {}),
            };
          },
        ),
  };
};

export const resolveTemplateExercises = (
  template: WorkoutTemplate,
  library: readonly LibraryExercise[],
): LibraryExercise[] =>
  template.exerciseIds
    .map((id) => {
      const canonicalId = canonicalExerciseId(id) ?? id;
      return library.find((item) => item.id === canonicalId);
    })
    .filter((item): item is LibraryExercise => Boolean(item));

export const startWorkout = (
  template: WorkoutTemplate,
  library: readonly LibraryExercise[],
  now = Date.now(),
  idFactory: IdFactory = defaultIdFactory,
  programSlot?: ProgramSlotContext,
): WorkoutSession => {
  const session: WorkoutSession = {
    ...(programSlot ? { programSlot: clone(programSlot) } : {}),
    id: idFactory(),
    ...coverFields(template.coverId),
    templateId: template.id,
    ...(template.slots?.length ? { pendingSlots: clone(template.slots) } : {}),
    name: template.name,
    startedAt: now,
    startTimeContext: captureWorkoutTime(now),
    currentExerciseIndex: 0,
    restDurationSeconds: DEFAULT_REST_SECONDS,
    baseRestSeconds: DEFAULT_REST_SECONDS,
    exercises: resolveTemplateExercises(template, library).map((item) => {
      const planned = template.plannedExercises?.find(
        (entry) =>
          (canonicalExerciseId(entry.exerciseId) ?? entry.exerciseId) ===
          item.id,
      );
      return createExercise(item, idFactory, planned);
    }),
  };
  if (template.supersets?.length) {
    const ids = new Map(session.exercises.map((e) => [e.libraryId, e.id]));
    const groups = template.supersets
      .map((g) => ({
        ...g,
        exerciseIds: g.exerciseIds.flatMap(
          (id) => ids.get(canonicalExerciseId(id) ?? id) ?? [],
        ),
      }))
      .filter((g) => g.exerciseIds.length >= 2);
    if (groups.length && validWorkoutSupersets(groups, session.exercises))
      session.supersets = groups;
  }
  return session;
};

export const exerciseIdsMatch = (left: string, right: string): boolean =>
  (canonicalExerciseId(left) ?? left) === (canonicalExerciseId(right) ?? right);

export function exerciseRestPreference(
  preferences: Readonly<Record<string, number>> | undefined,
  exerciseId: string,
): number | undefined {
  const id = canonicalExerciseId(exerciseId) ?? exerciseId;
  return preferences && Object.hasOwn(preferences, id)
    ? preferences[id]
    : undefined;
}

export function restSecondsForExercise(
  session: WorkoutSession,
  exercise: WorkoutExercise,
  preference?: number,
  type?: WorkoutExercise['sets'][number]['type'],
): number {
  return (
    exercise.restOverrideSeconds ??
    session.restOverrideSeconds ??
    (type === 'warmup' ? exercise.plannedWarmupRestSeconds : undefined) ??
    exercise.plannedRestSeconds ??
    exercise.target?.restMin ??
    preference ??
    session.baseRestSeconds ??
    session.restDurationSeconds
  );
}

export function toggleTargetRest(
  session: WorkoutSession,
  exerciseId: string,
): WorkoutSession {
  const exercise = session.exercises.find((item) => item.id === exerciseId);
  const target = exercise?.target;
  if (!exercise || !target) return session;
  const seconds =
    restSecondsForExercise(session, exercise) === target.restMin
      ? target.restMax
      : target.restMin;
  return {
    ...session,
    exercises: session.exercises.map((item) =>
      item.id === exerciseId ? { ...item, restOverrideSeconds: seconds } : item,
    ),
  };
}

export const updateSet = (
  session: WorkoutSession,
  exerciseIndex: number,
  setIndex: number,
  values: Partial<
    WorkoutSetEntry & WorkoutSetExtensions & Pick<WorkoutSet, 'type'>
  >,
  markEntered = true,
): WorkoutSession => {
  const next = clone(session);
  const exercise = next.exercises[exerciseIndex];
  const set = exercise.sets[setIndex];
  if (isSetComplete(set)) return session;
  delete set.repeatUndo;
  // The generic scalar editor cannot infer an independent left/right split.
  if (
    !values.loadSetup &&
    values.weight !== undefined &&
    values.weight !== set.weight &&
    set.loadSetup?.kind === 'split'
  )
    throw new AppError('invalid_set_values', 'Invalid set values.');
  Object.assign(set, values, markEntered ? { entered: true } : {});
  const extension = readSetExtensions(
    set,
    findExercise(exercise.libraryId),
    Boolean(exercise.cardio),
  );
  if (!extension || !loadValid(set))
    throw new AppError('invalid_set_values', 'Invalid set values.');
  Object.assign(set, extension);
  return next;
};

export const setInputIsValid = (set: WorkoutSet): boolean =>
  readSetNumbers(set) !== undefined;

const setIsValidForExercise = (
  set: WorkoutSet,
  exercise: WorkoutExercise,
): boolean =>
  setInputIsValid(set) &&
  (exercise.libraryId !== 'bodyweight-step-up' ||
    Number(set.weight.replace(',', '.')) === 0) &&
  readSetExtensions(
    set,
    findExercise(exercise.libraryId),
    Boolean(exercise.cardio),
  ) !== undefined;

export function setWorkoutSetType(
  session: WorkoutSession,
  sessionId: string,
  exerciseId: string,
  setId: string,
  type?: SetType,
): WorkoutSession {
  if (session.id !== sessionId || session.finishedAt !== undefined)
    return session;
  const e = session.exercises.findIndex((item) => item.id === exerciseId);
  const s =
    session.exercises[e]?.sets.findIndex((item) => item.id === setId) ?? -1;
  const set = session.exercises[e]?.sets[s];
  if (
    !set ||
    isSetComplete(set) ||
    set.type === type ||
    (set.dropSegments && type !== 'working')
  )
    return session;
  const next = clone(session);
  delete next.exercises[e].sets[s].repeatUndo;
  if (type === undefined) delete next.exercises[e].sets[s].type;
  else next.exercises[e].sets[s].type = type;
  return next;
}

export type CompleteSetResult = {
  session: WorkoutSession;
  startedRest: boolean;
  advancedExercise: boolean;
};

const nextIncompleteExerciseIndex = (
  session: WorkoutSession,
  afterIndex: number,
): number | undefined => {
  for (
    let index = afterIndex + 1;
    index < session.exercises.length;
    index += 1
  ) {
    if (session.exercises[index].sets.some((set) => !isSetComplete(set))) {
      return index;
    }
  }
  for (let index = 0; index < afterIndex; index += 1) {
    if (session.exercises[index].sets.some((set) => !isSetComplete(set)))
      return index;
  }
  return undefined;
};

export const toggleSet = (
  session: WorkoutSession,
  exerciseIndex: number,
  setIndex: number,
  now = Date.now(),
  exerciseDefaultRest?: number,
): CompleteSetResult => {
  const next = clone(session);
  const set = next.exercises[exerciseIndex].sets[setIndex];
  delete next.restTrackingSetId;

  if (isSetComplete(set)) {
    delete set.completedAt;
    delete set.plannedRestAfterSeconds;
    delete set.observedRestAfterMs;
    next.restEndsAt = undefined;
    next.currentExerciseIndex = exerciseIndex;
    return { session: next, startedRest: false, advancedExercise: false };
  }

  if (
    !readyToLog(set) ||
    !setIsValidForExercise(set, next.exercises[exerciseIndex])
  ) {
    throw new AppError(
      'invalid_set_values',
      'Enter a valid weight and a whole number of reps.',
    );
  }

  set.weight = set.weight.replace(',', '.').trim();
  set.reps = set.reps.trim();
  delete set.repeatUndo;
  set.completedAt = now;
  const supersetNext = nextSupersetSet(next, exerciseIndex, setIndex);
  const restSeconds =
    supersetNext?.restSeconds ??
    (set.type && next.setTypeRestSeconds?.[set.type]) ??
    restSecondsForExercise(
      next,
      next.exercises[exerciseIndex],
      exerciseDefaultRest,
      set.type,
    );
  next.baseRestSeconds ??= session.restDurationSeconds;
  if (restSeconds > 0) next.restDurationSeconds = restSeconds;
  next.restEndsAt = restSeconds > 0 ? now + restSeconds * 1000 : undefined;

  const exerciseComplete =
    next.exercises[exerciseIndex].sets.every(isSetComplete);
  const followingIndex =
    supersetNext?.exerciseIndex ??
    (exerciseComplete &&
    !next.pendingSlots?.some(
      (slot) => slotBoundary(slot, next.exercises) === exerciseIndex + 1,
    )
      ? nextIncompleteExerciseIndex(next, exerciseIndex)
      : undefined);
  if (followingIndex !== undefined) next.currentExerciseIndex = followingIndex;
  if (workoutIsComplete(next)) next.restEndsAt = undefined;
  if (next.restEndsAt !== undefined) {
    set.plannedRestAfterSeconds = restSeconds;
    next.restTrackingSetId = set.id;
  }

  return {
    session: next,
    startedRest: next.restEndsAt !== undefined,
    advancedExercise:
      followingIndex !== undefined && followingIndex !== exerciseIndex,
  };
};

export const addSet = (
  session: WorkoutSession,
  exerciseIndex: number,
  idFactory: IdFactory = defaultIdFactory,
): WorkoutSession => {
  if (
    session.exercises[exerciseIndex].exerciseGroup &&
    session.exercises[exerciseIndex].sets.length >= 20
  )
    return session;
  const next = clone(session);
  const exercise = next.exercises[exerciseIndex];
  const previous = exercise.sets.at(-1);
  const added = exercise.loadDefault
    ? configureLoad(previous ?? { weight: '' }, exercise.loadDefault)
    : undefined;
  exercise.originalPrescription?.sets.push({});
  exercise.sets.push({
    id: idFactory(),
    weight: previous?.weight ?? '',
    ...(added ??
      (previous?.loadSetup ? { loadSetup: previous.loadSetup } : {})),
    ...(previous?.plannedWeight ? { plannedWeight: true as const } : {}),
    ...(previous?.plannedReps ? { plannedReps: true as const } : {}),
    reps: previous?.reps ?? (next.exercises[exerciseIndex].target ? '' : '10'),
    ...(previous?.otherSideReps === undefined
      ? {}
      : { otherSideReps: previous.otherSideReps }),
  });
  return next;
};

export const removeSet = (
  session: WorkoutSession,
  exerciseIndex: number,
  setIndex: number,
): WorkoutSession => {
  const next = clone(session);
  if (next.exercises[exerciseIndex].sets.length <= 1) return next;
  const exercise = next.exercises[exerciseIndex];
  if (next.restTrackingSetId === exercise.sets[setIndex]?.id)
    delete next.restTrackingSetId;
  exercise.sets.splice(setIndex, 1);
  exercise.originalPrescription?.sets.splice(setIndex, 1);
  return next;
};

export const appendExercise = (
  session: WorkoutSession,
  exercise: LibraryExercise,
  idFactory: IdFactory = defaultIdFactory,
): WorkoutSession => {
  const next = clone(session);
  next.exercises.push(createExercise(exercise, idFactory));
  return next;
};

export const hasExerciseProgress = (exercise: WorkoutExercise): boolean =>
  exercise.cardio
    ? exercise.cardio.startedAt !== undefined || exercise.cardio.elapsedMs > 0
    : exercise.sets.some(
        (set) =>
          set.entered ||
          isSetComplete(set) ||
          (!set.plannedWeight && Boolean(set.weight.trim())),
      );

export function removeWorkoutExercises(
  session: WorkoutSession,
  ids: readonly string[],
  save: boolean,
  historyId: string,
  now = Date.now(),
): { active: WorkoutSession; recorded?: WorkoutSession } {
  const removed = session.exercises.filter((exercise) =>
    ids.includes(exercise.id),
  );
  if (removed.length === 0) return { active: session };
  const exercises = session.exercises.filter(
    (exercise) => !ids.includes(exercise.id),
  );
  const current = session.exercises[session.currentExerciseIndex];
  const nextIndex = session.exercises
    .slice(0, session.currentExerciseIndex)
    .filter((exercise) => !ids.includes(exercise.id)).length;
  const active = {
    ...session,
    restTrackingSetId: undefined,
    exercises,
    currentExerciseIndex: Math.max(
      0,
      Math.min(nextIndex, exercises.length - 1),
    ),
    restEndsAt:
      current && ids.includes(current.id) ? undefined : session.restEndsAt,
  };
  if (session.pendingSlots)
    active.pendingSlots = session.pendingSlots.map((slot) => ({
      ...slot,
      before: session.exercises
        .slice(0, slotBoundary(slot, session.exercises))
        .filter((row) => !ids.includes(row.id)).length,
    }));
  if (active.supersets) {
    const retained = active.supersets
      .map((g) => ({
        ...g,
        exerciseIds: g.exerciseIds.filter((id) => !ids.includes(id)),
      }))
      .filter((g) => g.exerciseIds.length >= 2);
    if (retained.length) active.supersets = retained;
    else delete active.supersets;
  }
  if (!save) return { active };
  const recordedExercises = removed.flatMap((exercise) => {
    if (exercise.cardio) {
      const cardio = pauseCardioTimer(exercise.cardio, now);
      return cardio.elapsedMs > 0 ? [{ ...exercise, cardio }] : [];
    }
    const sets = exercise.sets.flatMap((set) => {
      if (isSetComplete(set)) return [set];
      if (!set.entered) return [];
      if (!setIsValidForExercise(set, exercise))
        throw new AppError('invalid_set_values', 'Invalid set values.');
      return [
        {
          ...set,
          weight: set.weight.replace(',', '.').trim(),
          reps: set.reps.trim(),
          completedAt: Math.max(now, session.startedAt),
        },
      ];
    });
    return sets.length ? [{ ...exercise, sets }] : [];
  });
  if (!recordedExercises.length)
    throw new AppError('empty_workout', 'No entered sets to save.');
  const recorded = finishWorkout(
    {
      id: workoutFragmentId(session.id, historyId),
      ...(session.gym ? { gym: session.gym } : {}),
      ...(session.deload ? { deload: session.deload } : {}),
      templateId: session.templateId,
      name: removed[0].name,
      startedAt: session.startedAt,
      startTimeContext: session.startTimeContext,
      currentExerciseIndex: 0,
      restDurationSeconds: session.restDurationSeconds,
      exercises: recordedExercises,
    },
    Math.max(now, session.startedAt),
  );
  return { active, recorded };
}

function isStrengthRepetition(exercise: LibraryExercise) {
  return (
    exercise.movementPattern !== 'cardio' &&
    (exercise.measurement === undefined ||
      exercise.measurement === 'repetitions')
  );
}

export function canReplaceWorkoutExercise(
  session: WorkoutSession,
  exercise: WorkoutExercise,
) {
  const original = findExercise(exercise.alternativeTo ?? exercise.libraryId);
  return (
    session.finishedAt === undefined &&
    session.templateId !== 'ad-hoc' &&
    !exercise.plannedSlot &&
    !exercise.exerciseGroup &&
    !exercise.cardio &&
    exercise.sets.some((set) => !isSetComplete(set)) &&
    !!original &&
    isStrengthRepetition(original)
  );
}

export function isWorkoutAlternative(
  session: WorkoutSession,
  exercise: WorkoutExercise,
  candidate: LibraryExercise,
) {
  const original = findExercise(exercise.alternativeTo ?? exercise.libraryId);
  if (!original || exerciseIdsMatch(exercise.libraryId, candidate.id))
    return false;
  if (candidate.id === original.id) return !!exercise.alternativeTo;
  return (
    !session.exercises.some(
      (row) =>
        row.id !== exercise.id && exerciseIdsMatch(row.libraryId, candidate.id),
    ) &&
    isStrengthRepetition(candidate) &&
    candidate.movementPattern === original.movementPattern &&
    Boolean(candidate.perSide) === Boolean(original.perSide) &&
    candidate.primaryMuscles.some((muscle) =>
      original.primaryMuscles.includes(muscle),
    )
  );
}

export function replaceWorkoutExercise(
  session: WorkoutSession,
  exerciseId: string,
  candidateId: string,
  choice: 'untouched' | 'save' | 'discard',
  historyId: string,
  idFactory: IdFactory = defaultIdFactory,
): { active: WorkoutSession; recorded?: WorkoutSession } | undefined {
  const index = session.exercises.findIndex((row) => row.id === exerciseId);
  const original = session.exercises[index];
  const candidate = findExercise(candidateId);
  if (
    !original ||
    !candidate ||
    !canReplaceWorkoutExercise(session, original) ||
    !isWorkoutAlternative(session, original, candidate) ||
    (choice === 'untouched' && hasExerciseProgress(original))
  )
    return undefined;

  const originalId = original.alternativeTo ?? original.libraryId;
  const restore = exerciseIdsMatch(candidate.id, originalId);
  const prescription = original.originalPrescription ?? {
    ...(original.target ? { target: original.target } : {}),
    ...(original.plannedRestSeconds === undefined
      ? {}
      : { plannedRestSeconds: original.plannedRestSeconds }),
    ...(original.plannedWarmupRestSeconds === undefined
      ? {}
      : { plannedWarmupRestSeconds: original.plannedWarmupRestSeconds }),
    ...(original.restOverrideSeconds === undefined
      ? {}
      : { restOverrideSeconds: original.restOverrideSeconds }),
    sets: original.sets.map((row) => ({
      ...(row.plannedWeight ? { weight: row.weight } : {}),
      ...(row.plannedReps && row.otherSideReps
        ? { otherSideReps: row.otherSideReps }
        : {}),
      ...(row.plannedReps ? { reps: row.reps } : {}),
    })),
  };
  const recorded =
    choice === 'save'
      ? removeWorkoutExercises(session, [exerciseId], true, historyId).recorded
      : undefined;
  // A save consumes both completed and entered sets. The new exercise only
  // receives the remaining slots, or one new slot when all drafts were saved.
  const available = original.sets
    .map((row, rowIndex) => ({ row, rowIndex }))
    .filter(
      ({ row }) => choice !== 'save' || (!isSetComplete(row) && !row.entered),
    );
  const slots = available.length
    ? available.map(({ rowIndex }) => rowIndex)
    : [-1];
  const replacement = createExercise(candidate, idFactory);
  replacement.sets = slots.map((rowIndex) => {
    const planned = restore ? prescription.sets[rowIndex] : undefined;
    return {
      id: idFactory(),
      weight: planned?.weight ?? '',
      reps:
        planned?.reps ??
        ((restore && prescription.target) || candidate.perSide ? '' : '10'),
      ...(planned?.weight === undefined ? {} : { plannedWeight: true }),
      ...(planned?.reps === undefined ? {} : { plannedReps: true }),
      ...(candidate.perSide
        ? { otherSideReps: planned?.otherSideReps ?? '' }
        : {}),
      ...(original.sets[rowIndex]?.type
        ? { type: original.sets[rowIndex].type }
        : {}),
    };
  });
  if (restore) {
    replacement.target = prescription.target;
    replacement.plannedRestSeconds = prescription.plannedRestSeconds;
    replacement.plannedWarmupRestSeconds =
      prescription.plannedWarmupRestSeconds;
    replacement.restOverrideSeconds = prescription.restOverrideSeconds;
  } else {
    replacement.alternativeTo = originalId;
    // Keep prescription rows aligned when V7 saves only part of the exercise.
    replacement.originalPrescription = {
      ...prescription,
      sets: slots.map((rowIndex) => prescription.sets[rowIndex] ?? {}),
    };
  }
  const exercises = [...session.exercises];
  exercises[index] = replacement;
  const active = { ...session, exercises, restTrackingSetId: undefined };
  if (session.supersets) {
    // Once a round has started, detaching the old member avoids mixing
    // completed rounds from one exercise with the new exercise's first round.
    const supersets = session.supersets.flatMap((pair) => {
      if (!pair.exerciseIds.includes(exerciseId)) return [pair];
      if (
        session.exercises.some(
          (row) =>
            pair.exerciseIds.includes(row.id) && hasExerciseProgress(row),
        )
      )
        return [];
      return [
        {
          ...pair,
          exerciseIds: pair.exerciseIds.map((id) =>
            id === exerciseId ? replacement.id : id,
          ),
        },
      ];
    });
    if (supersets.length) active.supersets = supersets;
    else delete active.supersets;
  }
  return { active, recorded };
}

export function appendExerciseGroup(
  session: WorkoutSession,
  entries: readonly PlannedExercise[],
  library: readonly LibraryExercise[],
  idFactory: IdFactory = defaultIdFactory,
): WorkoutSession {
  const group = entries[0]?.exerciseGroup;
  if (
    session.finishedAt !== undefined ||
    !group ||
    !entries.length ||
    !validateExerciseGroupMembers(entries) ||
    entries.some((e) => e.exerciseGroup?.id !== group.id) ||
    new Set(entries.map((e) => e.exerciseId)).size !== entries.length
  )
    throw new AppError('invalid_set_values', 'Invalid exercise group.');
  const currentGroup = session.exercises.find(
    (e) => e.exerciseGroup?.id === group.id,
  )?.exerciseGroup;
  if (
    currentGroup &&
    (currentGroup.name !== group.name ||
      currentGroup.familyId !== group.familyId)
  )
    throw new AppError(
      'invalid_set_values',
      'Exercise group identity mismatch.',
    );
  const additions = entries.map((entry) => {
    const exercise = library.find((e) => e.id === entry.exerciseId);
    const existing = session.exercises.find((e) =>
      exerciseIdsMatch(e.libraryId, entry.exerciseId),
    );
    if (
      !exercise ||
      (existing &&
        (existing.exerciseGroup?.id !== group.id ||
          existing.sets.length + entry.sets > 20))
    )
      throw new AppError(
        'invalid_set_values',
        'Exercise already exists outside this group or set limit exceeded.',
      );
    return createExercise(exercise!, idFactory, entry);
  });
  const next = clone(session);
  let insertion = next.exercises.reduce(
    (last, e, i) => (e.exerciseGroup?.id === group.id ? i + 1 : last),
    -1,
  );
  if (insertion < 0) insertion = next.exercises.length;
  for (const addition of additions) {
    const existing = next.exercises.find(
      (e) =>
        exerciseIdsMatch(e.libraryId, addition.libraryId) &&
        e.exerciseGroup?.id === group.id,
    );
    if (existing) existing.sets.push(...addition.sets);
    else next.exercises.splice(insertion++, 0, addition);
  }
  if (!validGroupSequence(next.exercises))
    throw new AppError('invalid_set_values', 'Invalid exercise group layout.');
  return next;
}

export const setCurrentExercise = (
  session: WorkoutSession,
  index: number,
): WorkoutSession => ({
  ...session,
  ...(index !== session.currentExerciseIndex
    ? { restTrackingSetId: undefined }
    : {}),
  currentExerciseIndex: Math.max(
    0,
    Math.min(index, session.exercises.length - 1),
  ),
});

// Session snapshot IDs distinguish repeated occurrences of a library exercise.
// Keep the exact current snapshot and all set/rest state when its position moves.
export const moveWorkoutExercise = (
  session: WorkoutSession,
  exerciseId: string,
  targetIndex: number,
): WorkoutSession => {
  const from = session.exercises.findIndex((item) => item.id === exerciseId);
  if (
    session.finishedAt !== undefined ||
    from < 0 ||
    from === targetIndex ||
    !Number.isInteger(targetIndex) ||
    targetIndex < 0 ||
    targetIndex >= session.exercises.length
  )
    return session;
  const currentId = session.exercises[session.currentExerciseIndex]?.id;
  if (!currentId) return session;
  const exercises = moveGroupedItems(session.exercises, from, targetIndex);
  return {
    ...session,
    exercises,
    currentExerciseIndex: exercises.findIndex((item) => item.id === currentId),
  };
};

export const restartRest = (
  session: WorkoutSession,
  now = Date.now(),
): WorkoutSession => ({
  ...session,
  restEndsAt: now + session.restDurationSeconds * 1000,
  restTrackingSetId: undefined,
});

export const extendRest = (
  session: WorkoutSession,
  seconds: number,
  now = Date.now(),
): WorkoutSession => ({
  ...session,
  restEndsAt: Math.max(
    now,
    Math.max(session.restEndsAt ?? now, now) + seconds * 1000,
  ),
});

export const skipRest = (session: WorkoutSession): WorkoutSession => ({
  ...session,
  restEndsAt: undefined,
  restTrackingSetId: undefined,
});

export function startSetAfterRest(
  session: WorkoutSession,
  now = Date.now(),
): WorkoutSession {
  if (
    session.restTrackingSetId === undefined ||
    session.restEndsAt === undefined
  )
    return session;
  const next = skipRest(clone(session));
  const source = next.exercises
    .flatMap(({ sets }) => sets)
    .find(({ id }) => id === session.restTrackingSetId);
  if (
    source?.completedAt !== undefined &&
    source.plannedRestAfterSeconds !== undefined
  ) {
    const elapsed = now - source.completedAt;
    if (Number.isSafeInteger(elapsed) && elapsed >= 0)
      source.observedRestAfterMs = elapsed;
  }
  return next;
}

export const remainingRestSeconds = (
  session: WorkoutSession,
  now = Date.now(),
): number =>
  session.restEndsAt
    ? Math.max(0, Math.ceil((session.restEndsAt - now) / 1000))
    : 0;

export const completedSetCount = (session: WorkoutSession): number =>
  session.exercises.reduce(
    (count, exercise) => count + exercise.sets.filter(isSetComplete).length,
    0,
  );

export const totalSetCount = (session: WorkoutSession): number =>
  session.exercises.reduce(
    (count, exercise) => count + exercise.sets.length,
    0,
  );

export const hasWorkoutResults = (
  session: WorkoutSession,
  now = Date.now(),
): boolean =>
  completedSetCount(session) > 0 ||
  session.exercises.some(
    ({ cardio }) => cardio && cardioElapsed(cardio, now) > 0,
  );

export const workoutIsComplete = (
  session: WorkoutSession,
  now = Date.now(),
): boolean =>
  !session.pendingSlots?.length &&
  hasWorkoutResults(session, now) &&
  completedSetCount(session) === totalSetCount(session);

export const finishWorkout = (
  session: WorkoutSession,
  now = Date.now(),
): WorkoutSession => {
  if (!hasWorkoutResults(session, now)) {
    throw new AppError(
      'empty_workout',
      'Complete at least one set before finishing.',
    );
  }
  if (!Number.isFinite(new Date(now).getTime()) || now < session.startedAt) {
    throw new AppError(
      'invalid_finish_time',
      'Check your device time, then try Finish again. The finish time must not be earlier than the workout start. Your active workout is still here.',
    );
  }
  const completed = { ...session };
  delete completed.pendingSlots;
  delete completed.slotInventory;
  delete completed.baseRestSeconds;
  delete completed.setTypeRestSeconds;
  delete completed.restTrackingSetId;
  if (session.supersets?.length) completed.supersets = clone(session.supersets);
  else delete completed.supersets;
  return {
    ...completed,
    ...(session.programSlot && completedSetCount(session) === 0
      ? { programSlot: undefined }
      : {}),
    finishedAt: now,
    finishTimeContext: captureWorkoutTime(now),
    restEndsAt: undefined,
    ...(session.gym
      ? {
          gym: {
            ...session.gym,
            ...(session.gym.weights
              ? {
                  weights: Object.fromEntries(
                    Object.entries(session.gym.weights).filter(([id]) =>
                      session.exercises.some((e) => e.libraryId === id),
                    ),
                  ),
                }
              : {}),
            settings: Object.fromEntries(
              Object.entries(session.gym.settings).filter(([id]) =>
                session.exercises.some(({ libraryId }) => libraryId === id),
              ),
            ),
          },
        }
      : {}),
    exercises: session.exercises.map((item) => {
      const exercise = { ...item };
      delete exercise.originalPrescription;
      delete exercise.plannedRestSeconds;
      delete exercise.plannedWarmupRestSeconds;
      delete exercise.restOverrideSeconds;
      if (exercise.cardio)
        return { ...exercise, cardio: pauseCardioTimer(exercise.cardio, now) };
      return {
        ...exercise,
        sets: exercise.sets.map((set) => {
          if (!set.plannedWeight && !set.plannedReps && !set.repeatUndo)
            return set;
          // Plan provenance is only used to suggest values in an active draft.
          const recorded = { ...set };
          delete recorded.plannedWeight;
          delete recorded.plannedReps;
          delete recorded.repeatUndo;
          return recorded;
        }),
      };
    }),
  };
};

export function resolveWorkoutSlot(
  session: WorkoutSession,
  selection: { sessionId: string; slot: WorkoutSlot; libraryId: string },
  free?: readonly import('./exercise-taxonomy').EquipmentId[],
  idFactory: IdFactory = defaultIdFactory,
) {
  const pending = session.pendingSlots ?? [];
  const choice = confirmSlotChoice(session, pending, selection, []);
  if (!choice) return session;
  if (free) {
    const inventory = session.slotInventory ?? session.gym?.equipment ?? [];
    const available = inventory.filter((id) => free.includes(id));
    if (
      !confirmSlotChoice(
        { ...session, slotInventory: available },
        pending,
        selection,
        [],
      )
    )
      return session;
  }
  const slotIndex = pending.findIndex((s) => s.id === choice.slot.id);
  const index = slotBoundary(choice.slot, session.exercises);
  const exercise = createExercise(
    findExercise(choice.planned.exerciseId)!,
    idFactory,
    choice.planned,
  );
  // The Gym V11 draft starts at eight repetitions. Split-side entries
  // stay blank until both sides are entered explicitly.
  for (const set of exercise.sets)
    if (set.otherSideReps === undefined) set.reps = '8';
  exercise.plannedSlot = {
    id: choice.slot.id,
    sets: choice.slot.sets,
    intent: choice.slot.intent,
  };
  const exercises = session.exercises.slice();
  exercises.splice(index, 0, exercise);
  const remaining = pending.flatMap((s, i) => {
    if (i === slotIndex) return [];
    const before = slotBoundary(s, session.exercises);
    return [
      {
        ...s,
        before:
          before > index || (before === index && i > slotIndex)
            ? before + 1
            : before,
      },
    ];
  });
  const next = {
    ...session,
    exercises,
    currentExerciseIndex: index,
    restTrackingSetId: undefined,
  };
  if (remaining.length) next.pendingSlots = remaining;
  else {
    delete next.pendingSlots;
    delete next.slotInventory;
  }
  return next;
}
