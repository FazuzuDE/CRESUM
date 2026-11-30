import { TabScene } from '../../components/TabContentMotion';
import { ProgressScrollView } from '../../components/ProgressScrollView';
import { MuscleProgress } from '../../components/MuscleProgress';
import { MuscleExerciseDiscovery } from '../../components/MuscleExerciseDiscovery';
import { Personalization } from '../../components/Personalization';
import { StarterProgramSchedule } from '../../components/StarterProgramSchedule';
import { AppPicker } from '../../components/AppPicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FlatList, Modal, ScrollView, TextInput } from 'react-native';
import { SharingHub } from '../../components/workout-sharing/SharingHub';
import App from '../../app/index';
import { AppButton } from '../../components/AppButton';
import { Dock } from '../../components/Dock';
import { isPressable } from './pressable';
import { ExerciseLibrary } from '../../components/ExerciseLibrary';
import { WorkoutTemplates } from '../../components/WorkoutTemplates';
import { ONBOARDING_KEY } from '../onboarding-repository';
import { BODY_WEIGHT_KEY } from '../body-weight';
const { act, create } = jest.requireActual('react-test-renderer');
async function chooseDays(view: ReturnType<typeof create>, days = [0, 2, 4]) {
  for (const day of days) {
    await act(async () =>
      view.root.findByType(StarterProgramSchedule).props.onToggle(day),
    );
  }
}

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
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(async () => {}),
  NotificationFeedbackType: { Success: 'success' },
}));
const button = (v: ReturnType<typeof create>, title: string) =>
  v.root
    .findAllByType(AppButton)
    .find((b: { props: { title: string } }) => b.props.title === title);
