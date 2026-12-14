import { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { AppScrollView } from './AppScrollView';

import { WidgetBoard, type Tile } from './WidgetBoard';
import { WidgetEditor } from './HomeLayoutEditor';
import { useProgressLayout } from './useHomeLayout';
import { AppButton } from './AppButton';
import { useLocalization } from './LocalizationProvider';
import { LocalizedText as Text } from './LayoutDirection';
import { useAppColors } from './AppThemeProvider';
import {
  PROGRESS_WIDGET_LAYOUT,
  defaultProgressLayout,
} from '@/lib/widget-layout';
type Props = {
  sections: (Tile & { id: string })[];
  contentContainerStyle?: StyleProp<ViewStyle>;
  editable?: boolean;
};
export function ProgressScrollView({
  sections,
  contentContainerStyle,
  editable,
}: Props) {
  if (editable)
    return (
      <ProgressDashboard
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

function ProgressDashboard({ sections, contentContainerStyle }: Props) {
  const prefs = useProgressLayout();
  const [editing, setEditing] = useState(false);
  const { t } = useLocalization(),
    colors = useAppColors();
  const [top, setTop] = useState(0),
    [offsets, setOffsets] = useState<Record<string, number>>({});
  const tiles: Record<string, Tile> = Object.fromEntries(
    sections.map((entry) => [entry.id, entry]),
  );
  const busy = prefs.loading || prefs.saving;
  const open = () => {
    prefs.clearSaveError();
    setEditing(true);
  };
  return (
    <AppScrollView
      branded
      dockAware
      contentContainerStyle={contentContainerStyle}
      sectionPositions={prefs.layout.widgets.flatMap(({ id, visible }) =>
        visible && offsets[id] !== undefined
          ? [{ id, label: tiles[id].label, y: top + offsets[id] }]
          : [],
      )}
    >
      <View>{sections.find((s) => s.id === 'overview')?.content}</View>
      <AppButton
        title={t('home.customizeProgress')}
        secondary
        presentation="text"
        disabled={busy || prefs.loadError}
        onPress={open}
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
            onPress={() => void prefs.save(defaultProgressLayout())}
          />
        </View>
      ) : null}
      <WidgetBoard
        layout={prefs.layout}
        tiles={tiles}
        onEdit={open}
        disabled={busy || prefs.loadError || editing}
        onLayout={(e) => setTop(e.nativeEvent.layout.y)}
        onRowLayout={(id, y) =>
          setOffsets((old) => (old[id] === y ? old : { ...old, [id]: y }))
        }
      />
      {editing ? (
        <WidgetEditor
          definitions={PROGRESS_WIDGET_LAYOUT}
          reset={defaultProgressLayout}
          initial={prefs.layout}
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
