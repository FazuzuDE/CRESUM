import { expandCsvDecimal } from './cresum-csv-format';
import { csvSourceWorkoutId } from './workout-snapshot-id';
import { DEFAULT_REST_SECONDS } from './planned-exercise';
import {
  exerciseLibrary,
  findExercise,
  type ExerciseId,
} from './exercise-library';
import { muscleLabel } from './exercise-taxonomy';
import { isCardioExerciseId, isCardioTimer } from './cardio-timer';
import { storedWeight, type WeightUnit } from './weight-units';
import { readCompletedWorkout } from './workout-repository';
import {
  csvHistoryIndex,
  csvNameKey,
  previewWorkoutCsv,
  type CsvWorkout,
  type CsvWorkoutSet,
  type CsvWorkoutStart,
  type WorkoutCsvPreview,
} from './workout-csv-preview';
import type {
  WorkoutExercise,
  WorkoutSession,
  WorkoutSet,
} from './workout-model';
import { captureWorkoutTime } from './workout-time';

type Source = WorkoutCsvPreview['source'];
export type CsvExerciseChoices = ReadonlyMap<string, string | null>;

// Exact external exercise spellings with an equipment or movement variant.
// Fuzzy catalog search is available for user selection, never for auto-mapping.
const exactSourceNames = new Map<string, ExerciseId>([
  ['bench press (barbell)', 'barbell-bench-press'],
  ['bench press (dumbbell)', 'dumbbell-bench-press'],
  ['incline bench press (barbell)', 'incline-barbell-bench-press'],
  ['incline bench press (dumbbell)', 'incline-dumbbell-press'],
  ['bench press - barbell', 'barbell-bench-press'],
  ['bench press - dumbbell', 'dumbbell-bench-press'],
  ['squat (barbell)', 'barbell-back-squat'],
  ['squat - barbell', 'barbell-back-squat'],
  ['front squat (barbell)', 'barbell-front-squat'],
  ['deadlift (barbell)', 'barbell-deadlift'],
  ['deadlift - barbell', 'barbell-deadlift'],
  ['romanian deadlift (barbell)', 'barbell-romanian-deadlift'],
  ['romanian deadlift (dumbbell)', 'dumbbell-romanian-deadlift'],
  ['sumo deadlift (barbell)', 'barbell-sumo-deadlift'],
  ['seated row (cable)', 'seated-cable-row'],
  [
    'seated cable row - v grip (cable)',
    'seated-cable-row-close-neutral-v-handle',
  ],
  ['lat pulldown (cable)', 'lat-pulldown'],
  ['shoulder press (dumbbell)', 'dumbbell-shoulder-press'],
  ['bicep curl (dumbbell)', 'dumbbell-biceps-curl'],
  ['triceps pushdown (cable)', 'cable-triceps-pushdown'],
]);

const canonicalNames = new Map<string, ExerciseId | null>();
for (const exercise of exerciseLibrary) {
  const key = csvNameKey(exercise.name);
  canonicalNames.set(key, canonicalNames.has(key) ? null : exercise.id);
}

export function csvExerciseMatch(name: string): ExerciseId | undefined {
  const key = csvNameKey(name);
  return exactSourceNames.get(key) ?? canonicalNames.get(key) ?? undefined;
}

const exerciseKey = (set: CsvWorkoutSet) => csvNameKey(set.exercise);
const eligibleSet = (set: CsvWorkoutSet) =>
  !set.repeated && ((set.reps ?? 0) > 0 || (set.seconds ?? 0) > 0);

function sourceGroups(workout: CsvWorkout) {
  const groups = new Map<string, CsvWorkoutSet[]>();
  for (const set of workout.sets) {
    if (!eligibleSet(set)) continue;
    const key = exerciseKey(set);
    const group = groups.get(key);
    if (group) group.push(set);
    else groups.set(key, [set]);
  }
  return groups;
}

