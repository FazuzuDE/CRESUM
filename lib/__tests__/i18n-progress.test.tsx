import { RawLoadTrend } from '../../components/RawLoadTrend';
import { Modal, Text, TextInput } from 'react-native';
import { MuscleProgress } from '../../components/MuscleProgress';
import { MuscleMap } from '../../components/MuscleMap';
import { ExerciseStatistics } from '../../components/ExerciseStatistics';
import { ExercisePerformance } from '../../components/ExercisePerformance';
import { BodyWeight } from '../../components/BodyWeight';
import { TrainingVolume } from '../../components/TrainingVolume';
import { ProgressScrollView } from '../../components/ProgressScrollView';
import { projectBilateralReps } from '../widget-metrics';
import { VolumeTrendChart } from '../../components/VolumeTrendChart';
import { EstimatedOneRepMaxSeries } from '../../components/EstimatedOneRepMaxSeries';
import { projectEstimatedOneRepMaxSeries } from '../exercise-performance';
import { Dock } from '../../components/Dock';
import App from '../../app/index';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STATE_KEY } from '../workout-repository';
import { AppButton } from '../../components/AppButton';
import { LocalizationProvider } from '../../components/LocalizationProvider';
import { LocaleStore } from '../i18n/preference-store';
import { createTranslator } from '../i18n/engine';
import { catalogLabel } from '../i18n/catalog';
import { projectMuscleParticipation } from '../muscle-participation';
import { projectExerciseStatistics } from '../exercise-statistics';
import type { WorkoutSession } from '../workout-model';
import { isPressable } from './pressable';
const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);
const now = new Date(2026, 9, 22, 12).getTime();
const history: WorkoutSession[] = [
  {
    id: 'saved-localization',
    templateId: 'custom',
    name: 'CUSTOM workout',
    startedAt: now - 3600000,
    finishedAt: now - 100,
    currentExerciseIndex: 0,
    restDurationSeconds: 90,
    exercises: [
      {
        id: 'bench-snapshot',
        libraryId: 'bench',
        name: 'CUSTOM bench',
        muscle: 'Historical muscle',
        sets: [
          { id: 'one', weight: '50.25', reps: '8', completedAt: now - 500 },
          { id: 'two', weight: '40', reps: '10', completedAt: now - 400 },
        ],
      },
      {
        id: 'unknown',
        libraryId: 'custom-unknown',
        name: 'CUSTOM unknown',
        muscle: 'Saved',
        sets: [
          {
            id: 'custom-set',
            weight: '12.5',
            reps: '6',
            completedAt: now - 300,
          },
        ],
      },
    ],
  },
];
const setup = async (element: React.ReactNode) => {
  const locale = new LocaleStore(
    {
      getItem: async () => JSON.stringify({ version: 1, preference: 'ru' }),
      setItem: async () => {},
    },
    () => ['en'],
  );
  let view: ReturnType<typeof create>;
  await act(async () => {
    view = create(
      <LocalizationProvider store={locale}>{element}</LocalizationProvider>,
    );
  });
  const button = async (title: string) => {
    const found = view!.root
      .findAllByType(AppButton)
      .find((n: { props: { title: string } }) => n.props.title === title);
    expect(found).toBeDefined();
    await act(async () => {
      await found!.props.onPress();
    });
  };
  const press = async (label: string) => {
    const found = view!.root
      .findAll(isPressable)
      .find(
        (n: { props: { accessibilityLabel?: string } }) =>
          n.props.accessibilityLabel === label,
      );
    expect(found).toBeDefined();
    await act(async () => {
      await found!.props.onPress();
    });
  };
  return {
    view: view!,
    locale,
    button,
    press,
    text: () => JSON.stringify(view!.toJSON()),
  };
};
it('translates the selected muscle, its function and source sets without losing the selected muscle or rewriting history', async () => {
  const before = JSON.stringify(history),
    metrics = JSON.stringify(
      projectMuscleParticipation(history, undefined, '7d', now),
    );
  const ui = await setup(
    <MuscleProgress history={history} now={now} onOverview={() => {}} />,
  );
  try {
    expect(ui.text()).toContain('3 выполненных подхода');
    expect(ui.text()).toContain('1 выполненный подход не имеет привязки');
    await act(async () =>
      ui.view.root.findByType(MuscleMap).props.onSelect('chest'),
    );
    await ui.button('Показать выполненные подходы');
    for (const next of ['de', 'fr', 'en', 'ru'] as const) {
      await act(async () => {
        await ui.locale.select(next);
      });
      expect(ui.view.root.findAllByType(MuscleMap)[0].props.selected).toBe(
        'chest',
      );
      expect(ui.text()).toContain('CUSTOM bench');
      expect(ui.text()).toContain('CUSTOM workout');
      expect(ui.text()).toContain(
        catalogLabel(next, 'muscle', 'chest', 'Chest'),
      );
      expect(ui.text()).toContain(
        createTranslator(next)('muscle.action.chest'),
      );
      expect(
        JSON.stringify(
          projectMuscleParticipation(history, undefined, '7d', now),
        ),
      ).toBe(metrics);
    }
    expect(JSON.stringify(history)).toBe(before);
  } finally {
    act(() => ui.view.unmount());
  }
});
it('retains exercise period, metric and open completed-set details across language changes', async () => {
  const before = JSON.stringify(
    projectExerciseStatistics(
      history,
      '1W',
      now,
      'canonical:barbell-bench-press',
      'volume',
    ),
  );
  const ui = await setup(
    <ExerciseStatistics
      history={history}
      exerciseId="barbell-bench-press"
      name="CUSTOM bench"
      now={now}
    />,
  );
  try {
    await ui.press('Период упражнения 1Н');
    await ui.press('Показатель упражнения: Объём');
    await ui.press('Просмотреть подходы CUSTOM workout saved-localization');
    await act(async () => {
      await ui.locale.select('de');
    });
    expect(ui.text()).toContain('Erfasste Sätze');
    expect(ui.text()).toContain('CUSTOM bench');
    expect(ui.text()).toContain('50,25');
    await ui.press('Zurück zur Übungsstatistik');
    const selected = ui.view.root
      .findAll(isPressable)
      .filter(
        (n: { props: { accessibilityState?: { selected?: boolean } } }) =>
          n.props.accessibilityState?.selected,
      );
    expect(
      selected.map(
        (n: { props: { accessibilityLabel: string } }) =>
          n.props.accessibilityLabel,
      ),
    ).toEqual(
      expect.arrayContaining(['Übungszeitraum 1W', 'Übungskennzahl: Volumen']),
    );
    expect(
      JSON.stringify(
        projectExerciseStatistics(
          history,
          '1W',
          now,
          'canonical:barbell-bench-press',
          'volume',
        ),
      ),
    ).toBe(before);
  } finally {
    act(() => ui.view.unmount());
  }
});
it('preserves a historical unknown exercise search and logged-set selection', async () => {
  const ui = await setup(
    <ExercisePerformance history={history} period="1M" now={now} />,
  );
  try {
    await ui.press('Выбрать упражнение для истории результатов');
    await act(async () => {
      ui.view.root.findByType(TextInput).props.onChangeText('CUSTOM unknown');
      await ui.locale.select('fr');
    });
    expect(ui.view.root.findByType(TextInput).props.value).toBe(
      'CUSTOM unknown',
    );
    await ui.press('Voir les résultats de CUSTOM unknown');
    await ui.press('Voir les séries enregistrées');
    await act(async () => {
      await ui.locale.select('de');
    });
    expect(ui.text()).toContain('CUSTOM unknown');
    expect(ui.text()).toContain('CUSTOM workout');
    expect(ui.text()).toContain('12,5');
  } finally {
    act(() => ui.view.unmount());
  }
});
it('preserves an exact body-weight draft and translates validation and save errors', async () => {
  const record = jest.fn(async () => {
    throw Error('SECRET_DIAGNOSTIC');
  });
  const ui = await setup(
    <BodyWeight
      entries={[]}
      busy={false}
      onRecord={record}
      onRetry={() => {}}
      period="1M"
      now={now}
    />,
  );
  try {
    await ui.button('Добавить измерение');
    await act(async () => {
      ui.view.root.findByType(TextInput).props.onChangeText('72,');
      await ui.locale.select('de');
    });
    expect(ui.view.root.findByType(TextInput).props.value).toBe('72,');
    await ui.button('Messung speichern');
    expect(record).not.toHaveBeenCalled();
    expect(ui.text()).toContain('Gib ein gültiges Körpergewicht');
    await act(async () => {
      ui.view.root.findByType(TextInput).props.onChangeText('72,5');
    });
    await ui.button('Messung speichern');
    await act(async () => {
      await ui.locale.select('fr');
    });
    expect(ui.view.root.findByType(TextInput).props.value).toBe('72,5');
    expect(ui.text()).toContain('Impossible d’enregistrer la mesure');
    expect(ui.text()).not.toContain('SECRET_DIAGNOSTIC');
  } finally {
    act(() => ui.view.unmount());
  }
});
it('uses Russian completed-set plural forms', () => {
  const t = createTranslator('ru');
  expect(
    [0, 1, 2, 5, 21].map((count) => t('muscle.completed', { count })),
  ).toEqual([
    '0 выполненных подходов',
    '1 выполненный подход',
    '2 выполненных подхода',
    '5 выполненных подходов',
    '21 выполненный подход',
  ]);
});

