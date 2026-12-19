import { useMemo, useState } from 'react';
import { FlatList, View, Pressable } from 'react-native';
import { exerciseLibrary } from '@/lib/exercise-library';
import { searchLocalizedExercises } from '@/lib/i18n/catalog';
import { kindsFor, totals, type Metric } from '@/lib/widget-metrics';
import { spacing, radius, typography } from '@/lib/theme';
import { useAppColors, createThemedStyles } from './AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
  LocalizedTextInput as TextInput,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { MetricArt, metricTitle, featuredTitle } from './MetricWidget';
import { useRawFace } from './RawPerformance';
import type { Entry } from './RawProgressCard';
import { symbols } from './WidgetBoard';

const featured = [
  'barbell-bench-press',
  'leg-press',
  'lat-pulldown',
  'treadmill-running',
];
type Row = {
  key: string;
  label: string;
  spec?: Metric;
  hidden?: Entry;
  section?: boolean;
};
export function RawWidgetGallery({
  items,
  label,
  choose,
  restore,
  close,
}: {
  items: Entry[];
  label: (item: Entry) => string;
  choose: (spec: Metric) => void;
  restore: (item: Entry) => void;
  close: () => void;
}) {
  const { t, locale } = useLocalization(),
    c = useAppColors(),
    s = styles(),
    face = useRawFace(true);
  const [search, setSearch] = useState(''),
    [metrics, setMetrics] = useState(false);
  const query = search.trim();
  const rows = useMemo(() => {
    const matches = (row: Row) =>
      row.label.toLowerCase().includes(query.toLowerCase());
    const hidden: Row[] = items
      .filter((i) => !i.visible)
      .map((i) => ({ key: 'hidden-' + i.id, hidden: i, label: label(i) }))
      .filter(matches);
    const aggregate: Row[] = totals
      .map((kind) => {
        const spec: Metric = { kind, period: '4W' };
        return {
          key: kind,
          label:
            kind === 'volume'
              ? t('widget.volume')
              : metricTitle(t, locale, spec),
          spec,
        };
      })
      .filter(matches);
    const indicatorRows: Row[] = [...aggregate];
    if (hidden.length)
      indicatorRows.push(
        { section: true, key: 'hidden', label: t('home.hidden') },
        ...hidden,
      );
    if (metrics) return indicatorRows;
    const source = query
      ? searchLocalizedExercises({ query }, locale, true)
      : exerciseLibrary;
    const exercises: Row[] = source.map((e) => {
      const spec: Metric = {
        exercise: e.id,
        kind: kindsFor(e.id)[0],
        period: '4W',
      };
      return { key: e.id, label: metricTitle(t, locale, spec), spec };
    });
    if (query) return exercises;
    const first = featured.flatMap((id) =>
      exercises.filter((r) => r.key === id),
    );
    return [
      ...first,
      { section: true, key: 'metrics', label: t('widget.metrics') },
      ...indicatorRows,
      { section: true, key: 'exercises', label: t('muscle.results') },
      ...exercises.filter((r) => !featured.includes(r.key)),
    ];
  }, [query, metrics, items, label, locale, t]);
  return (
    <View style={{ flex: 1 }} testID="progress-gallery">
      <View style={s.line}>
        <Text accessibilityRole="header" style={[s.title, face]}>
          {t('widget.add')}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('home.cancel')}
          onPress={close}
          style={s.close}
        >
          <Icon name="close" color={c.textPrimary} size={26} />
        </Pressable>
      </View>
      <View style={s.search}>
        <Icon name="search" color={c.textSecondary} size={21} />
        <TextInput
          style={s.input}
          accessibilityLabel={t('library.searchLabel')}
          placeholderTextColor={c.textSecondary}
          placeholder={t('library.searchPlaceholder')}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
        />
      </View>
      <View style={s.tabs}>
        {[false, true].map((value) => (
          <Pressable
            key={String(value)}
            accessibilityRole="button"
            accessibilityState={{ selected: value === metrics }}
            style={[s.tab, value === metrics && { backgroundColor: c.primary }]}
            onPress={() => {
              setSearch('');
              setMetrics(value);
            }}
          >
            <Text
              style={{
                ...typography.subheadline,
                textAlign: 'center',
                fontWeight: '700',
                color: value === metrics ? c.background : c.textPrimary,
              }}
            >
              {value ? t('widget.metrics') : t('muscle.results')}
            </Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        key={metrics ? 'totals' : 'exercises'}
        data={rows}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        initialNumToRender={9}
        keyExtractor={(row) => row.key}
        ListEmptyComponent={
          <Text style={s.empty}>{t('library.emptyHint')}</Text>
        }
        renderItem={({ item }) =>
          item.section ? (
            <Text accessibilityRole="header" style={[s.heading, face]}>
              {item.label}
            </Text>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('library.add') + ' · ' + item.label}
              onPress={() =>
                item.hidden
                  ? restore(item.hidden)
                  : item.spec && choose(item.spec)
              }
              style={({ pressed }) => [s.item, pressed && { opacity: 0.6 }]}
            >
              {item.spec?.exercise ? (
                <View style={s.art}>
                  <MetricArt spec={item.spec} size={84} />
                </View>
              ) : (
                <Icon
                  size={28}
                  color={c.textPrimary}
                  name={
                    item.hidden
                      ? (symbols[item.hidden.id as keyof typeof symbols] ??
                        'grid-outline')
                      : item.key === 'duration'
                        ? 'time-outline'
                        : item.key === 'workouts'
                          ? 'calendar-outline'
                          : 'stats-chart-outline'
                  }
                />
              )}
              <Text
                style={[
                  item.spec?.exercise ? s.exercise : s.label,
                  item.spec?.exercise ? face : undefined,
                ]}
              >
                {query
                  ? item.label
                  : featuredTitle(t, item.spec?.exercise, item.label)}
              </Text>
              <Icon name="add-circle-outline" size={28} color={c.primary} />
            </Pressable>
          )
        }
      />
    </View>
  );
}
const styles = createThemedStyles((c) => ({
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  title: {
    ...typography.title1,
    fontSize: 35,
    lineHeight: 44,
    color: c.textPrimary,
    flex: 1,
  },
  close: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  search: {
    flexDirection: 'row',
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: c.separator,
    gap: spacing.xs,
    alignItems: 'center',
    backgroundColor: c.surfaceSubtle,
    marginTop: spacing.md,
  },
  input: { ...typography.body, color: c.textPrimary, minHeight: 48, flex: 1 },
  tabs: {
    flexDirection: 'row',
    marginVertical: spacing.md,
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.md,
    padding: 3,
  },
  tab: {
    flex: 1,
    minHeight: 42,
    borderRadius: radius.sm,
    justifyContent: 'center',
    paddingHorizontal: spacing.xxs,
  },
  heading: {
    ...typography.title2,
    color: c.textPrimary,
    marginTop: spacing.md,
    fontSize: 24,
    lineHeight: 36,
  },
  item: {
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 60,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: c.separator,
  },
  art: { width: 88, alignItems: 'center' },
  exercise: {
    ...typography.headline,
    fontSize: 21,
    lineHeight: 28,
    color: c.textPrimary,
    flex: 1,
    paddingVertical: spacing.xs,
  },
  label: { ...typography.headline, color: c.textPrimary, flex: 1 },
  empty: { ...typography.body, color: c.textSecondary },
}));
