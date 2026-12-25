import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking, TextInput } from 'react-native';
import { PersonalNotes } from '../../components/PersonalNotes';
import { AppButton } from '../../components/AppButton';
import { PersonalNotesRepository } from '../personal-notes';

const { act, create } = jest.requireActual('react-test-renderer');

it('formats selected text and opens a saved link only after a press', async () => {
  await AsyncStorage.clear();
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  let view!: ReturnType<typeof create>;
  const button = (label: string) =>
    view.root
      .findAllByType(AppButton)
      .find(
        (node: { props: { title: string; accessibilityLabel?: string } }) =>
          (node.props.accessibilityLabel ?? node.props.title) === label,
      );
  const press = async (label: string) => {
    const target = button(label);
    expect(target).toBeDefined();
    await act(async () => target.props.onPress());
  };
  const draft = () =>
    view.root
      .findAllByType(TextInput)
      .find((node: { props: { multiline?: boolean } }) => node.props.multiline);
  try {
    await act(async () => {
      view = create(<PersonalNotes scope="exercise" id="bench" />);
    });
    await press('Personal notes');
    await press('Edit');
    act(() => draft().props.onChangeText('Tempo'));
    act(() =>
      draft().props.onSelectionChange({
        nativeEvent: { selection: { start: 0, end: 5 } },
      }),
    );
    await press('Bold');
    expect(draft().props.value).toBe('**Tempo**');
    await press('Link');
    const address = () =>
      view.root
        .findAllByType(TextInput)
        .find(
          (node: { props: { keyboardType?: string } }) =>
            node.props.keyboardType === 'url',
        );
    act(() => address().props.onChangeText('javascript:alert'));
    await press('Done');
    expect(draft().props.value).toBe('**Tempo**');
    expect(
      view.root.findAllByProps({ accessibilityRole: 'alert' }).length,
    ).toBeGreaterThan(0);
    expect(openURL).not.toHaveBeenCalled();
    await press('Cancel');
    expect(draft().props.value).toBe('**Tempo**');
    await press('Link');
    act(() => address().props.onChangeText('https://example.com/guide.mp4'));
    await press('Done');
    await press('Save changes');

    const note = await new PersonalNotesRepository(AsyncStorage).load(
      'exercise',
      'bench',
    );
    expect(note?.formatted).toBe(true);
    expect(note?.text).toContain(
      '[https://example.com/guide.mp4](https://example.com/guide.mp4)',
    );
    expect(openURL).not.toHaveBeenCalled();
    await press('Done');
    await press('Personal notes');
    expect(openURL).not.toHaveBeenCalled();
    const link = () =>
      view.root.findAllByProps({ accessibilityRole: 'link' })[0];
    expect(link()).toBeDefined();
    openURL.mockRejectedValueOnce(Error('Cannot open URL'));
    await act(async () => link().props.onPress());
    expect(openURL).toHaveBeenCalledWith('https://example.com/guide.mp4');
    expect(
      view.root.findAllByProps({ accessibilityRole: 'alert' }).length,
    ).toBeGreaterThan(0);
    await act(async () => link().props.onPress());
    expect(openURL).toHaveBeenCalledTimes(2);
    expect(view.root.findAllByProps({ accessibilityRole: 'alert' })).toEqual(
      [],
    );
  } finally {
    await act(async () => view?.unmount());
    openURL.mockRestore();
    await AsyncStorage.clear();
  }
});

it('does not carry an exercise draft into a program with the same id', async () => {
  await AsyncStorage.clear();
  const repository = new PersonalNotesRepository(AsyncStorage);
  await repository.save('exercise', 'shared-id', { text: 'Exercise note' });
  await repository.save('program', 'shared-id', { text: 'Program note' });
  let view!: ReturnType<typeof create>;
  const press = async (label: string) => {
    const target = view.root
      .findAllByType(AppButton)
      .find(
        (node: { props: { title: string; accessibilityLabel?: string } }) =>
          (node.props.accessibilityLabel ?? node.props.title) === label,
      );
    expect(target).toBeDefined();
    await act(async () => target.props.onPress());
  };
  const draft = () =>
    view.root
      .findAllByType(TextInput)
      .find((node: { props: { multiline?: boolean } }) => node.props.multiline);
  try {
    await act(async () => {
      view = create(<PersonalNotes scope="exercise" id="shared-id" />);
    });
    await press('Personal notes');
    await press('Edit');
    expect(draft().props.value).toBe('Exercise note');
    act(() => draft().props.onChangeText('Unsaved exercise draft'));

    await act(async () => {
      view.update(<PersonalNotes scope="program" id="shared-id" />);
    });
    expect(draft()).toBeUndefined();
    await press('Edit');
    expect(draft().props.value).toBe('Program note');
    act(() => draft().props.onChangeText('Updated program note'));
    await press('Save changes');

    expect(await repository.load('exercise', 'shared-id')).toEqual({
      text: 'Exercise note',
    });
    expect(await repository.load('program', 'shared-id')).toEqual({
      text: 'Updated program note',
    });
  } finally {
    await act(async () => view?.unmount());
    await AsyncStorage.clear();
  }
});
