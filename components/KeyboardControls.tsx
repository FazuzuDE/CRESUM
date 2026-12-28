import { useAppColors } from '@/components/AppThemeProvider';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type ComponentRef,
} from 'react';
import {
  Dimensions,
  Keyboard,
  Platform,
  StyleSheet,
  View,
  useWindowDimensions,
  type KeyboardEvent,
} from 'react-native';
import { KeyboardGlyph } from './KeyboardGlyph';
import { spacing } from '@/lib/theme';
import {
  KeyboardControlsInset,
  KeyboardFocusLayer,
  KeyboardModalHost,
} from './KeyboardControlsContext';
import { useLocalization } from './LocalizationProvider';
import {
  FloatingGlassButton,
  FLOATING_GLASS_BUTTON_SIZE,
} from './ScrollReturnButton';

type Layer = { id: symbol; ancestors: readonly symbol[] };
const KeyboardState = createContext<{
  top?: number;
  focus: (id?: symbol) => void;
  front?: symbol;
  register: (layer: Layer) => () => void;
} | null>(null);
const ModalAncestors = createContext<readonly symbol[]>([]);

export function KeyboardControls({
  children,
  bottomOverlay = 0,
}: {
  children: ReactNode;
  bottomOverlay?: number;
}) {
  const [top, setTop] = useState<number | undefined>(() =>
    Platform.OS === 'web' ? undefined : Keyboard.metrics?.()?.screenY,
  );
  const [focused, focus] = useState<symbol>();
  const [layers, setLayers] = useState<Layer[]>([]);
  const register = useCallback((layer: Layer) => {
    setLayers((current) => {
      const child = current.findIndex((item) =>
        item.ancestors.includes(layer.id),
      );
      return child < 0
        ? [...current, layer]
        : [...current.slice(0, child), layer, ...current.slice(child)];
    });
    return () =>
      setLayers((current) => current.filter(({ id }) => id !== layer.id));
  }, []);
  useEffect(() => {
    if (Platform.OS === 'web') {
      const viewport = window.visualViewport;
      if (!viewport) return;
      const resize = () => {
        const bottom = viewport.offsetTop + viewport.height;
        const field = document.activeElement;
        setTop(
          (field instanceof HTMLInputElement ||
            field instanceof HTMLTextAreaElement) &&
            viewport.scale === 1 &&
            window.innerHeight - bottom > 80
            ? bottom
            : undefined,
        );
      };
      viewport.addEventListener('resize', resize);
      viewport.addEventListener('scroll', resize);
      document.addEventListener('focusin', resize);
      document.addEventListener('focusout', resize);
      return () => {
        viewport.removeEventListener('resize', resize);
        viewport.removeEventListener('scroll', resize);
        document.removeEventListener('focusin', resize);
        document.removeEventListener('focusout', resize);
      };
    }
    const show = ({ endCoordinates }: KeyboardEvent) => {
      const { screenY, height } = endCoordinates;
      setTop(
        height > 0 && screenY < Dimensions.get('screen').height
          ? screenY
          : undefined,
      );
    };
    const hide = () => {
      setTop(undefined);
      focus(undefined);
    };
    const subscriptions = [
      Keyboard.addListener('keyboardDidShow', show),
      Keyboard.addListener('keyboardDidHide', hide),
    ];
    if (Platform.OS === 'ios') {
      subscriptions.push(
        Keyboard.addListener('keyboardWillShow', show),
        Keyboard.addListener('keyboardWillChangeFrame', show),
        Keyboard.addListener('keyboardWillHide', hide),
      );
    }
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, []);
  const front = layers.find((layer) => layer.id === focused) ?? layers.at(-1);
  return (
    <KeyboardState.Provider value={{ top, front: front?.id, register, focus }}>
      <KeyboardModalHost.Provider value={renderModalKeyboardLayer}>
        <KeyboardLayer bottomOverlay={bottomOverlay}>{children}</KeyboardLayer>
      </KeyboardModalHost.Provider>
    </KeyboardState.Provider>
  );
}

function renderModalKeyboardLayer(props: {
  active: boolean;
  children: ReactNode;
}) {
  return <ModalKeyboardLayer {...props} />;
}

function ModalKeyboardLayer({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  const ancestors = useContext(ModalAncestors);
  const [id] = useState(() => Symbol());
  const path = useMemo(() => [...ancestors, id], [ancestors, id]);
  const register = useContext(KeyboardState)?.register;
  useLayoutEffect(() => {
    if (active) return register?.({ id, ancestors });
  }, [active, ancestors, id, register]);
  return (
    <ModalAncestors.Provider value={path}>
      <KeyboardLayer id={id}>{children}</KeyboardLayer>
    </ModalAncestors.Provider>
  );
}

function KeyboardLayer({
  id,
  children,
  bottomOverlay = 0,
}: {
  id?: symbol;
  children: ReactNode;
  bottomOverlay?: number;
}) {
  const state = useContext(KeyboardState);
  const top = state?.front === id ? state?.top : undefined;
  const { t } = useLocalization();
  const colors = useAppColors();
  const host = useRef<ComponentRef<typeof View>>(null);
  const [layout, setLayout] = useState(0);
  const [measured, setMeasured] = useState<{ top: number; overlap: number }>();
  const { width, height } = useWindowDimensions();
  useLayoutEffect(() => {
    if (top === undefined) return;
    let active = true;
    host.current?.measureInWindow((_x, y, _width, frameHeight) => {
      if (active && frameHeight > 0)
        setMeasured({ top, overlap: Math.max(0, y + frameHeight - top) });
    });
    return () => {
      active = false;
    };
  }, [height, layout, top, width]);

  // Present immediately, even when Fabric defers the page-sheet measurement.
  const shown = top !== undefined;
  const fallback = shown
    ? Math.max(
        0,
        (Platform.OS === 'ios' ? Dimensions.get('screen').height : height) -
          top,
      )
    : 0;
  const overlap =
    measured?.top === top && measured ? measured.overlap : fallback;
  const bottom = shown
    ? Math.max(bottomOverlay, overlap, Platform.OS === 'ios' ? fallback : 0)
    : 0;
  const focus = state?.focus;
  const claim = useCallback(() => focus?.(id), [focus, id]);
  return (
    <KeyboardControlsInset.Provider
      value={shown ? bottom + FLOATING_GLASS_BUTTON_SIZE : 0}
    >
      <View
        ref={host}
        collapsable={false}
        style={styles.host}
        onLayout={() => setLayout((value) => value + 1)}
      >
        <KeyboardFocusLayer.Provider value={claim}>
          {children}
        </KeyboardFocusLayer.Provider>
        {shown ? (
          <View style={[styles.button, { bottom: bottom + spacing.sm }]}>
            <FloatingGlassButton
              accessibilityLabel={t('library.hideKeyboard')}
              onPress={() => {
                if (
                  Platform.OS === 'web' &&
                  document.activeElement instanceof HTMLElement
                )
                  document.activeElement.blur();
                else Keyboard.dismiss();
              }}
            >
              <KeyboardGlyph hide color={colors.textPrimary} />
            </FloatingGlassButton>
          </View>
        ) : null}
      </View>
    </KeyboardControlsInset.Provider>
  );
}

const styles = StyleSheet.create({
  host: { flex: 1 },
  button: { position: 'absolute', right: spacing.md, zIndex: 20 },
});
