import {
  cresumCsvLoadColumn,
  cresumCsvColumns,
  cresumCsvRestColumn,
} from './cresum-csv-format';
import { previewCresumCsv } from './cresum-csv-import';
import type { WorkoutSession } from './workout-model';
import { csvSourceWorkoutId } from './workout-snapshot-id';

export const MAX_WORKOUT_CSV_BYTES = 20 * 1024 * 1024;
export const MAX_CRESUM_CSV_BYTES = 40 * 1024 * 1024;
export const CSV_HEADER_READ_BYTES = 1024;
const MAX_RECORDS = 250_000;

export class WorkoutCsvError extends Error {
  constructor(readonly code: 'unsupported' | 'tooLarge' | 'read') {
    super(code);
  }
}

export type CsvRecord = { line: number; fields: string[]; malformed: boolean };
export type CsvWorkoutStart = { wallTime: number; offsetMinutes?: number };
type WeightUnit = 'kg' | 'lb';
type DistanceUnit = 'm' | 'km' | 'mi';
type SetType = 'normal' | 'warmup' | 'dropset' | 'failure';
type ExternalSource = 'Hevy' | 'Strong';
type Source = ExternalSource | 'CRESUM';

export type CsvWorkoutSet = {
  line: number;
  exercise: string;
  order?: number;
  type: SetType;
  weight?: number;
  weightUnit?: WeightUnit;
  reps?: number;
  seconds?: number;
  distance?: number;
  distanceUnit?: DistanceUnit;
  rpe?: number;
  notes?: string;
  superset?: string;
  repeated?: true;
};

export type CsvWorkout = {
  line: number;
  title: string;
  start: CsvWorkoutStart;
  end?: CsvWorkoutStart;
  durationSeconds?: number;
  notes?: string;
  sets: CsvWorkoutSet[];
  cresumSession?: WorkoutSession;
  cresumImportId?: string;
  externalGroupNumber?: string;
  externalSameStartGroup?: boolean;
  externalImportId?: string;
  externalSingletonId?: string;
  externalLegacyId?: string;
  possibleHistoryDuplicate: boolean;
  possibleFileDuplicate: boolean;
};

type CsvIssue = { line: number; type: 'invalid' | 'repeated'; column?: string };
export type WorkoutCsvPreview = {
  source: Source;
  workouts: CsvWorkout[];
  issues: CsvIssue[];
  skippedRows?: number;
};

// Keep physical line numbers even when a quoted field contains line breaks.
function* records(
  text: string,
  delimiter: string,
  preserveNewlines = false,
): Generator<CsvRecord, void> {
  let line = 1;
  let start = 1;
  let fields: string[] = [];
  let value = '';
  let quoted = false;
  let closed = false;
  let malformed = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '\r' || char === '\n') {
      const crlf = char === '\r' && text[i + 1] === '\n';
      if (crlf) i++;
      line++;
      if (quoted) {
        value += preserveNewlines ? (crlf ? '\r\n' : char) : '\n';
        continue;
      }
      if (fields.length || value.trim() || closed || malformed)
        yield { line: start, fields: [...fields, value], malformed };
      fields = [];
      value = '';
      closed = false;
      malformed = false;
      start = line;
    } else if (quoted) {
      if (char !== '"') value += char;
      else if (text[i + 1] === '"') {
        value += char;
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (char === delimiter) {
      // Avoid allocating an array proportional to a delimiter-only file.
      if (fields.length >= 128) malformed = true;
      else fields.push(value);
      value = '';
      closed = false;
    } else if (char === '"' && !value.length && !closed) {
      quoted = true;
    } else if (!closed || char.trim()) {
      if (closed || char === '"') malformed = true;
      value += char;
    }
  }
  if (fields.length || value.trim() || closed || quoted || malformed)
    yield {
      line: start,
      fields: [...fields, value],
      malformed: malformed || quoted,
    };
}

const MONTHS = [
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
];
export const csvNameKey = (name: string) =>
  name.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase();
const minuteKey = (name: string, time: number) =>
  JSON.stringify([csvNameKey(name), Math.floor(time / 60_000)]);

