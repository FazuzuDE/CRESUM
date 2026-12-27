import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text, StyleSheet } from 'react-native';
import { WidgetBoard } from '../../components/WidgetBoard';
import { MetricWidget } from '../../components/MetricWidget';
import { LocalizationProvider } from '../../components/LocalizationProvider';
import { LocaleStore } from '../i18n/preference-store';
import { createTranslator } from '../i18n/engine';
import { formatNumber } from '../i18n/format';
import { Circle, Polyline } from 'react-native-svg';
import type { WorkoutSession } from '../workout-model';
import { AppButton } from '../../components/AppButton';
import { ProgressScrollView } from '../../components/ProgressScrollView';
import {
  AppThemeProvider,
  THEME_PREFERENCE_KEY,
} from '../../components/AppThemeProvider';
import { HOME_DESIGN_KEY } from '../../components/useHomeDesign';
import { HOME_LAYOUT_KEY, HomeLayoutRepository } from '../home-layout';
import {
  PROGRESS_LAYOUT_KEY,
  LayoutRepository,
  PROGRESS_WIDGET_LAYOUT,
  parseLayout,
} from '../widget-layout';
import { isPressable } from './pressable';
const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
jest.mock('react-native-gesture-handler', () => ({
  ...jest.requireActual('react-native-gesture-handler'),
  GestureDetector: jest.requireActual('react-native').View,
}));
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));
beforeEach(async () => {
  await AsyncStorage.clear();
});
afterEach(() => jest.restoreAllMocks());
const legacy = JSON.stringify({
  version: 1,
  density: 'compact',
  widgets: [
    { id: 'week', visible: false },
    { id: 'primary', visible: false },
  ],
});
it('upgrades legacy settings only on save and keeps start/resume available', async () => {
  await AsyncStorage.setItem(HOME_LAYOUT_KEY, legacy);
  const repo = new HomeLayoutRepository(AsyncStorage);
  const next = await repo.load();
  expect(next.widgets.slice(0, 2)).toEqual([
    { id: 'week', visible: false },
    { id: 'primary', visible: true },
  ]);
  expect(next.density).toBe('compact');
  expect(await AsyncStorage.getItem(HOME_LAYOUT_KEY)).toBe(legacy);
  await repo.save(next);
  expect(await repo.load()).toEqual(next);
});
it('normalizes unsupported sizes and spaces, rejects unknown versions', () => {
  const data = {
    version: 2,
    density: 'regular',
    widgets: [{ id: 'records', visible: true, size: 'large', spaceBefore: 3 }],
  };
  expect(parseLayout(data, PROGRESS_WIDGET_LAYOUT).widgets[0]).toEqual({
    id: 'records',
    visible: true,
  });
  expect(() =>
    parseLayout({ ...data, version: 3 }, PROGRESS_WIDGET_LAYOUT),
  ).toThrow();
});
it.each([
  ['light', 'original'],
  ['dark', 'original'],
  ['light', 'bca'],
])('edits Progress independently in %s %s', async (mode, design) => {
  await AsyncStorage.multiSet([
    [HOME_LAYOUT_KEY, legacy],
    [THEME_PREFERENCE_KEY, mode],
    [HOME_DESIGN_KEY, design],
  ]);
  let view: any;
  const render = async () =>
    act(async () => {
      view = create(
        <AppThemeProvider storage={AsyncStorage}>
          <ProgressScrollView
            editable
            sections={[
              'overview',
              ...PROGRESS_WIDGET_LAYOUT.map((x) => x.id),
            ].map((id) => ({ id, label: id, content: <Text>{id}</Text> }))}
          />
        </AppThemeProvider>,
      );
    });
  await render();
  const tap = async (title: string) =>
    act(async () => {
      view.root
        .findAllByType(AppButton)
        .find((n: any) => n.props.title === title)
        .props.onPress();
    });
  const choose = async (label: string) =>
    act(async () => {
      view.root
        .findAll(isPressable)
        .find((n: any) => n.props.accessibilityLabel === label)
        .props.onPress();
    });
  await tap('Customize Progress');
  await choose('volume · 2×2');
  await tap('Cancel');
  expect(await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY)).toBeNull();
  await tap('Customize Progress');
  const handle = (testID: string) => view.root.findAllByProps({ testID })[0];
  function measure(id: string, y: number) {
    let n = handle('move-' + id);
    while (!n.props.onLayout) n = n.parent;
    n.props.onLayout({
      nativeEvent: { layout: { x: 0, y, width: 300, height: 100 } },
    });
  }
  measure('volume', 100);
  measure('wrapped', 0);
  const event = (y: number) => ({ nativeEvent: { pageX: 100, pageY: y } });
  // Moving within the same destination cell updates only the visual position,
  // not the editor tree. Crossing into another cell previews a new order.
  const move = () => handle('move-volume').props;
  await act(async () => move().onResponderGrant(event(150)));
  const before = move().onResponderMove;
  await act(async () => before(event(146)));
  expect(move().onResponderMove).toBe(before);
  await act(async () => move().onResponderMove(event(50)));
  expect(move().onResponderMove).not.toBe(before);
  await act(async () => move().onResponderTerminate());
  // A stale release after cancellation must neither reorder nor persist.
  await act(async () => move().onResponderRelease(event(50)));
  expect(await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY)).toBeNull();

  const drag = async (id: string, pageY: number) => {
    await act(async () => handle(id).props.onResponderGrant(event(150)));
    await act(async () => handle(id).props.onResponderMove(event(pageY)));
    await act(async () => handle(id).props.onResponderRelease(event(pageY)));
  };
  await drag('resize-volume', 250);
  await drag('move-volume', 50);
  await choose('volume · Space before widget 1');
  jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk'));
  await tap('Save layout');
  expect(await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY)).toBeNull();
  await tap('Save layout');
  const saved = JSON.parse((await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY))!);
  expect(saved.widgets[0]).toEqual({
    id: 'volume',
    visible: true,
    size: 'large',
    spaceBefore: 1,
  });
  expect(await AsyncStorage.getItem(HOME_LAYOUT_KEY)).toBe(legacy);
  await act(async () => view.unmount());
  await render();
  expect(
    view.root.findAll((n: any) => n.props.testID?.startsWith('widget-'))[0]
      .props.testID,
  ).toBe('widget-volume');
  const volume = () => handle('widget-volume').findAll(isPressable)[0];
  await act(async () => volume().props.onLongPress());
  await choose('volume · 1×4');
  expect(
    JSON.parse((await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY))!).widgets[0]
      .size,
  ).toBe('column');
  await act(async () => volume().props.onLongPress());
  await tap('Cancel');
  await tap('Customize Progress');
  await tap('Add widgets');
  await choose('Add · Total volume');
  await tap('Duplicate');
  await tap('Save layout');
  await act(async () => view.unmount());
  await render();
  expect(handle('widget-metric-1')).toBeTruthy();
  expect(handle('widget-metric-2')).toBeTruthy();
  const first = () => handle('widget-metric-1').findAll(isPressable)[0];
  await act(async () => first().props.onPress());
  expect(first().props.accessibilityState.expanded).toBe(true);
  await act(async () => first().props.onLongPress());
  await tap('Delete');
  await tap('Save layout');
  expect(handle('widget-metric-1')).toBeUndefined();
  expect(handle('widget-metric-2')).toBeTruthy();
  expect(await AsyncStorage.getItem(HOME_LAYOUT_KEY)).toBe(legacy);
  await act(async () => view.unmount());
});

