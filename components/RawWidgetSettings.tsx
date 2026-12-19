import { useState } from 'react';
import { View, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import { radius, spacing, typography } from '@/lib/theme';
import {
  kindsFor,
  totals,
  windows,
  type MetricWindow,
  type MetricKind,
} from '@/lib/widget-metrics';
import { dimensions, type WidgetSize } from '@/lib/widget-layout';
import { spans, gridFrames } from '@/lib/widget-grid';
import {
  useAppColors,
  useAppTheme,
  createThemedStyles,
} from './AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { RawProgressCard, sizesFor, type Entry } from './RawProgressCard';
import { metricKind, windowTitle, type MetricData } from './MetricWidget';

import { SegmentedControl } from './SegmentedControl';
import { AppButton } from './AppButton';
import type { Tile } from './WidgetBoard';

const mainSizes: WidgetSize[] = ['icon', 'small', 'medium', 'large'];
const mainPeriods: MetricWindow[] = ['4W', '8W'];
export function RawWidgetSettings({
  original,
  tiles,
  data,
  isNew,
  back,
  apply,
  duplicate,
  remove,
  position,
  count,
  gap,
}: {
  original: Entry;
  tiles: Record<string, Tile>;
  data: MetricData;
  isNew: boolean;
  back: () => void;
  apply: (item: Entry, to: number) => void;
  duplicate: (item: Entry) => void;
  remove: (hide: boolean) => void;
  position: number;
  count: number;
  gap: number;
}) {
  const { t } = useLocalization(),
    c = useAppColors(),
    s = styles(),
    { customization } = useAppTheme();
  const [item, edit] = useState(original),
    [to, move] = useState(position);
  const size = item.size ?? 'medium',
    spec = item.metric;
  const [kindsOpen, showKinds] = useState(false),
    [extra, more] = useState(false);
  const [periodsOpen, showPeriods] = useState(
    !!spec && !mainPeriods.includes(spec.period),
  );
  const [sizesOpen, showSizes] = useState(!mainSizes.includes(size));
  const { width, height } = useWindowDimensions(),
    [measured, measure] = useState<number>();
  const bounds = gridFrames(
    [{ size, visible: true }],
    measured ?? Math.min(568, width - spacing.md * 2),
    gap,
  ).frames[0]!;
  const frame = {
    ...bounds,
    height:
      size === 'medium' && height >= 800
        ? Math.min(bounds.height * 1.22, 224)
        : bounds.height,
  };
  const supported: readonly WidgetSize[] = sizesFor(item);
  const kinds = spec?.exercise ? kindsFor(spec.exercise) : totals;
  const kindLabel = (kind: MetricKind) =>
    kind === 'weight'
      ? t('widget.workingWeight')
      : kind === 'volume'
        ? t('widget.volume')
        : metricKind(t, kind);
  const disclosure = (title: string, expanded: boolean, toggle: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      onPress={toggle}
      style={s.row}
    >
      <Text style={s.label}>{title}</Text>
      <Icon
        name={expanded ? 'chevron-up' : 'chevron-down'}
        size={18}
        color={c.textSecondary}
      />
    </Pressable>
  );
  return (
    <View style={{ flex: 1 }} testID="progress-widget-settings">
      <View style={s.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('library.back')}
          onPress={back}
          style={s.back}
        >
          <Icon name="chevron-back" size={27} color={c.textPrimary} />
        </Pressable>
        <Text accessibilityRole="header" style={s.heading}>
          {t('widget.settings')}
        </Text>
        <View style={s.back} />
      </View>
      <ScrollView
        contentContainerStyle={{ paddingBottom: spacing.sm }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={s.preview}
          onLayout={(e) => measure(e.nativeEvent.layout.width)}
        >
          <View
            style={{
              height: frame.height,
              width: frame.width,
              borderRadius: radius.lg,
              backgroundColor: c.background,
              borderColor: c.separator,
              borderWidth: 1,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
            pointerEvents="none"
          >
            <RawProgressCard
              item={item}
              data={data}
              frame={frame}
              tiles={tiles}
            />
          </View>
        </View>
        {spec ? (
          <View style={s.block}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                expanded: kindsOpen,
                disabled: kinds.length === 1,
              }}
              disabled={kinds.length === 1}
              onPress={() => showKinds(!kindsOpen)}
              style={s.row}
            >
              <Text style={s.label}>{t('widget.metric')}</Text>
              <Text style={s.value}>{kindLabel(spec.kind)}</Text>
              {kinds.length > 1 ? (
                <Icon
                  name={kindsOpen ? 'chevron-down' : 'chevron-forward'}
                  size={20}
                  color={c.textPrimary}
                />
              ) : null}
            </Pressable>
            {kindsOpen
              ? kinds.map((kind) => (
                  <Pressable
                    key={kind}
                    style={s.row}
                    accessibilityRole="button"
                    accessibilityState={{ selected: kind === spec.kind }}
                    onPress={() => {
                      edit({ ...item, metric: { ...spec, kind } });
                      showKinds(false);
                    }}
                  >
                    <Text style={s.value}>{kindLabel(kind)}</Text>
                    {kind === spec.kind ? (
                      <Icon name="checkmark" size={22} color={c.primary} />
                    ) : null}
                  </Pressable>
                ))
              : null}
          </View>
        ) : null}
        {spec ? (
          <View style={s.block}>
            {disclosure(t('widget.period'), periodsOpen, () =>
              showPeriods(!periodsOpen),
            )}
            <View style={s.track}>
              {(periodsOpen ? windows : mainPeriods).map((p) => (
                <Pressable
                  key={p}
                  accessibilityRole="button"
                  accessibilityState={{ selected: p === spec.period }}
                  style={[s.choice, p === spec.period && s.chosen]}
                  onPress={() =>
                    edit({ ...item, metric: { ...spec, period: p } })
                  }
                >
                  <Text style={s.period}>{windowTitle(t, p)}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
        <View style={s.block}>
          {disclosure(t('widget.size'), sizesOpen, () => showSizes(!sizesOpen))}
          <View style={s.sizes}>
            {[
              ...mainSizes,
              ...(sizesOpen ? (['strip', 'column'] as const) : []),
            ]
              .filter((v) => supported.includes(v))
              .map((v) => {
                const [x, y] = spans[v],
                  active = v === size,
                  color = active ? c.primary : c.textSecondary;
                const unit =
                  v === 'medium'
                    ? 21
                    : v === 'icon'
                      ? 24
                      : v === 'small'
                        ? 20
                        : 17;
                return (
                  <Pressable
                    key={v}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={dimensions[v]}
                    style={s.shape}
                    onPress={() => edit({ ...item, size: v })}
                  >
                    <View
                      style={{
                        width: unit * x,
                        maxWidth: '94%',
                        height: unit * y,
                        borderRadius: 6,
                        borderColor: color,
                        borderWidth: 2,
                      }}
                    />
                    <Text
                      style={{
                        ...typography.subheadline,
                        color,
                        fontWeight: '600',
                      }}
                    >
                      {dimensions[v]}
                    </Text>
                  </Pressable>
                );
              })}
          </View>
        </View>
        {!isNew ? (
          <>
            {disclosure(t('home.configureWidget'), extra, () => more(!extra))}
            {extra ? (
              <>
                <View style={s.row}>
                  {([-1, 1] as const).map((delta) => (
                    <Pressable
                      key={delta}
                      accessibilityRole="button"
                      disabled={to + delta < 0 || to + delta >= count}
                      style={s.back}
                      accessibilityLabel={t(
                        delta < 0 ? 'home.moveUp' : 'home.moveDown',
                        { label: tiles[item.id]?.label ?? t('widget.metric') },
                      )}
                      onPress={() => move(to + delta)}
                    >
                      <Icon
                        name={delta < 0 ? 'arrow-up' : 'arrow-down'}
                        size={23}
                        color={
                          to + delta < 0 || to + delta >= count
                            ? c.textSecondary
                            : c.primary
                        }
                      />
                    </Pressable>
                  ))}
                  <Text style={s.value}>
                    {to + 1} / {count}
                  </Text>
                </View>
                <Text style={s.value}>{t('home.spaceBefore')}</Text>
                <SegmentedControl
                  options={[0, 1, 2, 4].map((n) => ({
                    label: n ? n + '×1' : '0',
                    value: String(n),
                  }))}
                  value={String(item.slots ?? item.spaceBefore ?? 0)}
                  onChange={(v) =>
                    edit({
                      ...item,
                      slots: undefined,
                      spaceBefore: (Number(v) as 1 | 2 | 4) || undefined,
                    })
                  }
                />
                <AppButton
                  secondary
                  title={t('home.hidden')}
                  onPress={() => remove(true)}
                />
                {spec ? (
                  <>
                    <AppButton
                      secondary
                      title={t('home.duplicateWidget')}
                      onPress={() => duplicate(item)}
                    />
                    <AppButton
                      destructive
                      title={t('templates.delete')}
                      onPress={() => remove(false)}
                    />
                  </>
                ) : null}
              </>
            ) : null}
          </>
        ) : null}
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        onPress={() => apply(item, to)}
        style={({ pressed }) => [
          s.action,
          {
            backgroundColor: customization?.choices.buttons ?? c.primary,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <Text style={s.actionText}>
          {isNew ? t('widget.add') : t('home.done')}
        </Text>
        <Icon
          name={isNew ? 'add' : 'checkmark'}
          size={24}
          color={c.background}
        />
      </Pressable>
    </View>
  );
}
const styles = createThemedStyles((c) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    minHeight: 52,
  },
  back: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  heading: {
    ...typography.headline,
    color: c.textPrimary,
    flex: 1,
    textAlign: 'center',
  },
  preview: {
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  block: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: c.separator,
    gap: spacing.xxs,
  },
  label: {
    fontSize: 18,
    lineHeight: 30,
    fontWeight: '700',
    color: c.textPrimary,
    flex: 1,
  },
  value: { ...typography.body, color: c.textPrimary, flexShrink: 1 },
  track: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.sm,
    padding: 3,
  },
  choice: {
    minHeight: 42,
    flexGrow: 1,
    minWidth: 56,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chosen: { backgroundColor: c.separator, borderRadius: radius.sm },
  period: {
    ...typography.subheadline,
    color: c.textPrimary,
    fontWeight: '600',
  },
  sizes: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    paddingVertical: spacing.sm,
  },
  shape: {
    minWidth: 64,
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 60,
    justifyContent: 'flex-end',
  },
  action: {
    minHeight: 56,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  actionText: { ...typography.headline, color: c.background, flexShrink: 1 },
}));