// A title/time match is only a candidate, not an identity. Compare the
// complete ordered factual workout payload before treating a weak match as
// a repeated cross-source record. Do not compare generated IDs or labels.
const comparableDecimal = (value: string) => {
  const match = /^(-?)([0-9]+)(?:\.([0-9]+))?$/.exec(value);
  if (!match) return value;
  const integer = match[2].replace(/^0+(?=[0-9])/, '');
  const fraction = (match[3] ?? '').replace(/0+$/, '');
  return (
    (integer === '0' && !fraction ? '' : match[1]) +
    integer +
    (fraction ? '.' + fraction : '')
  );
};
export const csvFactSignature = (session: Omit<WorkoutSession, 'id'>) => {
  const exercises = session.exercises.map((exercise) => [
    exercise.libraryId,
    exercise.cardio?.elapsedMs ?? null,
    exercise.sets
      .filter((set) => typeof set.completedAt === 'number')
      .map((set) => [
        set.type ?? 'working',
        comparableDecimal(set.weight),
        comparableDecimal(set.reps),
        set.otherSideReps === undefined
          ? null
          : comparableDecimal(set.otherSideReps),
        set.performedToFailure === true,
        set.dropSegments?.map(({ weight, reps, otherSideReps }) => [
          comparableDecimal(weight),
          comparableDecimal(reps),
          otherSideReps === undefined ? null : comparableDecimal(otherSideReps),
        ]) ?? [],
      ]),
  ]);
  if (
    !exercises.some(
      ([, elapsed, sets]) =>
        (typeof elapsed === 'number' && elapsed > 0) ||
        (Array.isArray(sets) && sets.length),
    )
  )
    return undefined;
  return JSON.stringify([
    session.finishedAt === undefined
      ? null
      : session.finishedAt - session.startedAt,
    exercises,
  ]);
};

type CsvFactCandidate = { id: string; time: number; fact: string };
export function csvHistoryIndex(
  history: readonly WorkoutSession[],
  compareFacts = false,
  trackExactImported = compareFacts,
) {
  const wallTimes = new Set<string>();
  const instants = new Set<string>();
  const wallFacts = new Map<string, CsvFactCandidate[]>();
  const instantFacts = new Map<string, CsvFactCandidate[]>();
  const exactImportedWall = new Map<string, WorkoutSession[]>();
  const exactImportedInstant = new Map<string, WorkoutSession[]>();
  const matched = new Set<string>();
  const ids = new Set<string>();
  const csvIds = new Set<string>();
  const addFact = (
    map: Map<string, CsvFactCandidate[]>,
    name: string,
    time: number,
    id: string,
    fact?: string,
  ) => {
    if (fact === undefined) return;
    const key = minuteKey(name, time);
    const candidates = map.get(key) ?? [];
    candidates.push({ id, time, fact });
    map.set(key, candidates);
  };
  const exactKey = (name: string, time: number) =>
    JSON.stringify([csvNameKey(name), time]);
  const addImported = (
    map: Map<string, WorkoutSession[]>,
    time: number,
    session: WorkoutSession,
  ) => {
    const key = exactKey(session.name, time);
    const group = map.get(key) ?? [];
    group.push(session);
    map.set(key, group);
  };
  const timeKey = (title: string, start: CsvWorkoutStart) =>
    minuteKey(title, start.wallTime - (start.offsetMinutes ?? 0) * 60_000);
  const add = (session: WorkoutSession) => {
    const offset =
      session.startTimeContext?.utcOffsetMinutes ??
      -new Date(session.startedAt).getTimezoneOffset();
    const fact = compareFacts ? csvFactSignature(session) : undefined;
    if (Number.isFinite(offset)) {
      const wallTime = session.startedAt + offset * 60_000;
      wallTimes.add(minuteKey(session.name, wallTime));
      addFact(wallFacts, session.name, wallTime, session.id, fact);
    }
    instants.add(minuteKey(session.name, session.startedAt));
    addFact(instantFacts, session.name, session.startedAt, session.id, fact);
    ids.add(session.id);
    const csvId = csvSourceWorkoutId(session.id);
    if (csvId) {
      csvIds.add(csvId);
      if (trackExactImported) {
        addImported(exactImportedInstant, session.startedAt, session);
        if (Number.isFinite(offset))
          addImported(
            exactImportedWall,
            session.startedAt + offset * 60_000,
            session,
          );
      }
    }
  };
  history.forEach(add);
  const hasId = (id: string) =>
    ids.has(id) || csvIds.has(csvSourceWorkoutId(id) ?? id);
  const sourceId = (id: string) => csvSourceWorkoutId(id) ?? id;
  return {
    add,
    hasId,
    reserveId: (id: string) => {
      matched.add(sourceId(id));
    },
    has: (title: string, start: CsvWorkoutStart, id?: string) =>
      (id !== undefined && hasId(id)) ||
      (start.offsetMinutes === undefined ? wallTimes : instants).has(
        timeKey(title, start),
      ),
    sameStartImported: (title: string, start: CsvWorkoutStart) =>
      (start.offsetMinutes === undefined
        ? exactImportedWall
        : exactImportedInstant
      ).get(
        exactKey(title, start.wallTime - (start.offsetMinutes ?? 0) * 60_000),
      ) ?? [],
    takeMatchingFacts: (
      session: Omit<WorkoutSession, 'id'>,
      start: CsvWorkoutStart,
    ) => {
      const fact = csvFactSignature(session);
      if (fact === undefined) return undefined;
      const candidates = (
        start.offsetMinutes === undefined ? wallFacts : instantFacts
      ).get(timeKey(session.name, start));
      const time = start.wallTime - (start.offsetMinutes ?? 0) * 60_000;
      const eligible = (candidate: CsvFactCandidate) =>
        candidate.fact === fact && !matched.has(sourceId(candidate.id));
      // Identical facts at a different start are not proof of identity.
      // A minute-only preview hint may flag these sessions, but do not omit one.
      const candidate = candidates?.find(
        (value) => value.time === time && eligible(value),
      );
      if (!candidate) return undefined;
      matched.add(sourceId(candidate.id));
      return candidate.id;
    },
  };
}

