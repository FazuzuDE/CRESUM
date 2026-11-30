import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import { DirectionalIcon, LocalizedText as Text } from './LayoutDirection';
import { Pressable } from 'react-native';
import { SegmentedControl } from './SegmentedControl';
import { spacing, typography } from '@/lib/theme';

export function MuscleSegments<T extends string>({
  options,
  value,
  onChange,
  largeText,
}: {
  options: Record<T, string>;
  value: NoInfer<T>;
  onChange: (value: T) => void;
  largeText?: boolean;
}) {
  return (
    <SegmentedControl
      options={(Object.entries(options) as [T, string][]).map(
        ([value, label]) => ({ value, label }),
      )}
      value={value}
      onChange={onChange}
      largeText={largeText}
    />
  );
}

const chevrons = {
  expanded: 'chevron-down',
  collapsed: 'chevron-forward',
} as const;
export const disclosureChevron = (expanded: boolean) =>
  expanded ? chevrons.expanded : chevrons.collapsed;

export function MuscleDisclosure({
  label,
  expanded,
  onPress,
}: {
  label: string;
  expanded?: boolean;
  onPress: () => void;
}) {
  const colors = useAppColors();
  const s = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      onPress={onPress}
      style={({ pressed }) => [s.disclosure, pressed && s.pressed]}
    >
      <Text style={s.link}>{label}</Text>
      <DirectionalIcon
        name={disclosureChevron(expanded ?? false)}
        size={16}
        color={colors.primary}
        accessible={false}
      />
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) => ({
  pressed: { opacity: 0.65 },
  disclosure: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  link: { ...typography.body, color: colors.primary, flexShrink: 1 },
}));
