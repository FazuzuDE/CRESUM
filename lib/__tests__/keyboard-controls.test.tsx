import { useContext } from 'react';
import { Dimensions, Keyboard, View, type KeyboardEvent } from 'react-native';
import { Path } from 'react-native-svg';
import {
  AppThemeProvider,
  THEME_PREFERENCE_KEY,
} from '@/components/AppThemeProvider';
import { HOME_DESIGN_KEY } from '@/components/useHomeDesign';
import { KeyboardControls } from '@/components/KeyboardControls';
import { KeyboardModalHost } from '@/components/KeyboardControlsContext';
import { FloatingGlassButton } from '@/components/ScrollReturnButton';
import { appPalettes } from '../theme';

const { act, create } = jest.requireActual('react-test-renderer');

it.each([
  ['light', 'light', 'original'],
  ['dark', 'dark', 'original'],
  ['limeTempo', 'light', 'bca'],
] as const)(
  'shows one keyboard control above the active surface in %s',
  async (palette, mode, design) => {
    const storage = {
      getItem: async (key: string) =>
        ({ [THEME_PREFERENCE_KEY]: mode, [HOME_DESIGN_KEY]: design })[key] ??
        null,
      setItem: async () => {},
    };
    const listeners = new Map<string, (event: KeyboardEvent) => void>();
    const subscription = jest
      .spyOn(Keyboard, 'addListener')
      .mockImplementation((name, listener) => {
        listeners.set(name, listener);
        return { remove: () => listeners.delete(name) } as ReturnType<
          typeof Keyboard.addListener
        >;
      });
    const getDimensions = jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 390,
      height: 800,
      scale: 1,
      fontScale: 1,
    });
    const dismiss = jest
      .spyOn(Keyboard, 'dismiss')
      .mockImplementation(() => {});
    function ModalExample() {
      const renderHost = useContext(KeyboardModalHost)!;
      return renderHost({ active: true, children: null });
    }
    let view!: ReturnType<typeof create>;
    const screen = (modal = false) => (
      <AppThemeProvider storage={storage}>
        <KeyboardControls>{modal ? <ModalExample /> : null}</KeyboardControls>
      </AppThemeProvider>
    );
    const frame = {
      endCoordinates: { screenY: 510, height: 270 },
    } as KeyboardEvent;
    function measureHost(index: number) {
      const viewport = view.root
        .findAllByType(View)
        .filter(
          ({ props }: { props: Record<string, unknown> }) =>
            props.collapsable === false && props.onLayout && props.ref,
        )[index];
      viewport.props.ref.current = {
        measureInWindow: (callback: (...values: number[]) => void) =>
          callback(0, 20, 390, 760),
      };
      act(() => viewport.props.onLayout());
    }
    try {
      await act(async () => {
        view = create(screen());
      });
      expect(view.root.findAllByType(FloatingGlassButton)).toHaveLength(0);
      measureHost(0);
      act(() => listeners.get('keyboardDidShow')!(frame));
      expect(
        view.root.findByType(FloatingGlassButton).props.accessibilityLabel,
      ).toBe('Hide keyboard');
      act(() => view.update(screen(true)));
      measureHost(1);
      expect(view.root.findAllByType(FloatingGlassButton)).toHaveLength(1);
      expect(
        view.root.findByType(FloatingGlassButton).findByType(Path).props.stroke,
      ).toBe(appPalettes[palette].textPrimary);
      act(() => view.root.findByType(FloatingGlassButton).props.onPress());
      expect(dismiss).toHaveBeenCalledTimes(1);
      act(() => listeners.get('keyboardDidHide')!(frame));
      expect(view.root.findAllByType(FloatingGlassButton)).toHaveLength(0);
    } finally {
      if (view) act(() => view.unmount());
      subscription.mockRestore();
      dismiss.mockRestore();
      getDimensions.mockRestore();
    }
  },
);