function readStart(value: string): CsvWorkoutStart | undefined {
  const iso =
    /^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}:\d{2}(?::\d{2})?)(?:\.\d{1,3})?\s*(Z|[+-]\d{2}:?\d{2})?$/i.exec(
      value,
    );
  const named =
    /^(\d{1,2})\s+([a-z]{3,9})\s+(\d{4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?)$/i.exec(
      value,
    );
  const us =
    /^(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?)\s*(AM|PM)$/i.exec(
      value,
    );
  const parts = iso ?? named ?? us;
  if (!parts) return;
  const year = Number(iso ? parts[1] : parts[3]);
  const month = named
    ? MONTHS.indexOf(parts[2].slice(0, 3).toLowerCase()) + 1
    : Number(us ? parts[1] : parts[2]);
  const day = Number(iso ? parts[3] : us ? parts[2] : parts[1]);
  const [hour, minute, seconds = 0] = parts[4].split(':').map(Number);
  if (
    year < 1900 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour > 23 ||
    minute > 59 ||
    seconds > 59
  )
    return;
  if (us && (hour < 1 || hour > 12)) return;
  const hours = us
    ? (hour % 12) + (parts[5].toUpperCase() === 'PM' ? 12 : 0)
    : hour;
  const wallTime = Date.UTC(year, month - 1, day, hours, minute, seconds);
  if (new Date(wallTime).getUTCDate() !== day) return;
  const zone = iso?.[5];
  if (!zone) return { wallTime };
  if (zone.toUpperCase() === 'Z') return { wallTime, offsetMinutes: 0 };
  const zoneHours = Number(zone.slice(1, 3));
  const zoneMinutes = Number(zone.slice(-2));
  if (zoneHours > 23 || zoneMinutes > 59) return;
  return {
    wallTime,
    offsetMinutes: (zone[0] === '-' ? -1 : 1) * (zoneHours * 60 + zoneMinutes),
  };
}

// A single comma or period is a decimal separator. Grouped numbers are ambiguous.
function decimal(value: string): number | undefined {
  if (!value) return;
  return /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(value)
    ? Number(value.replace(',', '.'))
    : NaN;
}

