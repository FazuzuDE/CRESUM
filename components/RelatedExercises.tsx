import { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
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
import { spacing, typography } from '@/lib/theme';

export function RelatedExercises({
  source,
  context,
  open,
}: {
  source: LibraryExercise;
  context: RelatedContext;
  open: (exercise: LibraryExercise) => void;
}) {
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
          <LiquidSwitch
            value={only}
            accessible={false}
            trackColor={{ true: colors.accentText, false: colors.separator }}
          />
        </View>
      </Pressable>
      {!rows.length && <Text style={s.name}>{t('library.empty')}</Text>}
      {[true, false].map((same) => {
        const group = rows.filter((row) => row.sameMovement === same);
        if (!group.length) return null;
        return (
          <View key={String(same)}>
            <Text accessibilityRole="header" style={s.heading}>
              {same ? t('related.motion') : t('related.muscles')}
            </Text>
            <Text style={s.subtitle}>
              {same &&
                source.movementPattern === 'horizontal-push' &&
                t('related.horizontal') + ' · '}
              {muscles}
            </Text>
            {group.map(({ exercise, status }, i) => {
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
                    ? t('gym.missing')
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
                    i < group.length - 1 && s.separator,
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
          </View>
        );
      })}
      <Text style={s.meta}>{t('exerciseMuscles.meaning')}</Text>
    </View>
  );
}
const useStyles = createThemedStyles((c) => ({
  content: { gap: spacing.sm },
  row: {
    minHeight: 44,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  filter: { paddingVertical: spacing.xxs },
  pressed: { backgroundColor: c.primaryTint },
  separator: { borderBottomColor: c.separator, borderBottomWidth: 1 },
  copy: { flex: 1, gap: spacing.xxs },
  name: { ...typography.subheadline, fontWeight: '700', color: c.textPrimary },
  heading: { ...typography.body, fontWeight: '700', color: c.textPrimary },
  subtitle: {
    ...typography.caption,
    color: c.textSecondary,
    marginVertical: spacing.xxs,
  },
  meta: { ...typography.caption, color: c.textSecondary },
  available: { color: c.accentText },
}));
