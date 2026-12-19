import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { WorkoutCover } from './WorkoutCover';
import { useAppTheme, useAppColors } from './AppThemeProvider';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { loadAsync } from 'expo-font';
import { rawColors as colors, spacing, radius, typography } from '@/lib/theme';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import type { HomeHeroState } from './HomeRouteHero';

let registered = false;
export function useRawFace(enabled: boolean) {
  const [ready, setReady] = useState(registered);
  useEffect(() => {
    if (!enabled) return;
    if (registered) return;
    let alive = true;
    void loadAsync(
      'RawOswald',
      require('../assets/raw/Oswald_700Bold.ttf'),
    ).then(
      () => {
        registered = true;
        if (alive) setReady(true);
      },
      () => {
        /* Retain system bold offline if native font registration fails. */
      },
    );
    return () => {
      alive = false;
    };
  }, [enabled]);
  return enabled && (ready || registered) ? styles.face : undefined;
}

export function RawWordmark() {
  const face = useRawFace(true);
  const palette = useAppColors();
  return (
    <View style={styles.brand}>
      <View style={[styles.mark, { backgroundColor: palette.primary }]} />
      <View style={[styles.mark, { backgroundColor: palette.primary }]} />
      <Text accessibilityRole="header" style={[styles.wordmark, face]}>
        CRESUM
      </Text>
    </View>
  );
}

export function RawHero({
  preview = false,
  state,
  onAction,
  onPreview,
  disabled,
  compact,
  coverId,
}: {
  preview?: boolean;
  state: HomeHeroState;
  onAction: () => void;
  onPreview?: () => void;
  disabled: boolean;
  compact: boolean;
  coverId?: string;
}) {
  const { t } = useLocalization();
  const face = useRawFace(true);
  const palette = useAppColors();
  const { width, height, fontScale } = useWindowDimensions();
  const { customization } = useAppTheme();
  const small = compact || height < 680 || fontScale >= 1.4;
  const long = state.title.length > 18;
  const size = preview
    ? long
      ? 30
      : 40
    : small
      ? 32
      : long
        ? 43
        : Math.min(64, width * 0.155);
  return (
    <View
      testID="home-raw-hero"
      style={[styles.hero, preview && { flex: 1, gap: 0 }]}
    >
      <View
        style={[
          styles.cover,
          preview
            ? { flex: 1, marginHorizontal: 0, justifyContent: 'center' }
            : { minHeight: small ? 190 : Math.min(388, width * 0.84) },
        ]}
      >
        <WorkoutCover
          testID="raw-cover"
          coverId={coverId}
          style={{ ...StyleSheet.absoluteFill, width: '100%', height: '100%' }}
        />
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="fade" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop
                  offset="0"
                  stopColor={colors.background}
                  stopOpacity={0.04}
                />
                <Stop
                  offset="0.5"
                  stopColor={colors.background}
                  stopOpacity={0.28}
                />
                <Stop
                  offset="1"
                  stopColor={colors.background}
                  stopOpacity={1}
                />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#fade)" />
          </Svg>
        </View>
        <View
          style={[
            styles.caption,
            preview && { padding: 0, paddingHorizontal: 0, paddingTop: 0 },
          ]}
        >
          {!preview && state.progress !== undefined ? (
            <Text style={[styles.badge, { color: palette.primary }]}>
              {state.badge}
            </Text>
          ) : null}
          <Text
            adjustsFontSizeToFit={preview}
            numberOfLines={preview ? 2 : undefined}
            accessibilityRole="header"
            style={[
              styles.name,
              preview && !long && { maxWidth: '69%' },
              face,
              { fontSize: size, lineHeight: Math.round(size * 1.17) },
            ]}
          >
            {state.title}
          </Text>
          {!preview && state.context ? (
            <Text style={styles.copy}>{state.context}</Text>
          ) : null}
          {!preview && state.meta ? (
            <Text style={styles.copy}>{state.meta}</Text>
          ) : null}
        </View>
      </View>
      {!preview && state.progress !== undefined ? (
        <View style={styles.track}>
          <View
            style={{
              width: `${state.progress * 100}%`,
              height: '100%',
              backgroundColor: palette.primary,
            }}
          />
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        accessibilityState={{ disabled }}
        onPress={onAction}
        style={({ pressed }) => [
          styles.start,
          preview && { minHeight: 50 },
          {
            backgroundColor: customization?.choices.buttons ?? palette.primary,
          },
          (pressed || disabled) && styles.dim,
        ]}
      >
        <Text
          style={styles.action}
          numberOfLines={preview ? 1 : undefined}
          adjustsFontSizeToFit={preview}
        >
          {state.action}
        </Text>
        <Icon name="arrow-forward" size={24} color={colors.background} />
      </Pressable>
      {!preview && onPreview ? (
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          onPress={onPreview}
          style={styles.preview}
        >
          <Text style={styles.link}>{t('plan.title')}</Text>
          <Icon name="chevron-forward" size={18} color={colors.textPrimary} />
        </Pressable>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  face: { fontFamily: 'RawOswald', fontWeight: 'normal' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  mark: {
    width: 4,
    height: 24,
    backgroundColor: colors.primary,
    transform: [{ skewX: '-11deg' }],
  },
  wordmark: {
    fontSize: 28,
    lineHeight: 42,
    color: colors.textPrimary,
    fontWeight: '900',
    marginStart: 4,
    transform: [{ skewX: '-8deg' }],
  },
  hero: { gap: spacing.sm },
  cover: {
    marginHorizontal: -spacing.md,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  caption: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.xs,
  },
  badge: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  name: {
    fontWeight: '900',
    textTransform: 'uppercase',
    transform: [{ skewX: '-8deg' }],
    paddingHorizontal: spacing.sm,
    color: colors.textPrimary,
    textShadowColor: '#000000',
    textShadowRadius: 8,
  },
  copy: { ...typography.subheadline, color: colors.textSecondary },
  track: { height: 5, backgroundColor: colors.separator },
  start: {
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
  },
  action: { ...typography.headline, color: colors.background, flexShrink: 1 },
  dim: { opacity: 0.6 },
  preview: {
    minHeight: 44,
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  link: { ...typography.headline, flexShrink: 1, color: colors.textPrimary },
});
