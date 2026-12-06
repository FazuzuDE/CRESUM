import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { TextInput } from 'react-native';
import { CalendarMonth } from '../../components/CalendarMonth';
import { ExercisePerformance } from '../../components/ExercisePerformance';
import { HomeCalendar } from '../../components/HomeCalendar';
import { filterHistory } from '../history-filter';
import { createLocalBackup } from '../local-backup';
import { calendarTime } from '../picker-date';
import { projectPeriodAnalytics } from '../progress-periods';
import { volumeTrendModel } from '../volume-trend';
import type { WorkoutSession, WorkoutState } from '../workout-model';
import { STATE_KEY, WorkoutRepository } from '../workout-repository';
import { WorkoutStore } from '../workout-store';
import { isPressable } from './pressable';

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));

const { act, create } = jest.requireActual('react-test-renderer');
const minute = 60_000;
const firstFinish = Date.UTC(2012, 11, 31, 22, 30);
const span = 4_500 * 1_440 * minute;
const now = firstFinish + span + 86_400_000;
const workout = (index: number, finishedAt: number): WorkoutSession => ({
  id: `session-${index}`,
  name: `Synthetic workout ${index}`,
  templateId: 'history-load',
  startedAt: finishedAt - 45 * minute,
  finishedAt,
  finishTimeContext: { utcOffsetMinutes: 120 },
  currentExerciseIndex: 0,
  restDurationSeconds: 90,
  exercises: [
    {
      id: 'bench',
      libraryId: 'barbell-bench-press',
      name: 'Barbell Bench Press',
      muscle: 'Chest',
      sets: [
        {
          id: 'a',
          weight: '50',
          reps: '10',
          completedAt: finishedAt - 30 * minute,
        },
        {
          id: 'b',
          weight: '60',
          reps: '8',
          completedAt: finishedAt - 25 * minute,
        },
      ],
    },
    {
      id: 'squat',
      libraryId: 'barbell-back-squat',
      name: 'Barbell Back Squat',
      muscle: 'Legs',
      sets: [
        {
          id: 'a',
          weight: '80',
          reps: '8',
          completedAt: finishedAt - 10 * minute,
        },
        {
          id: 'b',
          weight: String(90 + (index % 10)),
          reps: '5',
          completedAt: finishedAt - 5 * minute,
        },
      ],
    },
  ],
});

const digest = (history: WorkoutSession[]) =>
  createHash('sha256').update(JSON.stringify(history)).digest('hex');

const press = (view: ReturnType<typeof create>, label: string) =>
  act(async () => {
    view.root
      .findAll(isPressable)
      .find(
        (node: { props: { accessibilityLabel?: string } }) =>
          node.props.accessibilityLabel === label,
      )
      .props.onPress();
  });