function strongDuration(value: string): number | undefined {
  if (!value) return;
  const clock = /^(?:(\d+):)?(\d{1,2}):([0-5]\d)$/.exec(value);
  if (clock) {
    const minutes = Number(clock[2]);
    if (clock[1] && minutes > 59) return NaN;
    return Number(clock[1] ?? 0) * 3600 + minutes * 60 + Number(clock[3]);
  }
  const match = /^(?:(\d+)\s*h\s*)?(?:(\d+)\s*m\s*)?(?:(\d+)\s*s)?$/i.exec(
    value,
  );
  if (!match) return NaN;
  return (
    Number(match[1] ?? 0) * 3600 +
    Number(match[2] ?? 0) * 60 +
    Number(match[3] ?? 0)
  );
}

function weightUnit(value: string): WeightUnit | undefined {
  if (/^(kg|kgs|kilograms?)$/i.test(value)) return 'kg';
  if (/^(lb|lbs|pounds?)$/i.test(value)) return 'lb';
}

const weightUnitKey = 'weight unit';
const hevyHeader = ['title', 'start_time', 'exercise_title', 'set_index'];
const strongHeader = ['workout name', 'date', 'exercise name', 'set order'];
const hevyTypes: Record<string, SetType> = {
  normal: 'normal',
  warmup: 'warmup',
  dropset: 'dropset',
  failure: 'failure',
};
const strongTypes: Record<string, SetType> = {
  w: 'warmup',
  d: 'dropset',
  f: 'failure',
};

function identify(text: string) {
  for (const delimiter of [',', ';', '\t']) {
    const rows = records(text, delimiter);
    const first = rows.next();
    if (first.done || first.value.malformed) continue;
    const header = first.value;
    const columns = header.fields.map((name) =>
      name.trim().replace(/\s+/g, ' ').toLowerCase(),
    );
    const hevy = hevyHeader.every((key) => columns.includes(key));
    const strong = strongHeader.every((key) => columns.includes(key));
    if ((hevy || strong) && new Set(columns).size === columns.length)
      return {
        rows,
        columns,
        source: (hevy ? 'Hevy' : 'Strong') as ExternalSource,
      };
  }
  throw new WorkoutCsvError('unsupported');
}

