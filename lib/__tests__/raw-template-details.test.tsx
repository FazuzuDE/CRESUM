import { TemplateComposition } from '../../components/TemplateComposition';
import { exerciseLibrary } from '../workout-catalog';
import { RawSetPlan } from '../../components/RawSetPlan';
import { ReorderableProgram } from '../../components/WorkoutProgram';
import { TextInput, View } from 'react-native';
import { TemplateEditor } from '../../components/TemplateEditor';
import { ExerciseLibrary } from '../../components/ExerciseLibrary';
import { ExerciseGyms } from '../../components/ExerciseGym';
import { GymPicker } from '../../components/GymPicker';
import { CoverPicker } from '../../components/WorkoutCover';
import { AppButton } from '../../components/AppButton';
import { LocalizationProvider } from '../../components/LocalizationProvider';
import { LocaleStore } from '../i18n/preference-store';
const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('react-native-gesture-handler', () => ({
  ...jest.requireActual('react-native-gesture-handler'),
  GestureDetector: jest.requireActual('react-native').View,
}));
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(async () => {}),
  ImpactFeedbackStyle: { Light: 'light' },
  selectionAsync: jest.fn(async () => {}),
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
  SafeAreaProvider: jest.requireActual('react-native').View,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('../../components/AppThemeProvider', () => ({
  ...jest.requireActual('../../components/AppThemeProvider'),
  useAppTheme: () => ({ palette: 'raw' }),
}));
jest.mock('../../components/ExerciseLibrary', () => ({
  ExerciseLibrary: ({
    visible,
    templateHeader,
    overlay,
  }: {
    visible: boolean;
    templateHeader: React.ReactNode;
    overlay: React.ReactNode;
  }) =>
    visible ? (
      <>
        {templateHeader}
        {overlay}
      </>
    ) : null,
}));
jest.mock('../../components/ScreenModal', () => ({
  ScreenModal: ({ children }: { children: React.ReactNode }) => children,
}));
it.each(['composition', 'library'] as const)(
  'keeps %s mounted and stages metadata until apply',
  async (initialStep) => {
    const change = jest
      .fn()
      .mockResolvedValueOnce(false)
      .mockResolvedValue(true);
    const template = {
      id: 'custom',
      name: 'Legs',
      coverId: '05',
      exerciseIds: ['barbell-bench-press'],
    };
    const save = jest.fn().mockResolvedValue({ ok: true });
    const locale = new LocaleStore(
      { getItem: async () => null, setItem: async () => {} },
      () => ['en'],
    );
    let view: ReturnType<typeof create>;
    await act(async () => {
      view = create(
        <LocalizationProvider store={locale}>
          <ExerciseGyms.Provider
            value={{ disabled: false, change, value: { profiles: [] } }}
          >
            <TemplateEditor
              mode="edit"
              template={template}
              initialStep={initialStep}
              busy={false}
              onCancel={() => {}}
              onSave={save}
            />
          </ExerciseGyms.Provider>
        </LocalizationProvider>,
      );
    });
    const root = view!.root;
    const library = root.findByType(ExerciseLibrary);
    const press = async (testID: string) => {
      await act(async () => {
        await (
          testID === 'template-details-apply'
            ? root.findByProps({ title: 'Save' })
            : root.findByProps({ testID })
        ).props.onPress();
      });
    };
    const edit = async () => {
      await press('template-edit-details');
      await act(async () => {
        root.findByType(TextInput).props.onChangeText('Updated');
      });
      await act(async () => {
        root.findByType(CoverPicker).props.onChange('02');
      });
      await act(async () => {
        await root
          .findByType(GymPicker)
          .props.controls.change({ create: 'New', note: 'Branch' });
      });
    };
    await edit();
    expect(change).not.toHaveBeenCalled();
    await press('template-details-back');
    expect(change).not.toHaveBeenCalled();
    await press('template-edit-details');
    expect(root.findByType(TextInput).props.value).toBe('Legs');
    expect(root.findByType(CoverPicker).props.value).toBe('05');
    await press('template-details-back');
    await edit();
    await press('template-details-apply');
    expect(root.findByType(TextInput).props.value).toBe('Updated');
    await press('template-details-apply');
    expect(change).toHaveBeenLastCalledWith({ create: 'New', note: 'Branch' });
    expect(root.findAllByType(TextInput)).toHaveLength(0);
    expect(root.findByType(ExerciseLibrary)).toBe(library);
    expect(library.props.visible).toBe(initialStep === 'library');
    expect(save).not.toHaveBeenCalled();
    if (initialStep === 'library')
      await act(async () => library.props.onClose());
    await act(async () => {
      await root
        .findAllByType(AppButton)
        .find(
          (b: { props: { title: string } }) => b.props.title === 'Save Workout',
        )
        .props.onPress();
    });
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Updated',
        coverId: '02',
        exerciseIds: template.exerciseIds,
      }),
    );
    expect(template.name).toBe('Legs');
    await act(async () => view!.unmount());
  },
);

