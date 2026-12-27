import { Image } from 'react-native';
import { ExerciseTechnique } from '../../components/ExerciseTechnique';
import { TechniqueArtwork } from '../../components/TechniqueArtwork';
import { TechniqueViewer } from '../../components/TechniqueViewer';
import { FeedbackPage } from '../../components/FeedbackPage';
import { ExerciseEquipmentSheet } from '../../components/ExerciseEquipmentSheet';
import { ExerciseActions } from '../../components/ExerciseActions';
import { findExercise } from '../exercise-library';
import { isPressable } from './pressable';
const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
it('initializes an illustration report to the phase actually visible during a buffered switch', () => {
  let view: any;
  act(() => {
    view = create(
      <ExerciseTechnique
        exercise={findExercise('barbell-bench-press')!}
        onClose={() => {}}
        history={[]}
      />,
    );
  });
  const press = (label: string) => {
    const node = view.root
      .findAll(isPressable)
      .find((x: any) => x.props.accessibilityLabel === label);
    expect(node).toBeDefined();
    act(() => node.props.onPress());
  };
  const frames = () =>
    view.root.findByType(TechniqueArtwork).findAllByType(Image);
  const visible = () => frames().find((x: any) => !!x.props.accessibilityLabel);
  try {
    const start = frames()[0];
    act(() => start.props.onLoad());
    expect(visible().props.accessibilityLabel).toMatch(/START/);
    press('Show FINISH');
    expect(visible()).toBe(start);
    press('Feedback');
    const context = () => view.root.findByType(FeedbackPage).props.context;
    expect(context()).toMatch(/START/);
    const finish = frames()[1];
    act(() => finish.props.onLoad());
    expect(visible()).toBe(finish);
    expect(context()).toMatch(/START/);
    // The explicit report selector may still change the report target.
    const report = view.root.findByType(FeedbackPage);
    const selectFinish = view.root
      .findAll(isPressable)
      .find((x: any) => x.props.accessibilityLabel === 'FINISH');
    expect(selectFinish).toBeDefined();
    act(() => selectFinish.props.onPress());
    expect(context()).toMatch(/FINISH/);
    expect(view.root.findByType(FeedbackPage)).toBe(report);
    press('Feedback');
    press('Show START');
    expect(visible()).toBe(start);
    press('Feedback');
    // Switching panels preserves the original report draft and explicit target.
    expect(view.root.findByType(FeedbackPage)).toBe(report);
    expect(context()).toMatch(/FINISH/);
  } finally {
    act(() => view.unmount());
  }
});

it('uses a fully loaded finish frame for the first report of a new equipment variant', () => {
  let view: any;
  act(() => {
    view = create(
      <ExerciseTechnique
        exercise={findExercise('goblet-squat')!}
        onClose={() => {}}
        history={[]}
      />,
    );
  });
  const press = (label: string) => {
    const node = view.root
      .findAll(isPressable)
      .find((x: any) => x.props.accessibilityLabel === label);
    expect(node).toBeDefined();
    act(() => node.props.onPress());
  };
  const frames = () =>
    view.root.findByType(TechniqueArtwork).findAllByType(Image);
  try {
    act(() => frames()[0].props.onLoad());
    press('Feedback');
    expect(view.root.findByType(FeedbackPage).props.context).toMatch(
      /goblet-squat\nArtwork · START/,
    );
    press('Feedback');
    press('Change equipment: Dumbbell');
    const sheet = view.root.findByType(ExerciseEquipmentSheet);
    const kettlebell = sheet
      .findAll(isPressable)
      .find((x: any) => x.props.accessibilityLabel === 'Kettlebell');
    expect(kettlebell).toBeDefined();
    act(() => kettlebell.props.onPress());
    expect(view.root.findByType(ExerciseActions).props.exercise.id).toBe(
      'kettlebell-goblet-squat',
    );
    act(() => frames()[0].props.onLoad());
    press('Show FINISH');
    act(() => frames()[1].props.onLoad());
    expect(
      frames().find((x: any) => x.props.accessibilityLabel).props
        .accessibilityLabel,
    ).toMatch(/FINISH/);
    press('Feedback');
    expect(view.root.findByType(FeedbackPage).props.context).toMatch(
      /kettlebell-goblet-squat\nArtwork · FINISH/,
    );
  } finally {
    act(() => view.unmount());
  }
});

it('uses inline committed phase, not the independently loaded full-screen viewer phase', () => {
  let view: any;
  act(() => {
    view = create(
      <ExerciseTechnique
        exercise={findExercise('barbell-bench-press')!}
        onClose={() => {}}
        history={[]}
      />,
    );
  });
  const press = (root: any, label: string) => {
    const node = root
      .findAll(isPressable)
      .find((x: any) => x.props.accessibilityLabel === label);
    expect(node).toBeDefined();
    act(() => node.props.onPress());
  };
  const inline = () =>
    view.root
      .findAllByType(TechniqueArtwork)
      .find((x: any) => !x.props.expanded);
  const frames = () => inline().findAllByType(Image);
  try {
    const start = frames()[0];
    act(() => start.props.onLoad());
    press(view.root, 'Expand exercise illustration');
    const viewer = view.root.findByType(TechniqueViewer);
    const expandedFrames = () =>
      viewer.findByType(TechniqueArtwork).findAllByType(Image);
    act(() => expandedFrames()[0].props.onLoad());
    press(viewer, 'Show FINISH');
    act(() => expandedFrames()[1].props.onLoad());
    expect(
      expandedFrames().find((x: any) => x.props.accessibilityLabel).props
        .accessibilityLabel,
    ).toMatch(/FINISH/);
    expect(frames().find((x: any) => x.props.accessibilityLabel)).toBe(start);
    press(viewer, 'Close full-screen illustration');
    press(view.root, 'Feedback');
    expect(view.root.findByType(FeedbackPage).props.context).toMatch(
      /Artwork · START/,
    );
  } finally {
    act(() => view.unmount());
  }
});

it('does not emit a loaded phase before a successful inline onLoad', () => {
  const report = jest.fn();
  let view: any;
  const artwork = (phase: 'START' | 'FINISH') => (
    <TechniqueArtwork
      imageKey="barbell-bench-press"
      phase={phase}
      onVisiblePhaseChange={report}
    />
  );
  act(() => {
    view = create(artwork('START'));
  });
  try {
    expect(report).toHaveBeenLastCalledWith(
      'barbell-bench-press',
      'male',
      undefined,
    );
    act(() => view.update(artwork('FINISH')));
    expect(report).toHaveBeenLastCalledWith(
      'barbell-bench-press',
      'male',
      undefined,
    );
    // An error/end is not success; the component only observes the successful onLoad.
    const finish = view.root.findAllByType(Image)[1];
    expect(finish.props.onLoadEnd).toBeUndefined();
    expect(finish.props.onError).toBeUndefined();
    act(() => finish.props.onLoad());
    expect(report).toHaveBeenLastCalledWith(
      'barbell-bench-press',
      'male',
      'FINISH',
    );
  } finally {
    act(() => view.unmount());
  }
});
