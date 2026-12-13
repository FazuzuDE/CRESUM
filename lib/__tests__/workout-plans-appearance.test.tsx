import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import { StyleSheet, Text, TextInput } from 'react-native';
import App from '../../app/index';
import { AppButton } from '../../components/AppButton';
import {
  AppThemeProvider,
  THEME_PREFERENCE_KEY,
} from '../../components/AppThemeProvider';
import { Dock } from '../../components/Dock';
import { TemplateEditor } from '../../components/TemplateEditor';
import { HOME_DESIGN_KEY } from '../../components/useHomeDesign';
import { PlanPreview } from '../../components/workout-sharing/PlanPreview';
import { appPalettes } from '../theme';
import { WorkoutRepository } from '../workout-repository';
import { SharingClient } from '../workout-sharing/client';
import { parseSharedPlan } from '../workout-sharing/contract';
import { createPlanLink } from '../workout-sharing/links';
import { completeOnboardingForTest } from './onboarding-fixture';
import { expectReadableText } from './text-contrast';

const { act, create } = jest.requireActual('react-test-renderer');

jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('expo-linking', () => ({
  getInitialURL: jest.fn(),
  addEventListener: jest.fn(),
}));
jest.mock('../workout-sharing/client', () => ({
  ...jest.requireActual('../workout-sharing/client'),
  sharingConfig: () => ({
    endpoint: 'https://plans.example.test/api',
    key: 'test-key',
    host: 'plans.example.test',
  }),
}));

const themes = [
  ['light', 'light', 'original'],
  ['dark', 'dark', 'original'],
  ['limeTempo', 'light', 'bca'],
] as const;
const token = 'a'.repeat(64);
const link = createPlanLink('plans.example.test', token);
const origin = {
  publicationId: '550e8400-e29b-41d4-a716-446655440000',
  version: 1,
};
const plan = parseSharedPlan({
  schemaVersion: 1,
  title: 'Shared upper body',
  exercises: [{ exerciseId: 'barbell-bench-press', sets: 2 }],
});

let view: ReturnType<typeof create> | undefined;
let receiveUrl: (event: { url: string }) => void;

beforeEach(async () => {
  await AsyncStorage.clear();
  await completeOnboardingForTest();
  jest.mocked(Linking.getInitialURL).mockResolvedValue(null);
  jest.mocked(Linking.addEventListener).mockImplementation((_, listener) => {
    receiveUrl = listener;
    return { remove: jest.fn() };
  });
  jest
    .spyOn(SharingClient.prototype, 'resolve')
    .mockResolvedValue({ plan, origin });
  jest.spyOn(SharingClient.prototype, 'list').mockResolvedValue([]);
});

afterEach(async () => {
  if (view) await act(async () => view!.unmount());
  view = undefined;
  jest.restoreAllMocks();
});

async function mount(mode: string, design: string) {
  await AsyncStorage.multiSet([
    [THEME_PREFERENCE_KEY, mode],
    [HOME_DESIGN_KEY, design],
  ]);
  await act(async () => {
    view = create(
      <AppThemeProvider storage={AsyncStorage}>
        <App />
      </AppThemeProvider>,
    );
  });
}

const button = (title: string) =>
  view!.root
    .findAllByType(AppButton)
    .find((node: any) => node.props.title === title);
const press = async (title: string) =>
  act(async () => button(title)!.props.onPress());
const input = (label: string) =>
  view!.root
    .findAllByType(TextInput)
    .find((node: any) => node.props.accessibilityLabel === label)!;
const text = (value: string) =>
  view!.root
    .findAllByType(Text)
    .find((node: any) => node.props.children === value);

test.each(themes)(
  'opens plans from Profile and validates pasted links in %s',
  async (palette, mode, design) => {
    await mount(mode, design);
    await act(async () =>
      view!.root.findByType(Dock).props.onChange('profile'),
    );
    await press('My workouts');
    const checkHint = (label: string) => {
      const field = input(label);
      const background = StyleSheet.flatten(field.props.style).backgroundColor;
      expect(background).toBe(appPalettes[palette].surfaceSubtle);
      expectReadableText(field.props.placeholderTextColor, background);
    };
    await press('Create Workout');
    expect(view!.root.findByType(TemplateEditor)).toBeDefined();
    checkHint('Workout Name');
    await act(async () =>
      view!.root.findByType(TemplateEditor).props.onCancel(),
    );

    await press('Plan library');
    checkHint('Find a plan');
    await press('Back');

    checkHint('Paste a plan link');
    expect(button('Open plan')!.props.disabled).toBe(true);
    await act(async () =>
      input('Paste a plan link').props.onChangeText('invalid'),
    );
    await press('Open plan');
    const error = text(
      'This plan is unavailable or incompatible. Check the link or update the app.',
    )!;
    expect(error.props.accessibilityRole).toBe('alert');
    expectReadableText(
      StyleSheet.flatten(error.props.style).color,
      appPalettes[palette].background,
    );
    expect(SharingClient.prototype.resolve).not.toHaveBeenCalled();

    await act(async () => input('Paste a plan link').props.onChangeText(link));
    await press('Open plan');
    expect(SharingClient.prototype.resolve).toHaveBeenCalledWith(token);
    expect(view!.root.findByType(PlanPreview).props.plan.title).toBe(
      plan.title,
    );
    expect(
      text(
        'This plan is unavailable or incompatible. Check the link or update the app.',
      ),
    ).toBeUndefined();
  },
);

test.each(themes)(
  'previews cold and warm links and reuses the saved copy in %s',
  async (palette, mode, design) => {
    jest.mocked(Linking.getInitialURL).mockResolvedValue(link);
    await mount(mode, design);
    const repository = new WorkoutRepository(AsyncStorage);
    const savedCopies = async () =>
      (await repository.load()).templates.filter(
        (template) => template.origin?.publicationId === origin.publicationId,
      );
    const title = text(plan.title)!;
    expect(StyleSheet.flatten(title.props.style).color).toBe(
      appPalettes[palette].textPrimary,
    );
    expect(await savedCopies()).toHaveLength(0);

    await press('Save for later');
    const [copy] = await savedCopies();
    expect(copy).toMatchObject({ name: plan.title, origin });
    expect((await repository.load()).activeWorkout).toBeNull();
    await press('Close');
    expect(view!.root.findAllByType(PlanPreview)).toHaveLength(0);
    await act(async () => receiveUrl({ url: link }));
    await press('Open saved copy');
    expect(text(plan.title)).toBeDefined();
    expect((await savedCopies()).map((template) => template.id)).toEqual([
      copy.id,
    ]);
  },
);
