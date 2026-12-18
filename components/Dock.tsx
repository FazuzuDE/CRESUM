import {
  createThemedStyles,
  useAppColors,
  useAppTheme,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  useLayoutDirection,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';

import { Platform, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cardShadow, radius, spacing, typography } from '@/lib/theme';
import { DEFAULT_GLASS_TRANSPARENCY, GlassMaterial } from './GlassMaterial';
import { useLocalization } from './LocalizationProvider';
import { SlidingSelection } from './SlidingSelection';
import { useReducedTransparency } from './useReducedTransparency';

const standardTabs = [
  ['home', 'nav.home', 'home-outline'],
  ['workout', 'nav.workout', 'barbell-outline'],
  ['progress', 'nav.progress', 'stats-chart-outline'],
  ['profile', 'nav.profile', 'person-outline'],
] as const;

export const dockTabs = [
  standardTabs[0],
  ['workout', 'raw.gym', 'barbell-outline'],
  ['history', 'history.title', 'time-outline'],
  standardTabs[2],
  standardTabs[3],
] as const;
export type DockTab = (typeof dockTabs)[number][0];

export const DEFAULT_DOCK_TRANSPARENCY = DEFAULT_GLASS_TRANSPARENCY;

export function Dock({
  active,
  onChange,
  onHeightChange,
  transparency = DEFAULT_DOCK_TRANSPARENCY,
}: {
  active: string;
  onChange: (tab: DockTab) => void;
  transparency?: number;
  onHeightChange?: (height: number) => void;
}) {
  const raw = useAppTheme().palette === 'raw';
  const tabs = raw ? dockTabs : standardTabs;
  const colors = useAppColors();
  const s = useStyles();
  const { t } = useLocalization();
  const reduceTransparency = useReducedTransparency();
  const reduced = Platform.OS === 'ios' && reduceTransparency;
  const direction = useLayoutDirection();
  const visualTabs = direction === 'rtl' ? [...tabs].reverse() : tabs;
  const selectedIndex = visualTabs.findIndex(([id]) => id === active);
  const clarity = transparency / 100;
  return (
    <SafeAreaView
      edges={['bottom']}
      pointerEvents="box-none"
      style={s.overlay}
      onLayout={({ nativeEvent }) =>
        onHeightChange?.(nativeEvent.layout.height)
      }
    >
      <View
        style={[
          s.shadow,
          raw && {
            backgroundColor: colors.background + 'BD',
            borderWidth: 1,
            borderColor: colors.separator,
          },
        ]}
      >
        <View style={s.dock} accessibilityRole="tablist">
          <GlassMaterial
            borderRadius={radius.pill}
            solid={reduced}
            transparency={transparency}
          />
          <SlidingSelection
            count={tabs.length}
            selected={selectedIndex}
            onPick={(index) => onChange(visualTabs[index][0])}
            color={raw ? 'transparent' : colors.primaryTint}
            opacity={reduced ? 1 : 1 - clarity * 0.72}
          >
            {visualTabs.map(([id, label, icon]) => {
              const selected = active === id;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="tab"
                  accessibilityLabel={t(label)}
                  aria-selected={selected}
                  onPress={() => onChange(id)}
                  style={({ pressed }) => [s.item, pressed && s.pressed]}
                >
                  <Ionicons
                    name={icon}
                    size={raw ? 21 : 23}
                    color={selected ? colors.accentText : colors.textPrimary}
                    accessible={false}
                  />
                  <Text
                    numberOfLines={raw ? 1 : undefined}
                    adjustsFontSizeToFit={raw}
                    style={[
                      s.label,
                      raw && { fontSize: 11, color: colors.textSecondary },
                      selected && s.selected,
                    ]}
                  >
                    {t(label)}
                  </Text>
                </Pressable>
              );
            })}
          </SlidingSelection>
        </View>
      </View>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles((colors) => ({
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 5,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
    alignItems: 'center',
  },
  shadow: {
    width: '100%',
    maxWidth: 600,
    borderRadius: radius.pill,
    ...cardShadow,
  },
  dock: {
    borderRadius: radius.pill,
    overflow: 'hidden',
    padding: spacing.xxs,
  },
  item: {
    flex: 1,
    minHeight: 54,
    minWidth: 0,
    borderRadius: radius.pill,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
  },
  pressed: { opacity: 0.64 },
  label: {
    ...typography.caption,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  selected: { color: colors.accentText },
}));