beforeEach(async () => AsyncStorage.clear());
it('collects name, then body details, then goal; preserves the name through reload and Home', async () => {
  let v!: ReturnType<typeof create>;
  await act(async () => {
    v = create(<App />);
  });
  const name = v.root
    .findAllByType(TextInput)
    .find(
      (n: { props: { accessibilityLabel: string } }) =>
        n.props.accessibilityLabel === 'Your name',
    );
  expect(name).toBeDefined();
  await act(async () => name.props.onChangeText('Ігор'));
  await act(async () => button(v, 'Continue').props.onPress());
  await act(async () => button(v, 'Male').props.onPress());
  await act(async () => button(v, 'Continue').props.onPress());
  expect(JSON.stringify(v.toJSON())).toContain('Body details');
  expect(
    v.root
      .findAllByType(AppButton)
      .some((n: any) => n.props.accessibilityLabel === 'Date of birth'),
  ).toBe(true);
  const measurement = (label: string) =>
    v.root
      .findAllByType(AppButton)
      .find(
        (n: { props: { accessibilityLabel: string } }) =>
          n.props.accessibilityLabel === label,
      );
  const picker = () => v.root.findByType(AppPicker);
  await act(async () => measurement('Date of birth').props.onPress());
  expect(button(v, 'Clear date')).toBeUndefined();
  await act(async () => button(v, 'Cancel').props.onPress());
  await act(async () => measurement('Height (cm)').props.onPress());
  await act(async () => picker().props.onChange(0, 180));
  await act(async () => button(v, 'Cancel').props.onPress());
  expect(measurement('Height (cm)').props.title).toBe('— cm');
  await act(async () => measurement('Body weight (kg)').props.onPress());
  await act(async () => picker().props.onChange(0, 85));
  await act(async () => picker().props.onChange(1, 5));
  await act(async () => button(v, 'Done').props.onPress());
  await act(async () => button(v, 'Continue').props.onPress());
  await act(async () => button(v, 'Find a program').props.onPress());
  await act(async () => button(v, 'Build muscle').props.onPress());
  await act(async () => button(v, 'Set schedule').props.onPress());
  await chooseDays(v);
  await act(async () =>
    v.root.findByType(StarterProgramSchedule).props.onDone(),
  );
  expect(JSON.stringify(v.toJSON())).toContain('Welcome back, Ігор!');
  expect(
    JSON.parse((await AsyncStorage.getItem(ONBOARDING_KEY))!).answers
      .displayName,
  ).toBe('Ігор');
  expect(
    JSON.parse((await AsyncStorage.getItem(BODY_WEIGHT_KEY))!).entries.map(
      (p: { kg: number }) => p.kg,
    ),
  ).toEqual([85.5]);
  await act(async () => v.unmount());
  await act(async () => {
    v = create(<App />);
  });
  expect(JSON.stringify(v.toJSON())).toContain('Welcome back, Ігор!');
  await act(async () => v.unmount());
});
it('saves a new body measurement and retains both measurements after reopening', async () => {
  await AsyncStorage.setItem(
    ONBOARDING_KEY,
    JSON.stringify({
      version: 1,
      status: 'completed',
      step: 'complete',
      answers: { displayName: 'Ihor' },
    }),
  );
  await AsyncStorage.setItem(
    BODY_WEIGHT_KEY,
    JSON.stringify({
      version: 1,
      entries: [{ id: 'initial', recordedAt: Date.now() - 86400000, kg: 85.5 }],
    }),
  );
  let v!: ReturnType<typeof create>;
  await act(async () => {
    v = create(<App />);
  });
  act(() => v.root.findByType(Dock).props.onChange('progress'));
  await act(async () => button(v, 'Add measurement').props.onPress());
  const field = v.root
    .findAllByType(TextInput)
    .find(
      (n: { props: { accessibilityLabel: string } }) =>
        n.props.accessibilityLabel === 'Current body weight (kg)',
    );
  await act(async () => field.props.onChangeText('85,2'));
  await act(async () => button(v, 'Save measurement').props.onPress());
  expect(
    JSON.parse((await AsyncStorage.getItem(BODY_WEIGHT_KEY))!).entries.map(
      (p: { kg: number }) => p.kg,
    ),
  ).toEqual([85.5, 85.2]);
  await act(async () => v.unmount());
  await act(async () => {
    v = create(<App />);
  });
  act(() => v.root.findByType(Dock).props.onChange('progress'));
  expect(JSON.stringify(v.toJSON())).toContain('85.2');
  expect(JSON.stringify(v.toJSON())).toContain('85.5');
  await act(async () => v.unmount());
});
it('keeps Profile compact and opens the saved workouts only through WORKOUTS', async () => {
  await AsyncStorage.setItem(
    ONBOARDING_KEY,
    JSON.stringify({
      version: 1,
      status: 'completed',
      step: 'complete',
      answers: { displayName: 'Ihor' },
    }),
  );
  let v!: ReturnType<typeof create>;
  await act(async () => {
    v = create(<App />);
  });
  act(() => v.root.findByType(Dock).props.onChange('profile'));
  expect(v.root.findAllByType(WorkoutTemplates)).toHaveLength(0);
  await act(async () => button(v, 'My workouts').props.onPress());
  expect(v.root.findByType(SharingHub)).toBeDefined();
  await act(async () => button(v, 'Close').props.onPress());
  expect(v.root.findAllByType(WorkoutTemplates)).toHaveLength(0);
  await act(async () => v.unmount());
});
it('retries an onboarding baseline write instead of discarding it', async () => {
  await AsyncStorage.setItem(
    ONBOARDING_KEY,
    JSON.stringify({
      version: 1,
      status: 'completed',
      step: 'complete',
      answers: { displayName: 'Ihor', bodyWeightKg: '85' },
    }),
  );
  const original = (AsyncStorage.setItem as jest.Mock).getMockImplementation()!;
  (AsyncStorage.setItem as jest.Mock).mockImplementation(
    async (key: string, value: string) => {
      if (key === BODY_WEIGHT_KEY) throw Error('temporary baseline failure');
      return original(key, value);
    },
  );
  let v!: ReturnType<typeof create>;
  try {
    await act(async () => {
      v = create(<App />);
    });
    act(() => v.root.findByType(Dock).props.onChange('progress'));
    expect(button(v, 'Retry measurements')).toBeDefined();
    (AsyncStorage.setItem as jest.Mock).mockImplementation(original);
    await act(async () => button(v, 'Retry measurements').props.onPress());
    expect(
      JSON.parse((await AsyncStorage.getItem(BODY_WEIGHT_KEY))!).entries.map(
        (p: { kg: number }) => p.kg,
      ),
    ).toEqual([85]);
  } finally {
    (AsyncStorage.setItem as jest.Mock).mockImplementation(original);
    if (v) await act(async () => v.unmount());
  }
});
it('keeps workout drafts protected when returning to Profile', async () => {
  await AsyncStorage.setItem(
    ONBOARDING_KEY,
    JSON.stringify({
      version: 1,
      status: 'completed',
      step: 'complete',
      answers: {},
    }),
  );
  let v!: ReturnType<typeof create>;
  try {
    await act(async () => {
      v = create(<App />);
    });
    act(() => v.root.findByType(Dock).props.onChange('profile'));
    await act(async () => button(v, 'My workouts').props.onPress());
    await act(async () => button(v, 'Create Workout').props.onPress());
    const modal = v.root
      .findAllByType(Modal)
      .find((node: any) => node.props.visible);
    await act(async () => modal.props.onRequestClose());
    expect(button(v, 'Next')).toBeDefined();
    expect(v.root.findByType(SharingHub)).toBeDefined();
  } finally {
    if (v) await act(async () => v.unmount());
  }
});
it('reconciles a pending measurement after a failed reset restores local data', async () => {
  await AsyncStorage.setItem(
    ONBOARDING_KEY,
    JSON.stringify({
      version: 1,
      status: 'completed',
      step: 'complete',
      answers: {},
    }),
  );
  await AsyncStorage.setItem(
    BODY_WEIGHT_KEY,
    JSON.stringify({
      version: 1,
      entries: [{ id: 'initial', recordedAt: 1000, kg: 85 }],
    }),
  );
  const original = (AsyncStorage.setItem as jest.Mock).getMockImplementation()!;
  const remove = (
    AsyncStorage.removeItem as jest.Mock
  ).getMockImplementation()!;
  let v!: ReturnType<typeof create>,
    release!: () => void,
    addition!: Promise<void>;
  try {
    await act(async () => {
      v = create(<App />);
    });
    act(() => v.root.findByType(Dock).props.onChange('progress'));
    (AsyncStorage.setItem as jest.Mock).mockImplementationOnce(
      async (key: string, value: string) => {
        await new Promise<void>((resolve) => {
          release = resolve;
        });
        return original(key, value);
      },
    );
    const BodyWeight = jest.requireActual(
      '../../components/BodyWeight',
    ).BodyWeight;
    await act(async () => {
      addition = v.root.findByType(BodyWeight).props.onRecord('84');
      await Promise.resolve();
      await Promise.resolve();
    });
    act(() => v.root.findByType(Dock).props.onChange('profile'));
    act(() => button(v, 'Local data')?.props.onPress());
    await act(async () => button(v, 'Reset local data').props.onPress());
    (AsyncStorage.removeItem as jest.Mock).mockRejectedValueOnce(
      Error('temporary reset failure'),
    );
    const Confirmation = jest.requireActual(
      '../../components/Confirmation',
    ).Confirmation;
    let resetting!: Promise<void>;
    await act(async () => {
      resetting = v.root
        .findAllByType(Confirmation)
        .find(
          (n: { props: { title: string } }) =>
            n.props.title === 'Reset CRESUM?',
        )
        .props.onConfirm();
      await Promise.resolve();
    });
    await act(async () => {
      release();
      await addition;
      await resetting;
    });
    act(() => v.root.findByType(Dock).props.onChange('progress'));
    expect(
      v.root
        .findByType(BodyWeight)
        .props.entries.map((p: { kg: number }) => p.kg),
    ).toEqual([85, 84]);
  } finally {
    (AsyncStorage.setItem as jest.Mock).mockImplementation(original);
    (AsyncStorage.removeItem as jest.Mock).mockImplementation(remove);
    if (v) await act(async () => v.unmount());
  }
});