it.each(['icon', 'column'] as const)(
  'keeps %s dimensions identical for artwork and a fallback',
  async (size) => {
    let view: any;
    await act(async () => {
      view = create(
        <AppThemeProvider storage={AsyncStorage}>
          <WidgetBoard<string>
            layout={{
              version: 2,
              density: 'regular',
              widgets: [
                {
                  id: 'metric-1',
                  size,
                  visible: true,
                  metric: { kind: 'volume', period: '4W' },
                },
                {
                  id: 'metric-2',
                  size,
                  visible: true,
                  metric: { kind: 'workouts', period: '4W' },
                },
              ],
            }}
            tiles={{}}
            data={{ history: [], now: 0 }}
            disabled={false}
            onEdit={() => {}}
          />
        </AppThemeProvider>,
      );
    });
    const dimensions = (testID: string) => {
      const tile = view.root.findAllByProps({ testID })[0];
      const style = StyleSheet.flatten(
        tile.findAll(isPressable)[0].props.style({ pressed: false }),
      );
      expect(style.width).toBeGreaterThan(0);
      if (size === 'icon') expect(style.width).toEqual(style.height);
      else expect(style.height).toBeGreaterThan(style.width);
      return { width: style.width, height: style.height };
    };
    expect(dimensions('widget-metric-1')).toEqual(
      dimensions('widget-metric-2'),
    );
    await act(async () => view.unmount());
  },
);

