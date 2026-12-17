import { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { loadAsync } from 'expo-font';
import { rawColors as colors, spacing, radius, typography } from '@/lib/theme';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import type { HomeHeroState } from './HomeRouteHero';

export function useRawFace(enabled: boolean) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    void loadAsync(
      'RawOswald',
      require('../assets/raw/Oswald_700Bold.ttf'),
    ).then(
      () => {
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
  return enabled && ready ? styles.face : undefined;
}

export function RawWordmark() {
  const face = useRawFace(true);
  return (
    <View style={styles.brand}>
      <View style={styles.mark} />
      <View style={styles.mark} />
      <Text accessibilityRole="header" style={[styles.wordmark, face]}>
        CRESUM
      </Text>
    </View>
  );
}

export function RawHero({
  state,
  onAction,
  onPreview,
  disabled,
  compact,
}: {
  state: HomeHeroState;
  onAction: () => void;
  onPreview?: () => void;
  disabled: boolean;
  compact: boolean;
}) {
  const { t } = useLocalization();
  const face = useRawFace(true);
  const { width, height, fontScale } = useWindowDimensions();
  const photo = !compact && height >= 680 && fontScale < 1.4;
  return (
    <View testID="home-raw-hero" style={styles.hero}>
      <View style={styles.cover}>
        {photo ? (
          <Image
            accessible={false}
            testID="raw-cover"
            source={require('../assets/raw/grip.jpg')}
            resizeMode="cover"
            style={{ width: '100%', height: Math.min(230, width * 0.48) }}
          />
        ) : null}
        <View style={photo ? styles.caption : undefined}>
          <Text style={styles.badge}>{state.badge}</Text>
          <Text
            accessibilityRole="header"
            style={[styles.name, photo && styles.large, face]}
          >
            {state.title}
          </Text>
          {state.context ? (
            <Text style={styles.copy}>{state.context}</Text>
          ) : null}
          {state.meta ? <Text style={styles.copy}>{state.meta}</Text> : null}
        </View>
      </View>
      {state.progress !== undefined ? (
        <View style={styles.track}>
          <View
            style={{
              width: `${state.progress * 100}%`,
              height: '100%',
              backgroundColor: colors.primary,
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
          (pressed || disabled) && styles.dim,
        ]}
      >
        <Text style={styles.action}>{state.action}</Text>
        <Icon name="arrow-forward" size={24} color={colors.background} />
      </Pressable>
      {onPreview ? (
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
  cover: { overflow: 'hidden' },
  caption: {
    marginTop: -spacing.xl,
    backgroundColor: 'rgba(17,18,16,0.84)',
    paddingTop: spacing.xs,
  },
  badge: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.primary,
  },
  name: {
    fontWeight: '900',
    fontSize: 32,
    lineHeight: 46,
    color: colors.textPrimary,
  },
  large: { fontSize: 42, lineHeight: 60, textTransform: 'uppercase' },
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