it('places Exercise Library immediately after WORKOUTS and opens a separate browsable page', async () => {
  await AsyncStorage.setItem(
    ONBOARDING_KEY,
    JSON.stringify({
      version: 1,
      status: 'completed',
      step: 'complete',
      answers: {},
    }),
  );
  let v!: ReturnType<typeof create>;
  try {
    await act(async () => {
      v = create(<App />);
    });
    act(() => v.root.findByType(Dock).props.onChange('profile'));
    const titles = v.root
      .findAllByType(AppButton)
      .map((n: any) => n.props.title);
    expect(titles.slice(0, 2)).toEqual(['My workouts', 'Exercise Library']);
    act(() => button(v, 'Exercise Library').props.onPress());
    expect(v.root.findByType(ExerciseLibrary).props.presentation).toBe('page');
    expect(v.root.findAllByType(WorkoutTemplates)).toHaveLength(0);
    act(() =>
      v.root
        .findAll(isPressable)
        .find((n: any) => n.props.accessibilityLabel === 'Back to Profile')
        .props.onPress(),
    );
    expect(button(v, 'My workouts')).toBeDefined();
  } finally {
    if (v) await act(async () => v.unmount());
  }
});

it('keeps the dock visible, returns on Profile reselection and persists the manual weight unit', async () => {
  const original = {
    version: 1,
    status: 'completed',
    step: 'complete',
    answers: { displayName: 'Ihor', bodyWeightKg: '78.5' },
  };
  await AsyncStorage.setItem(ONBOARDING_KEY, JSON.stringify(original));
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });
  const dock = () => view.root.findByType(Dock);
  try {
    act(() => dock().props.onChange('profile'));
    await act(async () => button(view, 'Personalization').props.onPress());
    expect(view.root.findByType(Personalization)).toBeDefined();
    expect(dock().props.active).toBe('profile');
    act(() => dock().props.onChange('profile'));
    expect(view.root.findAllByType(Personalization)).toHaveLength(0);

    await act(async () => button(view, 'Personalization').props.onPress());
    const pounds = view.root.find(
      (node: any) =>
        isPressable(node) && node.props.accessibilityLabel === 'Pounds',
    );
    act(() => pounds.props.onPress());
    expect(JSON.stringify(view.toJSON())).toContain('173.06');
    await act(async () => button(view, 'Save changes').props.onPress());
    expect(JSON.parse((await AsyncStorage.getItem(ONBOARDING_KEY))!)).toEqual({
      ...original,
      answers: { ...original.answers, weightPreference: 'lb' },
    });
    expect(dock().props.active).toBe('profile');
  } finally {
    await act(async () => view.unmount());
  }
});

