import Svg, { Path, Rect } from 'react-native-svg';
import { View, Pressable } from 'react-native';
import { useAppColors, createThemedStyles } from './AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { spacing, typography } from '@/lib/theme';
import { formatNumber } from '@/lib/i18n/format';
import { useLocalization } from './LocalizationProvider';
import type { WorkoutSuperset } from '@/lib/workout-model';

export const groupNameKey = (size: number) =>
  size >= 4
    ? 'workout.gigaName'
    : size === 3
      ? 'workout.triName'
      : 'workout.superName';
export function GroupIcon({
  count = 2,
  size = 22,
}: {
  count?: number;
  size?: number;
}) {
  const c = useAppColors();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="-2 -2 104 104"
      fill="none"
      stroke={c.primary}
      strokeWidth={7.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {count >= 4 ? (
        <>
          <Path d="M39 23.5H61M39 76.5H61M23.5 39V61M76.5 39V61" />
          {[7.5, 60.5].flatMap((x) =>
            [7.5, 60.5].map((y) => (
              <Rect
                key={x + '-' + y}
                x={x}
                y={y}
                width={32}
                height={32}
                rx={6.8}
              />
            )),
          )}
        </>
      ) : count === 3 ? (
        <>
          <Path d="M39 35.5H61M21.5 53L39 66M78.5 53L61 66" />
          <Rect x={4} y={18} width={35} height={35} rx={8} />
          <Rect x={61} y={18} width={35} height={35} rx={8} />
          <Rect x={32.5} y={63} width={35} height={32} rx={8} />
        </>
      ) : (
        <Path d="M55 27L52 24A17 17 0 0 0 28 24L9 43A17 17 0 0 0 33 67L67 33A17 17 0 0 1 91 57L72 76A17 17 0 0 1 48 76L45 73" />
      )}
    </Svg>
  );
}
export function GroupMarker({
  count,
  index,
}: {
  count: number;
  index: number;
}) {
  const s = styles();
  return (
    <View style={s.chain}>
      <View style={[s.line, index === 0 && { opacity: 0 }]} />
      <View style={s.circle}>
        <GroupIcon count={count} size={16} />
      </View>
      <View style={[s.line, index === count - 1 && { opacity: 0 }]} />
    </View>
  );
}
export type Page =
  'pick' | 'settings' | 'memberRestSeconds' | 'roundRestSeconds';
export function GroupHeader({
  count,
  rounds,
  show,
  folded,
  toggle,
}: {
  count: number;
  rounds?: number;
  show?: (page: Page) => void;
  folded?: boolean;
  toggle?: () => void;
}) {
  const { t, locale } = useLocalization(),
    s = styles(),
    c = useAppColors();
  return (
    <View style={s.header}>
      <Pressable
        style={s.name}
        accessibilityRole={toggle ? 'button' : undefined}
        disabled={!toggle}
        onPress={toggle}
      >
        <GroupIcon count={count} />
        <Text style={s.title}>{t(groupNameKey(count))}</Text>
        <Text style={s.detail}>
          {rounds === undefined
            ? t('editor.exercises', { count })
            : '× ' + formatNumber(locale, rounds)}
        </Text>
        {toggle ? (
          <Icon
            name={folded ? 'chevron-down' : 'chevron-up'}
            size={15}
            color={c.textSecondary}
          />
        ) : null}
      </Pressable>
      {show ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('editor.addExercise')}
            onPress={() => show('pick')}
            style={s.tap}
          >
            <Icon name="add" size={25} color={c.primary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('gym.settings')}
            onPress={() => show('settings')}
            style={s.tap}
          >
            <Icon name="options-outline" size={22} color={c.primary} />
          </Pressable>
        </>
      ) : null}
    </View>
  );
}
export function GroupFooter({
  group,
  show,
}: {
  group: WorkoutSuperset;
  show?: (page: Page) => void;
}) {
  const { t, locale } = useLocalization(),
    s = styles(),
    c = useAppColors();
  return (
    <View style={s.row}>
      {(['memberRestSeconds', 'roundRestSeconds'] as const).map((field, i) => (
        <Pressable
          key={field}
          accessibilityRole={show ? 'button' : undefined}
          accessibilityLabel={
            show
              ? t(
                  i
                    ? 'workout.supersetRoundRest'
                    : 'workout.supersetMemberRest',
                )
              : undefined
          }
          style={s.rest}
          disabled={!show}
          onPress={show ? () => show(field) : undefined}
        >
          <Icon
            name={i ? 'repeat-outline' : 'stopwatch-outline'}
            color={c.primary}
            size={18}
          />
          <Text style={s.detail}>
            {t(i ? 'workout.afterRound' : 'workout.pause')}{' '}
            <Text style={s.value}>
              {formatNumber(locale, group[field])} {t('workout.sec')}
            </Text>
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = createThemedStyles((c) => ({
  chain: { alignSelf: 'stretch', alignItems: 'center', marginEnd: spacing.xs },
  line: { width: 2, flex: 1, backgroundColor: c.primary },
  circle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: c.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: c.separator,
    minHeight: 52,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  name: {
    flexDirection: 'row',
    flex: 1,
    gap: spacing.xs,
    alignItems: 'center',
    minHeight: 44,
  },
  title: { ...typography.headline, color: c.primary, flexShrink: 1 },
  tap: {
    width: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detail: { ...typography.footnote, color: c.textSecondary, flexShrink: 1 },
  value: { color: c.textPrimary, fontWeight: '700' },
  rest: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
}));
