import { AppButton } from '../../components/AppButton';
import { LocalizedTextInput } from '../../components/LayoutDirection';
import { ProgramPhaseEditor } from '../../components/ProgramPhaseEditor';
import { makeAssignment } from '../training-programs/assignment';
import { selectProgram } from '../training-programs/selectors';

const { act, create } = jest.requireActual('react-test-renderer');

it('creates an inclusive phase and saves exercise targets only after validation', async () => {
  const assignment = makeAssignment(
    selectProgram('get_stronger', 'beginner')!,
    'editor-test',
    '2026-12-06',
  );
  const save = jest.fn(async () => true);
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(
      <ProgramPhaseEditor assignment={assignment} nextWeek={2} save={save} />,
    );
  });
  const button = (title: string) =>
    view.root
      .findAllByType(AppButton)
      .find((node: { props: { title: string } }) => node.props.title === title);
  const input = (label: string) =>
    view.root
      .findAllByType(LocalizedTextInput)
      .find(
        (node: { props: { accessibilityLabel: string } }) =>
          node.props.accessibilityLabel === label,
      );
  act(() => button('Program phases').props.onPress());
  act(() => button('Add phase').props.onPress());
  act(() => button('Save changes').props.onPress());
  expect(save).not.toHaveBeenCalled();
  act(() => input('Phase name').props.onChangeText('Strength'));
  act(() =>
    input('Instructions').props.onChangeText('Keep two reps in reserve.'),
  );
  act(() => input('Last week').props.onChangeText('٤'));
  act(() => input('Planned sets').props.onChangeText('٣'));
  await act(async () => button('Save changes').props.onPress());
  const movement = assignment.program.days[0].movements[0];
  expect(save).toHaveBeenCalledWith(assignment, [
    expect.objectContaining({
      name: 'Strength',
      startWeekIndex: 1,
      weekCount: 3,
      instructions: 'Keep two reps in reserve.',
      targets: [
        {
          dayKey: assignment.program.days[0].key,
          exerciseId: movement.exerciseId,
          sets: 3,
          repMin: movement.repMin,
          repMax: movement.repMax,
        },
      ],
    }),
  ]);
  act(() => view.unmount());
});
