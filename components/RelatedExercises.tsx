import { useState } from 'react';
import { Platform, Pressable, View, useWindowDimensions } from 'react-native';
import { LocalizedText as Text, DirectionalIcon } from './LayoutDirection';
import { LiquidSwitch } from './LiquidFeedback';
import { ExerciseArtwork } from './ExerciseArtwork';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';
import { catalogLabel, exerciseMuscleLabel } from '@/lib/i18n/catalog';
import { equipmentLabel, type EquipmentId } from '@/lib/exercise-taxonomy';
import {
  relatedEquipment,
  relatedExercises,
  type RelatedContext,
} from '@/lib/related-exercises';
import type { LibraryExercise } from '@/lib/workout-model';
import { rawColors, radius, spacing, typography } from '@/lib/theme';

const previewSize = 3;
export function RelatedExercises({
  source,
  context,
  open,
}: {
  source: LibraryExercise;
  context: RelatedContext;
  open: (exercise: LibraryExercise) => void;
}) {
  const [expanded, setExpanded] = useState({ motion: false, muscles: false });
  const [only, setOnly] = useState(false);
  const { locale, t } = useLocalization();
  const s = useStyles(),
    colors = useAppColors();
  const size = useWindowDimensions().width < 360 ? 62 : 67;
  const rows = relatedExercises(source, context, only);
  const equipment = (ids: readonly EquipmentId[]) =>
    ids
      .map((id) => catalogLabel(locale, 'equipment', id, equipmentLabel(id)))
      .join(' · ');
  const gym = context.gym
    ? [
        context.gym.name,
        equipment(context.gym.equipment) || t('exerciseMuscles.none'),
      ].join(' · ')
    : t('gym.none');
  const muscles = source.primaryMuscles
    ?.map((id) => exerciseMuscleLabel(locale, id))
    .join(' · ');
  return (
    <View style={s.content}>
      <Text style={s.meta}>{t('related.intro')}</Text>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: only }}
        aria-checked={only}
        accessibilityLabel={t('related.only')}
        accessibilityHint={gym}
        onPress={() => setOnly(!only)}
        style={[s.row, s.separator, s.filter]}
      >
        <View style={s.copy}>
          <Text style={s.name}>{t('related.only')}</Text>
          <Text style={s.meta}>{gym}</Text>
        </View>
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {Platform.OS === 'web' ? (
            <View style={[s.track, only && s.on]}>
              <View style={[s.thumb, only && s.onThumb]} />
            </View>
          ) : (
            <LiquidSwitch
              value={only}
              accessible={false}
              trackColor={{ true: colors.accentText, false: colors.separator }}
            />
          )}
        </View>
      </Pressable>
      {!rows.length && <Text style={s.name}>{t('library.empty')}</Text>}
      {[true, false].map((same) => {
        const group = rows.filter((row) => row.sameMovement === same);
        if (!group.length) return null;
        const key = same ? 'motion' : 'muscles';
        const heading = same ? t('related.motion') : t('related.muscles');
        const remaining = group.length - previewSize;
        const isOpen = expanded[key];
        const visible = isOpen ? group : group.slice(0, previewSize);
        const toggleLabel = isOpen
          ? t('workout.collapse')
          : t('related.more', { remaining });
        return (
          <View key={String(same)}>
            <Text accessibilityRole="header" style={s.heading}>
              {heading}
            </Text>
            <Text style={s.subtitle}>
              {same &&
                source.movementPattern === 'horizontal-push' &&
                t('related.horizontal') + ' · '}
              {muscles}
            </Text>
            {visible.map(({ exercise, status }, i) => {
              const name = catalogLabel(
                locale,
                'exercise',
                exercise.id,
                exercise.name,
              );
              const info = [
                equipment(relatedEquipment(exercise)),
                exercise.perSide && t('sharing.perSide'),
              ]
                .filter(Boolean)
                .join(' · ');
              const availability =
                status === 'available'
                  ? t('related.available')
                  : status === 'missing'
                    ? t('related.missing')
                    : t('related.unknown');
              return (
                <Pressable
                  key={exercise.id}
                  accessibilityRole="button"
                  accessibilityLabel={[
                    t('library.view', { name }),
                    info,
                    availability,
                  ].join(', ')}
                  onPress={() => open(exercise)}
                  style={({ pressed }) => [
                    s.row,
                    i < visible.length - 1 && s.separator,
                    pressed && s.pressed,
                  ]}
                >
                  <ExerciseArtwork imageKey={exercise.imageKey} size={size} />
                  <View style={s.copy}>
                    <Text style={s.name}>{name}</Text>
                    <Text style={s.meta}>{info}</Text>
                    <Text
                      style={[s.meta, status === 'available' && s.available]}
                    >
                      ● {availability}
                    </Text>
                  </View>
                  <DirectionalIcon
                    name="chevron-forward"
                    size={18}
                    color={colors.textSecondary}
                  />
                </Pressable>
              );
            })}
            {remaining > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={[toggleLabel, heading].join(' · ')}
                accessibilityState={{ expanded: isOpen }}
                aria-expanded={isOpen}
                onPress={() =>
                  setExpanded((previous) => ({
                    ...previous,
                    [key]: !previous[key],
                  }))
                }
                style={({ pressed }) => [s.toggle, pressed && s.pressed]}
              >
                <Text style={[s.name, s.available]}>{toggleLabel}</Text>
                <DirectionalIcon
                  name={isOpen ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={colors.accentText}
                />
              </Pressable>
            )}
          </View>
        );
      })}
      <Text style={s.meta}>{t('related.footer')}</Text>
    </View>
  );
}
const useStyles = createThemedStyles((c) => ({
  content: { gap: spacing.xs },
  row: {
    minHeight: 44,
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  toggle: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.xxs,
    flexWrap: 'wrap',
  },
  filter: { paddingVertical: spacing.xxs, marginVertical: spacing.xxs },
  track: {
    width: 46,
    height: 26,
    borderRadius: radius.pill,
    padding: 2,
    borderWidth: 1,
    backgroundColor:
      c.surface === rawColors.surface ? rawColors.switchTrack : c.textTertiary,
    borderColor:
      c.surface === rawColors.surface
        ? rawColors.switchEdge
        : c.wheelSelectionSeparator,
    alignItems: 'flex-start',
  },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    backgroundColor:
      c.surface === rawColors.surface ? c.textPrimary : c.surface,
  },
  on: { backgroundColor: c.accentText, alignItems: 'flex-end' },
  onThumb: { backgroundColor: c.surface },
  pressed: { backgroundColor: c.primaryTint },
  separator: { borderBottomColor: c.separator, borderBottomWidth: 1 },
  copy: { flex: 1, gap: spacing.xxs },
  name: {
    ...typography.subheadline,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
    color: c.textPrimary,
  },
  heading: { ...typography.body, fontWeight: '700', color: c.textPrimary },
  subtitle: {
    ...typography.caption,
    color: c.textSecondary,
    marginTop: spacing.xxs,
  },
  meta: { ...typography.caption, color: c.textSecondary },
  available: { color: c.accentText },
}));
