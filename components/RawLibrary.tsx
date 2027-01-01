import type { LayoutRectangle } from 'react-native';
import { Edge, MovingRim, LiquidPressable } from '@/components/LiquidFeedback';
import { useSheetInset, popupInset, stackPopupControls } from './popupLayout';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  View,
  useWindowDimensions,
} from 'react-native';
import { compactLibraryLabels } from '@/lib/i18n/locales/ru/library';
import type { LibraryScope } from '@/lib/library-discovery';
import { spacing, radius, typography } from '@/lib/theme';
import type { LibraryExercise } from '@/lib/workout-model';
import { catalogLabel, exerciseMuscleLabel } from '@/lib/i18n/catalog';
import { useAppColors, createThemedStyles } from './AppThemeProvider';
import {
  DirectionalIcon as Icon,
  LocalizedText as Text,
  LocalizedTextInput as Input,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { useBackSwipeAction } from './BackSwipe';
import { RawWordmark, useRawFace } from './RawPerformance';
import { PlanArtwork } from './MetricWidget';
import type { useLibraryFavorites } from './useLibraryFavorites';

type Filter = 'muscle' | 'equipment';
type Favorites = ReturnType<typeof useLibraryFavorites>;
type OpenFilter = (group: Filter) => void;

export function RawLibraryBar({
  browse,
  close,
  backLabel,
  openFilter,
}: {
  browse: boolean;
  close: () => void;
  backLabel: string;
  openFilter: OpenFilter;
}) {
  const c = useAppColors(),
    s = styles();
  const { t } = useLocalization();
  const paddingHorizontal = useSheetInset();
  const [menu, show] = useState(false);
  const back = menu ? () => show(false) : close;
  useBackSwipeAction({ onPress: back });
  const mark = (
    <View style={{ transform: [{ scale: 0.86 }], marginHorizontal: -8 }}>
      <RawWordmark />
    </View>
  );
  return (
    <View style={[s.top, { paddingHorizontal }]}>
      <View style={s.bar}>
        {browse ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={backLabel}
              onPress={back}
              style={s.touch}
            >
              {mark}
            </Pressable>
            <View style={s.line}>
              <Pressable
                style={s.touch}
                accessibilityRole="button"
                accessibilityLabel={t('library.equipment')}
                onPress={() => {
                  show(false);
                  openFilter('equipment');
                }}
              >
                <Icon name="grid-outline" size={22} color={c.textPrimary} />
              </Pressable>
              <Pressable
                style={s.touch}
                accessibilityRole="button"
                accessibilityState={{ expanded: menu }}
                accessibilityLabel={t('library.title')}
                onPress={() => {
                  Keyboard.dismiss();
                  show(!menu);
                }}
              >
                <Icon
                  name={menu ? 'close' : 'menu-outline'}
                  size={25}
                  color={c.textPrimary}
                />
              </Pressable>
            </View>
          </>
        ) : (
          <>
            {mark}
            <Pressable
              style={[s.line, s.touch, { flexShrink: 1 }]}
              accessibilityRole="button"
              accessibilityLabel={backLabel}
              onPress={close}
            >
              <Icon name="chevron-back" color={c.primary} size={22} />
              <Text style={s.link}>{backLabel}</Text>
            </Pressable>
          </>
        )}
      </View>
      {menu ? (
        <View>
          <LiquidPressable
            style={s.menuRow}
            accessibilityRole="button"
            onPress={close}
          >
            <Icon name="chevron-back" size={22} color={c.primary} />
            <Text style={s.link}>{backLabel}</Text>
          </LiquidPressable>
          {(['muscle', 'equipment'] as const).map((group) => (
            <LiquidPressable
              key={group}
              style={s.menuRow}
              accessibilityRole="button"
              onPress={() => {
                show(false);
                openFilter(group);
              }}
            >
              <Icon name="options-outline" size={22} color={c.textPrimary} />
              <Text style={s.normal}>{t(`library.${group}`)}</Text>
            </LiquidPressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function RawLibraryHeader({
  compactGroup = false,
  title,
  scope,
  onScope,
  query,
  search,
  openFilter,
  filters,
  reset,
  sorted,
  sort,
  count,
  selected,
  browse,
  favorites,
  feedback,
  hasHistory,
}: {
  compactGroup?: boolean;
  title: string;
  scope: LibraryScope;
  onScope: (scope: LibraryScope) => void;
  query: string;
  search: (q: string) => void;
  openFilter: OpenFilter;
  filters: Record<Filter, string | undefined>;
  reset: () => void;
  sorted: boolean;
  sort: () => void;
  count: number;
  selected?: number;
  browse: boolean;
  favorites: Favorites;
  feedback?: ReactNode;
  hasHistory: boolean;
}) {
  const c = useAppColors(),
    s = styles(),
    face = useRawFace(true);
  const { t } = useLocalization();
  const active = !!(filters.muscle || filters.equipment || query);
  const tabs: LibraryScope[] = hasHistory
    ? ['all', 'recent', 'favorites']
    : ['all', 'favorites'];
  const [focused, focus] = useState(false);
  const [bounds, measure] = useState<
    Partial<Record<LibraryScope, LayoutRectangle>>
  >({});
  const box = bounds[scope];
  const current =
    scope === 'all' ? t('workout.allExercises') : t(`library.${scope}`);
  const busy = favorites.state === 'loading' && scope === 'favorites';
  const { width, fontScale } = useWindowDimensions();
  const compact = stackPopupControls(width, fontScale);
  return (
    <View>
      <Text
        accessibilityRole="header"
        style={[s.title, face, !browse && { fontSize: compactGroup ? 26 : 35 }]}
      >
        {title}
      </Text>
      {feedback}
      <View style={s.search}>
        <Edge radius={radius.md} active={focused} rest={false} />
        <Icon name="search-outline" size={22} color={c.textSecondary} />
        <Input
          style={s.input}
          onFocus={() => focus(true)}
          onBlur={() => focus(false)}
          accessibilityLabel={t('library.searchLabel')}
          placeholderTextColor={c.textSecondary}
          placeholder={t('library.searchPlaceholder')}
          value={query}
          onChangeText={search}
          returnKeyType="search"
          autoCorrect={false}
          onSubmitEditing={Keyboard.dismiss}
        />
        {query ? (
          <Pressable
            style={s.touch}
            accessibilityRole="button"
            accessibilityLabel={t('library.clearSearch')}
            onPress={() => search('')}
          >
            <Icon name="close-circle" size={23} color={c.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      <View style={s.tabs}>
        {tabs.map((id) => (
          <LiquidPressable
            key={id}
            onLayout={({ nativeEvent: { layout } }) =>
              measure((old) => {
                const prev = old[id];
                return prev &&
                  prev.x === layout.x &&
                  prev.y === layout.y &&
                  prev.width === layout.width &&
                  prev.height === layout.height
                  ? old
                  : { ...old, [id]: layout };
              })
            }
            accessibilityRole="tab"
            accessibilityState={{ selected: scope === id }}
            style={[s.tab, scope === id && s.active]}
            onPress={() => {
              Keyboard.dismiss();
              onScope(id);
            }}
          >
            <Text
              style={[
                s.bold,
                { textAlign: 'center' },
                scope === id && { color: c.background },
              ]}
            >
              {t(`library.${id}`)}
            </Text>
          </LiquidPressable>
        ))}
        {box ? <MovingRim box={box} radius={radius.sm} /> : null}
      </View>
      {scope === 'all' || active ? (
        <View style={[s.filters, compact && { flexDirection: 'column' }]}>
          {(['muscle', 'equipment'] as const).map((group) => {
            const value = filters[group];
            return (
              <LiquidPressable
                key={group}
                accessibilityRole="button"
                accessibilityLabel={t(
                  group === 'muscle'
                    ? 'library.filterMuscle'
                    : 'library.filterEquipment',
                  { label: value ?? t('library.all') },
                )}
                style={[
                  s.filter,
                  !compact && { flex: 1 },
                  width < 375 && s.tightFilter,
                  !!value && s.chosen,
                ]}
                onPress={() => openFilter(group)}
              >
                <Text style={[s.bold, !!value && { color: c.primary }]}>
                  {value ?? t(`library.${group}`)}
                </Text>
                <Icon
                  name="chevron-down"
                  size={17}
                  color={value ? c.primary : c.textPrimary}
                />
              </LiquidPressable>
            );
          })}
        </View>
      ) : null}
      <View style={s.subtitle}>
        <Text accessibilityRole="header" style={[s.group, face]}>
          {active ? t('library.count', { count }) : current}
        </Text>
        {active ? (
          <Pressable style={s.touch} accessibilityRole="button" onPress={reset}>
            <Text style={s.link}>{t('library.resetFilters')}</Text>
          </Pressable>
        ) : selected !== undefined ? (
          <Text style={[s.bold, { color: c.primary }]}>
            {t('library.inWorkout')} · {selected}
          </Text>
        ) : (
          <Pressable
            style={s.touch}
            accessibilityRole="button"
            accessibilityState={{ selected: sorted }}
            accessibilityLabel={t('library.alphabetical')}
            onPress={sort}
          >
            <Icon
              name="swap-vertical-outline"
              size={22}
              color={sorted ? c.primary : c.textPrimary}
            />
          </Pressable>
        )}
      </View>
      {busy ? (
        <ActivityIndicator
          accessibilityLabel={t('common.loading')}
          color={c.primary}
        />
      ) : null}
      {favorites.state === 'error' ? (
        <Pressable
          style={s.menuRow}
          accessibilityRole="button"
          onPress={favorites.reload}
        >
          <Text accessibilityRole="alert" style={s.normal}>
            {t('library.favorites')} · {t('error.localOperation')}
          </Text>
          <Text style={s.link}>{t('common.retry')}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function RawLibraryRow({
  exercise,
  filtered,
  secondaryCount,
  name,
  selected,
  favorites,
  action,
  technique,
  statistics,
  children,
}: {
  exercise: LibraryExercise;
  filtered: boolean;
  secondaryCount?: number;
  name: string;
  selected: boolean;
  favorites: Favorites;
  action: ReactNode;
  technique: () => void;
  statistics?: () => void;
  children?: ReactNode;
}) {
  const { t, locale } = useLocalization();
  const s = styles(),
    c = useAppColors(),
    face = useRawFace(true);
  const { width, fontScale } = useWindowDimensions();
  const narrow = width / fontScale < 370;
  const inset = popupInset(width);
  const compact = locale === 'ru' ? compactLibraryLabels : undefined;
  const muscle = exercise.primaryMuscles[0];
  const size = Math.round(
    Math.min(
      action ? 120 : filtered ? 125 : 117,
      Math.max(
        76,
        (Math.min(width, 560) - 2 * inset) *
          (narrow ? 0.29 : filtered ? 0.345 : 0.33),
      ),
    ),
  );
  const fav = favorites.ids.includes(exercise.id);
  const info = t('library.techniqueFor', { name });
  const details = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('library.view', { name })}
      onPress={technique}
      style={{ flex: 1 }}
    >
      <Text style={[s.name, face]}>{compact?.[exercise.id] ?? name}</Text>
      <Text style={s.meta}>
        {[
          muscle === 'chest'
            ? t('muscle.group.chest')
            : exercise.id === 'lat-pulldown'
              ? t('muscle.group.back')
              : muscle && exerciseMuscleLabel(locale, muscle),
          compact?.[exercise.id + '.equipment'] ??
            (exercise.equipment[0] &&
              catalogLabel(
                locale,
                'equipment',
                exercise.equipment[0],
                exercise.equipment[0],
              )),
        ]
          .filter(Boolean)
          .join(' · ')}
      </Text>
    </Pressable>
  );
  const tools = (
    <View style={[s.tools, !action && { flexWrap: 'wrap' }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={info}
        accessibilityHint={t('library.techniqueHint')}
        onPress={technique}
        style={s.tool}
      >
        <Icon
          name="play-circle-outline"
          size={action ? 21 : 17}
          color={action ? c.textSecondary : c.primary}
        />
        {!action ? (
          <Text style={s.toolLabel}>{t('library.technique')}</Text>
        ) : null}
      </Pressable>
      {statistics ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('library.statisticsFor', { name })}
          accessibilityHint={t('library.statisticsHint')}
          onPress={statistics}
          style={s.tool}
        >
          <Icon
            name="stats-chart-outline"
            size={action ? 21 : 17}
            color={action ? c.textSecondary : c.primary}
          />
          {!action ? (
            <Text style={s.toolLabel}>{t('library.statistics')}</Text>
          ) : null}
        </Pressable>
      ) : null}
    </View>
  );
  return (
    <>
      {secondaryCount ? (
        <View style={s.subtitle}>
          <Text accessibilityRole="header" style={[s.group, face]}>
            {t('muscle.secondary')}
          </Text>
          <Text style={s.meta}>
            {t('library.count', { count: secondaryCount })}
          </Text>
        </View>
      ) : null}
      <View
        style={[
          s.row,
          {
            minHeight: action ? 140 : filtered ? 164 : 123,
            marginHorizontal: -inset,
            paddingHorizontal: inset,
          },
          selected && s.selected,
        ]}
      >
        <Pressable
          accessible={false}
          onPress={technique}
          style={{ width: size, height: size }}
        >
          <PlanArtwork exercise={exercise.id} size={size} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <View style={s.rowTop}>
            {details}
            <LiquidPressable
              accessibilityRole="checkbox"
              disabled={favorites.state !== 'ready'}
              accessibilityState={{
                checked: fav,
                disabled: favorites.state !== 'ready',
              }}
              accessibilityLabel={t('library.favorites') + ' · ' + name}
              style={s.star}
              onPress={() => favorites.toggle(exercise.id)}
            >
              <Icon
                name={fav ? 'star' : 'star-outline'}
                color={fav ? c.primary : c.textSecondary}
                size={21}
              />
            </LiquidPressable>
          </View>
          {children}
          <View style={s.actions}>
            {action ? <View style={s.action}>{action}</View> : null}
            {tools}
          </View>
        </View>
      </View>
    </>
  );
}
// Raw Performance V2 library surfaces from the approved search panel.
const styles = createThemedStyles((c) => ({
  top: { backgroundColor: c.background },
  bar: {
    flexDirection: 'row',
    minHeight: 53,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  line: { flexDirection: 'row', alignItems: 'center' },
  touch: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 1,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 48,
  },
  normal: { ...typography.body, color: c.textPrimary, flexShrink: 1 },
  link: {
    ...typography.subheadline,
    fontSize: 14,
    color: c.primary,
    flexShrink: 1,
  },
  title: {
    fontSize: 41,
    lineHeight: 52,
    fontWeight: '700',
    letterSpacing: -1,
    color: c.textPrimary,
    marginTop: 6,
    marginBottom: 17,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingStart: 13,
    gap: 11,
    minHeight: 49,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.separator,
    backgroundColor: '#242521',
  },
  input: {
    ...typography.body,
    minWidth: 0,
    flex: 1,
    minHeight: 47,
    color: c.textPrimary,
    paddingEnd: spacing.xs,
  },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: c.surface,
    borderRadius: 12,
    padding: 3,
    marginTop: 14,
  },
  tab: {
    flexGrow: 1,
    minHeight: 38,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  active: { backgroundColor: c.primary },
  bold: {
    ...typography.subheadline,
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
    color: c.textPrimary,
  },
  filters: { flexDirection: 'row', gap: 10, marginTop: 14 },
  filter: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: c.separator,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 11,
  },
  tightFilter: { paddingHorizontal: spacing.xs, gap: spacing.xxs },
  chosen: { backgroundColor: '#222719', borderColor: '#65743a' },
  subtitle: {
    flexDirection: 'row',
    minHeight: 61,
    borderBottomWidth: 1,
    borderColor: c.separator,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  group: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    color: c.textPrimary,
    flexShrink: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderBottomWidth: 1,
    borderColor: c.separator,
    paddingVertical: 2,
  },
  selected: { backgroundColor: c.surfaceSubtle },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 21,
    fontWeight: '700',
    lineHeight: 26,
    letterSpacing: -0.27,
    color: c.textPrimary,
  },
  meta: { ...typography.footnote, color: c.textSecondary, marginTop: 6 },
  star: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: -spacing.sm,
    marginTop: -spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 0,
  },
  action: { marginStart: -9, maxWidth: '100%' },
  tools: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    flexShrink: 1,
  },
  tool: {
    minHeight: 44,
    minWidth: 32,
    paddingEnd: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    maxWidth: '100%',
  },
  toolLabel: { ...typography.footnote, color: c.textPrimary, flexShrink: 1 },
}));

export function GroupChoice({
  exercise,
  name,
  selected,
  toggle,
  favorites,
}: {
  exercise: LibraryExercise;
  name: string;
  selected: boolean;
  toggle: () => void;
  favorites: Favorites;
}) {
  const c = useAppColors(),
    s = styles(),
    face = useRawFace(true);
  const { t, locale } = useLocalization();
  const fav = favorites.ids.includes(exercise.id);
  const muscle = exercise.primaryMuscles[0];
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderColor: c.separator,
      }}
    >
      <Pressable
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.xs,
          paddingVertical: spacing.xs,
        }}
        accessibilityRole="checkbox"
        accessibilityLabel={t('library.selectName', { name })}
        accessibilityState={{ checked: selected }}
        onPress={toggle}
      >
        <PlanArtwork exercise={exercise.id} size={44} />
        <View style={{ flex: 1 }}>
          <Text
            style={[
              typography.title3,
              face,
              { color: selected ? c.primary : c.textPrimary },
            ]}
          >
            {name}
          </Text>
          <Text style={s.meta}>
            {[
              muscle && exerciseMuscleLabel(locale, muscle),
              exercise.equipment[0] &&
                catalogLabel(
                  locale,
                  'equipment',
                  exercise.equipment[0],
                  exercise.equipment[0],
                ),
            ]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </View>
        <Icon
          name={selected ? 'checkmark-circle' : 'ellipse-outline'}
          color={selected ? c.primary : c.textSecondary}
          size={23}
        />
      </Pressable>
      <LiquidPressable
        accessibilityRole="checkbox"
        disabled={favorites.state !== 'ready'}
        accessibilityState={{ checked: fav }}
        accessibilityLabel={t('library.favorites') + ' · ' + name}
        style={s.star}
        onPress={() => favorites.toggle(exercise.id)}
      >
        <Icon
          name={fav ? 'star' : 'star-outline'}
          color={fav ? c.primary : c.textSecondary}
          size={20}
        />
      </LiquidPressable>
    </View>
  );
}
