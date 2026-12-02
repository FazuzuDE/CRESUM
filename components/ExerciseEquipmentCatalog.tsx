import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  LocalizedModal as Modal,
  LocalizedText as Text,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { canonicalExerciseId } from '@/lib/exercise-library';
import {
  defaultExerciseEquipment,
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

const catalogArtwork: Record<string, ImageSourcePropType | undefined> = {
  'vertical-leg-press-machine': require('../assets/equipment/vertical-leg-press-machine.webp'),
  'standing-leg-curl-machine': require('../assets/equipment/standing-leg-curl-machine.webp'),
  'glute-ham-developer': require('../assets/equipment/glute-ham-developer.webp'),
  'abdominal-crunch-machine': require('../assets/equipment/abdominal-crunch-machine.webp'),
  'rotary-torso-machine': require('../assets/equipment/rotary-torso-machine.webp'),
  'selectorized-preacher-machine': require('../assets/equipment/selectorized-preacher-machine.webp'),
  'ski-erg-machine': require('../assets/equipment/ski-erg-machine.webp'),
  'recumbent-bike-machine': require('../assets/equipment/recumbent-bike-machine.webp'),
  'seated-triceps-press-machine': require('../assets/equipment/seated-triceps-press-machine.webp'),
  'seated-back-extension-machine': require('../assets/equipment/seated-back-extension-machine.webp'),
  'stair-climber': require('../assets/equipment/stair-climber.webp'),
  'rowing-machine': require('../assets/equipment/rowing-machine.webp'),
  'treadmill-machine': require('../assets/equipment/treadmill-machine.webp'),
  'elliptical-cross-trainer': require('../assets/equipment/elliptical-cross-trainer.webp'),
  'pull-up-bar': require('../assets/equipment/pull-up-bar.webp'),
  'preacher-curl-bench': require('../assets/equipment/preacher-curl-bench.webp'),
  'lateral-raise-machine': require('../assets/equipment/lateral-raise-machine.webp'),
  'parallel-dip-bars': require('../assets/equipment/parallel-dip-bars.webp'),
  'hip-thrust-machine': require('../assets/equipment/hip-thrust-machine.webp'),
  'short-straight-bar': require('../assets/equipment/short-straight-bar.webp'),
  rope: require('../assets/equipment/triceps-rope.webp'),
  'single-handle': require('../assets/equipment/single-d-handle.webp'),
  'ankle-strap': require('../assets/equipment/ankle-strap.webp'),
  dumbbell: require('../assets/equipment/dumbbells.webp'),
  barbell: require('../assets/equipment/barbell.webp'),
  'ez-bar': require('../assets/equipment/ez-bar.webp'),
  bench: require('../assets/equipment/bench.webp'),
  'step-platform': require('../assets/equipment/step-platform.webp'),
  'resistance-band': require('../assets/equipment/resistance-band.webp'),
};

export function ExerciseEquipmentCatalog({
  exerciseId,
}: {
  exerciseId: string;
}) {
  const colors = useAppColors();
  const s = useStyles();
  const { t, locale } = useLocalization();
  const key = `cresum:exercise-equipment:${canonicalExerciseId(exerciseId) ?? exerciseId}`;
  const defaults = defaultExerciseEquipment(exerciseId);
  const [draft, setDraft] = useState<string[] | null>(null);
  const [opening, setOpening] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const title = t('equipment.catalog');

  async function open() {
    setError(false);
    setOpening(true);
    try {
      const { default: AsyncStorage } =
        await import('@react-native-async-storage/async-storage');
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
      const { default: AsyncStorage } =
        await import('@react-native-async-storage/async-storage');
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
    if (!saving) setDraft(null);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={open}
        disabled={opening}
        style={s.row}
      >
        <Text style={[s.title, s.rowTitle]}>{title}</Text>
        <Ionicons
          name="chevron-forward"
          size={20}
          color={colors.textSecondary}
        />
      </Pressable>
      {error && draft === null ? (
        <Text accessibilityRole="alert">{t('equipment.unavailable')}</Text>
      ) : null}
      {draft !== null ? (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={close}
          swipeBack={{ onPress: close, disabled: saving }}
        >
          <View style={s.overlay}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={close}
              accessibilityLabel={t('equipment.close')}
            />
            <SafeAreaView
              edges={['bottom', 'left', 'right']}
              style={s.sheet}
              accessibilityViewIsModal
            >
              <Text accessibilityRole="header" style={s.title}>
                {title}
              </Text>
              <Text style={s.detail}>{t('equipment.personalSelection')}</Text>
              <AppScrollView safeAreaEdges={[]}>
                {exerciseEquipmentCatalog.map((item) => {
                  const attachment =
                    'artworkVariant' in item ? item.artworkVariant : undefined;
                  const source =
                    catalogArtwork[item.id] ??
                    (attachment ? resolveAttachmentArtwork(attachment) : null);
                  const name =
                    'messageKey' in item
                      ? t(item.messageKey)
                      : catalogLabel(locale, 'equipment', item.id, item.label);
                  const checked = draft.includes(item.id);
                  return (
                    <Pressable
                      key={item.id}
                      style={s.row}
                      disabled={saving}
                      accessibilityRole="checkbox"
                      accessibilityLabel={name}
                      accessibilityState={{ checked }}
                      aria-checked={checked}
                      onPress={() =>
                        setDraft((current) =>
                          current?.includes(item.id)
                            ? current.filter((id) => id !== item.id)
                            : [...(current ?? []), item.id],
                        )
                      }
                    >
                      {item.id === 'kettlebell' ? (
                        <KettlebellCatalogArtwork size={s.image.width} />
                      ) : source &&
                        (item.id === 'hip-thrust-machine' ||
                          item.id === 'parallel-dip-bars' ||
                          item.id === 'lateral-raise-machine' ||
                          item.id === 'preacher-curl-bench' ||
                          item.id === 'pull-up-bar' ||
                          item.id === 'elliptical-cross-trainer' ||
                          item.id === 'treadmill-machine' ||
                          item.id === 'rowing-machine' ||
                          item.id === 'vertical-leg-press-machine' ||
                          item.id === 'standing-leg-curl-machine' ||
                          item.id === 'glute-ham-developer' ||
                          item.id === 'abdominal-crunch-machine' ||
                          item.id === 'rotary-torso-machine' ||
                          item.id === 'selectorized-preacher-machine' ||
                          item.id === 'ski-erg-machine' ||
                          item.id === 'recumbent-bike-machine' ||
                          item.id === 'seated-triceps-press-machine' ||
                          item.id === 'seated-back-extension-machine' ||
                          item.id === 'stair-climber') ? (
                        <View style={s.image}>
                          <Image
                            source={source}
                            resizeMode="contain"
                            style={s.image}
                          />
                          <ExerciseArtworkWordmark imageKey={item.id} />
                        </View>
                      ) : source ? (
                        <Image
                          source={source}
                          resizeMode="contain"
                          style={s.image}
                        />
                      ) : null}
                      <View style={s.copy}>
                        <Text style={s.title}>{name}</Text>
                        {defaults.includes(item.id) ? (
                          <Text style={s.detail}>
                            {t('equipment.illustratedDefault')}
                          </Text>
                        ) : null}
                      </View>
                      <Ionicons
                        name={checked ? 'checkbox' : 'square-outline'}
                        size={24}
                        color={colors.primary}
                      />
                    </Pressable>
                  );
                })}
              </AppScrollView>
              {error ? (
                <Text accessibilityRole="alert">
                  {t('equipment.saveError')}
                </Text>
              ) : null}
              <View style={[s.row, s.actions]}>
                <Pressable
                  accessibilityRole="button"
                  onPress={close}
                  disabled={saving}
                >
                  <Text style={s.title}>{t('equipment.cancel')}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setDraft(defaults)}
                  disabled={saving}
                >
                  <Text style={s.detail}>
                    {t('equipment.illustratedDefault')}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={save}
                  disabled={saving}
                >
                  <Text style={s.title}>{t('equipment.save')}</Text>
                </Pressable>
              </View>
            </SafeAreaView>
          </View>
        </Modal>
      ) : null}
    </>
  );
}

const useStyles = createThemedStyles((colors) => ({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.scrim,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    height: '85%',
    padding: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    minHeight: 48,
  },
  actions: { flexWrap: 'wrap' },
  copy: { flex: 1 },
  title: { ...typography.headline, color: colors.textPrimary },
  rowTitle: { flexShrink: 1, minWidth: 0 },
  detail: { ...typography.footnote, color: colors.textSecondary },
  image: { width: 48, height: 48 },
}));
