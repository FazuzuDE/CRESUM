import { Text } from 'react-native';
import { WorkoutCsvImportReview } from '../../components/WorkoutCsvImportReview';
import { AppButton } from '../../components/AppButton';
import { Confirmation } from '../../components/Confirmation';
import {
  csvImportReview,
  finalizeCsvHistory,
  prepareWorkoutCsvPreview,
} from '../workout-csv-import';
import { previewWorkoutCsv } from '../workout-csv-preview';
import { isPressable } from './pressable';
import type { WorkoutSession } from '../workout-model';
const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('expo-crypto', () => ({
  ...jest.requireActual('expo-crypto'),
  digestStringAsync: async (_algorithm: string, value: string) =>
    jest
      .requireActual('node:crypto')
      .createHash('sha256')
      .update(value)
      .digest('hex'),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));
const header =
  'Workout #,Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps';
const first =
  '1,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,100,8';
const second =
  '2,2026-07-15T09:52:01+02:00,Upper,45m,Bench Press (Barbell),1,60,15';
const text = (view: any) =>
  view.root
    .findAllByType(Text)
    .map((n: any) => n.props.children)
    .flat()
    .join(' ');
const button = (view: any, title: string) =>
  view.root.findAllByType(AppButton).find((n: any) => n.props.title === title);
const radios = (view: any, label: string) =>
  view.root.findAll(
    (n: any) =>
      isPressable(n) &&
      n.props.accessibilityLabel === label &&
      n.props.accessibilityRole === 'radio',
  );
async function legacyFixture() {
  const old = await finalizeCsvHistory(
    csvImportReview(
      previewWorkoutCsv([header, first].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const edited = structuredClone(old[0].workout);
  edited.exercises[0].sets[0].weight = '105';
  const history = [edited];
  const preview = await prepareWorkoutCsvPreview(
    [header, first, second].join('\n'),
    history,
  );
  return { history, preview };
}

it('requires every explicit choice and final confirmation; keeps user edit and reports skips separately', async () => {
  const { history, preview } = await legacyFixture();
  const before = JSON.stringify(history);
  const onImport = jest.fn(async () => ({ added: 1, duplicates: 0 }));
  let view: any;
  act(() => {
    view = create(
      <WorkoutCsvImportReview
        preview={preview}
        history={history}
        disabled={false}
        onClose={jest.fn()}
        onImport={onImport}
      />,
    );
  });
  act(() => button(view, 'kg').props.onPress());
  act(() => button(view, 'Barbell').props.onPress());
  act(() => button(view, 'Including the bar').props.onPress());
  act(() => button(view, 'Continue').props.onPress());
  expect(text(view)).toContain('Need review');
  expect(button(view, 'Import').props.disabled).toBe(true);
  act(() => button(view, 'Review records (2)').props.onPress());
  expect(text(view)).toContain('105 kg × 8');
  expect(text(view)).toContain('100 kg × 8');
  expect(text(view)).toContain('60 kg × 15');
  expect(button(view, 'Continue').props.disabled).toBe(true);
  act(() => radios(view, 'Skip record')[0].props.onPress());
  expect(button(view, 'Continue').props.disabled).toBe(true);
  act(() => radios(view, 'Add separately')[1].props.onPress());
  expect(button(view, 'Continue').props.disabled).toBe(false);
  expect(onImport).not.toHaveBeenCalled();
  act(() => button(view, 'Continue').props.onPress());
  expect(text(view)).toContain('Records explicitly skipped');
  act(() => button(view, 'Import 1 workout').props.onPress());
  expect(onImport).not.toHaveBeenCalled();
  await act(async () => view.root.findByType(Confirmation).props.onConfirm());
  expect(onImport).toHaveBeenCalledTimes(1);
  const confirmed = onImport.mock.calls[0] as unknown as [
    Awaited<ReturnType<typeof finalizeCsvHistory>>,
  ];
  expect(confirmed[0][0].workout.exercises[0].sets[0]).toMatchObject({
    weight: '60',
    reps: '15',
  });
  expect(confirmed[0][0].legacyAlias?.explicitSeparate).toBe(true);
  expect(JSON.stringify(history)).toBe(before);
  expect(text(view)).toContain('Records explicitly skipped');
  act(() => view.unmount());
});

it('invalidates choices when the underlying history changes, including while confirmation is open', async () => {
  const { history, preview } = await legacyFixture();
  const onImport = jest.fn(async () => ({ added: 1, duplicates: 0 }));
  const render = (value: WorkoutSession[]) => (
    <WorkoutCsvImportReview
      preview={preview}
      history={value}
      disabled={false}
      onClose={jest.fn()}
      onImport={onImport}
    />
  );
  let view: any;
  act(() => {
    view = create(render(history));
  });
  act(() => button(view, 'kg').props.onPress());
  act(() => button(view, 'Barbell').props.onPress());
  act(() => button(view, 'Including the bar').props.onPress());
  act(() => button(view, 'Continue').props.onPress());
  act(() => button(view, 'Review records (2)').props.onPress());
  act(() => radios(view, 'Skip record')[0].props.onPress());
  act(() => radios(view, 'Add separately')[1].props.onPress());
  act(() => button(view, 'Continue').props.onPress());
  act(() => button(view, 'Import 1 workout').props.onPress());
  const changed = structuredClone(history);
  changed[0].exercises[0].sets[0].weight = '110';
  act(() => view.update(render(changed)));
  await act(async () => view.root.findByType(Confirmation).props.onConfirm());
  expect(onImport).not.toHaveBeenCalled();
  expect(text(view)).toContain('The records changed.');
  expect(button(view, 'Import').props.disabled).toBe(true);
  act(() => button(view, 'Review records (2)').props.onPress());
  expect(text(view)).toContain('110 kg × 8');
  expect(button(view, 'Continue').props.disabled).toBe(true);
  act(() => view.unmount());
});

it('changed grouped source offers only explicit skip and no write on skip-only outcome', async () => {
  const full = await finalizeCsvHistory(
    csvImportReview(
      await prepareWorkoutCsvPreview([header, first, second].join('\n'), []),
      [],
      new Map(),
      'kg',
    ).entries,
  );
  const history = full.map((e) => e.workout);
  const preview = await prepareWorkoutCsvPreview(
    [header, first.replace('100,8', '90,9')].join('\n'),
    history,
  );
  const onImport = jest.fn(async () => ({ added: 0, duplicates: 0 }));
  let view: any;
  act(() => {
    view = create(
      <WorkoutCsvImportReview
        preview={preview}
        history={history}
        disabled={false}
        onClose={jest.fn()}
        onImport={onImport}
      />,
    );
  });
  act(() => button(view, 'kg').props.onPress());
  act(() => button(view, 'Barbell').props.onPress());
  act(() => button(view, 'Including the bar').props.onPress());
  act(() => button(view, 'Continue').props.onPress());
  act(() => button(view, 'Review records (1)').props.onPress());
  expect(text(view)).toContain('Adding separately requires further review.');
  expect(radios(view, 'Add separately')[0].props.disabled).toBe(true);
  act(() => radios(view, 'Skip record')[0].props.onPress());
  act(() => button(view, 'Continue').props.onPress());
  act(() => button(view, 'Done').props.onPress());
  await act(async () => view.root.findByType(Confirmation).props.onConfirm());
  expect(onImport).not.toHaveBeenCalled();
  expect(text(view)).toContain('Records explicitly skipped');
  act(() => view.unmount());
});

it('requires a file decision, previews both pairs, allows exceptions and waits for confirmation', async () => {
  const preview = await prepareWorkoutCsvPreview(
    [
      'title,start_time,end_time,exercise_title,set_index,set_type,weight_kg,reps',
      'Push,2026-07-15T09:52:00Z,2026-07-15T10:52:00Z,Bench Press (Dumbbell),0,normal,24,8',
      'Push,2026-07-15T09:52:00Z,2026-07-15T10:52:00Z,Shoulder Press (Dumbbell),0,normal,24,8',
    ].join('\n'),
    [],
  );
  const onImport = jest.fn(async () => ({ added: 1, duplicates: 0 }));
  let view: any;
  act(() => {
    view = create(
      <WorkoutCsvImportReview
        preview={preview}
        history={[]}
        disabled={false}
        onClose={jest.fn()}
        onImport={onImport}
      />,
    );
  });
  const tap = (title: string) => act(() => button(view, title).props.onPress());
  expect(button(view, 'Import 1 workout').props.disabled).toBe(true);
  tap('Dumbbell');
  expect(text(view)).toContain('24 + 24 kg');
  expect(text(view)).toContain('12 + 12 kg');
  expect(button(view, 'Continue').props.disabled).toBe(true);
  act(() =>
    radios(view, 'Each, Total weight · 48 kg, 24 + 24 kg')[0].props.onPress(),
  );
  tap('Adjust by exercise');
  tap('Dumbbell Shoulder Press');
  act(() =>
    radios(
      view,
      'Total weight, Total weight · 24 kg, 12 + 12 kg',
    )[0].props.onPress(),
  );
  tap('Done');
  tap('Continue');
  expect(button(view, 'Import 1 workout').props.disabled).toBe(false);
  tap('Import 1 workout');
  expect(onImport).not.toHaveBeenCalled();
  await act(async () => view.root.findByType(Confirmation).props.onConfirm());
  expect(onImport).toHaveBeenCalledWith([
    expect.objectContaining({
      workout: expect.objectContaining({
        exercises: [
          expect.objectContaining({
            sets: [expect.objectContaining({ weight: '48' })],
          }),
          expect.objectContaining({
            sets: [expect.objectContaining({ weight: '24' })],
          }),
        ],
      }),
    }),
  ]);
  act(() => view.unmount());
});