it('does not paint the default Progress order before saved preferences arrive', async () => {
  let resolve!: (value: string) => void;
  const delayed = new Promise<string>((done) => {
    resolve = done;
  });
  const read = jest.mocked(AsyncStorage.getItem).getMockImplementation()!;
  jest
    .spyOn(AsyncStorage, 'getItem')
    .mockImplementation((key) =>
      key === PROGRESS_LAYOUT_KEY ? delayed : read(key),
    );
  const sections = PROGRESS_WIDGET_LAYOUT.map(({ id }) => ({
    id,
    label: id,
    content: <Text>{id}</Text>,
  }));
  let view: ReturnType<typeof create>;
  try {
    await act(async () => {
      view = create(<ProgressScrollView editable sections={sections} />);
    });
    expect(view.root.findAllByType(WidgetBoard)).toHaveLength(0);
    await act(async () =>
      resolve(
        JSON.stringify({
          version: 2,
          density: 'compact',
          widgets: [{ id: 'records', visible: true }],
        }),
      ),
    );
    const layout = view.root.findByType(WidgetBoard).props.layout;
    expect(layout.density).toBe('compact');
    expect(layout.widgets[0].id).toBe('records');
  } finally {
    jest.mocked(AsyncStorage.getItem).mockImplementation(read);
    if (view) act(() => view.unmount());
  }
});

