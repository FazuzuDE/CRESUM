import { previewWorkoutCsv } from '../workout-csv-preview';
import type { WorkoutSession } from '../workout-model';

const hevyHeader =
  'title,start_time,end_time,description,exercise_title,superset_id,exercise_notes,set_index,set_type,weight_kg,reps,distance_km,duration_seconds,rpe';
const strongHeader =
  '"Workout #";"Date";"Workout Name";"Duration (sec)";"Exercise Name";"Set Order";"Weight (kg)";"Reps";"RPE";"Distance (meters)";"Seconds";"Notes";"Workout Notes"';

const existing: WorkoutSession = {
  id: 'existing',
  templateId: 'original',
  name: 'Upper, day',
  startedAt: Date.UTC(2026, 6, 15, 7, 52, 40),
  finishedAt: Date.UTC(2026, 6, 15, 8, 30),
  startTimeContext: { utcOffsetMinutes: 120 },
  currentExerciseIndex: 0,
  restDurationSeconds: 0,
  exercises: [],
};

it('groups Hevy sets and reports physical line numbers for malformed and repeated rows', () => {
  const first =
    '"Upper, day","15 Jul 2026, 09:52","15 Jul 2026, 10:30","Two\r\nlines",Bench Press,1,"Felt ""good""",0,normal,52.5,8,,,8.5';
  const second =
    '"Upper, day","15 Jul 2026, 09:52","15 Jul 2026, 10:30",,Bench Press,1,,1,normal,55,6,,,';
  const invalid =
    '"Upper, day","15 Jul 2026, 09:52","15 Jul 2026, 10:30",,Bench Press,,,2,normal,wrong,5,,,';
  const input =
    '\uFEFF' +
    [hevyHeader, '', first, second, second, invalid, 'missing,columns'].join(
      '\r\n',
    );
  const before = JSON.stringify(existing);
  const result = previewWorkoutCsv(input, [existing]);
  expect(result.source).toBe('Hevy');
  expect(result.workouts).toHaveLength(1);
  const [workout] = result.workouts;
  expect(workout).toMatchObject({
    title: 'Upper, day',
    durationSeconds: 2280,
    start: { wallTime: Date.UTC(2026, 6, 15, 9, 52) },
    notes: 'Two\nlines',
    possibleFileDuplicate: true,
    possibleHistoryDuplicate: true,
  });
  expect(workout.sets).toHaveLength(3);
  expect(workout.sets[0]).toMatchObject({
    exercise: 'Bench Press',
    weight: 52.5,
    weightUnit: 'kg',
    reps: 8,
    rpe: 8.5,
    notes: 'Felt "good"',
    superset: '1',
  });
  expect(result.issues).toEqual([
    { line: 6, type: 'repeated' },
    { line: 7, type: 'invalid', column: 'weight_kg' },
    { line: 8, type: 'invalid' },
  ]);
  expect(JSON.stringify(existing)).toBe(before);
});

it('reads Hevy lb and miles from the header and compares timestamps with offsets as instants', () => {
  const input = [
    hevyHeader
      .replace('weight_kg', 'weight_lbs')
      .replace('distance_km', 'distance_miles'),
    '"Upper, day",2026-07-15T07:52:30Z,2026-07-15T09:30:30+01:00,,Run,,,0,warmup,0,,2.2,740,',
    'Different name,2026-07-15T07:52:30Z,2026-07-15T08:30:30Z,,Row,,,0,normal,40,9,,,',
  ].join('\n');
  const { workouts, issues } = previewWorkoutCsv(input, [existing]);
  expect(issues).toEqual([]);
  expect(workouts[0]).toMatchObject({
    possibleHistoryDuplicate: true,
    durationSeconds: 2280,
  });
  expect(workouts[1].possibleHistoryDuplicate).toBe(false);
  expect(workouts[0].sets[0]).toMatchObject({
    type: 'warmup',
    weightUnit: 'lb',
    distance: 2.2,
    distanceUnit: 'mi',
    seconds: 740,
  });
});

it('handles Strong 6 semicolons, decimal commas, numeric workout IDs and rest events', () => {
  const result = previewWorkoutCsv(
    [
      strongHeader,
      '42;2026-10-05 13:15:40;Legs;1800;Cycling;1;;0;7,5;8000;780;Easy;Evening',
      '42;2026-10-05 13:15:40;Legs;1800;Cycling;Rest Timer;;;;;60;;Evening',
      '42;2026-10-05 13:15:40;Legs;1800;Squat;W;62,5;5;;;;;Evening',
      '42;2026-10-05 13:15:40;Legs;1800;Squat;W;62,5;5;;;;;Evening',
      '43;2026-10-05 13:15:40;Legs;1800;Cycling;1;;0;7,5;8000;780;Easy;Evening',
    ].join('\n'),
    [],
  );
  expect(result.source).toBe('Strong');
  expect(result.issues).toEqual([]);
  expect(
    result.workouts.map((workout) => workout.possibleFileDuplicate),
  ).toEqual([true, true]);
  const [workout] = result.workouts;
  expect(workout).toMatchObject({
    title: 'Legs',
    durationSeconds: 1800,
    notes: 'Evening',
  });
  expect(workout.sets).toHaveLength(3);
  expect(workout.sets[0]).toMatchObject({
    distance: 8000,
    distanceUnit: 'm',
    seconds: 780,
    rpe: 7.5,
  });
  expect(workout.sets[1]).toMatchObject({
    type: 'warmup',
    weight: 62.5,
    weightUnit: 'kg',
  });
});

