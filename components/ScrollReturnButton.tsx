import { KeyboardControlsInset } from './KeyboardControlsContext';
import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import { DirectionalIcon as Ionicons } from '@/components/LayoutDirection';
import { createContext, useContext, type ReactNode } from 'react';
import { Platform, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GlassMaterial, DEFAULT_GLASS_TRANSPARENCY } from './GlassMaterial';
import { useReducedTransparency } from './useReducedTransparency';
import { radius, spacing, cardShadow } from '@/lib/theme';
import type { ScrollReturn } from './useScrollReturn';
import { useLocalization } from './LocalizationProvider';

export const FLOATING_GLASS_BUTTON_SIZE = 48;

export const ScrollReturnTransparency = createContext(
  DEFAULT_GLASS_TRANSPARENCY,
);

export function ScrollReturnButton({
  control,
  disabled = false,
  bottomOverlay = 0,
  safeAreaBottom = false,
  inline = false,
}: {
  control: ScrollReturn;
  disabled?: boolean;
  bottomOverlay?: number;
  safeAreaBottom?: boolean;
  inline?: boolean;
}) {
  const s = useStyles();
  const { t } = useLocalization();
  const colors = useAppColors();
  const keyboardInset = useContext(KeyboardControlsInset);
  if (!control.visible || disabled || keyboardInset > 0) return null;
  const button = (
    <FloatingGlassButton
      accessibilityLabel={
        control.atTop
          ? t('scroll.down')
          : control.toTop
            ? t('scroll.top')
            : t('scroll.section')
      }
      accessibilityHint={control.atTop ? undefined : t('scroll.hint')}
      onPress={control.jump}
    >
      <Ionicons
        name={control.atTop ? 'arrow-down' : 'arrow-up'}
        size={24}
        color={colors.textPrimary}
        accessible={false}
      />
    </FloatingGlassButton>
  );
  if (inline) return button;
  return (
    <SafeAreaView
      pointerEvents="box-none"
      edges={safeAreaBottom ? ['bottom'] : []}
      style={[s.anchor, { bottom: spacing.sm + bottomOverlay }]}
    >
      {button}
    </SafeAreaView>
  );
}
export function FloatingGlassButton({
  accessibilityLabel,
  accessibilityHint,
  onPress,
  children,
}: {
  accessibilityLabel: string;
  accessibilityHint?: string;
  onPress: () => void;
  children: ReactNode;
}) {
  const s = useStyles();
  const transparency = useContext(ScrollReturnTransparency);
  const reduceTransparency = useReducedTransparency();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [s.up, pressed && s.pressed]}
      onPress={onPress}
    >
      <GlassMaterial
        floating
        borderRadius={radius.pill}
        transparency={transparency}
        solid={Platform.OS === 'ios' && reduceTransparency}
      />
      {children}
    </Pressable>
  );
}

const useStyles = createThemedStyles(() => ({
  anchor: { position: 'absolute', right: spacing.md },
  up: {
    width: FLOATING_GLASS_BUTTON_SIZE,
    height: FLOATING_GLASS_BUTTON_SIZE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  pressed: { opacity: 0.6 },
}));