it('stages Raw Progress gallery choices until Done, preserving Home and recovery after write failure', async () => {
  await AsyncStorage.multiSet([
    [HOME_LAYOUT_KEY, legacy],
    [HOME_DESIGN_KEY, 'raw'],
  ]);
  let view: any;
  const onPeriodChange = jest.fn();
  await act(async () => {
    view = create(
      <AppThemeProvider storage={AsyncStorage}>
        <ProgressScrollView
          editable
          period="1M"
          onPeriodChange={onPeriodChange}
          sections={[
            'overview',
            ...PROGRESS_WIDGET_LAYOUT.map((x) => x.id),
          ].map((id) => ({ id, label: id, content: <Text>{id}</Text> }))}
        />
      </AppThemeProvider>,
    );
  });
  const button = (label: string) =>
    view.root
      .findAll(isPressable)
      .find(
        (n: any) =>
          n.props.accessibilityLabel === label ||
          n.findAllByType(Text).some((t: any) => t.props.children === label),
      );
  const click = async (label: string) =>
    act(async () => {
      button(label).props.onPress();
    });
  const get = (testID: string) => view.root.findAllByProps({ testID })[0];
  const press = async (testID: string) =>
    act(async () => {
      get(testID).props.onPress();
    });
  const start = async () =>
    act(async () => {
      view.root
        .findAllByType(AppButton)
        .find((n: any) => n.props.title === 'Customize Progress')
        .props.onPress();
    });
  await start();
  await click('3M');
  expect(onPeriodChange).toHaveBeenCalledWith('3M');
  await press('progress-add');
  await click('Metrics');
  await click('Add · Training volume');
  await click('Back');
  expect(button('Metrics').props.accessibilityState.selected).toBe(true);
  await click('Add · Training volume');
  await click('Add widget');
  expect(get('move-metric-1')).toBeDefined();
  await click('Cancel');
  expect(await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY)).toBeNull();
  await start();
  await press('progress-add');
  await click('Add · Barbell Bench Press');
  await click('Working weight');
  await click('Estimated 1RM');
  await click('8 weeks');
  await click('2×2');
  await click('Add widget');
  expect(get('resize-metric-1')).toBeDefined();
  await click('Hidden · Barbell Bench Press');
  expect(get('move-metric-1')).toBeUndefined();
  await press('progress-add');
  await click('Metrics');
  await click('Add · Barbell Bench Press');
  expect(get('move-metric-1')).toBeDefined();
  expect(await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY)).toBeNull();
  const originalWrite = jest
    .mocked(AsyncStorage.setItem)
    .getMockImplementation()!;
  const write = jest.spyOn(AsyncStorage, 'setItem');
  write.mockRejectedValueOnce(new Error('disk'));
  await press('progress-done');
  expect(get('move-metric-1')).toBeDefined();
  write.mockImplementationOnce(async (key, value) => {
    await originalWrite(key, value.slice(0, -5));
  });
  await press('progress-done');
  expect(get('move-metric-1')).toBeDefined();
  expect(await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY)).toBeNull();
  expect(await AsyncStorage.getItem(HOME_LAYOUT_KEY)).toBe(legacy);
  await press('progress-done');
  const saved = JSON.parse((await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY))!);
  expect(saved.widgets).toHaveLength(PROGRESS_WIDGET_LAYOUT.length + 1);
  expect(saved.widgets[0]).toEqual({
    id: 'metric-1',
    size: 'small',
    visible: true,
    metric: { kind: 'estimate', exercise: 'barbell-bench-press', period: '8W' },
  });
  expect(await AsyncStorage.getItem(HOME_LAYOUT_KEY)).toBe(legacy);
  await act(async () => view.unmount());
});

it('preserves independent metrics and Home when Progress widget defaults change', async () => {
  const metrics = [
    {
      id: 'metric-2',
      visible: false,
      size: 'small',
      slots: 4,
      spaceBefore: 1,
      metric: { kind: 'volume', period: '8W' },
    },
    {
      id: 'metric-1',
      visible: true,
      size: 'medium',
      slots: 8,
      spaceBefore: 2,
      metric: { kind: 'volume', period: '4W' },
    },
  ] as const;
  const raw = JSON.stringify({
    version: 2,
    density: 'compact',
    widgets: [
      metrics[0],
      { id: 'volume', visible: false, size: 'small' },
      metrics[1],
      { id: 'history', visible: true },
    ],
  });
  await AsyncStorage.multiSet([
    [PROGRESS_LAYOUT_KEY, raw],
    [HOME_LAYOUT_KEY, legacy],
  ]);
  const changedDefaults = PROGRESS_WIDGET_LAYOUT.filter(
    ({ id }) => id !== 'history',
  );
  const repo = new LayoutRepository(
    AsyncStorage,
    PROGRESS_LAYOUT_KEY,
    changedDefaults,
  );
  const loaded = await repo.load();
  expect(loaded.density).toBe('compact');
  expect(loaded.widgets.slice(0, 3)).toEqual([
    metrics[0],
    { id: 'volume', visible: false, size: 'small' },
    metrics[1],
  ]);
  expect(loaded.widgets.some(({ id }) => id === 'history')).toBe(false);
  expect(loaded.widgets.filter(({ id }) => id === 'records')).toEqual([
    { id: 'records', visible: true },
  ]);
  expect(await AsyncStorage.getItem(PROGRESS_LAYOUT_KEY)).toBe(raw);
  await repo.save(loaded);
  expect(await repo.load()).toEqual(loaded);
  expect(await AsyncStorage.getItem(HOME_LAYOUT_KEY)).toBe(legacy);
});

