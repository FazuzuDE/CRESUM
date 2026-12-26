import { popupInset } from './popupLayout';
import { useState } from 'react';
import {
  Pressable,
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, spacing, typography } from '@/lib/theme';
import {
  PROGRESS_PERIODS,
  DEFAULT_PROGRESS_PERIOD,
  type ProgressPeriodId,
} from '@/lib/progress-periods';
import {
  PROGRESS_WIDGET_LAYOUT,
  moveWidget,
  type WidgetLayout,
  type ProgressWidgetId,
} from '@/lib/widget-layout';
import { type MetricId, type Metric } from '@/lib/widget-metrics';
import { gridFrames } from '@/lib/widget-grid';
import { useAppColors, createThemedStyles } from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { ScreenModal } from './ScreenModal';
import { WidgetPreview } from './WidgetPreview';
import { type Tile } from './WidgetBoard';
import { metricTitle, type MetricData } from './MetricWidget';
import { RawWordmark, useRawFace } from './RawPerformance';
import { RawHomeMenu } from './RawHomeMenu';
import { RawProgressCard, sizesFor, type Entry } from './RawProgressCard';
import { RawWidgetGallery } from './RawWidgetGallery';
import { RawWidgetSettings } from './RawWidgetSettings';
import { useProgramScroll } from './useProgramScroll';
import { SegmentedControl } from './SegmentedControl';
import { AppButton } from './AppButton';