type CsvHistoryDraft = {
  sourceKey: string;
  legacySourceKey?: string;
  legacyMatches?: readonly WorkoutSession[];
  originalId?: string;
  start: CsvWorkoutStart;
  session: Omit<WorkoutSession, 'id'>;
};

export type CsvHistoryEntry = {
  originalId?: string;
  // Transient review receipt; never persisted to workout data.
  legacyAlias?: { id: string; matched?: { id: string; snapshot: string } };
  start: CsvWorkoutStart;
  workout: WorkoutSession;
};

function timestamp({ wallTime, offsetMinutes }: CsvWorkoutStart) {
  if (offsetMinutes !== undefined) {
    return {
      epoch: wallTime - offsetMinutes * 60_000,
      context: { utcOffsetMinutes: offsetMinutes },
    };
  }
  const date = new Date(wallTime);
  const local = new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
  );
  const utcOffsetMinutes = Math.round((wallTime - local.getTime()) / 60_000);
  return { epoch: local.getTime(), context: { utcOffsetMinutes } };
}

// Expand exponent notation before using the app's exact decimal kg converter.
function csvWeight(value: number, unit: WeightUnit): string {
  return (value < 0 ? '-' : '') + storedWeight(expandCsvDecimal(value), unit);
}

function workoutDraft(
  source: Source,
  workout: CsvWorkout,
  groups: Map<string, CsvWorkoutSet[]>,
  choices: CsvExerciseChoices,
  fallbackUnit?: WeightUnit,
) {
  const { epoch: startedAt, context: startTimeContext } = timestamp(
    workout.start,
  );
  const durationMs = Math.round((workout.durationSeconds ?? 0) * 1000);
  const finishedAt = startedAt + durationMs;
  const exercises: WorkoutExercise[] = [];
  let skippedRows = workout.sets.length;
  let needsUnit = false;
  if (
    startedAt < 0 ||
    !Number.isSafeInteger(finishedAt) ||
    !Number.isFinite(new Date(finishedAt).getTime())
  )
    return { skippedRows, needsUnit };

  for (const [key, rows] of groups) {
    const id = choices.get(key);
    const exercise = id ? findExercise(id) : undefined;
    if (!exercise) continue;
    const base = {
      id: String(rows[0].line),
      libraryId: exercise.id,
      name: exercise.name,
      muscle: muscleLabel(exercise.primaryMuscles[0]),
    };
    if (isCardioExerciseId(exercise.id)) {
      const timed = rows.filter((set) => (set.seconds ?? 0) > 0);
      const elapsedMs = Math.round(
        timed.reduce((sum, set) => sum + set.seconds!, 0) * 1000,
      );
      const cardio = {
        exerciseId: exercise.id,
        elapsedMs,
        goalSeconds: Math.max(15, Math.ceil(elapsedMs / 1000)),
      };
      if (elapsedMs > 0 && isCardioTimer(cardio)) {
        exercises.push({ ...base, cardio, sets: [] });
        skippedRows -= timed.length;
      }
      continue;
    }
    if (exercise.measurement && exercise.measurement !== 'repetitions')
      continue;
    const sets: WorkoutSet[] = [];
    for (const row of rows) {
      if (!row.reps || (exercise.id === 'bodyweight-step-up' && row.weight))
        continue;
      const unit = row.weightUnit ?? fallbackUnit;
      if (row.weight && !unit) {
        needsUnit = true;
        continue;
      }
      sets.push({
        id: String(row.line),
        weight:
          row.weight === undefined ? '' : csvWeight(row.weight, unit ?? 'kg'),
        reps: String(row.reps),
        completedAt: finishedAt,
        type: row.type === 'warmup' ? 'warmup' : 'working',
        ...(row.type === 'failure' &&
        !exercise.perSide &&
        row.weight !== undefined &&
        row.weight >= 0
          ? { performedToFailure: true as const }
          : {}),
      });
    }
    if (sets.length) {
      exercises.push({ ...base, sets });
      skippedRows -= sets.length;
    }
  }
  if (!exercises.length) return { skippedRows, needsUnit };
  const sourceIdentity = [
    1,
    source,
    csvNameKey(workout.title),
    workout.start.wallTime,
    workout.start.offsetMinutes,
  ];
  const draft: CsvHistoryDraft = {
    sourceKey: JSON.stringify([
      ...sourceIdentity,
      ...(workout.externalSameStartGroup
        ? [workout.externalGroupNumber ?? null]
        : []),
    ]),
    ...(workout.externalSameStartGroup
      ? { legacySourceKey: JSON.stringify(sourceIdentity) }
      : {}),
    start: workout.start,
    session: {
      templateId: 'csv-import',
      name: workout.title,
      startedAt,
      startTimeContext,
      finishedAt,
      finishTimeContext:
        workout.end?.offsetMinutes !== undefined
          ? { utcOffsetMinutes: workout.end.offsetMinutes }
          : workout.start.offsetMinutes === undefined
            ? (captureWorkoutTime(finishedAt) ?? startTimeContext)
            : startTimeContext,
      currentExerciseIndex: 0,
      restDurationSeconds: DEFAULT_REST_SECONDS,
      exercises,
    },
  };
  return { draft, skippedRows, needsUnit };
}