const pairedNow = new Date(2026, 11, 24, 12).getTime();
const pairedExercise = 'single-leg-seated-leg-curl';
const pairedMetric = {
  kind: 'reps',
  exercise: pairedExercise,
  period: '4W',
} as const;
function pairedSession(
  id: string,
  days: number,
  left: number,
  right?: number,
): WorkoutSession {
  const end = pairedNow - days * 86400000;
  return {
    id,
    templateId: 'paired-plan',
    name: 'Legs',
    startedAt: end - 600000,
    finishedAt: end,
    currentExerciseIndex: 0,
    restDurationSeconds: 60,
    exercises: [
      {
        id,
        libraryId: pairedExercise,
        name: 'Single-leg seated curl',
        muscle: 'hamstrings',
        sets: [
          {
            id,
            weight: '20',
            reps: String(left),
            ...(right === undefined ? {} : { otherSideReps: String(right) }),
            completedAt: end - 1000,
          },
        ],
      },
    ],
  };
}
const pairedHistory = [
  pairedSession('a', 14, 8, 6),
  pairedSession('gap', 7, 99),
  pairedSession('b', 1, 8, 10),
];
it.each([
  ['icon', 82, 82],
  ['strip', 352, 82],
  ['column', 82, 352],
  ['small', 172, 172],
  ['medium', 352, 172],
  ['large', 352, 352],
] as const)(
  'shows both recorded sides in an unchanged %s frame',
  async (size, width, height) => {
    let view: any;
    await act(async () => {
      view = create(
        <MetricWidget
          spec={pairedMetric}
          data={{ history: pairedHistory, now: pairedNow }}
          size={size}
          frame={{ width, height }}
          onToggle={() => {}}
          rawHome="progress"
        />,
      );
    });
    const button = view.root
      .findAll(isPressable)
      .find((node: any) => node.props.testID === 'bilateral-reps');
    expect(button).toBeDefined();
    expect(button.props.accessibilityLabel).toContain('Left · 8 · 0 · 0%');
    expect(button.props.accessibilityLabel).toContain(
      'Right · 10 · +4 · +66.7%',
    );
    expect(button.props.accessibilityLabel).not.toContain('99');
    expect(
      StyleSheet.flatten(button.props.style({ pressed: false })),
    ).toMatchObject({
      width,
      height,
    });
    expect(
      view.root.findAllByProps({ testID: 'bilateral-reps-value-left' }).length,
    ).toBeGreaterThan(0);
    expect(
      view.root.findAllByProps({ testID: 'bilateral-reps-value-right' }).length,
    ).toBeGreaterThan(0);
    expect(
      view.root.findAllByProps({ testID: 'bilateral-reps-chart' }),
    ).toHaveLength(0);
    await act(async () => view.unmount());
  },
);

it('opens one two-sided detail chart, with matching x coordinates and a real gap', async () => {
  let view: any;
  await act(async () => {
    view = create(
      <MetricWidget
        expanded
        spec={pairedMetric}
        data={{ history: pairedHistory, now: pairedNow }}
        onToggle={() => {}}
      />,
    );
  });
  const lines = (side: string) =>
    view.root
      .findAllByType(Polyline)
      .filter((node: any) => node.props.testID === 'bilateral-line-' + side);
  const points = (side: string) =>
    view.root
      .findAllByType(Circle)
      .filter((node: any) => node.props.testID === 'bilateral-point-' + side);
  expect(lines('left')).toHaveLength(2);
  expect(lines('right')).toHaveLength(2);
  expect(lines('right')[0].props.strokeDasharray).toBe('5 4');
  expect(points('left').map((p: any) => p.props.cx)).toEqual(
    points('right').map((p: any) => p.props.cx),
  );
  expect(points('left')).toHaveLength(2);
  expect(points('right')).toHaveLength(2);
  expect(points('right')[1].props.cy).toBeLessThan(points('right')[0].props.cy);
  expect(
    view.root
      .findAllByType(Text)
      .some((n: any) =>
        JSON.stringify(n.props.children).includes(
          'Some sets were not recorded separately by side.',
        ),
      ),
  ).toBe(true);
  await act(async () => view.unmount());
});

