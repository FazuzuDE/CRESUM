import { LiquidSwitch } from '@/components/LiquidFeedback';
import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import { SegmentedControl } from './SegmentedControl';
import { ScreenModal } from './ScreenModal';
import { useState } from 'react';
import { RawHomeMenu } from './RawHomeMenu';
import { RawHomeTile, type RawHomePreview } from './RawHomeTile';
import { useProgramScroll } from './useProgramScroll';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppScrollView } from './AppScrollView';
import { AppButton } from './AppButton';
import { GlassCard } from './GlassCard';
import {
  defaultHomeLayout,
  type HomeLayout,
  type HomeWidgetId,
} from '@/lib/home-layout';
import { radius, spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';

import { HOME_WIDGET_LAYOUT } from '@/lib/home-dashboard';
import {
  dimensions,
  moveWidget,
  type WidgetLayout,
  type Definition,
  metricSizes,
  type Widget,
} from '@/lib/widget-layout';
import { MetricCatalog, MetricOptions } from './MetricCatalog';
import { MetricWidget, metricTitle, type MetricData } from './MetricWidget';
import { type MetricId, type Metric, isMetric } from '@/lib/widget-metrics';
import { gridFrames } from '@/lib/widget-grid';
import { WidgetPreview } from './WidgetPreview';
type Props<Id extends string> = {
  rawHome?: RawHomePreview;
  initial: WidgetLayout<Id>;
  data: MetricData;
  startAdding?: boolean;
  focusMetric?: Id | MetricId;
  saving: boolean;
  error: boolean;
  onSave: (layout: WidgetLayout<Id>) => void;
  onClose: () => void;
};
export function HomeLayoutEditor(
  props: Props<HomeWidgetId> & {
    reset?: () => HomeLayout;
  },
) {
  const { t } = useLocalization();
  return (
    <WidgetEditor
      {...props}
      definitions={HOME_WIDGET_LAYOUT}
      reset={props.reset ?? defaultHomeLayout}
      labelFor={(id) => t(`home.widget.${id}`)}
      home
    />
  );
}
export function WidgetEditor<Id extends string>({
  definitions,
  reset,
  labelFor: baseLabel,
  data,
  focusMetric,
  startAdding = false,
  home = false,
  rawHome,
  initial,
  saving,
  error,
  onSave,
  onClose,
}: Props<Id> & {
  definitions: readonly Definition<Id>[];
  reset: () => WidgetLayout<Id>;
  labelFor: (id: Id) => string;
  home?: boolean;
}) {
  const scroll = useProgramScroll();
  const screen = useWindowDimensions();
  const [locked, setLocked] = useState(false);
  const colors = useAppColors();
  const s = useStyles();
  const { t, locale } = useLocalization();
  const [draft, setDraft] = useState(initial);
  const [catalog, setCatalog] = useState(startAdding);
  const [selected, select] = useState<Id | MetricId | undefined>(focusMetric);
  const current = draft.widgets.find((w) => w.id === selected);
  const labelFor = (id: Id | MetricId) => {
    if (!isMetric(id)) return baseLabel(id);
    const metric = draft.widgets.find((w) => w.id === id)?.metric;
    return metric ? metricTitle(t, locale, metric) : t('home.addWidgets');
  };
  function add(
    metric: Metric,
    size: Widget<string>['size'] = 'icon',
    showBoard = false,
  ) {
    let n = 1;
    while (draft.widgets.some((w) => w.id === 'metric-' + n)) n++;
    const id: MetricId = `metric-${n}`;
    setDraft({
      ...draft,
      widgets: [...draft.widgets, { id, metric, size, visible: true }],
    });
    setCatalog(false);
    if (showBoard) back();
    else select(id);
  }
  function update(
    changes: Pick<Partial<Widget<MetricId>>, 'size' | 'metric' | 'visible'>,
  ) {
    setDraft({
      ...draft,
      widgets: draft.widgets.map((w) =>
        w.id === selected ? { ...w, ...changes } : w,
      ),
    });
  }
  function move(index: number, delta: number) {
    setDraft(moveWidget(draft, index, index + delta));
  }
  const [options, setOptions] = useState(false);
  const close = () => {
    if (!saving) onClose();
  };
  const [width, measure] = useState(320);
  const detail = current?.metric;
  const sizes = current
    ? detail
      ? metricSizes
      : definitions.find((def) => def.id === current.id)!.supportedSizes
    : [];
  const frame = current
    ? gridFrames(
        [{ size: current.size, visible: true }],
        width,
        draft.density === 'compact' ? spacing.xs : spacing.sm,
      ).frames[0]
    : undefined;
  const [quick, setQuick] = useState(!!focusMetric);
  const back = () => {
    setQuick(false);
    setCatalog(false);
    select(undefined);
  };
  function resize(value: NonNullable<Widget<string>['size']>) {
    if (!quick) return update({ size: value });
    const next = {
      ...draft,
      widgets: draft.widgets.map((w) =>
        w.id === selected ? { ...w, size: value } : w,
      ),
    };
    setDraft(next);
    onSave(next);
  }
  function remove() {
    if (detail)
      setDraft({
        ...draft,
        widgets: draft.widgets.filter((w) => w.id !== selected),
      });
    else update({ visible: false });
    back();
  }
  const sizeMenu =
    current && sizes.length > 1 ? (
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: spacing.xxs,
        }}
      >
        {sizes.map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            disabled={saving}
            accessibilityState={{
              selected: (current.size ?? 'medium') === value,
            }}
            accessibilityLabel={
              labelFor(current.id) + ' · ' + dimensions[value]
            }
            onPress={() => resize(value)}
            style={{
              padding: spacing.xs,
              minHeight: 44,
              minWidth: 44,
              backgroundColor:
                (current.size ?? 'medium') === value
                  ? colors.primaryTint
                  : colors.surface,
              borderRadius: radius.sm,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text style={{ color: colors.accentText }}>
              {dimensions[value]}
            </Text>
          </Pressable>
        ))}
      </View>
    ) : null;
  const hiddenWidgets = draft.widgets.some((w) => !w.visible) ? (
    <View style={s.card}>
      {draft.widgets.map((w) =>
        w.visible ? null : (
          <AppButton
            key={w.id}
            disabled={saving}
            secondary
            title={labelFor(w.id)}
            icon="add-outline"
            onPress={() => {
              setDraft({
                ...draft,
                widgets: draft.widgets.map((x) =>
                  x.id === w.id ? { ...x, visible: true } : x,
                ),
              });
              setCatalog(false);
            }}
          />
        ),
      )}
    </View>
  ) : undefined;
  const plus = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('home.addWidgets')}
      disabled={saving || locked}
      style={[
        s.move,
        rawHome && {
          borderRadius: radius.pill,
          borderWidth: 1,
          borderColor: colors.separator,
          backgroundColor: colors.surface,
        },
      ]}
      onPress={() => {
        back();
        setCatalog(true);
      }}
    >
      <Ionicons
        name="add"
        size={26}
        color={rawHome ? colors.textPrimary : colors.primary}
      />
    </Pressable>
  );
  if (quick && current && rawHome) {
    const bounds = rawHome.anchor;
    const previewFrame = gridFrames(
      [{ size: current.size, visible: true }],
      Math.min(screen.width - spacing.md * 2, 568),
      draft.density === 'compact' ? spacing.xs : spacing.sm,
    ).frames[0]!;
    if (bounds && bounds.width > 0 && bounds.width <= screen.width) {
      previewFrame.width = bounds.width;
      previewFrame.height = bounds.height;
    }
    return (
      <ScreenModal
        key="quick"
        visible
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <RawHomeMenu
          anchor={bounds}
          frame={previewFrame}
          preview={
            <RawHomeTile
              menu
              home={rawHome}
              item={current}
              frame={previewFrame}
              data={data}
            />
          }
          label={labelFor(current.id)}
          size={current.size ?? 'medium'}
          sizes={sizes}
          disabled={saving}
          error={error}
          close={close}
          resize={resize}
          configure={() => setQuick(false)}
          duplicate={
            detail
              ? () => add(detail, current.size ?? 'medium', true)
              : undefined
          }
          edit={back}
          remove={current.id === 'primary' ? undefined : remove}
        />
      </ScreenModal>
    );
  }
  if (quick && current)
    return (
      <ScreenModal
        visible
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <SafeAreaView
          style={{
            flex: 1,
            justifyContent: 'center',
            padding: spacing.md,
            backgroundColor: 'rgba(0,0,0,0.42)',
          }}
        >
          <Pressable
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
            }}
            onPress={close}
            accessible={false}
          />
          <View
            style={{
              maxHeight: '95%',
              maxWidth: 420,
              width: '100%',
              alignSelf: 'center',
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              overflow: 'hidden',
            }}
          >
            <ScrollView
              style={{ flexGrow: 0 }}
              contentContainerStyle={s.content}
            >
              <Text style={s.label}>{labelFor(current.id)}</Text>
              {sizeMenu}
              {home ? (
                <View style={s.controls}>
                  {plus}
                  <Text style={s.copy}>{t('home.addWidgets')}</Text>
                </View>
              ) : null}
              {error ? (
                <Text accessibilityRole="alert" style={s.copy}>
                  {t('home.saveError')}
                </Text>
              ) : null}
              <AppButton
                secondary
                disabled={saving}
                title={t(home ? 'home.customize' : 'home.customizeProgress')}
                onPress={back}
              />
              {detail ? (
                <AppButton
                  secondary
                  disabled={saving}
                  title={t('stats.metricGroup')}
                  onPress={() => setQuick(false)}
                />
              ) : null}
              {current.id !== 'primary' ? (
                <AppButton
                  secondary
                  disabled={saving}
                  title={
                    detail
                      ? t('templates.delete')
                      : home
                        ? t('home.hidden') + ' · ' + labelFor(current.id)
                        : t('home.hidden')
                  }
                  destructive={!!detail}
                  onPress={remove}
                />
              ) : null}
              <AppButton
                secondary
                presentation="text"
                disabled={saving}
                title={t('home.cancel')}
                onPress={close}
              />
            </ScrollView>
          </View>
        </SafeAreaView>
      </ScreenModal>
    );
  return (
    <ScreenModal
      visible
      animationType="slide"
      presentationStyle={rawHome ? 'fullScreen' : 'pageSheet'}
      onRequestClose={catalog || current ? back : close}
    >
      <SafeAreaView
        edges={rawHome ? undefined : ['left', 'right', 'bottom']}
        style={s.screen}
      >
        {catalog ? (
          <View style={[s.content, { flex: 1 }]}>
            <MetricCatalog
              back={back}
              add={add}
              hidden={home ? hiddenWidgets : undefined}
            />
          </View>
        ) : home && !current ? (
          <>
            <View
              style={[
                s.controls,
                s.toolbar,
                rawHome && { gap: 0, flexWrap: 'nowrap' },
              ]}
            >
              {rawHome ? (
                <View style={{ flex: 1, alignItems: 'flex-start' }}>
                  {plus}
                </View>
              ) : (
                plus
              )}
              <View style={rawHome ? { flexShrink: 1 } : undefined}>
                <AppButton
                  secondary
                  presentation="text"
                  title={t('home.cancel')}
                  neutralText={!!rawHome}
                  disabled={saving || locked}
                  onPress={close}
                  swipeBack
                />
              </View>
              <View
                style={
                  rawHome ? { flex: 1, alignItems: 'flex-end' } : undefined
                }
              >
                <AppButton
                  presentation="text"
                  title={saving ? t('home.saving') : t('home.done')}
                  disabled={saving || locked}
                  onPress={() => onSave(draft)}
                />
              </View>
            </View>
            {error ? (
              <Text accessibilityRole="alert" style={s.error}>
                {t('home.editorError')}
              </Text>
            ) : null}
            <AppScrollView
              {...(rawHome
                ? {
                    focusMode: true,
                    ref: scroll.attachRef,
                    onScroll: scroll.onScroll,
                    onLayout: scroll.onLayout,
                    onContentSizeChange: scroll.onContentSizeChange,
                    scrollEventThrottle: 16,
                  }
                : {})}
              scrollEnabled={!locked}
              contentContainerStyle={s.content}
            >
              <WidgetPreview
                rawHome={rawHome}
                scroll={rawHome ? scroll.control : undefined}
                data={data}
                select={select}
                layout={draft}
                label={labelFor}
                definitions={definitions}
                disabled={saving}
                change={setDraft}
                lock={setLocked}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('home.density')}
                accessibilityState={{ expanded: options }}
                style={s.option}
                onPress={() => setOptions(!options)}
              >
                <Text style={s.copy}>{t('home.density')}</Text>
                <Ionicons
                  name={options ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={colors.primary}
                />
              </Pressable>
              {options ? (
                <>
                  <SegmentedControl<HomeLayout['density']>
                    accessibilityLabel={t('home.density')}
                    options={[
                      { value: 'regular', label: t('home.densityRegular') },
                      { value: 'compact', label: t('home.densityCompact') },
                    ]}
                    value={draft.density}
                    disabled={saving}
                    onChange={(density) => setDraft({ ...draft, density })}
                  />
                  <AppButton
                    title={t('home.restoreOrder')}
                    secondary
                    disabled={saving}
                    onPress={() => setDraft(reset())}
                  />
                  <Text style={s.copy}>{t('home.storage')}</Text>
                </>
              ) : null}
            </AppScrollView>
          </>
        ) : (
          <AppScrollView
            key={selected ?? 'board'}
            scrollEnabled={!locked}
            branded
            contentContainerStyle={s.content}
          >
            {current ? (
              <>
                <AppButton
                  title={t(home ? 'home.customize' : 'home.customizeProgress')}
                  secondary
                  swipeBack
                  onPress={back}
                />
                <Text style={s.label}>{labelFor(current.id)}</Text>
                {sizeMenu}
                {home ? (
                  <>
                    <View style={s.controls}>
                      {([-1, 1] as const).map((delta) => {
                        const index = draft.widgets.indexOf(current);
                        const disabled =
                          saving ||
                          index + delta < 0 ||
                          index + delta >= draft.widgets.length;
                        return (
                          <Pressable
                            key={delta}
                            accessibilityRole="button"
                            accessibilityState={{ disabled }}
                            disabled={disabled}
                            accessibilityLabel={t(
                              delta === -1 ? 'home.moveUp' : 'home.moveDown',
                              { label: labelFor(current.id) },
                            )}
                            style={[s.move, disabled && s.dim]}
                            onPress={() => move(index, delta)}
                          >
                            <Ionicons
                              name={delta === -1 ? 'arrow-up' : 'arrow-down'}
                              size={22}
                              color={colors.primary}
                            />
                          </Pressable>
                        );
                      })}
                    </View>
                    <Text style={s.copy}>{t('home.spaceBefore')}</Text>
                    <SegmentedControl
                      disabled={saving}
                      accessibilityLabel={t('home.spaceBefore')}
                      value={String(current.spaceBefore ?? 0)}
                      options={[0, 1, 2, 4].map((v) => ({
                        label: v ? v + '×1' : '0',
                        value: String(v),
                      }))}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          widgets: draft.widgets.map((w) =>
                            w.id === current.id
                              ? {
                                  ...w,
                                  slots: undefined,
                                  spaceBefore:
                                    (Number(v) as 1 | 2 | 4) || undefined,
                                }
                              : w,
                          ),
                        })
                      }
                    />
                  </>
                ) : null}
                {detail && frame ? (
                  <>
                    <View
                      onLayout={(e) => measure(e.nativeEvent.layout.width)}
                      style={{ alignItems: 'center' }}
                    >
                      <MetricWidget
                        data={data}
                        rawHome={!!rawHome}
                        spec={detail}
                        size={current.size}
                        frame={frame}
                      />
                    </View>
                    <MetricOptions
                      disabled={saving}
                      spec={detail}
                      change={(metric) => update({ metric })}
                    />
                  </>
                ) : null}
                {current.id !== 'primary' ? (
                  <AppButton
                    secondary
                    disabled={saving}
                    title={t('home.hidden')}
                    onPress={() => {
                      update({ visible: false });
                      back();
                    }}
                  />
                ) : null}
                {detail ? (
                  <>
                    <AppButton
                      secondary
                      disabled={saving}
                      title={t('templates.duplicate')}
                      onPress={() => add(detail, current.size ?? 'medium')}
                    />
                    <AppButton
                      secondary
                      disabled={saving}
                      destructive
                      title={t('templates.delete')}
                      onPress={() => {
                        setDraft({
                          ...draft,
                          widgets: draft.widgets.filter(
                            (w) => w.id !== selected,
                          ),
                        });
                        back();
                      }}
                    />
                  </>
                ) : null}
              </>
            ) : (
              <>
                <AppButton
                  title={t('home.cancel')}
                  swipeBack
                  secondary
                  disabled={saving}
                  onPress={close}
                />
                <Text accessibilityRole="header" style={s.title}>
                  {t(home ? 'home.customize' : 'home.customizeProgress')}
                </Text>
                <AppButton
                  disabled={saving}
                  title={t('home.addWidgets')}
                  icon="add-outline"
                  onPress={() => setCatalog(true)}
                />
                <WidgetPreview
                  data={data}
                  select={select}
                  layout={draft}
                  label={labelFor}
                  definitions={definitions}
                  disabled={saving}
                  change={setDraft}
                  lock={setLocked}
                />
                {hiddenWidgets}
                <GlassCard style={s.card}>
                  <Text style={s.label}>{t('home.density')}</Text>
                  <SegmentedControl<HomeLayout['density']>
                    accessibilityLabel={t('home.density')}
                    options={[
                      { value: 'regular', label: t('home.densityRegular') },
                      { value: 'compact', label: t('home.densityCompact') },
                    ]}
                    value={draft.density}
                    disabled={saving}
                    onChange={(density) =>
                      setDraft((current) => ({ ...current, density }))
                    }
                  />
                </GlassCard>
                <View
                  style={{
                    gap: draft.density === 'compact' ? spacing.sm : spacing.md,
                  }}
                >
                  {draft.widgets.map((widget, index) => {
                    const label = labelFor(widget.id);
                    const sizes = widget.metric
                      ? metricSizes
                      : definitions.find((def) => def.id === widget.id)!
                          .supportedSizes;
                    return (
                      <GlassCard key={widget.id} style={s.card}>
                        <Text style={s.label}>{label}</Text>
                        {widget.metric ? (
                          <AppButton
                            secondary
                            disabled={saving}
                            title={t('stats.metricGroup')}
                            onPress={() => {
                              if (isMetric(widget.id)) select(widget.id);
                            }}
                          />
                        ) : null}
                        <View style={s.controls}>
                          {([-1, 1] as const).map((delta) => {
                            const disabled =
                              saving ||
                              index + delta < 0 ||
                              index + delta >= draft.widgets.length;
                            return (
                              <Pressable
                                key={delta}
                                accessibilityRole="button"
                                accessibilityLabel={t(
                                  delta === -1
                                    ? 'home.moveUp'
                                    : 'home.moveDown',
                                  { label },
                                )}
                                accessibilityState={{ disabled }}
                                disabled={disabled}
                                onPress={() => move(index, delta)}
                                style={({ pressed }) => [
                                  s.move,
                                  (disabled || pressed) && s.dim,
                                ]}
                              >
                                <Ionicons
                                  name={
                                    delta === -1 ? 'arrow-up' : 'arrow-down'
                                  }
                                  size={22}
                                  color={colors.primary}
                                />
                              </Pressable>
                            );
                          })}
                          {widget.id === 'primary' ? (
                            <Text style={s.copy}>{t('home.always')}</Text>
                          ) : (
                            <>
                              <Text style={s.copy}>
                                {widget.visible
                                  ? t('home.shown')
                                  : t('home.hidden')}
                              </Text>
                              <LiquidSwitch
                                accessibilityLabel={t('home.show', { label })}
                                disabled={saving}
                                value={widget.visible}
                                onValueChange={(visible) =>
                                  setDraft({
                                    ...draft,
                                    widgets: draft.widgets.map((item) =>
                                      item.id === widget.id
                                        ? { ...item, visible }
                                        : item,
                                    ),
                                  })
                                }
                                trackColor={{ true: colors.primary }}
                              />
                            </>
                          )}
                        </View>
                        {widget.visible ? (
                          <>
                            {sizes.length > 1 ? (
                              <>
                                <Text style={s.copy}>
                                  {t('home.widgetSize')}
                                </Text>
                                <SegmentedControl
                                  accessibilityLabel={
                                    t('home.widgetSize') + ' · ' + label
                                  }
                                  disabled={saving}
                                  value={widget.size ?? 'medium'}
                                  options={sizes.map((size) => ({
                                    value: size,
                                    label: dimensions[size],
                                    accessibilityLabel:
                                      label + ' · ' + dimensions[size],
                                  }))}
                                  onChange={(size) =>
                                    setDraft({
                                      ...draft,
                                      widgets: draft.widgets.map((x) =>
                                        x.id === widget.id ? { ...x, size } : x,
                                      ),
                                    })
                                  }
                                />
                              </>
                            ) : null}
                            <Text style={s.copy}>{t('home.spaceBefore')}</Text>
                            <SegmentedControl
                              disabled={saving}
                              accessibilityLabel={
                                t('home.spaceBefore') + ' · ' + label
                              }
                              value={String(widget.spaceBefore ?? 0)}
                              options={[0, 1, 2, 4].map((v) => ({
                                label: v ? v + '×1' : '0',
                                value: String(v),
                                accessibilityLabel:
                                  label +
                                  ' · ' +
                                  t('home.spaceBefore') +
                                  ' ' +
                                  v,
                              }))}
                              onChange={(v) =>
                                setDraft({
                                  ...draft,
                                  widgets: draft.widgets.map((x) =>
                                    x.id === widget.id
                                      ? {
                                          ...x,
                                          slots: undefined,
                                          spaceBefore:
                                            (Number(v) as 1 | 2 | 4) ||
                                            undefined,
                                        }
                                      : x,
                                  ),
                                })
                              }
                            />
                          </>
                        ) : null}
                      </GlassCard>
                    );
                  })}
                </View>
                <AppButton
                  title={t('home.restoreOrder')}
                  secondary
                  disabled={saving}
                  onPress={() => setDraft(reset())}
                />
              </>
            )}
          </AppScrollView>
        )}
        {!catalog && (!home || current) ? (
          <View style={s.content}>
            {error ? (
              <Text accessibilityRole="alert" style={s.error}>
                {t(home ? 'home.editorError' : 'home.layoutWriteError')}
              </Text>
            ) : null}
            <AppButton
              title={saving ? t('home.saving') : t('home.saveLayout')}
              disabled={saving}
              onPress={() => onSave(draft)}
            />
          </View>
        ) : null}
      </SafeAreaView>
    </ScreenModal>
  );
}
const useStyles = createThemedStyles((colors) => ({
  toolbar: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    justifyContent: 'space-between',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: spacing.md,
    gap: spacing.md,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  title: { ...typography.title1, color: colors.textPrimary },
  copy: {
    ...typography.subheadline,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  label: { ...typography.headline, color: colors.textPrimary },
  card: { gap: spacing.sm },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  move: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSubtle,
  },
  dim: { opacity: 0.6 },
  error: { ...typography.body, color: colors.danger },
}));