async function csvImportId(sourceKey: string, originalId?: string) {
  const priorId = originalId && csvSourceWorkoutId(originalId);
  if (priorId) return priorId;
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- Load native crypto only for CSV identity.
  const crypto = require('expo-crypto') as typeof import('expo-crypto');
  return (
    'csv1-' +
    (await crypto.digestStringAsync(
      crypto.CryptoDigestAlgorithm.SHA256,
      sourceKey,
    ))
  );
}

const cresumSourceKey = (id: string) => JSON.stringify(['CRESUM', id]);

export async function prepareWorkoutCsvPreview(
  text: string,
  history: readonly WorkoutSession[],
): Promise<WorkoutCsvPreview> {
  const preview = previewWorkoutCsv(text, history);
  if (!preview.workouts[0]?.cresumSession) return preview;
  const index = csvHistoryIndex(history);
  const seen = new Set<string>();
  for (let i = 0; i < preview.workouts.length; i += 32) {
    const batch = preview.workouts.slice(i, i + 32);
    const ids = await Promise.all(
      batch.map(async ({ cresumSession }) =>
        cresumSession
          ? csvImportId(cresumSourceKey(cresumSession.id), cresumSession.id)
          : undefined,
      ),
    );
    for (const [j, workout] of batch.entries()) {
      const id = ids[j];
      if (!id) continue;
      workout.cresumImportId = id;
      workout.possibleHistoryDuplicate ||= index.hasId(id);
      workout.possibleFileDuplicate = seen.has(id);
      seen.add(id);
    }
  }
  return preview;
}