it('keeps the overview period and stored records when switching sections and languages in the real app', async () => {
  await AsyncStorage.clear();
  const clock = jest.spyOn(Date, 'now').mockReturnValue(now);
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history,
      templates: [],
    }),
  );
  const ui = await setup(<App />);
  try {
    const stored = await AsyncStorage.getItem(STATE_KEY);
    await act(async () => {
      ui.view.root.findByType(Dock).props.onChange('progress');
    });
    expect(ui.text()).toContain('Объём и расчётные силовые рекорды');
    await ui.press('Период прогресса 3М');
    expect(ui.view.root.findByType(TrainingVolume).props.period).toBe('3M');
    await ui.press('Мышцы');
    await act(async () => {
      await ui.locale.select('fr');
    });
    await act(async () =>
      ui.view.root
        .findAll(isPressable)
        .find(
          (n: { props: { testID?: string } }) =>
            n.props.testID === 'progress-muscle-back',
        )!
        .props.onPress(),
    );
    expect(ui.view.root.findByType(TrainingVolume).props.period).toBe('3M');
    expect(ui.text()).toContain('Volume et records de force estimés');
    expect(ui.text()).toContain('CUSTOM bench');
    expect(await AsyncStorage.getItem(STATE_KEY)).toBe(stored);
  } finally {
    act(() => ui.view.unmount());
    clock.mockRestore();
  }
});

