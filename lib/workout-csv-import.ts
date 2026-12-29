import {
  csvLoadKind,
  csvLoadChoice,
  csvLoad,
  type CsvLoadSample,
  type CsvLoadChoices,
} from './csv-load';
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
  csvFactSignature,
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
  groupedSourceKey?: string;
  legacyMatches?: readonly WorkoutSession[];
  explicitSeparate?: true;
  originalId?: string;
  start: CsvWorkoutStart;
  session: Omit<WorkoutSession, 'id'>;
};

export type CsvHistoryEntry = {
  originalId?: string;
  groupedAlias?: string;
  // Transient review receipt; never persisted to workout data.
  legacyAlias?: {
    id: string;
    matched?: { id: string; snapshot: string };
    explicitSeparate?: true;
  };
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

function externalSourceIdentity(source: Source, workout: CsvWorkout) {
  const identity = [
    1,
    source,
    csvNameKey(workout.title),
    workout.start.wallTime,
    workout.start.offsetMinutes,
  ];
  const groupedSourceKey =
    workout.externalSameStartGroup || workout.externalGroupNumber !== undefined
      ? JSON.stringify([...identity, workout.externalGroupNumber ?? null])
      : undefined;
  return {
    sourceKey:
      workout.externalSameStartGroup && groupedSourceKey
        ? groupedSourceKey
        : JSON.stringify(identity),
    ...(groupedSourceKey ? { groupedSourceKey } : {}),
    ...(workout.externalSameStartGroup
      ? { legacySourceKey: JSON.stringify(identity) }
      : {}),
  };
}

function workoutDraft(
  source: Source,
  workout: CsvWorkout,
  groups: Map<string, CsvWorkoutSet[]>,
  choices: CsvExerciseChoices,
  loadSamples: Map<string, CsvLoadSample>,
  loads: CsvLoadChoices,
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
    const kind = source !== 'CRESUM' ? csvLoadKind(exercise.id) : undefined;
    for (const row of rows) {
      if (!row.reps || (exercise.id === 'bodyweight-step-up' && row.weight))
        continue;
      const unit = row.weightUnit ?? fallbackUnit;
      if ((row.weight || (kind === 'bar' && row.weight === 0)) && !unit) {
        needsUnit = true;
        continue;
      }
      const sample =
        kind &&
        row.weight !== undefined &&
        row.weight >= 0 &&
        (kind === 'bar' || row.weight > 0) &&
        unit
          ? {
              kind,
              key,
              value: expandCsvDecimal(row.weight),
              unit,
              reps: row.reps,
            }
          : undefined;

      const choice = sample && csvLoadChoice(sample, loads);
      const adjusted = sample && choice && csvLoad(sample, choice);
      if (sample) {
        const prior = loadSamples.get(key);
        if (!prior || (choice && !adjusted))
          loadSamples.set(key, { ...sample, count: (prior?.count ?? 0) + 1 });
        else prior.count = (prior.count ?? 0) + 1;
      }
      sets.push({
        id: String(row.line),
        weight:
          row.weight === undefined ? '' : csvWeight(row.weight, unit ?? 'kg'),
        ...(adjusted && sample && choice && source !== 'CRESUM'
          ? {
              ...adjusted,
              csvLoadOrigin: {
                source,
                value: sample.value,
                unit: sample.unit,
                basis: choice.basis,
              },
            }
          : {}),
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
  const draft: CsvHistoryDraft = {
    ...externalSourceIdentity(source, workout),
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
  const index = csvHistoryIndex(history, false, preview.source !== 'CRESUM');
  if (!preview.workouts[0]?.cresumSession) {
    // Numbered subsets may refer to a previously grouped import even when
    // this file contains just one group. Resolve candidates without treating
    // a file-local group number as a durable provider-wide identifier.
    const hasImportedHistory = history.some(
      ({ id }) => !!csvSourceWorkoutId(id),
    );
    const candidates = preview.workouts.filter(
      (workout) =>
        workout.externalSameStartGroup ||
        (hasImportedHistory && workout.externalGroupNumber !== undefined) ||
        index.sameStartImported(workout.title, workout.start).length > 0,
    );
    const aliases = new Map<string, Promise<string>>();
    for (let i = 0; i < candidates.length; i += 32) {
      await Promise.all(
        candidates.slice(i, i + 32).map(async (workout) => {
          const { sourceKey, groupedSourceKey, legacySourceKey } =
            externalSourceIdentity(preview.source, workout);
          if (groupedSourceKey) {
            const id = await csvImportId(groupedSourceKey);
            workout.externalImportId = id;
            workout.possibleHistoryDuplicate ||= index.hasId(id);
          }
          if (legacySourceKey) {
            let alias = aliases.get(legacySourceKey);
            if (!alias) {
              alias = csvImportId(legacySourceKey);
              aliases.set(legacySourceKey, alias);
            }
            workout.externalLegacyId = await alias;
            workout.possibleHistoryDuplicate ||= index.hasId(
              workout.externalLegacyId,
            );
          } else if (
            index.sameStartImported(workout.title, workout.start).length
          ) {
            // A singleton's existing legacy hash still retains its original
            // semantics. If it is absent but older imported groups collide at
            // the exact start, numberless/renumbered exports need review.
            workout.externalSingletonId = await csvImportId(sourceKey);
            workout.possibleHistoryDuplicate ||= index.hasId(
              workout.externalSingletonId,
            );
          }
        }),
      );
    }
    return preview;
  }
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

export type CsvIdentityConflict = {
  kind: 'legacy-group' | 'grouped-source' | 'ambiguous-source';
  resolutionSupported: boolean;
  legacyId: string;
  reviewToken: string;
  existing: readonly WorkoutSession[];
  incoming: readonly {
    sourceKey: string;
    groupNumber?: string;
    session: Omit<WorkoutSession, 'id'>;
  }[];
};

export type CsvIdentityResolution = {
  reviewToken: string;
  choices: ReadonlyMap<string, 'skip' | 'import'>;
};

export function csvImportReview(
  preview: WorkoutCsvPreview,
  history: readonly WorkoutSession[],
  overrides: CsvExerciseChoices,
  fallbackUnit?: WeightUnit,
  identityResolutions: ReadonlyMap<string, CsvIdentityResolution> = new Map(),
  loads: CsvLoadChoices = new Map(),
) {
  const loadSamples = new Map<string, CsvLoadSample>();
  const index = csvHistoryIndex(history, preview.source !== 'CRESUM');
  const choices = new Map(overrides);
  const names = new Map<string, string>();
  const entries: CsvHistoryDraft[] = [];
  const legacyMatches = new Map<string, WorkoutSession[]>();
  const historyById = new Map(history.map((entry) => [entry.id, entry]));
  const aliases = new Set(
    preview.workouts.flatMap((workout) =>
      workout.externalLegacyId ? [workout.externalLegacyId] : [],
    ),
  );
  const historyByAlias = new Map<string, WorkoutSession[]>();
  const groupedIds = new Set(
    preview.workouts.flatMap((workout) =>
      workout.externalImportId ? [workout.externalImportId] : [],
    ),
  );
  const historyByGroupedId = new Map<string, WorkoutSession[]>();

  for (const existing of history) {
    const id = csvSourceWorkoutId(existing.id) ?? existing.id;
    if (aliases.has(id)) {
      const matches = historyByAlias.get(id) ?? [];
      matches.push(existing);
      historyByAlias.set(id, matches);
      index.reserveId(existing.id);
    }
    if (groupedIds.has(id)) {
      const matches = historyByGroupedId.get(id) ?? [];
      matches.push(existing);
      historyByGroupedId.set(id, matches);
      index.reserveId(existing.id);
    }
  }
  for (const workout of preview.workouts) {
    if (workout.externalImportId && index.hasId(workout.externalImportId))
      index.reserveId(workout.externalImportId);
    if (workout.externalSingletonId && index.hasId(workout.externalSingletonId))
      index.reserveId(workout.externalSingletonId);
  }
  const pending = new Map<
    string,
    {
      ready: boolean;
      rows: {
        draft: CsvHistoryDraft;
        groupNumber?: string;
        skippedRows: number;
      }[];
    }
  >();
  const identityConflicts: CsvIdentityConflict[] = [];

  let duplicates = 0;
  let identitySkipped = 0;
  let skippedRows =
    preview.skippedRows ??
    preview.issues.filter(({ type }) => type === 'invalid').length;
  let needsUnit = false;
  const holdOrSkip = (conflict: CsvIdentityConflict) => {
    const resolution = identityResolutions.get(conflict.legacyId);
    if (
      resolution?.reviewToken === conflict.reviewToken &&
      resolution.choices.size === conflict.incoming.length &&
      conflict.incoming.every(
        ({ sourceKey }) => resolution.choices.get(sourceKey) === 'skip',
      )
    ) {
      identitySkipped += conflict.incoming.length;
    } else identityConflicts.push(conflict);
  };
  for (const workout of preview.workouts) {
    const nativeId = workout.cresumSession?.id;
    const duplicate =
      nativeId !== undefined
        ? index.hasId(nativeId) ||
          (workout.cresumImportId !== undefined &&
            index.hasId(workout.cresumImportId))
        : workout.externalSingletonId !== undefined &&
          index.hasId(workout.externalSingletonId) &&
          !(
            workout.externalImportId &&
            historyByGroupedId.has(workout.externalImportId)
          );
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
      loadSamples,
      loads,
      fallbackUnit,
    );
    const ready =
      !draft.needsUnit &&
      Array.from(groups.keys()).every((key) => choices.has(key));
    const groupedId = workout.externalImportId;
    const groupedHistory = groupedId
      ? historyByGroupedId.get(groupedId)
      : undefined;
    if (groupedHistory?.length) {
      needsUnit ||= draft.needsUnit;
      if (!ready) continue;
      if (!draft.draft) {
        skippedRows += draft.skippedRows;
        continue;
      }
      const fact = csvFactSignature(draft.draft.session);
      if (
        groupedHistory.length === 1 &&
        fact !== undefined &&
        csvFactSignature(groupedHistory[0]) === fact
      ) {
        duplicates++;
        continue;
      }
      const incoming = [
        {
          sourceKey: draft.draft.sourceKey,
          groupNumber: workout.externalGroupNumber,
          session: draft.draft.session,
        },
      ];
      holdOrSkip({
        kind: 'grouped-source',
        resolutionSupported: false,
        legacyId: groupedId!,
        reviewToken: JSON.stringify([groupedId, groupedHistory, incoming]),
        existing: groupedHistory,
        incoming,
      });
      continue;
    }
    const alias = workout.externalLegacyId;
    if (alias && historyByAlias.has(alias)) {
      const current = pending.get(alias) ?? { ready: true, rows: [] };
      current.ready &&= ready;
      if (draft.draft)
        current.rows.push({
          draft: draft.draft,
          groupNumber: workout.externalGroupNumber,
          skippedRows: draft.skippedRows,
        });
      else skippedRows += draft.skippedRows;
      pending.set(alias, current);
      needsUnit ||= draft.needsUnit;
      continue;
    }
    const matchedHistoryId =
      draft.draft && ready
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
    const candidateId = groupedId ?? workout.externalSingletonId;
    if (draft.draft && ready && candidateId) {
      const prior = index.sameStartImported(
        draft.draft.session.name,
        draft.draft.start,
      );
      if (prior.length) {
        const incoming = [
          {
            sourceKey: draft.draft.sourceKey,
            groupNumber: workout.externalGroupNumber,
            session: draft.draft.session,
          },
        ];
        holdOrSkip({
          kind: 'ambiguous-source',
          resolutionSupported: false,
          legacyId: candidateId,
          reviewToken: JSON.stringify([candidateId, prior, incoming]),
          existing: prior,
          incoming,
        });
        continue;
      }
    }
    skippedRows += draft.skippedRows;
    needsUnit ||= draft.needsUnit;
    if (draft.draft) {
      entries.push(draft.draft);
    }
  }
  for (const [legacyId, group] of pending) {
    if (!group.ready || !group.rows.length) continue;
    const existing = historyByAlias.get(legacyId)!;
    const fact =
      existing.length === 1 ? csvFactSignature(existing[0]) : undefined;
    const matches =
      fact === undefined
        ? []
        : group.rows.filter(
            ({ draft }) => csvFactSignature(draft.session) === fact,
          );
    if (existing.length !== 1 || matches.length !== 1) {
      const incoming = group.rows.map(({ draft, groupNumber }) => ({
        sourceKey: draft.sourceKey,
        groupNumber,
        session: draft.session,
      }));
      // A transient receipt bound to exact old data and the actual mapped
      // incoming values. Never persist or transfer this token externally.
      const reviewToken = JSON.stringify([legacyId, existing, incoming]);
      const resolution = identityResolutions.get(legacyId);
      const valid =
        resolution?.reviewToken === reviewToken &&
        resolution.choices.size === incoming.length &&
        incoming.every(({ sourceKey }) => {
          const choice = resolution.choices.get(sourceKey);
          return (
            choice === 'skip' || (choice === 'import' && existing.length === 1)
          );
        });
      if (!valid || !resolution) {
        identityConflicts.push({
          kind: 'legacy-group',
          resolutionSupported: existing.length === 1,
          legacyId,
          reviewToken,
          existing,
          incoming,
        });
        continue;
      }
      for (const row of group.rows) {
        if (resolution.choices.get(row.draft.sourceKey) === 'skip') {
          identitySkipped++;
          continue;
        }
        row.draft.explicitSeparate = true;
        if (row.draft.legacySourceKey)
          legacyMatches.set(row.draft.legacySourceKey, existing);
        entries.push(row.draft);
        skippedRows += row.skippedRows;
      }
      continue;
    }
    duplicates++;
    for (const row of group.rows) {
      if (row === matches[0]) continue;
      if (row.draft.legacySourceKey)
        legacyMatches.set(row.draft.legacySourceKey, existing);
      entries.push(row.draft);
      skippedRows += row.skippedRows;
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
    loadSamples,
    needsLoad: [...loadSamples.values()].some((sample) => {
      const choice = csvLoadChoice(sample, loads);
      return !choice || !csvLoad(sample, choice);
    }),
    unresolved: exercises.filter(
      (exercise) => exercise.exerciseId === undefined,
    ).length,
    entries,
    identityConflicts,
    identitySkipped,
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
            ...(draft.explicitSeparate
              ? { explicitSeparate: true as const }
              : {}),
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
          ...(draft.groupedSourceKey
            ? { groupedAlias: await csvImportId(draft.groupedSourceKey) }
            : {}),
        };
      }),
    );
    result.push(...batch);
  }
  return result;
}
