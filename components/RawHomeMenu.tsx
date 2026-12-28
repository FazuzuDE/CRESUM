import { Edge, LiquidPressable } from './LiquidFeedback';
import { useLiquidPolicy } from './LiquidPolicy';
import { SlideConfirm } from './SlideConfirm';
import { useState, type ComponentProps, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutRectangle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useAppColors, createThemedStyles } from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';
import { radius, spacing, typography } from '@/lib/theme';
import { dimensions, type WidgetSize } from '@/lib/widget-layout';
import { spans, type Frame } from '@/lib/widget-grid';

export function RawHomeMenu({
  anchor,
  frame,
  preview,
  label,
  size,
  sizes,
  disabled,
  error,
  close,
  resize,
  configure,
  duplicate,
  edit,
  remove,
}: {
  anchor?: LayoutRectangle;
  frame: Frame;
  preview: ReactNode;
  label: string;
  size: WidgetSize;
  sizes: readonly WidgetSize[];
  disabled: boolean;
  error: boolean;
  close: () => void;
  resize: (size: WidgetSize) => void;
  configure: () => void;
  duplicate?: () => void;
  edit: () => void;
  remove?: () => void;
}) {
  const { t } = useLocalization();
  const { solid } = useLiquidPolicy();
  const c = useAppColors(),
    s = styles();
  const { width, height } = useWindowDimensions();
  const [viewport, measure] = useState({ width, height });
  const [menuHeight, setMenuHeight] = useState(248);
  const x = Math.max(
    0,
    Math.min(
      anchor?.x ?? (viewport.width - frame.width) / 2,
      viewport.width - frame.width,
    ),
  );
  const available = viewport.height - menuHeight - frame.height - spacing.xxl;
  const top = Math.max(0, Math.min(anchor?.y ?? available / 2, available));
  const options: WidgetSize[] = ['icon', 'small', 'medium'];
  if (!options.includes(size)) options[2] = size;
  function action(
    title: string,
    icon: ComponentProps<typeof Icon>['name'],
    press: () => void,
    destructive = false,
  ) {
    if (destructive && duplicate)
      return (
        <SlideConfirm title={title} disabled={disabled} onConfirm={press} />
      );
    const color = destructive ? c.danger : c.textPrimary;
    return (
      <LiquidPressable
        corner={0}
        accessibilityRole="button"
        disabled={disabled}
        onPress={press}
        style={({ pressed }) => [s.action, pressed && s.pressed]}
      >
        <Text style={{ ...typography.body, color, flexShrink: 1 }}>
          {title}
        </Text>
        <Icon name={icon} size={22} color={color} />
      </LiquidPressable>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1 }} onAccessibilityEscape={close}>
      {solid ? (
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: c.background }]}
        />
      ) : (
        <BlurView intensity={22} tint="dark" style={StyleSheet.absoluteFill} />
      )}
      <Pressable
        accessibilityLabel={t('home.cancel')}
        accessibilityRole="button"
        onPress={close}
        style={[StyleSheet.absoluteFill, s.shade]}
      />
      <ScrollView
        pointerEvents="box-none"
        contentInsetAdjustmentBehavior="never"
        onLayout={(e) => measure(e.nativeEvent.layout)}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: top,
          paddingBottom: spacing.sm,
          gap: spacing.xs,
        }}
      >
        <Pressable
          accessible={false}
          onPress={close}
          style={StyleSheet.absoluteFill}
        />
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            s.focus,
            { left: x, width: frame.width, height: frame.height },
          ]}
        >
          {preview}
          <View style={[StyleSheet.absoluteFill, s.outline]} />
        </View>
        <View
          testID="raw-home-menu"
          style={s.menu}
          onLayout={(e) => setMenuHeight(e.nativeEvent.layout.height)}
        >
          <Edge radius={radius.lg} enter />
          {sizes.length > 1 ? (
            <View style={s.choices}>
              {options
                .filter((v) => sizes.includes(v))
                .map((v) => {
                  const selected = v === size;
                  const color = selected ? c.background : c.textPrimary;
                  const [cols, rows] = spans[v];
                  const unit = rows === 1 ? 17 : rows === 4 ? 5 : 9;
                  return (
                    <LiquidPressable
                      corner={radius.sm}
                      key={v}
                      accessibilityRole="button"
                      disabled={disabled}
                      accessibilityLabel={label + ' · ' + dimensions[v]}
                      accessibilityState={{ selected }}
                      onPress={() => resize(v)}
                      style={({ pressed }) => [
                        s.size,
                        selected && { backgroundColor: c.primary },
                        pressed && s.pressed,
                      ]}
                    >
                      <View
                        style={{
                          flexDirection: 'row',
                          flexWrap: 'wrap',
                          width: cols * unit,
                        }}
                      >
                        {Array.from({ length: cols * rows }, (_, i) => (
                          <View
                            key={i}
                            style={{
                              width: unit,
                              height: unit,
                              borderColor: color,
                              borderWidth: 1,
                              borderRadius: 2,
                            }}
                          />
                        ))}
                      </View>
                      <Text
                        style={{
                          ...typography.subheadline,
                          color,
                          fontWeight: '600',
                        }}
                      >
                        {dimensions[v]}
                      </Text>
                    </LiquidPressable>
                  );
                })}
            </View>
          ) : null}
          {action(t('home.configureWidget'), 'options-outline', configure)}
          {duplicate
            ? action(t('home.duplicateWidget'), 'copy-outline', duplicate)
            : null}
          {action(t('home.editScreen'), 'grid-outline', edit)}
          {remove
            ? action(
                duplicate ? t('templates.delete') : t('home.hidden'),
                'trash-outline',
                remove,
                true,
              )
            : null}
          {error ? (
            <Text accessibilityRole="alert" style={{ color: c.danger }}>
              {t('home.saveError')}
            </Text>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = createThemedStyles((c) => ({
  shade: { backgroundColor: 'rgba(0,0,0,0.28)' },
  focus: {
    borderRadius: radius.lg,
    backgroundColor: c.background,
    shadowColor: c.primary,
    shadowRadius: 12,
    shadowOpacity: 0.36,
    shadowOffset: { width: 0, height: 0 },
  },
  outline: { borderWidth: 2, borderColor: c.primary, borderRadius: radius.lg },
  menu: {
    alignSelf: 'center',
    maxWidth: 324,
    width: '88%',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.lg,
    backgroundColor: c.surfaceSubtle,
    borderWidth: 1,
    borderColor: c.separator,
  },
  choices: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingBottom: spacing.xs,
    paddingTop: spacing.xxs,
  },
  size: {
    flex: 1,
    minHeight: 54,
    gap: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  action: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: c.separator,
  },
  pressed: { opacity: 0.6 },
}));
