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
import { Pressable, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppScrollView } from './AppScrollView';
import { AppButton } from './AppButton';
import { GlassCard } from './GlassCard';
import { defaultHomeLayout, type HomeLayout } from '@/lib/home-layout';
import { radius, spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';

import { HOME_WIDGET_LAYOUT } from '@/lib/home-dashboard';
import {
  dimensions,
  moveWidget,
  type WidgetLayout,
  type Definition,
} from '@/lib/widget-layout';
import { WidgetPreview } from './WidgetPreview';
type Props<Id extends string> = {
  initial: WidgetLayout<Id>;
  saving: boolean;
  error: boolean;
  onSave: (layout: WidgetLayout<Id>) => void;
  onClose: () => void;
};
export function HomeLayoutEditor(
  props: Props<HomeLayout['widgets'][number]['id']> & {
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
  labelFor,
  home = false,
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
  const [locked, setLocked] = useState(false);
  const colors = useAppColors();
  const s = useStyles();
  const { t } = useLocalization();
  const [draft, setDraft] = useState(initial);
  function move(index: number, delta: number) {
    setDraft(moveWidget(draft, index, index + delta));
  }
  const close = () => {
    if (!saving) onClose();
  };
  return (
    <ScreenModal
      visible
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={close}
    >
      <SafeAreaView edges={['left', 'right', 'bottom']} style={s.screen}>
        <AppScrollView
          scrollEnabled={!locked}
          branded
          contentContainerStyle={s.content}
        >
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
          {home ? <Text style={s.copy}>{t('home.editorIntro')}</Text> : null}
          <WidgetPreview
            layout={draft}
            label={labelFor}
            definitions={definitions}
            disabled={saving}
            change={setDraft}
            lock={setLocked}
          />
          {draft.widgets.some((w) => !w.visible) ? (
            <GlassCard style={s.card}>
              <Text style={s.label}>{t('home.addWidgets')}</Text>
              {draft.widgets.map((w) =>
                w.visible ? null : (
                  <AppButton
                    key={w.id}
                    disabled={saving}
                    secondary
                    title={labelFor(w.id)}
                    icon="add-outline"
                    onPress={() =>
                      setDraft({
                        ...draft,
                        widgets: draft.widgets.map((x) =>
                          x.id === w.id ? { ...x, visible: true } : x,
                        ),
                      })
                    }
                  />
                ),
              )}
            </GlassCard>
          ) : null}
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
              const sizes = definitions.find(
                (def) => def.id === widget.id,
              )!.supportedSizes;
              return (
                <GlassCard key={widget.id} style={s.card}>
                  <Text style={s.label}>{label}</Text>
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
                            delta === -1 ? 'home.moveUp' : 'home.moveDown',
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
                            name={delta === -1 ? 'arrow-up' : 'arrow-down'}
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
                          {widget.visible ? t('home.shown') : t('home.hidden')}
                        </Text>
                        <Switch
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
                          <Text style={s.copy}>{t('home.widgetSize')}</Text>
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
                            label + ' · ' + t('home.spaceBefore') + ' ' + v,
                        }))}
                        onChange={(v) =>
                          setDraft({
                            ...draft,
                            widgets: draft.widgets.map((x) =>
                              x.id === widget.id
                                ? {
                                    ...x,
                                    spaceBefore:
                                      (Number(v) as 1 | 2 | 4) || undefined,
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
          {home ? <Text style={s.copy}>{t('home.storage')}</Text> : null}
          <AppButton
            title={t('home.restoreOrder')}
            secondary
            disabled={saving}
            onPress={() => setDraft(reset())}
          />
        </AppScrollView>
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
      </SafeAreaView>
    </ScreenModal>
  );
}
const useStyles = createThemedStyles((colors) => ({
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
