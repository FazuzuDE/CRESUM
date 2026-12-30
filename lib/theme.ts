const rawAccent = { green: '#D9FC53' } as const;
export const approvedGreen = rawAccent.green;
// Values from docs/DESIGN_SYSTEM.md. Native/system font is intentional.
export const colors = {
  scrim: 'rgba(0,0,0,0.24)',
  dialogScrim: 'rgba(0, 0, 0, 0.14)',
  primary: '#0A84FF',
  libraryActionInk: '#171D27',
  accentText: '#0066CC',
  libraryAddedText: '#435800',
  libraryAddedEdge: '#637D14',
  primaryTint: '#EAF5FF',
  secondary: '#5E5CE6',
  background: '#F7F7F9',
  surface: '#FFFFFF',
  surfaceSubtle: '#F2F2F7',
  textPrimary: '#111111',
  textEmphasis: '#000000',
  textSecondary: '#6E6E73',
  textTertiary: '#AEAEB2',
  separator: 'rgba(60,60,67,0.12)',
  wheelSelectionSeparator: 'rgba(60,60,67,0.32)',
  success: '#34C759',
  warning: '#FF9F0A',
  danger: '#FF3B30',
  dangerText: '#C62828',
  volumeIncrease: '#1B7F37',
  volumeDecrease: '#C62828',
  musclePrimary: '#A93232',
  muscleSecondary: '#E8A7A7',
  muscleNeutral: '#D5D7DB',
  muscleNeutralHighlight: '#ECEDEF',
  muscleNeutralShade: '#BEC2C8',
  musclePrimaryHighlight: '#C75757',
  musclePrimaryShade: '#8F292E',
  muscleSecondaryHighlight: '#F1C4C4',
  muscleSecondaryShade: '#D99393',
} as const;

export type AppColorScheme = 'light' | 'dark';
export type AppColors = { readonly [Key in keyof typeof colors]: string };

export const palettes: Record<AppColorScheme, AppColors> = {
  light: colors,
  dark: {
    ...colors,
    scrim: 'rgba(0,0,0,0.55)',
    dialogScrim: 'rgba(0,0,0,0.48)',
    primary: '#64B5FF',
    libraryActionInk: '#F5F5F7',
    accentText: '#64B5FF',
    libraryAddedText: approvedGreen,
    libraryAddedEdge: approvedGreen,
    primaryTint: '#182F45',
    secondary: '#ABA9FF',
    background: '#101114',
    surface: '#1C1E23',
    surfaceSubtle: '#292C33',
    textPrimary: '#F5F5F7',
    textEmphasis: '#FFFFFF',
    textSecondary: '#B3B6C0',
    textTertiary: '#9599A5',
    separator: 'rgba(218,224,240,0.16)',
    wheelSelectionSeparator: 'rgba(218,224,240,0.36)',
    success: '#68DB8A',
    warning: '#FFC26A',
    danger: '#FF8282',
    dangerText: '#FF8282',
    volumeIncrease: '#77E39A',
    volumeDecrease: '#FF9292',
  },
};

// Shared Lime Tempo design tokens.
export const tempoColors = {
  background: '#161719',
  hero: '#222428',
  border: '#2F3238',
  accent: '#C8F135',
  text: '#F5F3EE',
  copy: '#B9BDC4',
  actionInk: '#161719',
} as const;

export type AppPalette = AppColorScheme | 'limeTempo' | 'raw';
export const rawColors = {
  switchTrack: '#464941',
  switchEdge: '#62655C',
  ...palettes.dark,
  background: '#111210',
  surface: '#1E1F1B',
  surfaceSubtle: '#2C2E28',
  primary: approvedGreen,
  success: approvedGreen,
  volumeIncrease: approvedGreen,
  accentText: approvedGreen,
  libraryActionInk: approvedGreen,
  primaryTint: '#30371E',
  textPrimary: '#F6F5EB',
  textSecondary: '#B8BAB4',
  separator: '#383A34',
} as const;
export const appPalettes: Record<AppPalette, AppColors> = {
  ...palettes,
  raw: rawColors,
  limeTempo: {
    ...palettes.dark,
    primary: tempoColors.accent,
    primaryTint: '#30391F',
    secondary: '#C9C4B8',
    background: tempoColors.background,
    surface: tempoColors.hero,
    surfaceSubtle: '#2A2D31',
    textPrimary: tempoColors.text,
    textEmphasis: '#FFFFFF',
    textSecondary: tempoColors.copy,
    textTertiary: '#A3A7AD',
    libraryActionInk: tempoColors.accent,
    accentText: tempoColors.accent,
    separator: tempoColors.border,
    wheelSelectionSeparator: '#666A72',
  },
};

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
} as const;
export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 24,
  xxl: 28,
  pill: 999,
} as const;
export const typography = {
  largeTitle: { fontSize: 34, fontWeight: '700', lineHeight: 41 },
  statistic: { fontSize: 40, fontWeight: '700', lineHeight: 48 },
  title1: { fontSize: 28, fontWeight: '700', lineHeight: 34 },
  title2: { fontSize: 22, fontWeight: '700', lineHeight: 28 },
  title3: { fontSize: 20, fontWeight: '600', lineHeight: 25 },
  headline: { fontSize: 17, fontWeight: '600', lineHeight: 22 },
  body: { fontSize: 17, fontWeight: '400', lineHeight: 24 },
  callout: { fontSize: 16, fontWeight: '400', lineHeight: 21 },
  subheadline: { fontSize: 15, fontWeight: '400', lineHeight: 20 },
  footnote: { fontSize: 13, fontWeight: '400', lineHeight: 18 },
  caption: { fontSize: 12, fontWeight: '500', lineHeight: 16 },
} as const;
// Selected compact geometric wordmark; UI text retains the system font.
export const brand = {
  wordmarkWidth: 124,
  wordmarkHeight: 18,
} as const;
// Fixed factual role presentation, not load or physiological coefficients.
export const muscleMapPresentation = {
  height: 340,
  compactHeight: 160,
  compactStackWidth: 375,
  compactStackFontScale: 1.2,
  primaryOpacity: 0.62,
  secondaryOpacity: 0.55,
  selectedOpacity: 0.75,
} as const;
// Selected Progress reference roles; other screens retain the base type scale.
export const progressTypography = {
  title: typography.largeTitle,
  statistic: typography.statistic,
  sectionTitle: { ...typography.title3, fontWeight: '700' },
  recordName: { ...typography.subheadline, fontWeight: '600' },
  recordValue: { ...typography.headline, fontWeight: '700' },
  unit: { ...typography.title3, fontWeight: '400' },
  explanation: typography.subheadline,
  period: typography.footnote,
  selectedPeriod: { ...typography.footnote, fontWeight: '600' },
  label: { ...typography.caption, fontSize: 11, fontWeight: '600' },
  chart: { ...typography.caption, fontSize: 11, fontWeight: '400' },
  chartValue: { ...typography.caption, fontWeight: '600' },
  chartDay: { ...typography.footnote, fontWeight: '500' },
  comparison: { ...typography.subheadline, fontWeight: '600' },
  brand: { ...typography.footnote, fontWeight: '700' },
  tagline: { ...typography.caption, fontSize: 11, fontWeight: '400' },
  selector: typography.callout,
} as const;
export const cardShadow = {
  shadowColor: '#000000',
  shadowOpacity: 0.06,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
};