function adapter(source: ExternalSource, columns: string[]) {
  const indices = new Map(columns.map((name, index) => [name, index]));
  const has = (name: string) => indices.has(name);
  const hevy = source === 'Hevy';
  const [titleKey, dateKey, exerciseKey, orderKey] = hevy
    ? hevyHeader
    : strongHeader;
  // Resolve header aliases once. Keep the existing kg-before-lb diagnostic
  // order, but check for ambiguous values on each individual row.
  const weightColumns = columns.flatMap((key) => {
    if (!hevy && key === 'weight')
      return [{ key, unit: undefined, explicit: false }];
    const suffix = hevy
      ? /^weight_([a-z]+)$/.exec(key)?.[1]
      : /^weight *\(([^()]+)\)$/.exec(key)?.[1].trim();
    if (!suffix) return [];
    const unit = weightUnit(suffix);
    // Hevy can have unrelated weight_* metadata alongside the load.
    if (
      hevy &&
      !unit &&
      !/^(?:mg|g|grams?|oz|ounces?|st|stones?|t|tonnes?)$/.test(suffix)
    )
      return [];
    return [{ key, unit, explicit: true }];
  });
  const rank = (unit?: WeightUnit) =>
    unit === 'kg' ? 0 : unit === 'lb' ? 1 : 2;
  weightColumns.sort((a, b) => rank(a.unit) - rank(b.unit));
  const distanceKey = (
    hevy
      ? ['distance_km', 'distance_miles']
      : [
          'distance (meters)',
          'distance (metres)',
          'distance (m)',
          'distance (km)',
          'distance (kilometers)',
          'distance (mi)',
          'distance (miles)',
          'distance',
        ]
  ).find(has);
  const distanceUnit =
    distanceKey?.includes('km') || distanceKey?.includes('kilometers')
      ? 'km'
      : distanceKey?.includes('mi')
        ? 'mi'
        : distanceKey?.includes('(m')
          ? 'm'
          : undefined;
  const secondsKey = hevy ? 'duration_seconds' : 'seconds';
  const durationKey = has('duration (sec)') ? 'duration (sec)' : 'duration';
  return (record: CsvRecord) => {
    const get = (column?: string) =>
      column === undefined
        ? ''
        : (record.fields[indices.get(column) ?? -1] ?? '').trim();
    const title = get(titleKey);
    const start = readStart(get(dateKey));
    const exercise = get(exerciseKey);
    const orderText = get(orderKey).toLowerCase();
    if (!hevy && orderText === 'rest timer') return { ignore: true } as const;
    if (!title) return { invalidColumn: titleKey } as const;
    if (!start) return { invalidColumn: dateKey } as const;
    if (!exercise) return { invalidColumn: exerciseKey } as const;
    const order = /^\d+$/.test(orderText) ? Number(orderText) : undefined;
    const typeKey = hevy
      ? get('set_type').toLowerCase() || 'normal'
      : orderText;
    const types = hevy ? hevyTypes : strongTypes;
    const type = Object.hasOwn(types, typeKey) ? types[typeKey] : undefined;
    if (hevy && !type) return { invalidColumn: 'set_type' } as const;
    if (order === undefined ? hevy || !type : !Number.isSafeInteger(order))
      return { invalidColumn: orderKey } as const;
    const endText = get('end_time');
    const end = hevy && endText ? readStart(endText) : undefined;
    if (hevy && endText && !end) return { invalidColumn: 'end_time' } as const;
    const elapsed = end
      ? (end.wallTime -
          start.wallTime +
          (start.offsetMinutes !== undefined && end.offsetMinutes !== undefined
            ? (start.offsetMinutes - end.offsetMinutes) * 60_000
            : 0)) /
        1000
      : undefined;
    const durationSeconds = hevy
      ? elapsed
      : durationKey === 'duration (sec)'
        ? decimal(get(durationKey))
        : strongDuration(get(durationKey));
    const [load, conflict] = weightColumns.filter(({ key }) => get(key));
    if (conflict) return { invalidColumn: conflict.key } as const;
    if (load?.explicit && !load.unit)
      return { invalidColumn: load.key } as const;
    const weightKey = load?.key;
    const weight = decimal(get(weightKey));
    const headerUnit = load?.unit;
    const unitText = weight === undefined ? '' : get(weightUnitKey);
    const rowUnit = weightUnit(unitText);
    if (unitText && (!rowUnit || (headerUnit && rowUnit !== headerUnit)))
      return { invalidColumn: weightUnitKey } as const;
    const reps = decimal(get('reps'));
    const seconds = decimal(get(secondsKey));
    const distance = decimal(get(distanceKey));
    const rpe = decimal(get('rpe'));
    if (reps !== undefined && !Number.isSafeInteger(reps))
      return { invalidColumn: 'reps' } as const;
    if (rpe !== undefined && rpe > 10) return { invalidColumn: 'rpe' } as const;
    const metrics = [
      [weightKey, weight],
      ['reps', reps],
      [secondsKey, seconds],
      [distanceKey, distance],
      ['rpe', rpe],
      [hevy ? 'end_time' : durationKey, durationSeconds],
    ] as const;
    const invalidColumn = metrics.find(
      ([column, number]) =>
        number !== undefined &&
        (!Number.isFinite(number) || (column !== weightKey && number < 0)),
    )?.[0];
    if (invalidColumn) return { invalidColumn } as const;
    const set: CsvWorkoutSet = {
      line: record.line,
      exercise,
      order,
      type: type ?? 'normal',
      weight,
      weightUnit: headerUnit ?? rowUnit,
      reps,
      seconds,
      distance,
      distanceUnit: distance === undefined ? undefined : distanceUnit,
      rpe,
      notes: get(hevy ? 'exercise_notes' : 'notes') || undefined,
      superset: get('superset_id') || undefined,
    };
    return {
      key: JSON.stringify([
        csvNameKey(title),
        start.wallTime,
        start.offsetMinutes,
        get('workout #'),
      ]),
      title,
      start,
      end,
      durationSeconds,
      externalGroupNumber: get('workout #') || undefined,
      set,
      notes: get(hevy ? 'description' : 'workout notes') || undefined,
    } as const;
  };
}

function* boundedRecords(rows: Iterable<CsvRecord>) {
  let count = 0;
  for (const row of rows) {
    if (++count > MAX_RECORDS) throw new WorkoutCsvError('tooLarge');
    yield row;
  }
}

