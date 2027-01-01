import { LiquidPressable } from '@/components/LiquidFeedback';
import { SlideConfirm } from './SlideConfirm';
import {
  createThemedStyles,
  useAppColors,
  useAppTheme,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import { useBackSwipeAction } from './BackSwipe';
import type { ComponentProps } from 'react';
import { View } from 'react-native';

import { approvedGreen, rawColors, spacing, typography } from '@/lib/theme';

export function AppButton({
  title,
  startAction = false,
  forward = false,
  confirmMark = false,
  prominent = false,
  paired = false,
  accessibilityLabel,
  detail,
  icon,
  showIcon = false,
  value,
  highlighted = false,
  onPress,
  secondary = false,
  outlined = false,
  subtleOutline = false,
  compactChoice = false,
  mutedDisabledText = false,
  disabled = false,
  dimWhenDisabled = true,
  selected,
  checked,
  destructive = false,
  opensConfirmation = false,
  expanded,
  presentation = 'button',
  neutralText = false,
  wordmark = false,
  swipeBack = false,
}: {
  title: string;
  startAction?: boolean;
  forward?: boolean;
  confirmMark?: boolean;
  prominent?: boolean;
  paired?: boolean;
  accessibilityLabel?: string;
  detail?: string;
  icon?: ComponentProps<typeof Ionicons>['name'];
  showIcon?: boolean;
  value?: string;
  highlighted?: boolean;
  onPress: () => void;
  secondary?: boolean;
  outlined?: boolean;
  subtleOutline?: boolean;
  compactChoice?: boolean;
  mutedDisabledText?: boolean;
  disabled?: boolean;
  dimWhenDisabled?: boolean;
  selected?: boolean;
  checked?: boolean;
  destructive?: boolean;
  opensConfirmation?: boolean;
  expanded?: boolean;
  presentation?: 'button' | 'row' | 'text' | 'choice' | 'settings';
  neutralText?: boolean;
  wordmark?: boolean;
  swipeBack?: boolean;
}) {
  useBackSwipeAction(swipeBack ? { onPress, disabled } : undefined, 'inline');
  const colors = useAppColors();
  const { palette, customization } = useAppTheme();
  const s = useStyles();
  if (destructive && !opensConfirmation)
    return (
      <SlideConfirm
        title={accessibilityLabel ?? title}
        onConfirm={onPress}
        disabled={disabled}
      />
    );
  const leadingIcon = showIcon ? icon : undefined;
  const schedule = presentation === 'row' && !!detail;
  const settings = presentation === 'settings';
  const choice = presentation === 'choice';
  return (
    <LiquidPressable
      corner={
        settings || schedule
          ? 0
          : palette === 'raw' && presentation === 'button'
            ? confirmMark
              ? spacing.sm
              : 10
            : 16
      }
      accessibilityRole={checked === undefined ? 'button' : 'checkbox'}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{
        disabled,
        ...(checked === undefined ? {} : { checked }),
        ...(expanded === undefined ? {} : { expanded }),
        ...(selected === undefined ? {} : { selected }),
      }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        paired && s.paired,
        leadingIcon && s.withIcon,
        (forward || confirmMark) && s.row,
        palette === 'raw' &&
          presentation === 'button' && {
            backgroundColor: customization?.choices.buttons ?? colors.primary,
            borderRadius: 10,
          },

        confirmMark && palette === 'raw' && s.planSave,
        prominent && { minHeight: 62 },
        secondary && s.secondary,
        outlined && s.outlined,
        subtleOutline && s.subtleOutline,
        destructive && s.destructive,
        (presentation === 'row' || choice || settings) && s.row,
        settings && s.settings,
        settings &&
          palette === 'raw' && {
            backgroundColor: colors.background,
            paddingHorizontal: 0,
          },
        schedule && s.schedule,
        choice && s.choice,
        choice && compactChoice && s.compactChoice,
        choice && (selected || highlighted) && s.highlighted,
        presentation === 'text' && s.textAction,
        startAction && { backgroundColor: approvedGreen },
        (pressed || (disabled && dimWhenDisabled)) && s.dim,
      ]}
    >
      {leadingIcon ? (
        <Ionicons
          name={leadingIcon}
          size={18}
          color={
            outlined || presentation === 'text'
              ? colors.primary
              : secondary
                ? colors.textPrimary
                : colors.surface
          }
          accessible={false}
        />
      ) : null}
      {settings && !leadingIcon && icon ? (
        <Ionicons
          name={icon}
          size={22}
          color={colors.textPrimary}
          accessible={false}
        />
      ) : null}
      <View
        style={
          leadingIcon
            ? s.iconLabel
            : forward || confirmMark
              ? s.rowContent
              : choice
                ? s.choiceContent
                : presentation === 'row' || settings
                  ? s.rowContent
                  : s.buttonContent
        }
      >
        <Text
          style={[
            s.text,
            (forward || confirmMark) && { textAlign: 'left' },
            prominent && typography.title3,
            paired && leadingIcon && s.compactChoiceText,
            secondary && s.secondaryText,
            secondary && highlighted && presentation === 'button' && s.linkText,
            (outlined || subtleOutline) && s.linkText,
            destructive && s.destructiveText,
            (presentation === 'row' || settings) && s.rowText,
            settings && s.settingsTitle,
            schedule && s.detail,
            choice && s.choiceTitle,
            choice && compactChoice && s.compactChoiceText,
            presentation === 'text' && s.actionText,
            presentation === 'text' && !destructive && s.linkText,
            neutralText && s.secondaryText,
            disabled && mutedDisabledText && s.mutedText,
            wordmark && s.wordmark,
            startAction && { color: rawColors.background },
          ]}
        >
          {title}
        </Text>
        {detail ? (
          <Text style={schedule ? s.scheduleFocus : s.detail}>{detail}</Text>
        ) : null}
      </View>
      {forward ? (
        <Ionicons
          name="arrow-forward"
          color={colors.background}
          size={prominent ? 28 : 24}
          accessible={false}
        />
      ) : null}
      {confirmMark && !forward ? (
        <Ionicons
          name="checkmark"
          color={colors.background}
          size={24}
          accessible={false}
        />
      ) : null}
      {choice && selected !== undefined ? (
        <Ionicons
          name={selected ? 'radio-button-on' : 'radio-button-off'}
          size={compactChoice ? 22 : 24}
          color={selected ? colors.primary : colors.textSecondary}
          accessible={false}
        />
      ) : null}
      {settings && value ? <Text style={s.settingsValue}>{value}</Text> : null}
      {settings ||
      presentation === 'row' ||
      (choice && selected === undefined && detail) ? (
        <Ionicons
          name={
            expanded === undefined
              ? 'chevron-forward'
              : expanded
                ? 'chevron-up'
                : 'chevron-down'
          }
          size={20}
          color={colors.primary}
          accessible={false}
        />
      ) : null}
    </LiquidPressable>
  );
}
const useStyles = createThemedStyles((colors) => ({
  withIcon: { flexDirection: 'row', gap: spacing.xxs },
  iconLabel: { minWidth: 0, flexShrink: 1 },
  planSave: { paddingHorizontal: spacing.md, borderRadius: spacing.sm },
  paired: { flex: 1, minWidth: 0, paddingHorizontal: spacing.xs },
  button: {
    minHeight: 56,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentText,
  },
  outlined: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  subtleOutline: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.separator,
    minHeight: 48,
  },
  secondary: { backgroundColor: colors.surfaceSubtle },
  destructive: { backgroundColor: colors.surfaceSubtle },
  text: {
    ...typography.headline,
    color: colors.surface,
    textAlign: 'center',
    maxWidth: '100%',
  },
  secondaryText: { color: colors.textPrimary },
  mutedText: { color: colors.textSecondary },
  compactChoiceText: { ...typography.subheadline, fontWeight: '600' },
  destructiveText: { color: colors.dangerText },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  settings: {
    minHeight: 52,
    borderRadius: 0,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
  },
  settingsTitle: { color: colors.textPrimary, fontWeight: '500' },
  settingsValue: {
    ...typography.footnote,
    color: colors.textSecondary,
    flexShrink: 1,
    maxWidth: '38%',
  },
  schedule: { backgroundColor: colors.surface, borderRadius: 0 },
  buttonContent: { maxWidth: '100%', minWidth: 0 },
  rowContent: { flex: 1, minWidth: 0 },
  rowText: { ...typography.body, textAlign: 'left' },
  choice: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.separator,
    minHeight: 52,
  },
  compactChoice: {
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  highlighted: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryTint,
  },
  choiceContent: { flex: 1, minWidth: 0, gap: spacing.xxs },
  choiceTitle: { color: colors.textPrimary, textAlign: 'left' },
  detail: { ...typography.footnote, color: colors.textSecondary },
  scheduleFocus: { ...typography.headline, color: colors.textPrimary },
  textAction: {
    minHeight: 44,
    paddingHorizontal: 0,
    paddingVertical: spacing.xs,
    backgroundColor: 'transparent',
    alignItems: 'flex-start',
  },
  actionText: { ...typography.body, textAlign: 'left' },
  linkText: { color: colors.accentText },
  dim: { opacity: 0.6 },
  wordmark: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 4,
    color: colors.textPrimary,
  },
}));
