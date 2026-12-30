import { LiquidPolicy } from './LiquidPolicy';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Appearance,
  Platform,
  StyleSheet,
  useColorScheme,
  type ImageStyle,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import {
  appPalettes,
  approvedGreen,
  type AppColors,
  type AppColorScheme,
  type AppPalette,
} from '@/lib/theme';
import { useHomeDesign } from './useHomeDesign';

export const THEME_PREFERENCE_KEY = 'cresum.colorScheme';
export const themePreferences = ['system', 'light', 'dark'] as const;
type ThemePreference = (typeof themePreferences)[number];
type ThemeStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

export const rawSwatches = [
  approvedGreen,
  '#83B8FF',
  '#C6A7FF',
  '#FF91BF',
  '#FF947C',
  '#FFD36A',
  '#F6F5EB',
] as const;
type RawChoices = { buttons: string; accent: string };
const original = { buttons: rawSwatches[0], accent: rawSwatches[0] };
const colorKey = 'cresum.raw.colors.v1';

function useRawColors(storage: ThemeStorage, enabled: boolean) {
  const [choices, setChoices] = useState<RawChoices>(original);
  const [failed, setFailed] = useState(false);
  const changed = useRef(false);
  const writes = useRef(Promise.resolve());
  useEffect(() => {
    if (!enabled || changed.current) return;
    let alive = true;
    void storage
      .getItem(colorKey)
      .then((value) => {
        if (!value || !alive || changed.current) return;
        const input = JSON.parse(value);
        // Restore each setting independently when a swatch is retired.
        setChoices({
          buttons: rawSwatches.includes(input?.buttons)
            ? input.buttons
            : original.buttons,
          accent: rawSwatches.includes(input?.accent)
            ? input.accent
            : original.accent,
        });
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [storage, enabled]);
  const choose = useCallback(
    (key: keyof RawChoices, color: string) => {
      if (!rawSwatches.some((item) => item === color)) return;
      changed.current = true;
      const next = { ...choices, [key]: color };
      setChoices(next);
      writes.current = writes.current
        .then(() => storage.setItem(colorKey, JSON.stringify(next)))
        .then(
          () => setFailed(false),
          () => setFailed(true),
        );
    },
    [choices, storage],
  );
  const colors = useMemo(() => {
    const accent = choices.accent;
    return accent === original.accent
      ? appPalettes.raw
      : {
          ...appPalettes.raw,
          primary: accent,
          accentText: accent,
          libraryActionInk: accent,
          primaryTint:
            '#' +
            [1, 3, 5]
              .map((i) =>
                Math.round(
                  parseInt(accent.slice(i, i + 2), 16) * 0.16 + 24,
                ).toString(16),
              )
              .join(''),
        };
  }, [choices.accent]);
  return useMemo(
    () => ({ choices, choose, failed, colors }),
    [choices, choose, failed, colors],
  );
}

const ThemeContext = createContext<{
  customization?: ReturnType<typeof useRawColors>;
  preference: ThemePreference;
  scheme: AppColorScheme;
  palette: AppPalette;
  homeDesign: ReturnType<typeof useHomeDesign>;
  select: (preference: ThemePreference) => void;
}>({
  preference: 'system',
  scheme: 'light',
  palette: 'light',
  homeDesign: {
    value: 'original',
    loading: false,
    saving: false,
    error: false,
    select: async () => {},
  },
  select: () => {},
});

export function AppThemeProvider({
  children,
  storage,
}: {
  children: ReactNode;
  storage: ThemeStorage;
}) {
  const deviceScheme = useColorScheme();
  const homeDesign = useHomeDesign(storage);
  const darkDesign = homeDesign.value !== 'original';
  const [saved, setSaved] = useState<ThemePreference>();
  const selected = useRef(false);
  const pendingWrite = useRef(Promise.resolve());
  useEffect(() => {
    let active = true;
    void storage.getItem(THEME_PREFERENCE_KEY).then(
      (value) => {
        if (!active || selected.current) return;
        setSaved(value === 'dark' || value === 'light' ? value : 'system');
      },
      () => {
        if (active && !selected.current) setSaved('system');
      },
    );
    return () => {
      active = false;
    };
  }, [storage]);
  useEffect(() => {
    if (
      (!saved && !darkDesign) ||
      (Platform.OS !== 'ios' && Platform.OS !== 'android')
    )
      return;
    Appearance.setColorScheme(
      darkDesign
        ? 'dark'
        : saved === 'light' || saved === 'dark'
          ? saved
          : 'auto',
    );
  }, [darkDesign, saved]);
  const select = useCallback(
    (next: ThemePreference) => {
      selected.current = true;
      setSaved(next);
      pendingWrite.current = pendingWrite.current
        .then(() => storage.setItem(THEME_PREFERENCE_KEY, next))
        .catch(() => {});
    },
    [storage],
  );
  const preference = saved ?? 'system';
  const scheme = darkDesign
    ? 'dark'
    : preference === 'system'
      ? (deviceScheme ?? 'light')
      : preference;
  const palette: AppPalette =
    homeDesign.value === 'raw' ? 'raw' : darkDesign ? 'limeTempo' : scheme;
  const customization = useRawColors(storage, palette === 'raw');
  const value = useMemo(
    () => ({ preference, scheme, palette, homeDesign, select, customization }),
    [preference, scheme, palette, homeDesign, select, customization],
  );
  return (
    <ThemeContext.Provider value={value}>
      <LiquidPolicy>{children}</LiquidPolicy>
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}

export function useAppColors() {
  const { palette, customization } = useAppTheme();
  return palette === 'raw' && customization
    ? customization.colors
    : appPalettes[palette];
}

type NamedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

export function createThemedStyles<Styles extends NamedStyles>(
  createStyles: (colors: AppColors) => Styles & NamedStyles,
) {
  const styles = {
    light: StyleSheet.create(createStyles(appPalettes.light)),
    dark: StyleSheet.create(createStyles(appPalettes.dark)),
    raw: StyleSheet.create(createStyles(appPalettes.raw)),
    limeTempo: StyleSheet.create(createStyles(appPalettes.limeTempo)),
  };
  const custom = new WeakMap<AppColors, typeof styles.raw>();
  return function useThemedStyles() {
    const { palette } = useAppTheme();
    const colors = useAppColors();
    if (colors === appPalettes[palette]) return styles[palette];
    let result = custom.get(colors);
    if (!result) {
      result = StyleSheet.create(createStyles(colors));
      custom.set(colors, result);
    }
    return result;
  };
}