it('returns every reselected tab to its root while retaining the muscle map', async () => {
  await AsyncStorage.setItem(
    ONBOARDING_KEY,
    JSON.stringify({
      version: 1,
      status: 'completed',
      step: 'complete',
      answers: {},
    }),
  );
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(<App />);
  });
  const press = (tab: string) =>
    act(() => view.root.findByType(Dock).props.onChange(tab));
  const scene = (name: string) =>
    view.root
      .findAllByType(TabScene)
      .find((node: any) => node.props.name === name);
  try {
    for (const tab of ['home', 'workout', 'profile']) {
      press(tab);
      if (tab === 'profile')
        act(() => button(view, 'Appearance').props.onPress());
      const before = scene(tab);
      expect(before).toBeDefined();
      press(tab);
      expect(scene(tab)).not.toBe(before);
    }
    expect(button(view, 'Personalization')).toBeDefined();

    press('progress');
    act(() =>
      view.root
        .findAll(isPressable)
        .find(
          (node: { props: { accessibilityLabel?: string } }) =>
            node.props.accessibilityLabel === 'Muscles',
        )!
        .props.onPress(),
    );
    const map = view.root.findByType(MuscleProgress);
    expect(map.props.active).toBe(true);
    act(() => button(view, 'Find exercises').props.onPress());
    const discovery = view.root.findByType(MuscleExerciseDiscovery);
    press('workout');
    expect(discovery.props.active).toBe(false);
    press('progress');
    expect(view.root.findByType(MuscleExerciseDiscovery)).toBe(discovery);
    expect(discovery.props.active).toBe(true);
    const overview = view.root.findByType(ProgressScrollView);
    press('progress');
    expect(map.props.active).toBe(false);
    expect(view.root.findByType(ProgressScrollView)).not.toBe(overview);
    expect(view.root.findByType(MuscleProgress)).toBe(map);
    act(() =>
      view.root
        .findAll(isPressable)
        .find(
          (node: { props: { accessibilityLabel?: string } }) =>
            node.props.accessibilityLabel === 'Muscles',
        )!
        .props.onPress(),
    );
    expect(map.props.active).toBe(true);
    expect(view.root.findAllByType(MuscleExerciseDiscovery)).toHaveLength(0);
  } finally {
    await act(async () => view.unmount());
  }
});

it('uses three bounded date scrollers inside Personalization without a VirtualizedList', async () => {
  let view!: ReturnType<typeof create>;
  const error = jest.spyOn(console, 'error');
  try {
    await act(async () => {
      view = create(
        <Personalization
          answers={{ dateOfBirth: '2000-06-15' }}
          busy={false}
          onClose={() => {}}
          onSave={async () => {}}
        />,
      );
    });
    const birth = view.root
      .findAll(isPressable)
      .find((node: any) => node.props.accessibilityLabel === 'Date of birth');
    act(() => birth.props.onPress());
    const picker = view.root.findByType(AppPicker);
    expect(picker.findAllByType(FlatList)).toHaveLength(0);
    expect(
      picker
        .findAllByType(ScrollView)
        .filter((node: any) => node.props.nestedScrollEnabled),
    ).toHaveLength(3);
    expect(
      error.mock.calls.some(([message]) =>
        String(message).includes('VirtualizedLists should never be nested'),
      ),
    ).toBe(false);
  } finally {
    if (view) await act(async () => view.unmount());
    error.mockRestore();
  }
});