it('dates the last true paired result when a newer scalar session exists', async () => {
  let view: any;
  await act(async () => {
    view = create(
      <MetricWidget
        spec={pairedMetric}
        data={{
          history: [...pairedHistory, pairedSession('newer', 0, 98)],
          now: pairedNow,
        }}
        frame={{ width: 352, height: 172 }}
        onToggle={() => {}}
      />,
    );
  });
  const button = view.root
    .findAll(isPressable)
    .find((node: any) => node.props.testID === 'bilateral-reps');
  expect(button.props.accessibilityLabel).toContain('Right · 10');
  expect(button.props.accessibilityLabel).not.toContain('98');
  expect(button.props.accessibilityLabel).toContain('As of');
  expect(
    view.root
      .findAllByType(Text)
      .some(
        (n: any) =>
          typeof n.props.children === 'string' &&
          n.props.children.startsWith('As of'),
      ),
  ).toBe(true);
  await act(async () => view.unmount());
});

it('keeps scalar legacy widgets and their saved preference unchanged', async () => {
  const row = {
    id: 'metric-1',
    visible: true,
    size: 'medium',
    slots: 8,
    spaceBefore: 2,
    metric: pairedMetric,
  } as const;
  const layout = parseLayout(
    {
      version: 2,
      density: 'compact',
      widgets: [row],
    },
    PROGRESS_WIDGET_LAYOUT,
  );
  expect(layout.widgets[0]).toEqual(row);
  let view: any;
  await act(async () => {
    view = create(
      <MetricWidget
        spec={pairedMetric}
        data={{ history: [pairedSession('legacy', 1, 9)], now: pairedNow }}
        frame={{ width: 352, height: 172 }}
        onToggle={() => {}}
      />,
    );
  });
  expect(view.root.findAllByProps({ testID: 'bilateral-reps' })).toHaveLength(
    0,
  );
  expect(view.root.findAll(isPressable)[0].props.accessibilityLabel).toContain(
    '9',
  );
  await act(async () => view.unmount());
});

it.each([
  ['light', 'original', 'en'],
  ['dark', 'original', 'de'],
  ['light', 'bca', 'ar'],
  ['dark', 'raw', 'ru'],
] as const)(
  'keeps named sides and a shared chart in %s %s %s',
  async (mode, design, locale) => {
    await AsyncStorage.multiSet([
      [THEME_PREFERENCE_KEY, mode],
      [HOME_DESIGN_KEY, design],
    ]);
    const store = new LocaleStore(
      {
        getItem: async () => JSON.stringify({ version: 1, preference: locale }),
        setItem: async () => {},
      },
      () => ['en'],
    );
    let view: any;
    await act(async () => {
      view = create(
        <AppThemeProvider storage={AsyncStorage}>
          <LocalizationProvider store={store}>
            <MetricWidget
              expanded
              pairedRaw={design === 'raw'}
              spec={pairedMetric}
              data={{ history: pairedHistory, now: pairedNow }}
              onToggle={() => {}}
            />
          </LocalizationProvider>
        </AppThemeProvider>,
      );
    });
    const button = view.root
      .findAll(isPressable)
      .find((node: any) => node.props.testID === 'bilateral-reps');
    const t = createTranslator(locale);
    const number = (n: number) =>
      formatNumber(locale, n, { maximumFractionDigits: 0 });
    expect(button.props.accessibilityLabel).toContain(t('stats.sidePeaks'));
    expect(button.props.accessibilityLabel).toContain(
      t('entry.phLeft') + ' · ' + number(8),
    );
    expect(button.props.accessibilityLabel).toContain(
      t('entry.phRight') + ' · ' + number(10),
    );
    expect(button.props.accessibilityLabel).toContain(t('stats.unpairedReps'));
    expect(
      view.root.findAllByProps({ testID: 'bilateral-reps-chart' }).length,
    ).toBeGreaterThan(0);
    await act(async () => view.unmount());
  },
);
