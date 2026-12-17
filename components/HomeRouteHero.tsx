import { PlanArtwork } from './MetricWidget';
import { useWindowDimensions, Pressable, StyleSheet, View } from 'react-native';
import {
  DirectionalIcon as Ionicons,
  LocalizedText as Text,
} from './LayoutDirection';
import { radius, tempoColors, spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
import { AppButton } from './AppButton';

import type { HomeDesign } from './useHomeDesign';
export const rawName = 'Raw Performance V2';
export const limeTempoName = 'Lime Tempo';

export type HomeHeroState = {
  badge: string;
  context?: string;
  title: string;
  meta?: string;
  preview?: string;
  equipmentId?: string;
  imageKey?: string;
  action: string;
  progress?: number;
};

export function HomeRouteHero({
  state,
  onPreview,
  onAction,
  disabled,
}: {
  state: HomeHeroState;
  onPreview?: () => void;
  onAction: () => void;
  disabled: boolean;
}) {
  const { t } = useLocalization();
  const { width, fontScale } = useWindowDimensions();
  const machine =
    state.equipmentId && width >= 350 && fontScale < 1.3
      ? state.equipmentId
      : undefined;
  return (
    <View testID="home-bca-hero" style={styles.hero}>
      <View
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}
      >
        <View style={{ flex: 1, gap: spacing.xs }}>
          <Text style={styles.badge}>{state.badge}</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {state.title}
          </Text>
          {state.context ? (
            <Text style={styles.copy}>{state.context}</Text>
          ) : null}
          {state.meta ? <Text style={styles.copy}>{state.meta}</Text> : null}
        </View>
        {machine ? <PlanArtwork exercise={machine} size={112} /> : null}
      </View>
      {state.progress !== undefined ? (
        <View accessible={false} style={styles.track}>
          <View style={[styles.fill, { width: `${state.progress * 100}%` }]} />
        </View>
      ) : null}
      {onPreview ? (
        <Pressable
          accessibilityRole="button"
          onPress={onPreview}
          disabled={disabled}
          style={styles.preview}
        >
          <Text style={styles.link}>{t('plan.title')}</Text>
          <Ionicons
            name="chevron-forward"
            size={15}
            color={tempoColors.accent}
          />
        </Pressable>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onAction}
        style={({ pressed }) => [
          styles.button,
          (pressed || disabled) && styles.dim,
        ]}
      >
        <Text style={styles.buttonText}>{state.action}</Text>
        <Ionicons
          name="arrow-forward"
          size={18}
          color={tempoColors.actionInk}
        />
      </Pressable>
    </View>
  );
}

export function HomeDesignSelector({
  value,
  disabled,
  error,
  onSelect,
}: {
  value: HomeDesign;
  disabled: boolean;
  error: boolean;
  onSelect: (next: HomeDesign) => void;
}) {
  const { t } = useLocalization();
  return (
    <>
      <AppButton
        title={t('profile.homeDesignOriginal')}
        presentation="choice"
        disabled={disabled}
        selected={value === 'original'}
        onPress={() => onSelect('original')}
      />
      <AppButton
        title={limeTempoName}
        presentation="choice"
        disabled={disabled}
        selected={value === 'bca'}
        onPress={() => onSelect('bca')}
      />
      <AppButton
        title={rawName}
        presentation="choice"
        disabled={disabled}
        selected={value === 'raw'}
        onPress={() => onSelect('raw')}
      />
      {error ? (
        <Text accessibilityRole="alert">{t('home.saveError')}</Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: tempoColors.hero,
    borderColor: tempoColors.border,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    overflow: 'hidden',
  },
  badge: {
    ...typography.caption,
    color: tempoColors.accent,
    fontWeight: '700',
  },
  title: { ...typography.largeTitle, color: tempoColors.text },
  copy: { ...typography.subheadline, color: tempoColors.copy },
  link: {
    ...typography.footnote,
    fontWeight: '700',
    color: tempoColors.accent,
    flexShrink: 1,
  },
  preview: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
    minHeight: 44,
  },
  button: {
    padding: spacing.sm,
    minHeight: 48,
    borderRadius: radius.md,
    backgroundColor: tempoColors.accent,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
  },
  buttonText: {
    ...typography.headline,
    color: tempoColors.actionInk,
    flexShrink: 1,
    textAlign: 'center',
  },
  track: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: tempoColors.border,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: tempoColors.accent,
    borderRadius: radius.pill,
  },
  dim: { opacity: 0.72 },
});
