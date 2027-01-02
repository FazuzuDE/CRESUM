import { LiquidPressable } from '@/components/LiquidFeedback';
import { popupInset } from './popupLayout';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createThemedStyles,
  useAppColors,
  useAppTheme,
} from '@/components/AppThemeProvider';
import {
  LocalizedTextInput as TextInput,
  LocalizedText as Text,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import { useMemo, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  View,
  useWindowDimensions,
} from 'react-native';
import { catalogArtwork } from './equipmentArtwork';
import { EquipmentThumbnail, equipmentWordmark } from './EquipmentThumbnail';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import {
  exerciseEquipmentKey,
  equipmentGroup,
  equipmentGroups,
  type EquipmentGroup,
  type EquipmentItem,
  illustratedExerciseEquipment,
  exerciseEquipmentCatalog,
  parseExerciseEquipment,
} from '@/lib/exercise-equipment-catalog';
import { resolveAttachmentArtwork } from '@/lib/exercise-artwork';
import { catalogLabel } from '@/lib/i18n/catalog';
import { radius, spacing, typography } from '@/lib/theme';
import { AppScrollView } from './AppScrollView';
import { KettlebellCatalogArtwork } from './KettlebellCatalogArtwork';
import { ExerciseArtworkWordmark } from './ExerciseArtworkWordmark';
import { useLocalization } from './LocalizationProvider';

import { ScreenModal } from './ScreenModal';
import { searchEquipment } from '@/lib/i18n/search/engine';

import { ContentScrollView } from './ContentScrollView';

const equipmentGridColumns = 4;

function Artwork({ item, size }: { item: EquipmentItem; size: number }) {
  const colors = useAppColors();
  const { id } = item;
  const variant = 'artworkVariant' in item ? item.artworkVariant : undefined;
  const source =
    catalogArtwork[id] ??
    (variant ? resolveAttachmentArtwork(variant) : undefined);
  if (id === 'kettlebell' && !source)
    return <KettlebellCatalogArtwork size={size} />;
  if (!source)
    return (
      <Ionicons
        name={
          id === 'bodyweight'
            ? 'body-outline'
            : id === 'ab-wheel'
              ? 'disc-outline'
              : id === 'cable'
                ? 'git-network-outline'
                : 'barbell-outline'
        }
        color={colors.textSecondary}
        size={size * 0.6}
      />
    );
  if (equipmentWordmark(id))
    return <EquipmentThumbnail id={id} source={source} size={size} />;
  return (
    <View style={{ width: size, height: size, direction: 'ltr' }}>
      <Image
        accessible={false}
        source={source}
        resizeMode="contain"
        style={{ width: size, height: size }}
      />
      {id === 'hip-thrust-machine' ||
      id === 'parallel-dip-bars' ||
      id === 'lateral-raise-machine' ||
      id === 'preacher-curl-bench' ||
      id === 'pull-up-bar' ||
      id === 'elliptical-cross-trainer' ||
      id === 'treadmill-machine' ||
      id === 'rowing-machine' ||
      id === 'vertical-leg-press-machine' ||
      id === 'standing-leg-curl-machine' ||
      id === 'glute-ham-developer' ||
      id === 'abdominal-crunch-machine' ||
      id === 'rotary-torso-machine' ||
      id === 'selectorized-preacher-machine' ||
      id === 'ski-erg-machine' ||
      id === 'recumbent-bike-machine' ||
      id === 'seated-triceps-press-machine' ||
      id === 'seated-back-extension-machine' ||
      id === 'stair-climber' ? (
        <ExerciseArtworkWordmark imageKey={id} />
      ) : null}
    </View>
  );
}

export function ExerciseEquipmentCatalog({
  exerciseId,
  compact = false,
}: {
  exerciseId: string;
  compact?: boolean;
}) {
  const colors = useAppColors();
  const s = useStyles();
  const { t, locale } = useLocalization();
  const key = exerciseEquipmentKey(exerciseId);
  const defaults = illustratedExerciseEquipment(exerciseId);
  const [draft, setDraft] = useState<string[] | null>(null);
  const [opening, setOpening] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const title = t('equipment.catalog');

  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<EquipmentGroup>();
  const { width } = useWindowDimensions();
  const paddingHorizontal = popupInset(width);
  const [measured, measure] = useState<number>();
  const size = Math.max(
    1,
    Math.floor(
      ((measured ?? width - paddingHorizontal * 2) -
        (equipmentGridColumns - 1) * spacing.xxs) /
        equipmentGridColumns,
    ),
  );
  const accent =
    useAppTheme().palette === 'limeTempo' ? colors.primary : colors.success;
  const results = useMemo(
    () => searchEquipment(query, locale),
    [query, locale],
  );
  async function open() {
    setError(false);
    setOpening(true);
    setQuery('');
    setGroup(undefined);
    try {
      setDraft(
        parseExerciseEquipment(await AsyncStorage.getItem(key)) ?? defaults,
      );
    } catch {
      setError(true);
    } finally {
      setOpening(false);
    }
  }

  async function save() {
    if (!draft || saving) return;
    setError(false);
    setSaving(true);
    try {
      if (
        draft.length === defaults.length &&
        defaults.every((id) => draft.includes(id))
      ) {
        await AsyncStorage.removeItem(key);
      } else {
        await AsyncStorage.setItem(key, JSON.stringify(draft));
      }
      setDraft(null);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  }

  const close = () => {
    if (!saving) {
      setDraft(null);
      setError(false);
    }
  };

  // iOS uses native sheet dismissal. Keep Android's downward gesture on
  // the fixed header so catalog scrolling never discards a draft.
  const dismiss = usePanGesture({
    enabled: Platform.OS === 'android' && draft !== null && !saving,
    maxPointers: 1,
    activeOffsetY: 24,
    failOffsetY: -10,
    failOffsetX: [-18, 18],
    onDeactivate: ({ canceled, translationY, velocityY }) => {
      'worklet';
      if (
        !canceled &&
        (translationY >= 80 || (translationY >= 40 && velocityY >= 600))
      )
        scheduleOnRN(close);
    },
  });
  function cards(items: EquipmentItem[], selected = false) {
    return (
      <View style={s.grid}>
        {items.map((item) => {
          const name =
            'messageKey' in item
              ? t(item.messageKey)
              : catalogLabel(locale, 'equipment', item.id, item.label);
          const checked = draft?.includes(item.id) ?? false;
          return (
            <LiquidPressable
              key={item.id}
              testID={(selected ? 'required-' : 'catalog-') + item.id}
              disabled={saving}
              accessibilityRole="checkbox"
              accessibilityLabel={name}
              accessibilityState={{ checked, disabled: saving }}
              aria-checked={checked}
              onPress={() =>
                setDraft((current) =>
                  !current
                    ? null
                    : current.includes(item.id)
                      ? current.filter((id) => id !== item.id)
                      : [...current, item.id],
                )
              }
              style={({ pressed }) => [{ width: size }, pressed && s.pressed]}
            >
              <View
                style={[
                  s.tile,
                  { height: size },
                  checked && { borderColor: accent },
                ]}
              >
                <Artwork item={item} size={Math.max(1, size - spacing.xxs)} />
                <View style={[s.circle, { borderColor: accent }]}>
                  {checked ? (
                    <Ionicons name="checkmark" size={14} color={accent} />
                  ) : null}
                </View>
              </View>
              <Text numberOfLines={2} style={s.caption}>
                {name}
              </Text>
            </LiquidPressable>
          );
        })}
      </View>
    );
  }
  const groups =
    draft === null
      ? []
      : equipmentGroups
          .map((id) => ({
            id,
            items: results.filter((item) => equipmentGroup(item) === id),
          }))
          .filter(({ id, items }) => items.length && (!group || group === id));
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={open}
        disabled={opening}
        style={compact ? s.compact : s.row}
      >
        {compact ? null : <Text style={[s.title, s.rowTitle]}>{title}</Text>}
        <Ionicons
          name={compact ? 'barbell-outline' : 'chevron-forward'}
          size={20}
          color={colors.textSecondary}
        />
      </Pressable>
      {error && draft === null ? (
        <Text accessibilityRole="alert">{t('equipment.unavailable')}</Text>
      ) : null}
      {draft !== null ? (
        <ScreenModal
          visible
          animationType="slide"
          presentationStyle="pageSheet"
          allowSwipeDismissal={!saving}
          onRequestClose={close}
          swipeBack={{ onPress: close, disabled: saving }}
        >
          <SafeAreaView style={s.sheet} accessibilityViewIsModal>
            <GestureDetector gesture={dismiss}>
              <View style={[s.header, { paddingHorizontal }]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('equipment.cancel')}
                  disabled={saving}
                  onPress={close}
                  style={s.action}
                >
                  <Ionicons
                    name="chevron-back"
                    size={20}
                    color={colors.accentText}
                  />
                  <Text style={s.link}>{t('equipment.cancel')}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={saving}
                  accessibilityLabel={t('equipment.save')}
                  onPress={save}
                  style={s.action}
                >
                  <Text style={s.link}>{t('equipment.save')}</Text>
                </Pressable>
              </View>
            </GestureDetector>
            {error ? (
              <Text accessibilityRole="alert" style={s.error}>
                {t('equipment.saveError')}
              </Text>
            ) : null}
            <AppScrollView
              safeAreaEdges={[]}
              bounces
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={[s.body, { paddingHorizontal }]}
            >
              <View
                testID="equipment-grid-measure"
                style={s.row}
                onLayout={(e) => measure(e.nativeEvent.layout.width)}
              >
                <Text accessibilityRole="header" style={s.title}>
                  {t('equipment.requiredTitle')}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={saving}
                  onPress={() => setDraft(defaults)}
                  style={s.action}
                >
                  <Text style={s.reset}>
                    {t('equipment.illustratedDefault')}
                  </Text>
                </Pressable>
              </View>
              {draft.length ? (
                cards(
                  exerciseEquipmentCatalog.filter((item) =>
                    draft.includes(item.id),
                  ),
                  true,
                )
              ) : (
                <Text style={s.detail}>{t('equipment.none')}</Text>
              )}
              <View style={s.search}>
                <Ionicons
                  name="search-outline"
                  color={colors.textSecondary}
                  size={20}
                />
                <TextInput
                  style={s.input}
                  accessibilityLabel={t('equipment.searchPrompt')}
                  placeholder={t('equipment.searchPrompt')}
                  placeholderTextColor={colors.textSecondary}
                  value={query}
                  onChangeText={setQuery}
                  autoCorrect={false}
                  returnKeyType="search"
                />
                {query ? (
                  <Pressable
                    style={s.action}
                    accessibilityRole="button"
                    accessibilityLabel={t('library.all')}
                    onPress={() => setQuery('')}
                  >
                    <Ionicons
                      name="close-circle"
                      color={colors.textSecondary}
                      size={20}
                    />
                  </Pressable>
                ) : null}
              </View>
              <View>
                <ContentScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={s.filters}
                >
                  {[undefined, ...equipmentGroups].map((id) => (
                    <Pressable
                      key={id ?? 'all'}
                      accessibilityLabel={
                        id ? t(`equipment.${id}`) : t('library.all')
                      }
                      accessibilityRole="button"
                      accessibilityState={{ selected: group === id }}
                      style={[s.chip, group === id && s.active]}
                      onPress={() => setGroup(group === id ? undefined : id)}
                    >
                      <Text style={group === id ? s.link : s.detail}>
                        {id ? t(`equipment.${id}`) : t('library.all')}
                      </Text>
                    </Pressable>
                  ))}
                </ContentScrollView>
              </View>
              {groups.length ? (
                groups.map(({ id, items }) => (
                  <View key={id} style={s.group}>
                    <Text accessibilityRole="header" style={s.title}>
                      {t(`equipment.${id}`)}
                    </Text>
                    {cards(items)}
                  </View>
                ))
              ) : (
                <Text style={s.detail}>{t('library.emptyHint')}</Text>
              )}
            </AppScrollView>
          </SafeAreaView>
        </ScreenModal>
      ) : null}
    </>
  );
}

const useStyles = createThemedStyles((colors) => ({
  sheet: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: colors.separator,
    backgroundColor: colors.surface,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    flexShrink: 1,
  },
  body: { gap: spacing.sm },
  compact: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    minHeight: 48,
  },
  group: { gap: spacing.xs },
  title: { ...typography.headline, color: colors.textPrimary, flexShrink: 1 },
  rowTitle: { flexShrink: 1, minWidth: 0 },
  link: { ...typography.headline, color: colors.accentText, flexShrink: 1 },
  reset: {
    ...typography.footnote,
    color: colors.accentText,
    flexShrink: 1,
    textAlign: 'right',
  },
  detail: { ...typography.footnote, color: colors.textSecondary },
  error: { ...typography.footnote, color: colors.danger, padding: spacing.sm },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.xxs,
    rowGap: spacing.sm,
  },
  tile: {
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.separator,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  circle: {
    position: 'absolute',
    top: 1,
    end: 1,
    borderRadius: radius.pill,
    width: 17,
    height: 17,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: {
    ...typography.caption,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.xxs,
  },
  search: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
    minHeight: 44,
  },
  filters: { gap: spacing.xs },
  chip: {
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    justifyContent: 'center',
  },
  active: { backgroundColor: colors.primaryTint },
  pressed: { opacity: 0.65 },
}));