it('retains a selected chart point and honest one-point and empty states across locales', async () => {
  const workouts = [
    {
      workoutId: 'first',
      workoutName: 'CUSTOM first',
      finishedAt: now - 500000,
      volume: 50.25,
    },
    {
      workoutId: 'second',
      workoutName: 'CUSTOM second',
      finishedAt: now - 100,
      volume: 100,
    },
  ];
  const ui = await setup(
    <VolumeTrendChart workouts={workouts} start={now - 86400000} end={now} />,
  );
  try {
    const chart = () =>
      ui.view.root
        .findAll(isPressable)
        .find(
          (n: { props: { accessibilityRole?: string } }) =>
            n.props.accessibilityRole === 'adjustable',
        )!;
    await act(async () => {
      chart().props.onAccessibilityAction({
        nativeEvent: { actionName: 'decrement' },
      });
    });
    expect(chart().props.accessibilityLabel).toContain('CUSTOM first');
    await act(async () => {
      await ui.locale.select('de');
    });
    expect(chart().props.accessibilityLabel).toContain('CUSTOM first');
    expect(chart().props.accessibilityLabel).toContain('50,25');
  } finally {
    act(() => ui.view.unmount());
  }
  const single = await setup(
    <VolumeTrendChart
      workouts={[workouts[0]]}
      start={now - 86400000}
      end={now}
    />,
  );
  try {
    expect(single.text()).toContain(
      'Сохранена одна тренировка; кривой пока нет.',
    );
  } finally {
    act(() => single.view.unmount());
  }
  const empty = await setup(
    <ExerciseStatistics
      history={[]}
      exerciseId="unknown"
      name="CUSTOM unknown"
      now={now}
    />,
  );
  try {
    expect(empty.text()).toContain(
      'Нет выполненных подходов этого упражнения за период.',
    );
  } finally {
    act(() => empty.view.unmount());
  }
});

