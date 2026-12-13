import { Pressable, View } from 'react-native';
import type { ReactNode } from 'react';
import { radius, spacing, typography } from '@/lib/theme';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { LocalizedText as Text, useLayoutDirection } from './LayoutDirection';
import { SlidingSelection } from './SlidingSelection';

type Option<T> = {
  value: T;
  label: string;
  accessibilityLabel?: string;
  icon?: ReactNode;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  disabled,
  accessibilityLabel,
  largeText = false,
}: {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  largeText?: boolean;
}) {
  const s = useStyles();
  const colors = useAppColors();
  const rtl = useLayoutDirection() === 'rtl';
  const visible = rtl ? [...options].reverse() : options;
  return (
    <View style={s.track} accessibilityLabel={accessibilityLabel}>
      <SlidingSelection
        count={visible.length}
        selected={visible.findIndex((item) => item.value === value)}
        onPick={(index) => onChange(visible[index].value)}
        color={colors.primaryTint}
        disabled={disabled}
      >
        {visible.map((item) => (
          <Pressable
            key={item.value}
            accessibilityRole="button"
            accessibilityLabel={item.accessibilityLabel ?? item.label}
            accessibilityState={{ selected: item.value === value, disabled }}
            aria-pressed={item.value === value}
            disabled={disabled}
            onPress={() => onChange(item.value)}
            style={[s.option, item.icon ? s.withIcon : undefined]}
          >
            {item.icon}
            <Text
              style={[
                s.label,
                largeText && s.largeText,
                item.value === value && s.active,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </SlidingSelection>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  track: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.pill,
    padding: spacing.xxs,
  },
  option: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxs,
  },
  withIcon: { flexDirection: 'row', gap: spacing.xxs },
  label: {
    ...typography.footnote,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: '100%',
  },
  largeText: { ...typography.headline },
  active: { color: colors.accentText, fontWeight: '600' },
}));
