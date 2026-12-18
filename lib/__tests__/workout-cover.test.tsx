import { Image } from 'react-native';
import { isPressable } from './pressable';
import {
  WorkoutCover,
  prefetchWorkoutCovers,
  storePhoto,
  CoverPicker,
} from '../../components/WorkoutCover';
import { coverFields, coverIds } from '../workout-cover';
import { AppButton } from '../../components/AppButton';

const { act, create } = jest.requireActual('react-test-renderer');
const mockPick = jest.fn();
const mockCopy = jest.fn();
let mockSize = 4096;
jest.mock('expo-image-picker', () => ({
  launchImageLibraryAsync: (...args: unknown[]) => mockPick(...args),
}));
jest.mock('expo-file-system', () => ({
  Paths: { document: 'file:///documents' },
  Directory: class {
    uri: string;
    constructor(parent: string, name: string) {
      this.uri = parent + '/' + name;
    }
    create() {}
  },
  File: class {
    uri: string;
    name: string;
    extension: string;
    size = mockSize;
    copy = mockCopy;
    constructor(parent: string | { uri: string }, name: string) {
      this.uri = typeof parent === 'string' ? parent : parent.uri + '/' + name;
      this.name = this.uri.slice(this.uri.lastIndexOf('/') + 1);
      this.extension = this.name.slice(this.name.lastIndexOf('.'));
    }
  },
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));

it('stores a local photo under a fresh portable name and rejects oversized or unsupported input before copying', () => {
  const current = storePhoto('file:///cache/camera.JPG');
  expect(current.uri).toEqual(
    'file:///documents/workout-covers/' + current.name,
  );
  expect(coverFields(current.name)).toEqual({ coverId: current.name });
  expect(current.name).not.toContain('camera');
  expect(mockCopy).toHaveBeenCalledWith(current);
  expect(() => storePhoto('file:///cache/other.txt')).toThrow();
  mockSize = 20000001;
  try {
    expect(() => storePhoto('file:///cache/camera.jpg')).toThrow();
  } finally {
    mockSize = 4096;
  }
  expect(mockCopy).toHaveBeenCalledTimes(1);
});

it('opens twenty choices, leaves the current selection on cancel and previews a picked photo', async () => {
  const change = jest.fn();
  let view: ReturnType<typeof create>;
  act(() => {
    view = create(
      <CoverPicker disabled={false} value="03" onChange={change} />,
    );
  });
  try {
    const buttons = () => view.root.findAll(isPressable);
    act(() => buttons()[0].props.onPress());
    const presets = buttons().filter(
      (button: { props: { accessibilityState?: { selected?: boolean } } }) =>
        button.props.accessibilityState?.selected !== undefined,
    );
    expect(presets).toHaveLength(20);
    expect(presets[2].props.accessibilityState.selected).toBe(true);
    const open = () => view.root.findByType(AppButton).props.onPress();
    mockPick.mockResolvedValueOnce({ canceled: true });
    await act(async () => {
      open();
    });
    expect(change).not.toHaveBeenCalled();
    mockPick.mockResolvedValueOnce({
      canceled: false,
      assets: [{ uri: 'file:///cache/selected.jpg' }],
    });
    await act(async () => {
      open();
    });
    expect(change).toHaveBeenCalledWith(
      undefined,
      'file:///cache/selected.jpg',
    );
    act(() => presets[19].props.onPress());
    expect(change).toHaveBeenLastCalledWith(coverIds[19]);
  } finally {
    act(() => view.unmount());
  }
});

it('falls back to the bundled image when a restored photo is missing', () => {
  const id = '00000000-0000-4000-8000-000000000001.jpg';
  let view: ReturnType<typeof create>;
  act(() => {
    view = create(<WorkoutCover coverId={id} />);
  });
  try {
    const image = () => view.root.findByType(Image);
    expect(image().props.source.uri).toContain(id);
    act(() => image().props.onError());
    expect(image().props.source).toEqual(require('../../assets/raw/grip.jpg'));
  } finally {
    act(() => view.unmount());
  }
});

it('warms distinct bundled URLs only, without resolving a private photo or following input URLs', async () => {
  const resolve = jest.spyOn(Image, 'resolveAssetSource').mockReturnValue({
    uri: 'https://assets.example/cover.jpg',
    width: 88,
    height: 88,
    scale: 1,
  });
  const prefetch = jest
    .spyOn(Image, 'prefetch')
    .mockRejectedValue(new Error('offline'));
  try {
    prefetchWorkoutCovers(['00000000-0000-4000-8000-000000000001.jpg']);
    expect(resolve).not.toHaveBeenCalled();
    prefetchWorkoutCovers([
      '01',
      '01',
      undefined,
      'https://other.example/photo',
    ]);
    expect(prefetch).toHaveBeenCalledTimes(1);
    expect(prefetch).toHaveBeenCalledWith('https://assets.example/cover.jpg');
    await Promise.resolve();
  } finally {
    resolve.mockRestore();
    prefetch.mockRestore();
  }
});