it('keeps source-weight precision in statistics and estimated-record charts and rows', async () => {
  const precise = structuredClone(history);
  precise[0].exercises[0].sets[0].weight = '50.12345678912346';
  const stats = await setup(
    <ExerciseStatistics
      history={precise}
      exerciseId="barbell-bench-press"
      name="CUSTOM bench"
      now={now}
    />,
  );
  try {
    await act(async () => {
      await stats.locale.select('en');
    });
    await stats.press('View CUSTOM workout sets saved-localization');
    expect(stats.text()).toContain(
      'From 50.12345678912346 kg × 8 · Epley estimate',
    );
  } finally {
    act(() => stats.view.unmount());
  }
  const points = projectEstimatedOneRepMaxSeries(
    precise,
    '1M',
    now,
    'canonical:barbell-bench-press',
  );
  const series = await setup(
    <EstimatedOneRepMaxSeries points={points} period="1M" now={now} />,
  );
  try {
    const chart = series.view.root
      .findAll(isPressable)
      .find(
        (n: { props: { accessibilityRole?: string } }) =>
          n.props.accessibilityRole === 'adjustable',
      )!;
    expect(chart.props.accessibilityLabel).toContain('50,12345678912346');
    await series.press('Показать 1 точку расчётного 1ПМ за 1М');
    const sheet = series.view.root.findByType(Modal);
    const labels = sheet
      .findAllByType(Text)
      .map((node: ReturnType<typeof create>['root']) => node.props.children);
    expect(labels).toEqual(
      expect.arrayContaining([
        expect.stringContaining('По 50,12345678912346 кг × 8'),
      ]),
    );
  } finally {
    act(() => series.view.unmount());
  }
});

it('localizes canonical exercise names in the Thai muscle history and preserves renamed exercises', async () => {
  const original = history[0].exercises[0];
  const records = [
    {
      ...history[0],
      exercises: [
        original,
        {
          ...original,
          id: 'canonical-bench',
          libraryId: 'barbell-bench-press',
          name: 'Barbell Bench Press',
        },
      ],
    },
  ];
  const before = JSON.stringify(records);
  const ui = await setup(
    <MuscleProgress history={records} now={now} onOverview={() => {}} />,
  );
  try {
    await act(async () => {
      await ui.locale.select('th');
      ui.view.root.findByType(MuscleMap).props.onSelect('chest');
    });
    await ui.button(createTranslator('th')('muscle.showSets'));
    expect(ui.text()).toContain('เบนช์เพรสบาร์เบล');
    expect(ui.text()).toContain('CUSTOM bench');
    expect(JSON.stringify(records)).toBe(before);
  } finally {
    act(() => ui.view.unmount());
  }
});

it('uses localized four- and eight-week controls and empty chart text on language changes', async () => {
  const change = jest.fn();
  const ui = await setup(
    <RawLoadTrend
      entries={[]}
      now={now}
      weeks={8}
      onChange={change}
      onOpen={() => {}}
    />,
  );
  try {
    for (const [language, four, eight] of [
      ['ru', '4 недели', '8 недель'],
      ['pl', '4 tygodnie', '8 tygodni'],
      ['ar', '٤ أسابيع', '٨ أسابيع'],
      ['de', '4 Wochen', '8 Wochen'],
      ['fil', '4 na linggo', '8 na linggo'],
      ['eu', '4 aste', '8 aste'],
      ['en', '4 weeks', '8 weeks'],
    ] as const) {
      await act(async () => {
        await ui.locale.select(language);
      });
      expect(ui.text()).toContain(
        createTranslator(language)('performance.noSets', { period: eight }),
      );
      await ui.press(four);
      expect(change).toHaveBeenLastCalledWith(4);
      await ui.press(eight);
      expect(change).toHaveBeenLastCalledWith(8);
    }
  } finally {
    act(() => ui.view.unmount());
  }
});

