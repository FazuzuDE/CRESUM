import { TextInput } from 'react-native';
import { TemplateEditor } from '../../components/TemplateEditor';
import { ExerciseLibrary } from '../../components/ExerciseLibrary';
import { ExerciseGyms } from '../../components/ExerciseGym';
import { GymPicker } from '../../components/GymPicker';
import { CoverPicker } from '../../components/WorkoutCover';
import { AppButton } from '../../components/AppButton';
import { LocalizationProvider } from '../../components/LocalizationProvider';
import { LocaleStore } from '../i18n/preference-store';
const { act, create } = jest.requireActual('react-test-renderer');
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