it.each([1_000, 5_000, 10_000])(
  'keeps %i workouts usable and durable',
  async (size) => {
    const history = Array.from({ length: size }, (_, index) =>
      workout(index, firstFinish + Math.floor((index * span) / (size - 1))),
    );
    const initial: WorkoutState = {
      schemaVersion: 1,
      history,
      activeWorkout: null,
      templates: [],
    };
    const values = new Map([[STATE_KEY, JSON.stringify(initial)]]);
    const payloadBytes = Buffer.byteLength(values.get(STATE_KEY)!);
    const storage = {
      getItem: async (key: string) => values.get(key) ?? null,
      setItem: async (key: string, value: string) => {
        values.set(key, value);
      },
      removeItem: async (key: string) => {
        values.delete(key);
      },
    };
    const times = new Map<string, number>();
    const measure = async <T,>(label: string, run: () => T | Promise<T>) => {
      const start = performance.now();
      const result = await run();
      times.set(label, Math.round(performance.now() - start));
      return result;
    };
    const store = new WorkoutStore(new WorkoutRepository(storage));
    await measure('hydrateCold', () => store.load());
    expect(store.getSnapshot().ready).toBe(true);
    expect(store.getSnapshot().error).toBe('');
    const loaded = store.getSnapshot().data.history;
    expect(loaded).toHaveLength(size);
    const originalDigest = digest(loaded);
    await measure('hydrateWarm', () => store.load());
    expect(digest(store.getSnapshot().data.history)).toBe(originalDigest);

    const january = calendarTime(2013, 0, 1);
    const december = calendarTime(2012, 11, 1);
    const expectedJanuaryFirst = history
      .filter((entry) => entry.finishedAt! < Date.UTC(2013, 0, 1, 22))
      .map(({ id }) => id);
    let calendar: ReturnType<typeof create>;
    await measure('calendarOpen', () =>
      act(async () => {
        calendar = create(
          <HomeCalendar
            history={loaded}
            initialDate={december}
            now={now}
            onClose={() => {}}
          />,
        );
      }),
    );
    const month = () => calendar.root.findByType(CalendarMonth);
    await measure('calendarNextMonth', () => press(calendar, 'Next month'));
    expect(month().props).toMatchObject({ month: january, selected: january });
    expect(month().props.counts[january]).toBe(expectedJanuaryFirst.length);
    expect(month().props.counts[calendarTime(2012, 11, 31)]).toBeUndefined();
    expect(JSON.stringify(calendar.toJSON())).toContain('Synthetic workout 0');
    act(() => calendar.unmount());

    const dateMatches = filterHistory(loaded, {
      mode: 'range',
      count: 0,
      from: january,
      to: january,
    });
    expect(dateMatches.map(({ id }) => id)).toEqual(
      [...expectedJanuaryFirst].reverse(),
    );

    const { analytics, chart } = await measure('allTimeChart', () => {
      const analytics = projectPeriodAnalytics(loaded, 'ALL', now);
      return {
        analytics,
        chart: volumeTrendModel(
          analytics.workoutVolumes,
          firstFinish,
          now,
          340,
          140,
        ),
      };
    });
    expect(analytics.workoutCount).toBe(size);
    expect(analytics.totalVolume).toBe(size * 2_092.5);
    expect(chart.points).toHaveLength(size);
    expect(chart.points[0].data).toMatchObject({
      workoutId: 'session-0',
      volume: 2_070,
    });
    expect(chart.points.at(-1)?.data).toMatchObject({
      workoutId: `session-${size - 1}`,
      volume: 2_115,
    });

    let search: ReturnType<typeof create>;
    const options = () =>
      search.root
        .findAll(isPressable)
        .filter(
          (node: { props: { accessibilityLabel?: string } }) =>
            node.props.accessibilityLabel?.endsWith(' performance') &&
            node.props.accessibilityLabel.startsWith('View '),
        );
    await measure('historySearchOpen', async () => {
      await act(async () => {
        search = create(
          <ExercisePerformance history={loaded} period="ALL" now={now} />,
        );
      });
      await press(search, 'Choose exercise for logged performance');
    });
    expect(options()).toHaveLength(2);
    await measure('historySearchQuery', () =>
      act(() => {
        search.root.findByType(TextInput).props.onChangeText('bench press');
      }),
    );
    expect(
      options().map(
        (node: { props: { accessibilityLabel: string } }) =>
          node.props.accessibilityLabel,
      ),
    ).toEqual(['View Barbell Bench Press performance']);
    act(() => search.unmount());

    const fixtureDirectory = process.env.CRESUM_HISTORY_FIXTURE_DIR;
    if (fixtureDirectory) {
      const backup = await createLocalBackup(storage, now);
      await writeFile(
        join(fixtureDirectory, `cresum-history-${size}.json`),
        backup,
        { flag: 'wx' },
      );
    }

    const active = {
      ...workout(size, now),
      finishedAt: undefined,
      finishTimeContext: undefined,
    };
    await new WorkoutRepository(storage).save({
      ...initial,
      activeWorkout: active,
    });
    await store.load();
    const clock = jest.spyOn(Date, 'now').mockReturnValue(now);
    try {
      const completed = await measure('finish', () => store.finish());
      expect(completed?.id).toBe(active.id);
      expect(await store.finish()).toBeUndefined();
    } finally {
      clock.mockRestore();
    }
    const reopened = new WorkoutStore(new WorkoutRepository(storage));
    await measure('relaunchAfterFinish', () => reopened.load());
    const saved = reopened.getSnapshot().data;
    expect(saved.activeWorkout).toBeNull();
    expect(saved.history).toHaveLength(size + 1);
    expect(saved.history[0].id).toBe(active.id);
    expect(digest(saved.history.slice(1))).toBe(originalDigest);

    if (process.env.CRESUM_HISTORY_LOAD_REPORT === '1') {
      console.info(
        JSON.stringify({
          size,
          payloadBytes,
          peakRssKiB: process.resourceUsage().maxRSS,
          wallMs: Object.fromEntries(times),
        }),
      );
    }
  },
);
