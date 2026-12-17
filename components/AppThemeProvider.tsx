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

const ThemeContext = createContext<{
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
  const value = useMemo(
    () => ({ preference, scheme, palette, homeDesign, select }),
    [preference, scheme, palette, homeDesign, select],
  );
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}

export function useAppColors() {
  return appPalettes[useAppTheme().palette];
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
  return function useThemedStyles() {
    return styles[useAppTheme().palette];
  };
}