export function cresumCsvColumnCount(prefix: string): number | undefined {
  const header = records(prefix.replace(/^\uFEFF/, ''), ',').next().value;
  if (
    header &&
    !header.malformed &&
    (header.fields.length === cresumCsvColumns.length ||
      (header.fields.length === cresumCsvColumns.length + 2 &&
        header.fields.at(-2) === cresumCsvRestColumn &&
        header.fields.at(-1) === cresumCsvLoadColumn) ||
      (header.fields.length === cresumCsvColumns.length + 1 &&
        header.fields.at(-1) === cresumCsvRestColumn)) &&
    cresumCsvColumns.every((column, i) => column === header.fields[i])
  )
    return header.fields.length;
}

export function previewWorkoutCsv(
  text: string,
  history: readonly WorkoutSession[],
): WorkoutCsvPreview {
  if (text.length > MAX_CRESUM_CSV_BYTES) throw new WorkoutCsvError('tooLarge');
  const columnCount = cresumCsvColumnCount(
    text.slice(0, CSV_HEADER_READ_BYTES),
  );
  if (text.length > MAX_WORKOUT_CSV_BYTES && !columnCount)
    throw new WorkoutCsvError('tooLarge');
  const payload = text.replace(/^\uFEFF/, '');
  if (columnCount) {
    const rows = records(payload, ',', true);
    rows.next();
    const index = csvHistoryIndex(history);
    return previewCresumCsv(boundedRecords(rows), index.hasId, columnCount);
  }
  const { rows, columns, source } = identify(payload);
  const read = adapter(source, columns);
  const workouts = new Map<
    string,
    { workout: CsvWorkout; setKeys: Set<string> }
  >();
  const historyIndex = csvHistoryIndex(history);
  const issues: CsvIssue[] = [];
  for (const record of boundedRecords(rows)) {
    if (record.malformed || record.fields.length !== columns.length) {
      issues.push({ line: record.line, type: 'invalid' });
      continue;
    }
    const row = read(record);
    if (row.ignore) continue;
    if (!row.set) {
      issues.push({
        line: record.line,
        type: 'invalid',
        column: row.invalidColumn,
      });
      continue;
    }
    let group = workouts.get(row.key);
    if (!group) {
      const { title, start, end, notes, durationSeconds, externalGroupNumber } =
        row;
      const possibleHistoryDuplicate = historyIndex.has(title, start);
      group = {
        workout: {
          line: record.line,
          title,
          start,
          end,
          notes,
          durationSeconds,
          externalGroupNumber,
          sets: [],
          possibleHistoryDuplicate,
          possibleFileDuplicate: false,
        },
        setKeys: new Set<string>(),
      };
      workouts.set(row.key, group);
    }
    const { line, ...set } = row.set;
    let repeated: true | undefined;
    // Strong's non-numbered warmups and drop sets may legitimately be identical.
    if (set.order !== undefined) {
      const key = JSON.stringify(set);
      if (group.setKeys.has(key)) {
        group.workout.possibleFileDuplicate = true;
        issues.push({ line, type: 'repeated' });
        repeated = true;
      }
      group.setKeys.add(key);
    }
    group.workout.sets.push(repeated ? { ...row.set, repeated } : row.set);
  }
  const grouped = [...workouts.values()].map(({ workout }) => workout);
  const sessionsByStart = new Map<string, CsvWorkout>();
  const exactGroups = new Map<string, CsvWorkout>();
  for (const workout of grouped) {
    const exactKey = JSON.stringify([
      csvNameKey(workout.title),
      workout.start.wallTime,
      workout.start.offsetMinutes,
    ]);
    const exact = exactGroups.get(exactKey);
    if (exact) {
      exact.externalSameStartGroup = true;
      workout.externalSameStartGroup = true;
    } else exactGroups.set(exactKey, workout);
    const { offsetMinutes, wallTime } = workout.start;
    const sameStart =
      (offsetMinutes === undefined ? 'wall:' : 'offset:') +
      minuteKey(workout.title, wallTime - (offsetMinutes ?? 0) * 60_000);
    const previous = sessionsByStart.get(sameStart);
    if (previous) {
      previous.possibleFileDuplicate = true;
      workout.possibleFileDuplicate = true;
    } else {
      sessionsByStart.set(sameStart, workout);
    }
  }
  return { source, workouts: grouped, issues };
}
