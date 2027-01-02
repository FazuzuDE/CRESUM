import { Switch, TextInput } from 'react-native';
import { AppButton } from '../../components/AppButton';
import {
  SavedWorkoutSheet,
  type SavedManagement,
} from '../../components/SavedWorkoutSheet';
import { ExerciseGyms } from '../../components/ExerciseGym';
import { defaultTemplates } from '../workout-catalog';
import { isPressable } from './pressable';
import type { WorkoutTemplate } from '../workout-model';
const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
const own: WorkoutTemplate = {
  id: 'mine',
  name: 'Bench',
  exerciseIds: ['barbell-bench-press'],
  gymId: 'fixed',
  coverId: '01',
  plannedExercises: [
    { exerciseId: 'barbell-bench-press', sets: 3, weight: '12' },
  ],
};
async function mount(item: WorkoutTemplate | null = own) {
  const edit = jest.fn(),
    close = jest.fn(),
    visibility = jest.fn().mockResolvedValue(true),
    remove = jest.fn().mockResolvedValue({ ok: true }),
    save = jest.fn().mockResolvedValue(true);
  const actions = {
    createTemplate: jest.fn().mockResolvedValue({ ok: true }),
    updateTemplate: jest.fn().mockResolvedValue({ ok: true }),
  };
  const management: SavedManagement = {
    hidden: [defaultTemplates[1]],
    assigned: () => false,
    settings: { plans: ['other'], mode: 'ordinal', saving: false, save },
    visibilityBusy: false,
    visibility,
    remove,
  };
  const change = jest.fn();
  let tree: ReturnType<typeof create>;
  await act(async () => {
    tree = create(
      <ExerciseGyms.Provider
        value={{
          disabled: false,
          change,
          value: {
            profiles: [
              { id: 'fixed', name: 'FitX', settings: {}, equipment: [] },
            ],
          },
        }}
      >
        <SavedWorkoutSheet
          management={management}
          selection={{ item: item ?? undefined }}
          actions={actions}
          templates={[own, ...defaultTemplates]}
          name={(x) => x.name}
          summary={(x) => x.id}
          busy={false}
          close={close}
          edit={edit}
        />
      </ExerciseGyms.Provider>,
    );
  });
  const root = tree!.root;
  const row = (label: string) =>
    root
      .findAll(isPressable)
      .find(
        (n: { props: { accessibilityLabel?: string } }) =>
          n.props.accessibilityLabel === label,
      );
  const tap = async (label: string) => {
    await act(async () => {
      await row(label).props.onPress();
    });
  };
  const footer = async (title: string) => {
    await act(async () => {
      await root
        .findAllByType(AppButton)
        .find((n: { props: { title: string } }) => n.props.title === title)
        .props.onPress();
    });
  };
  return {
    row,
    tap,
    footer,
    root,
    edit,
    remove,
    visibility,
    save,
    change,
    close,
    ...actions,
    dispose: () => act(() => tree!.unmount()),
  };
}
it('duplicates under a chosen name with a detached plan and no source ID', async () => {
  const m = await mount();
  await m.tap('Duplicate');
  await act(async () =>
    m.root.findByType(TextInput).props.onChangeText('  New  '),
  );
  await m.footer('Duplicate');
  const draft = m.createTemplate.mock.calls[0][0];
  expect(draft.name).toBe('New');
  expect(draft.id).toBeUndefined();
  expect(draft.plannedExercises).toEqual(own.plannedExercises);
  expect(draft.plannedExercises[0]).not.toBe(own.plannedExercises![0]);
  expect(m.updateTemplate).not.toHaveBeenCalled();
  m.dispose();
});
it('keeps global gym untouched and writes preferences only at Save', async () => {
  const m = await mount();
  await m.tap('Gym');
  await m.tap('Any gym');
  await m.footer('Cancel');
  expect(m.updateTemplate).not.toHaveBeenCalled();
  await m.tap('Gym');
  await m.tap('Any gym');
  await m.footer('Save');
  expect(m.updateTemplate).toHaveBeenCalledWith(
    'mine',
    expect.objectContaining({ gymId: null, coverId: '01' }),
  );
  expect(m.change).not.toHaveBeenCalled();
  m.dispose();
});
it('toggles only this plan and keeps failed saves open', async () => {
  const m = await mount();
  m.save.mockResolvedValueOnce(false);
  await m.tap('Smart progression');
  await act(async () => m.root.findByType(Switch).props.onValueChange(true));
  await m.footer('Save');
  expect(m.save).toHaveBeenCalledWith('ordinal', ['other', 'mine']);
  expect(m.close).not.toHaveBeenCalled();
  await m.footer('Save');
  expect(m.close).toHaveBeenCalledTimes(1);
  m.dispose();
});
it('requires confirmation before deleting a personal workout', async () => {
  const m = await mount();
  await m.tap('Delete Workout');
  await m.footer('Cancel');
  expect(m.remove).not.toHaveBeenCalled();
  await m.tap('Delete Workout');
  await m.footer('Delete');
  expect(m.remove).toHaveBeenCalledWith('mine');
  m.dispose();
});
it('offers a copy and reversible hiding for built-ins without deletion', async () => {
  const m = await mount(defaultTemplates[0]);
  expect(m.row('Delete Workout')).toBeUndefined();
  await m.tap('Duplicate / Customize');
  expect(m.edit).toHaveBeenCalledWith(
    expect.objectContaining({ name: 'Upper Body · Copy' }),
  );
  await m.tap('Hide from My Workouts');
  expect(m.visibility).toHaveBeenCalledWith('upper', true);
  m.dispose();
  const h = await mount(null);
  await h.tap('Restore Push Day');
  expect(h.visibility).toHaveBeenCalledWith('push', false);
  h.dispose();
});