type Layout = WidgetLayout<ProgressWidgetId>;
type Props = {
  data: MetricData;
  tiles: Record<string, Tile>;
  initial: Layout;
  focus?: Entry['id'];
  reset: () => Layout;
  saving: boolean;
  error: boolean;
  close: () => void;
  save: (layout: Layout) => void;
  period?: ProgressPeriodId;
  onPeriodChange?: (p: ProgressPeriodId) => void;
};
function nextId(items: Entry[]): MetricId {
  let n = 1;
  const used = new Set(items.map((item) => item.id));
  while (used.has(`metric-${n}`)) n++;
  return `metric-${n}`;
}
export function RawProgressEditor({
  data,
  tiles,
  initial,
  focus,
  reset,
  saving,
  error,
  close,
  save,
  period = DEFAULT_PROGRESS_PERIOD,
  onPeriodChange,
}: Props) {
  const { t, locale } = useLocalization(),
    c = useAppColors(),
    s = styles(),
    face = useRawFace(true);
  const { width, height } = useWindowDimensions();
  const {
    attachRef,
    onLayout,
    onScroll,
    onContentSizeChange,
    control,
    scrollToStart,
  } = useProgramScroll();
  const [initialPeriod] = useState(period);
  const [draft, setDraft] = useState(initial);
  const [quick, setQuick] = useState(() =>
    initial.widgets.find((w) => w.id === focus),
  );
  const [gallery, setGallery] = useState(false),
    [settings, configure] = useState<Entry>();
  const [locked, lock] = useState(false),
    [selected, select] = useState<Entry['id'] | undefined>(focus);
  const [options, toggle] = useState(false);
  const blocked = locked || saving,
    overlay = gallery || !!settings;
  const gap = draft.density === 'compact' ? spacing.xs : spacing.sm;
  const cards: Record<string, Tile> = {
    ...tiles,
    volume: { ...tiles.volume, label: t('widget.volume') },
    records: { ...tiles.records, label: t('widget.records') },
  };
  function label(item: Entry) {
    return item.metric
      ? metricTitle(t, locale, item.metric)
      : cards[item.id].label;
  }
  function back() {
    if (saving) return;
    if (settings) configure(undefined);
    else if (gallery) setGallery(false);
    else {
      if (period !== initialPeriod) onPeriodChange?.(initialPeriod);
      close();
    }
  }
  function board(next: Layout, id?: Entry['id']) {
    setDraft(next);
    select(id);
    configure(undefined);
    setQuick(undefined);
    setGallery(false);
  }
  function apply(item: Entry, to: number) {
    const from = draft.widgets.findIndex((w) => w.id === item.id);
    if (from < 0) {
      board({ ...draft, widgets: [item, ...draft.widgets] }, item.id);
      scrollToStart();
    } else {
      board(
        moveWidget(
          {
            ...draft,
            widgets: draft.widgets.map((w) => (w.id === item.id ? item : w)),
          },
          from,
          to,
        ),
        item.id,
      );
    }
  }
  function add(metric: Metric) {
    configure({
      id: nextId(draft.widgets),
      visible: true,
      metric,
      size: 'medium',
    });
  }
  function duplicate(item: Entry) {
    if (item.metric)
      apply(
        {
          id: nextId(draft.widgets),
          visible: true,
          metric: item.metric,
          size: item.size ?? 'medium',
        },
        0,
      );
  }
  function remove(item: Entry, hide: boolean) {
    board({
      ...draft,
      widgets: hide
        ? draft.widgets.map((w) =>
            w.id === item.id ? { ...w, visible: false } : w,
          )
        : draft.widgets.filter((w) => w.id !== item.id),
    });
  }
  const card = (
    item: Entry,
    frame: ReturnType<typeof gridFrames>['frames'][number],
  ) =>
    frame ? (
      <RawProgressCard item={item} frame={frame} data={data} tiles={cards} />
    ) : null;
  if (quick) {
    const frame = gridFrames(
      [quick],
      Math.min(568, width - 2 * spacing.md),
      gap,
    ).frames[0]!;
    return (
      <ScreenModal
        key="quick"
        visible
        transparent
        animationType="fade"
        onRequestClose={back}
      >
        <RawHomeMenu
          frame={frame}
          preview={card(quick, frame)}
          label={label(quick)}
          size={quick.size ?? 'medium'}
          sizes={sizesFor(quick)}
          disabled={saving}
          error={error}
          close={back}
          resize={(size) => {
            const updated = { ...quick, size };
            setQuick(updated);
            const next = {
              ...draft,
              widgets: draft.widgets.map((w) =>
                w.id === quick.id ? updated : w,
              ),
            };
            setDraft(next);
            save(next);
          }}
          configure={() => {
            configure(quick);
            setQuick(undefined);
          }}
          duplicate={quick.metric ? () => duplicate(quick) : undefined}
          edit={() => setQuick(undefined)}
          remove={() => remove(quick, !quick.metric)}
        />
      </ScreenModal>
    );
  }
  const index = settings
    ? draft.widgets.findIndex((w) => w.id === settings.id)
    : -1;
  return (
    <ScreenModal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={back}
    >
      <SafeAreaView style={s.screen}>
        <View style={s.container}>
          <View
            style={{ flex: 1, opacity: settings ? 0 : 1 }}
            accessibilityElementsHidden={overlay}
            importantForAccessibility={overlay ? 'no-hide-descendants' : 'auto'}
            pointerEvents={overlay ? 'none' : 'auto'}
          >
            {overlay ? (
              <View style={s.brand}>
                <RawWordmark />
                <View style={{ flex: 1 }} />
                <Icon name="grid-outline" color={c.textPrimary} size={22} />
                <Icon name="menu-outline" size={25} color={c.textPrimary} />
              </View>
            ) : (
              <View style={s.toolbar}>
                <View style={s.left}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('widget.add')}
                    testID="progress-add"
                    style={s.plus}
                    disabled={blocked}
                    onPress={() => setGallery(true)}
                  >
                    <Icon
                      name="add-circle-outline"
                      size={32}
                      color={c.textPrimary}
                    />
                  </Pressable>
                </View>
                <Pressable
                  accessibilityRole="button"
                  disabled={blocked}
                  onPress={back}
                  style={s.cancel}
                >
                  <Text style={s.button}>{t('home.cancel')}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  testID="progress-done"
                  disabled={blocked}
                  onPress={() => save(draft)}
                  style={s.right}
                >
                  <Text style={[s.button, { color: c.primary }]}>
                    {saving ? t('home.saving') : t('home.done')}
                  </Text>
                </Pressable>
              </View>
            )}
            {error ? (
              <Text accessibilityRole="alert" style={s.error}>
                {t('home.layoutWriteError')}
              </Text>
            ) : null}
            <ScrollView
              ref={attachRef}
              onLayout={onLayout}
              onScroll={onScroll}
              onContentSizeChange={onContentSizeChange}
              scrollEventThrottle={16}
              scrollEnabled={!locked}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={s.body}
            >
              <Text accessibilityRole="header" style={[s.title, face]}>
                {t('progress.title')}
              </Text>
              <View style={s.tabs}>
                <Text style={[s.tab, s.current]}>{t('progress.overview')}</Text>
                <Text style={s.tab}>{t('progress.muscles')}</Text>
              </View>
              <View style={[s.periods, overlay && { opacity: 0 }]}>
                {PROGRESS_PERIODS.map(({ id }) => (
                  <Pressable
                    disabled={blocked || !onPeriodChange}
                    accessibilityRole="button"
                    key={id}
                    accessibilityState={{ selected: id === period }}
                    onPress={() => onPeriodChange?.(id)}
                    style={[
                      s.chip,
                      id === period && { backgroundColor: c.primary },
                    ]}
                  >
                    <Text
                      style={[
                        s.button,
                        id === period && { color: c.background },
                      ]}
                    >
                      {t(`progress.period.${id}`)}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <WidgetPreview
                data={data}
                layout={draft}
                label={(id) => label(draft.widgets.find((w) => w.id === id)!)}
                definitions={PROGRESS_WIDGET_LAYOUT}
                disabled={saving}
                change={(next) => board(next)}
                lock={lock}
                scroll={control}
                select={(id) =>
                  configure(draft.widgets.find((w) => w.id === id))
                }
                renderProgress={card}
                selected={selected}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: options }}
                disabled={blocked}
                onPress={() => toggle(!options)}
                style={s.option}
              >
                <Text style={s.button}>{t('home.density')}</Text>
                <Icon
                  name={options ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={c.primary}
                />
              </Pressable>
              {options ? (
                <>
                  <SegmentedControl<Layout['density']>
                    disabled={blocked}
                    options={[
                      { value: 'regular', label: t('home.densityRegular') },
                      { value: 'compact', label: t('home.densityCompact') },
                    ]}
                    value={draft.density}
                    onChange={(density) => board({ ...draft, density })}
                  />
                  <AppButton
                    secondary
                    disabled={blocked}
                    title={t('home.restoreOrder')}
                    onPress={() => board(reset())}
                  />
                </>
              ) : null}
            </ScrollView>
          </View>
          {overlay ? (
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={StyleSheet.absoluteFill}
              accessibilityViewIsModal
              onAccessibilityEscape={back}
            >
              <Pressable
                accessible={false}
                onPress={back}
                style={StyleSheet.absoluteFill}
              />
              <View
                style={[
                  s.sheet,
                  {
                    paddingHorizontal: popupInset(width),
                    marginTop: settings
                      ? Math.min(58, height * 0.07)
                      : Math.min(234, height * 0.255),
                  },
                ]}
              >
                <View style={s.handle} />
                {gallery ? (
                  <View
                    style={{ flex: 1, display: settings ? 'none' : 'flex' }}
                  >
                    <RawWidgetGallery
                      items={draft.widgets}
                      label={label}
                      choose={add}
                      restore={(item) =>
                        apply(
                          { ...item, visible: true },
                          draft.widgets.indexOf(item),
                        )
                      }
                      close={back}
                    />
                  </View>
                ) : null}
                {settings ? (
                  <RawWidgetSettings
                    original={settings}
                    tiles={cards}
                    data={data}
                    gap={gap}
                    isNew={index < 0}
                    position={index}
                    count={draft.widgets.length}
                    back={back}
                    apply={apply}
                    remove={(hide) => remove(settings, hide)}
                    duplicate={duplicate}
                  />
                ) : null}
              </View>
            </KeyboardAvoidingView>
          ) : null}
        </View>
      </SafeAreaView>
    </ScreenModal>
  );
}
const styles = createThemedStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.background },
  container: { flex: 1, width: '100%', maxWidth: 600, alignSelf: 'center' },
  toolbar: {
    flexDirection: 'row',
    minHeight: 60,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
  },
  left: { flex: 1, alignItems: 'flex-start' },
  plus: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  cancel: { minHeight: 44, justifyContent: 'center', flexShrink: 1 },
  right: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  button: { ...typography.headline, color: c.textPrimary },
  error: { ...typography.body, color: c.danger, paddingHorizontal: spacing.md },
  body: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  title: {
    fontSize: 42,
    lineHeight: 57,
    fontWeight: '700',
    color: c.textPrimary,
  },
  brand: {
    gap: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    minHeight: 60,
  },
  tabs: {
    flexDirection: 'row',
    padding: 3,
    backgroundColor: c.surface,
    borderRadius: radius.md,
  },
  tab: {
    ...typography.headline,
    textAlign: 'center',
    flex: 1,
    paddingVertical: spacing.xs,
    color: c.textSecondary,
  },
  current: {
    borderRadius: radius.sm,
    backgroundColor: c.separator,
    color: c.textPrimary,
    overflow: 'hidden',
  },
  periods: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xxs,
    borderBottomWidth: 1,
    borderColor: c.separator,
    paddingBottom: spacing.sm,
  },
  chip: {
    flexGrow: 1,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  option: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheet: {
    flex: 1,
    borderTopStartRadius: radius.xxl,
    borderTopEndRadius: radius.xxl,
    borderColor: c.separator,
    borderWidth: 1,
    backgroundColor: c.surface,
    paddingBottom: spacing.md,
  },
  handle: {
    width: 42,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: c.textSecondary,
    opacity: 0.6,
    alignSelf: 'center',
    marginVertical: spacing.sm,
  },
}));