it('stays in the same library for multiple additions, cancels cleanly and saves only from composition', async () => {
  const template = {
    id: 'custom',
    name: 'Legs',
    exerciseIds: ['barbell-bench-press'],
  };
  const save = jest.fn().mockResolvedValue({ ok: true });
  const locale = new LocaleStore(
    { getItem: async () => null, setItem: async () => {} },
    () => ['en'],
  );
  let view: ReturnType<typeof create>;
  await act(async () => {
    view = create(
      <LocalizationProvider store={locale}>
        <TemplateEditor
          mode="edit"
          template={template}
          initialStep="library"
          busy={false}
          onCancel={() => {}}
          onSave={save}
        />
      </LocalizationProvider>,
    );
  });
  const root = view!.root,
    library = root.findByType(ExerciseLibrary);
  const add = async (id: string) =>
    act(async () => {
      library.props.onAdd({ id });
    });
  const plan = () => root.findByType(RawSetPlan).props;
  await add('seated-cable-row');
  await act(async () => plan().onClose());
  expect(library.props.selectedIds).toEqual(template.exerciseIds);
  for (const id of ['seated-cable-row', 'dumbbell-shoulder-press']) {
    await add(id);
    expect(plan().onStart).toBeUndefined();
    expect(plan().session.exercises[0].sets).toHaveLength(3);
    await act(async () => plan().template.apply());
    expect(root.findByType(ExerciseLibrary)).toBe(library);
    expect(library.props.visible).toBe(true);
    expect(library.props.overlay).toBeFalsy();
  }
  expect(save).not.toHaveBeenCalled();
  await act(async () => library.props.onClose());
  const list = () => root.findByType(ReorderableProgram).props.items;
  const before = list().map((row: { id: string }) => row.id);
  const pan = () =>
    root
      .findAllByType(View)
      .find(
        (v: {
          props: { gesture?: { config: { activateAfterLongPress?: number } } };
        }) => v.props.gesture?.config.activateAfterLongPress === 450,
      ).props.gesture.handlers;
  await act(async () =>
    before.forEach((id: string, i: number) =>
      root.findByProps({ testID: 'program-row-' + id }).props.onLayout({
        nativeEvent: { layout: { y: i * 80, height: 72, width: 320 } },
      }),
    ),
  );
  for (const success of [false, true]) {
    const gesture = pan();
    await act(async () => gesture.onStart({ absoluteY: 125 }));
    await act(async () =>
      gesture.onUpdate({ translationY: 180, absoluteY: 305 }),
    );
    expect(list().map((r: { id: string }) => r.id)).toEqual(before);
    await act(async () => {
      gesture.onEnd({}, success);
      gesture.onFinalize({}, success);
    });
    expect(list().map((r: { id: string }) => r.id)).toEqual(
      success ? [before[1], before[2], before[0]] : before,
    );
    expect(save).not.toHaveBeenCalled();
  }
  await act(async () => {
    await root.findByProps({ title: 'Save Workout' }).props.onPress();
  });
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      exerciseIds: [
        'seated-cable-row',
        'dumbbell-shoulder-press',
        'barbell-bench-press',
      ],
      plannedExercises: expect.arrayContaining([
        expect.objectContaining({
          exerciseId: 'seated-cable-row',
          plannedSets: expect.arrayContaining([
            expect.objectContaining({ type: 'working' }),
          ]),
        }),
      ]),
    }),
  );
  await act(async () => view!.unmount());
});

it('opens an empty composition from Gym and returns there after every configured exercise', async () => {
  const save = jest.fn().mockResolvedValue({ ok: true });
  const locale = new LocaleStore(
    { getItem: async () => null, setItem: async () => {} },
    () => ['en'],
  );
  let view: ReturnType<typeof create>;
  await act(async () => {
    view = create(
      <LocalizationProvider store={locale}>
        <TemplateEditor
          mode="create"
          composeFirst
          busy={false}
          onSave={save}
          onCancel={() => {}}
        />
      </LocalizationProvider>,
    );
  });
  const root = view!.root;
  await act(async () =>
    root.findByType(TextInput).props.onChangeText('Strength'),
  );
  await act(async () => root.findByType(TextInput).props.onSubmitEditing());
  const composition = () => root.findByType(TemplateComposition).props;
  expect(composition().draft.exerciseIds).toEqual([]);
  for (const id of [
    'barbell-bench-press',
    'seated-cable-row',
    'cable-chest-fly',
  ]) {
    await act(async () => composition().add());
    await act(async () =>
      root
        .findByType(ExerciseLibrary)
        .props.onAdd(exerciseLibrary.find((x) => x.id === id)),
    );
    expect(root.findByType(ExerciseLibrary).props.presentation).toBe(
      'embedded',
    );
    expect(composition().libraryBack).toBeDefined();
    await act(async () => root.findByType(RawSetPlan).props.template.apply());
    expect(composition().draft.exerciseIds).toContain(id);
    expect(root.findByType(ExerciseLibrary).props.visible).toBe(false);
  }
  await act(async () => composition().add());
  const library = () => root.findByType(ExerciseLibrary).props;
  expect(library().allowCardio).toBe(true);
  await act(async () =>
    library().onAdd(exerciseLibrary.find((x) => x.id === 'treadmill-running')),
  );
  expect(root.findAllByType(RawSetPlan)).toHaveLength(0);
  expect(composition().draft.exerciseIds.at(-1)).toBe('treadmill-running');
  await act(async () => composition().add());
  await act(async () =>
    library().onEdit(exerciseLibrary.find((x) => x.id === 'cable-chest-fly')),
  );
  expect(root.findByType(RawSetPlan).props.session.exercises[0].libraryId).toBe(
    'cable-chest-fly',
  );
  await act(async () => root.findByType(RawSetPlan).props.template.apply());
  expect(save).not.toHaveBeenCalled();
  await act(async () => composition().save());
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      exerciseIds: [
        'barbell-bench-press',
        'seated-cable-row',
        'cable-chest-fly',
        'treadmill-running',
      ],
    }),
  );
  await act(async () => view!.unmount());
});
