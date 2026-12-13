import { cardioExerciseIds } from '../cardio-timer';
import { exportWorkoutHistoryCsv } from '../workout-csv-export';
import type { WorkoutSession } from '../workout-model';

it('exports completed sets, drop segments and cardio with stable IDs and original time contexts', () => {
  const workout: WorkoutSession = {
    id: 'workout-1',
    templateId: 'private-template',
    name: ' =1+1, "Тренировка"\r\nSession',
    currentExerciseIndex: 0,
    restDurationSeconds: 60,
    effort: 8,
    startedAt: 0,
    finishedAt: 60_000,
    startTimeContext: { utcOffsetMinutes: 330, timeZone: 'Asia/Kolkata' },
    finishTimeContext: { utcOffsetMinutes: -180 },
    exercises: [
      {
        id: 'exercise-1',
        libraryId: 'leg-press',
        name: '+Leg Press',
        muscle: 'Quads',
        sets: [
          { id: 'draft', weight: '100', reps: '12' },
          {
            id: 'set-1',
            type: 'working',
            weight: '22,5',
            reps: '8',
            otherSideReps: '7',
            completedAt: 25_000,
            performedToFailure: true,
            observedRestAfterMs: 1200,
            dropSegments: [
              { id: 'drop-1', weight: '15', reps: '10', otherSideReps: '9' },
            ],
          },
        ],
      },
      {
        id: 'exercise-2',
        libraryId: Object.values(cardioExerciseIds)[0],
        name: 'Cardio',
        muscle: 'Cardio',
        cardio: {
          exerciseId: Object.values(cardioExerciseIds)[0],
          elapsedMs: 12_345,
          goalSeconds: 60,
        },
        sets: [],
      },
    ],
  };
  const original = JSON.stringify(workout);
  const csv = exportWorkoutHistoryCsv([
    workout,
    { ...workout, id: 'active', finishedAt: undefined },
  ]);
  const prefix = `"workout-1","' =1+1, ""Тренировка""\r\nSession","1970-01-01T00:00:00.000Z",330,"Asia/Kolkata","1970-01-01T00:01:00.000Z",-180,,8`;
  expect(csv.startsWith('\uFEFFworkout_id,workout_name,started_at_utc,')).toBe(
    true,
  );
  expect(csv.split('\r\n', 1)[0].split(',')).toHaveLength(25);
  expect(csv).toContain(
    prefix +
      `,"exercise-1","leg-press","'+Leg Press","set","set-1",2,,,"working","1970-01-01T00:00:25.000Z",22.5,8,7,1,1200,\r\n`,
  );
  expect(csv).toContain(
    prefix +
      `,"exercise-1","leg-press","'+Leg Press","drop_segment","set-1",2,"drop-1",1,"working","1970-01-01T00:00:25.000Z",15,10,9,,,\r\n`,
  );
  expect(csv).toContain(
    prefix +
      `,"exercise-2","${workout.exercises[1].libraryId}","Cardio","cardio",` +
      ','.repeat(11) +
      '12345\r\n',
  );
  expect(csv).not.toMatch(/draft|active|private-template/);
  expect(JSON.stringify(workout)).toBe(original);
});
