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
import Svg, { Path } from 'react-native-svg';
import { spacing } from '@/lib/theme';
import {
  KeyboardControlsInset,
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
  const [top, setTop] = useState<number>();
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
    if (Platform.OS === 'web') return;
    const show = ({ endCoordinates }: KeyboardEvent) => {
      const { screenY, height } = endCoordinates;
      setTop(
        height > 0 && screenY < Dimensions.get('screen').height
          ? screenY
          : undefined,
      );
    };
    const hide = () => setTop(undefined);
    const subscriptions = [
      Keyboard.addListener('keyboardDidShow', show),
      Keyboard.addListener('keyboardDidHide', hide),
    ];
    if (Platform.OS === 'ios') {
      subscriptions.push(
        Keyboard.addListener('keyboardWillChangeFrame', show),
        Keyboard.addListener('keyboardWillHide', hide),
      );
    }
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, []);
  const front = layers.at(-1);
  return (
    <KeyboardState.Provider value={{ top, front: front?.id, register }}>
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

  const shown = top !== undefined && top === measured?.top;
  const bottom = shown ? Math.max(measured.overlap, bottomOverlay) : 0;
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
        {children}
        {shown ? (
          <View style={[styles.button, { bottom: bottom + spacing.sm }]}>
            <FloatingGlassButton
              accessibilityLabel={t('library.hideKeyboard')}
              onPress={Keyboard.dismiss}
            >
              <Svg
                width={24}
                height={24}
                viewBox="0 0 24 24"
                accessible={false}
              >
                <Path
                  d="M3 8v9a2 2 0 0 0 2 2h13M7 6h12a2 2 0 0 1 2 2v8M7 11h.01m3 0h.01m4 0h.01m3 0h.01M8 15h7M3 3l18 18"
                  fill="none"
                  stroke={colors.textPrimary}
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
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
