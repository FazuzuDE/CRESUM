import type { MetricId } from '@/lib/widget-metrics';
import type { ProgressWidgetId } from '@/lib/widget-layout';
import { useState } from 'react';
import {
  ActivityIndicator,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { AppScrollView } from './AppScrollView';

import { metricTitle, type MetricData } from './MetricWidget';

import { WidgetBoard, type Tile } from './WidgetBoard';
import { RawProgressEditor } from './RawProgressEditor';
import type { ProgressPeriodId } from '@/lib/progress-periods';
import { WidgetEditor } from './HomeLayoutEditor';
import { useProgressLayout } from './useHomeLayout';
import { AppButton } from './AppButton';
import { useLocalization } from './LocalizationProvider';
import { LocalizedText as Text } from './LayoutDirection';
import { useAppColors, useAppTheme } from './AppThemeProvider';
import {
  PROGRESS_WIDGET_LAYOUT,
  defaultProgressLayout,
} from '@/lib/widget-layout';
type Props = {
  sections: (Tile & { id: string })[];
  contentContainerStyle?: StyleProp<ViewStyle>;
  editable?: boolean;
  period?: ProgressPeriodId;
  onPeriodChange?: (value: ProgressPeriodId) => void;
  data?: MetricData;
};
export function ProgressScrollView({
  sections,
  contentContainerStyle,
  editable,
  period,
  onPeriodChange,
  data,
}: Props) {
  if (editable)
    return (
      <ProgressDashboard
        period={period}
        onPeriodChange={onPeriodChange}
        data={data}
        sections={sections}
        contentContainerStyle={contentContainerStyle}
      />
    );
  return (
    <AppScrollView
      branded
      dockAware
      contentContainerStyle={contentContainerStyle}
    >
      {sections.map((section) => (
        <View key={section.id}>{section.content}</View>
      ))}
    </AppScrollView>
  );
}

function ProgressDashboard({
  period,
  onPeriodChange,
  sections,
  contentContainerStyle,
  data = { history: [], now: 0 },
}: Props) {
  const prefs = useProgressLayout();
  const raw = useAppTheme().palette === 'raw';
  const reset = () => {
    const base = defaultProgressLayout();
    if (raw)
      base.widgets.sort(
        (a, b) =>
          Number(b.id === 'performance') - Number(a.id === 'performance'),
      );
    return base;
  };
  const layout = raw && !prefs.customized ? reset() : prefs.layout;
  const [focusMetric, setFocusMetric] = useState<ProgressWidgetId | MetricId>();
  const [editing, setEditing] = useState(false);
  const { t, locale } = useLocalization(),
    colors = useAppColors();
  const [top, setTop] = useState(0),
    [offsets, setOffsets] = useState<Record<string, number>>({});
  const tiles: Record<string, Tile> = Object.fromEntries(
    sections.map((entry) => [entry.id, entry]),
  );
  const busy = prefs.loading || prefs.saving;
  const open = (id?: ProgressWidgetId | MetricId) => {
    setFocusMetric(id);
    prefs.clearSaveError();
    setEditing(true);
  };
  return (
    <AppScrollView
      branded
      dockAware
      contentContainerStyle={contentContainerStyle}
      sectionPositions={layout.widgets.flatMap(({ id, visible, metric }) =>
        visible && offsets[id] !== undefined
          ? [
              {
                id,
                label: metric
                  ? metricTitle(t, locale, metric)
                  : tiles[id].label,
                y: top + offsets[id],
              },
            ]
          : [],
      )}
    >
      <View>{sections.find((s) => s.id === 'overview')?.content}</View>
      <AppButton
        title={t('home.customizeProgress')}
        secondary
        presentation="text"
        disabled={busy || prefs.loadError}
        onPress={() => open()}
      />
      {prefs.loadError ? (
        <View>
          <Text
            accessibilityRole="alert"
            style={{ color: colors.textSecondary }}
          >
            {t(
              prefs.saveError
                ? 'home.layoutWriteError'
                : 'home.layoutReadError',
            )}
          </Text>
          <AppButton
            secondary
            disabled={busy}
            title={t('home.retry')}
            onPress={() => void prefs.load()}
          />
          <AppButton
            secondary
            disabled={busy}
            title={t('home.restoreOrder')}
            onPress={() => void prefs.save(reset())}
          />
        </View>
      ) : null}
      {prefs.loading && !prefs.loadError ? (
        <ActivityIndicator
          color={colors.primary}
          accessibilityLabel={t('common.loading')}
        />
      ) : (
        <WidgetBoard
          rawHome={raw && 'progress'}
          data={data}
          layout={layout}
          tiles={tiles}
          onEdit={open}
          disabled={busy || prefs.loadError || editing}
          onLayout={(e) => setTop(e.nativeEvent.layout.y)}
          onRowLayout={(id, y) =>
            setOffsets((old) => (old[id] === y ? old : { ...old, [id]: y }))
          }
        />
      )}
      {editing && raw ? (
        <RawProgressEditor
          data={data}
          tiles={tiles}
          period={period}
          onPeriodChange={onPeriodChange}
          initial={layout}
          focus={focusMetric}
          reset={reset}
          saving={prefs.saving}
          error={prefs.saveError}
          close={() => setEditing(false)}
          save={async (next) => {
            if (await prefs.save(next)) setEditing(false);
          }}
        />
      ) : editing ? (
        <WidgetEditor
          data={data}
          focusMetric={focusMetric}
          definitions={PROGRESS_WIDGET_LAYOUT}
          reset={reset}
          initial={layout}
          labelFor={(id) => tiles[id].label}
          saving={prefs.saving}
          error={prefs.saveError}
          onClose={() => setEditing(false)}
          onSave={async (next) => {
            if (await prefs.save(next)) setEditing(false);
          }}
        />
      ) : null}
    </AppScrollView>
  );
}