it('keeps chart selection and activation within the visible workouts after narrowing the period', async () => {
  const oldest = {
    workoutId: 'old',
    workoutName: 'OUTSIDE_WINDOW',
    finishedAt: now - 2 * 86400000,
    volume: 41.25,
  };
  const earlier = {
    workoutId: 'second',
    workoutName: 'EARLY_SESSION',
    finishedAt: now - 1200,
    volume: 61.5,
  };
  const later = {
    workoutId: 'third',
    workoutName: 'LATER_SESSION',
    finishedAt: earlier.finishedAt,
    volume: 85.75,
  };
  // Exercise stable ID ordering for equal timestamps, not the input order.
  const values = [later, oldest, earlier];
  const before = JSON.stringify(values);
  const onSelectPoint = jest.fn();
  const ui = await setup(
    <VolumeTrendChart
      workouts={values}
      start={now - 3 * 86400000}
      end={now}
      onSelectPoint={onSelectPoint}
    />,
  );
  const chart = () =>
    ui.view.root
      .findAll(isPressable)
      .find(
        (n: { props: { accessibilityRole?: string } }) =>
          n.props.accessibilityRole === 'adjustable',
      )!;
  const label = () => chart().props.accessibilityLabel;
  const action = (actionName: 'increment' | 'decrement' | 'activate') =>
    act(async () => {
      chart().props.onAccessibilityAction({ nativeEvent: { actionName } });
    });
  const renderWindow = (workouts: typeof values) =>
    act(async () => {
      ui.view.update(
        <LocalizationProvider store={ui.locale}>
          <VolumeTrendChart
            workouts={workouts}
            start={now - 86400000}
            end={now}
            onSelectPoint={onSelectPoint}
          />
        </LocalizationProvider>,
      );
    });
  try {
    expect(label()).toContain('LATER_SESSION');
    await action('decrement');
    expect(label()).toContain('EARLY_SESSION');
    await action('decrement');
    expect(label()).toContain('OUTSIDE_WINDOW');

    await renderWindow([later, earlier]);
    expect(label()).toContain('LATER_SESSION');
    expect(label()).not.toContain('OUTSIDE_WINDOW');
    await action('increment');
    expect(label()).toContain('LATER_SESSION');
    await action('decrement');
    await action('decrement');
    expect(label()).toContain('EARLY_SESSION');
    await action('activate');
    expect(onSelectPoint).toHaveBeenLastCalledWith(earlier);

    await renderWindow([later]);
    expect(label()).toContain('LATER_SESSION');
    await action('activate');
    expect(onSelectPoint).toHaveBeenLastCalledWith(later);

    await renderWindow([]);
    const t = createTranslator('ru');
    expect(label()).toBe(
      t('chart.curve', { measure: t('chart.workoutVolume') }),
    );
    await action('increment');
    await action('decrement');
    await action('activate');
    expect(onSelectPoint.mock.calls).toEqual([[earlier], [later]]);
    expect(JSON.stringify(values)).toBe(before);
  } finally {
    act(() => ui.view.unmount());
  }
});

it('refreshes completed progress on returning within the same minute without admitting future data', async () => {
  await AsyncStorage.clear();
  const clock = jest.spyOn(Date, 'now').mockReturnValue(now + 10_000);
  const record = (
    id: string,
    finishedAt: number,
    left: number,
    right: number,
  ) =>
    ({
      id,
      templateId: 'custom',
      name: id,
      startedAt: finishedAt - 600_000,
      finishedAt,
      currentExerciseIndex: 0,
      restDurationSeconds: 90,
      exercises: [
        {
          id: id + '-exercise',
          libraryId: 'single-leg-seated-leg-curl',
          name: 'Seated leg curl',
          muscle: 'Hamstrings',
          sets: [
            {
              id: id + '-set',
              weight: '20',
              reps: String(left),
              otherSideReps: String(right),
              completedAt: finishedAt,
            },
          ],
        },
      ],
    }) satisfies WorkoutSession;
  // Synthetic history intentionally includes records later than the initial
  // clock. The real Progress entry point must filter them by the live clock.
  const prior = record('prior', now - 86_400_000, 8, 6);
  const improved = record('improved', now + 42_000, 8, 10);
  const future = record('future', now + 58_000, 99, 99);
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeWorkout: null,
      history: [future, improved, prior],
      templates: [],
    }),
  );
  const ui = await setup(<App />);
  const open = async (tab: string) => {
    await act(async () => {
      ui.view.root.findByType(Dock).props.onChange(tab);
    });
  };
  const reps = () => {
    const { history, now } =
      ui.view.root.findByType(ProgressScrollView).props.data;
    return projectBilateralReps(
      history,
      { kind: 'reps', exercise: 'single-leg-seated-leg-curl', period: '4W' },
      now,
    );
  };
  try {
    await open('progress');
    expect(reps()?.right.value).toBe(6);
    expect(ui.view.root.findByType(TrainingVolume).props.totalVolume).toBe(280);
    await open('home');
    clock.mockReturnValue(now + 45_000);
    await open('progress');
    expect(reps()?.right).toMatchObject({ baseline: 6, value: 10, delta: 4 });
    expect(reps()?.left).toMatchObject({ baseline: 8, value: 8, delta: 0 });
    expect(ui.view.root.findByType(TrainingVolume).props.totalVolume).toBe(640);
    expect(reps()?.right.points.map(({ time }) => time)).toEqual([
      prior.finishedAt,
      improved.finishedAt,
    ]);
  } finally {
    act(() => ui.view.unmount());
    clock.mockRestore();
    await AsyncStorage.clear();
  }
});