it('reads legacy Strong duration and row units without guessing missing units', () => {
  const result = previewWorkoutCsv(
    [
      'Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Weight Unit,Reps,Distance,Seconds,Notes,Workout Notes,RPE',
      '12/5/2026 9:05 AM,Pull,1h 5m,Row,1,80,lbs,10,,,Easy,,6',
      '12/5/2026 9:05 AM,Pull,1h 5m,Row,D,65,,5,,,Drop,,',
    ].join('\n'),
    [],
  );
  expect(result.issues).toEqual([]);
  expect(result.workouts[0]).toMatchObject({
    durationSeconds: 3900,
    start: { wallTime: Date.UTC(2026, 11, 5, 9, 5) },
  });
  expect(result.workouts[0].sets[0]).toMatchObject({
    weight: 80,
    weightUnit: 'lb',
  });
  expect(result.workouts[0].sets[1]).toMatchObject({
    type: 'dropset',
    weight: 65,
    weightUnit: undefined,
  });
});

it('rejects unsupported headers and surfaces invalid calendar dates and unterminated quotes', () => {
  expect(() =>
    previewWorkoutCsv('title,weight_kg\nBody weight,75', []),
  ).toThrow('unsupported');
  const preview = previewWorkoutCsv(
    [
      hevyHeader,
      'Workout,2026-02-31 13:20:00,,,Row,,,0,normal,10,5,,,',
      '"Unclosed',
    ].join('\n'),
    [],
  );
  expect(preview.workouts).toEqual([]);
  expect(preview.issues).toEqual([
    { line: 2, type: 'invalid', column: 'start_time' },
    { line: 3, type: 'invalid' },
  ]);
});

it('reports ambiguous loads and contradictory or unsupported units without dropping valid sets', () => {
  const result = previewWorkoutCsv(
    [
      'Date,Workout Name,Exercise Name,Set Order,Weight (lb),Weight (kg),Weight,Weight Unit,Reps',
      '2026-07-15T09:52:00Z,Pull,Row,1,100,45,,,8',
      '2026-07-15T09:52:00Z,Pull,Row,2,,45,,lbs,8',
      '2026-07-15T09:52:00Z,Pull,Row,3,,,10,stone,8',
      '2026-07-15T09:52:00Z,Pull,Row,4,0, , ,LBS,8',
      '2026-07-15T09:52:00Z,Pull,Row,5,,,-10,,8',
      '2026-07-15T09:52:00Z,Pull,Row,6,,,,kg,8',
      '2026-07-15T09:52:00Z,Pull,Row,7,wrong,,,,8',
    ].join('\n'),
    [],
  );
  expect(result.issues).toEqual([
    { line: 2, type: 'invalid', column: 'weight (lb)' },
    { line: 3, type: 'invalid', column: 'weight unit' },
    { line: 4, type: 'invalid', column: 'weight unit' },
    { line: 8, type: 'invalid', column: 'weight (lb)' },
  ]);
  expect(
    result.workouts[0].sets.map((s) => [s.order, s.weight, s.weightUnit]),
  ).toEqual([
    [4, 0, 'lb'],
    [5, -10, undefined],
    [6, undefined, undefined],
  ]);
});

it('respects zeros, empty values, aliases and conflicting unit hints without treating metadata as a load', () => {
  const result = previewWorkoutCsv(
    [
      'Date,Workout Name,Exercise Name,Set Order,Weight (kg),Weight ( kgs ),Weight Unit,Weight Notes,Reps',
      '2026-07-15T09:52:00Z,Pull,Row,1,,0,kg,ok,8',
      '2026-07-15T09:52:00Z,Pull,Row,2,,,,ok,8',
      '2026-07-15T09:52:00Z,Pull,Row,3,,40,lb,ok,8',
      '2026-07-15T09:52:00Z,Pull,Row,4,50,50,,ok,8',
    ].join('\n'),
    [],
  );
  expect(result.issues).toEqual([
    { line: 4, type: 'invalid', column: 'weight unit' },
    { line: 5, type: 'invalid', column: 'weight ( kgs )' },
  ]);
  expect(result.workouts[0].sets.map((s) => [s.weight, s.weightUnit])).toEqual([
    [0, 'kg'],
    [undefined, undefined],
  ]);
});