export function csvImportReview(
  preview: WorkoutCsvPreview,
  history: readonly WorkoutSession[],
  overrides: CsvExerciseChoices,
  fallbackUnit?: WeightUnit,
) {
  const index = csvHistoryIndex(history, preview.source !== 'CRESUM');
  const choices = new Map(overrides);
  const names = new Map<string, string>();
  const entries: CsvHistoryDraft[] = [];
  const legacyMatches = new Map<string, WorkoutSession[]>();
  const historyById = new Map(history.map((entry) => [entry.id, entry]));
  let duplicates = 0;
  let skippedRows =
    preview.skippedRows ??
    preview.issues.filter(({ type }) => type === 'invalid').length;
  let needsUnit = false;
  for (const workout of preview.workouts) {
    const nativeId = workout.cresumSession?.id;
    const duplicate =
      nativeId !== undefined
        ? index.hasId(nativeId) ||
          (workout.cresumImportId !== undefined &&
            index.hasId(workout.cresumImportId))
        : false;
    if (duplicate) {
      duplicates++;
      continue;
    }
    if (workout.cresumSession) {
      const { id, ...session } = workout.cresumSession;
      entries.push({
        originalId: id,
        sourceKey: cresumSourceKey(id),
        start: workout.start,
        session,
      });
      index.add(workout.cresumSession);
      if (workout.cresumImportId)
        index.add({ ...workout.cresumSession, id: workout.cresumImportId });
      continue;
    }
    const groups = sourceGroups(workout);
    for (const [key, rows] of groups) {
      names.set(key, rows[0].exercise);
      const matched = csvExerciseMatch(rows[0].exercise);
      if (!choices.has(key) && matched) choices.set(key, matched);
    }
    const draft = workoutDraft(
      preview.source,
      workout,
      groups,
      choices,
      fallbackUnit,
    );
    const matchedHistoryId =
      draft.draft &&
      !draft.needsUnit &&
      Array.from(groups.keys()).every((key) => choices.has(key))
        ? index.takeMatchingFacts(draft.draft.session, draft.draft.start)
        : undefined;
    if (matchedHistoryId !== undefined && draft.draft) {
      const match = historyById.get(matchedHistoryId);
      const legacy = draft.draft.legacySourceKey;
      if (match && legacy) {
        const matches = legacyMatches.get(legacy) ?? [];
        matches.push(match);
        legacyMatches.set(legacy, matches);
      }
      duplicates++;
      continue;
    }
    skippedRows += draft.skippedRows;
    needsUnit ||= draft.needsUnit;
    if (draft.draft) {
      entries.push(draft.draft);
    }
  }
  for (const draft of entries) {
    if (draft.legacySourceKey)
      draft.legacyMatches = legacyMatches.get(draft.legacySourceKey);
  }
  const exercises = [...names].map(([key, name]) => ({
    key,
    name,
    exerciseId: choices.get(key),
  }));
  return {
    exercises,
    unresolved: exercises.filter(
      (exercise) => exercise.exerciseId === undefined,
    ).length,
    entries,
    duplicates,
    skippedRows,
    needsUnit,
  };
}

export async function finalizeCsvHistory(
  drafts: readonly CsvHistoryDraft[],
): Promise<CsvHistoryEntry[]> {
  const result: CsvHistoryEntry[] = [];
  for (let i = 0; i < drafts.length; i += 32) {
    const batch = await Promise.all(
      drafts.slice(i, i + 32).map(async (draft) => {
        const id = await csvImportId(draft.sourceKey, draft.originalId);
        const nestedId = (snapshotId: string, marker: string) => {
          const prefix = draft.originalId
            ? draft.originalId + marker
            : undefined;
          return (
            id +
            marker +
            (prefix && snapshotId.startsWith(prefix)
              ? snapshotId.slice(prefix.length)
              : snapshotId)
          );
        };
        const workout = readCompletedWorkout({
          ...draft.session,
          id,
          exercises: draft.session.exercises.map((exercise) => ({
            ...exercise,
            id: nestedId(exercise.id, '-e-'),
            sets: exercise.sets.map((set) => ({
              ...set,
              id: nestedId(set.id, '-s-'),
            })),
          })),
        });
        let legacyAlias: CsvHistoryEntry['legacyAlias'];
        if (draft.legacySourceKey) {
          const legacyId = await csvImportId(draft.legacySourceKey);
          const match = draft.legacyMatches?.find(
            ({ id }) => (csvSourceWorkoutId(id) ?? id) === legacyId,
          );
          legacyAlias = {
            id: legacyId,
            ...(match
              ? {
                  matched: {
                    id: match.id,
                    snapshot: JSON.stringify(readCompletedWorkout(match)),
                  },
                }
              : {}),
          };
        }
        return {
          start: draft.start,
          workout,
          originalId: draft.originalId,
          ...(legacyAlias ? { legacyAlias } : {}),
        };
      }),
    );
    result.push(...batch);
  }
  return result;
}
