import { popupInset } from './popupLayout';
import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import { BrandHeader } from './BrandHeader';
import {
  LocalizedText as Text,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import { ScreenModal } from './ScreenModal';
import { useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { muscleTaxonomy } from '@/lib/exercise-taxonomy';
import {
  anatomicalMissingGroups,
  regionalAnatomicalPatches,
} from '@/lib/anatomical-muscle-map';
import {
  exerciseMuscleRoles,
  type ExerciseMuscleId,
} from '@/lib/exercise-muscle-roles';
import type { LibraryExercise } from '@/lib/workout-model';
import { catalogLabel, exerciseMuscleLabel } from '@/lib/i18n/catalog';
import {
  muscleMapPresentation,
  radius,
  spacing,
  typography,
} from '@/lib/theme';
import { MuscleFunction } from './MuscleFunction';
import { MuscleMap } from './MuscleMap';
import { AppScrollView } from './AppScrollView';
import { useLocalization } from './LocalizationProvider';
import { useEquipmentFocus } from './useEquipmentFocus';

/** Exercise roles only; numeric flags adapt the shared map, never logged sets. */
export function ExerciseMuscles({ exercise }: { exercise: LibraryExercise }) {
  const colors = useAppColors();
  const s = useStyles();
  const [open, setOpen] = useState(false);
  const focus = useEquipmentFocus(open);
  const { locale, t } = useLocalization();
  const { width, fontScale } = useWindowDimensions();
  const paddingHorizontal = popupInset(width);
  const stacked =
    width < muscleMapPresentation.compactStackWidth ||
    fontScale > muscleMapPresentation.compactStackFontScale;
  const name = catalogLabel(locale, 'exercise', exercise.id, exercise.name);
  const { primary, secondary } = exerciseMuscleRoles(exercise);
  const names = (ids: readonly ExerciseMuscleId[]) =>
    ids.map((id) => exerciseMuscleLabel(locale, id)).join(' · ') ||
    t('exerciseMuscles.none');
  const regional = exercise.regionalMuscles;
  const muscles = regional
    ? []
    : muscleTaxonomy.map(({ id }) => ({
        id,
        primary: Number(exercise.primaryMuscles.includes(id)),
        secondary: Number(exercise.secondaryMuscles.includes(id)),
      }));
  const involved = [...new Set([...primary, ...secondary])];
  const missing = regional
    ? [...regional.primary, ...regional.secondary].filter(
        (id) => !regionalAnatomicalPatches[id].length,
      )
    : anatomicalMissingGroups
        .filter(({ id }) => involved.includes(id))
        .map(({ id }) => id);
  const roles = () => (
    <View style={s.roles}>
      <View style={s.role}>
        <View style={[s.dot, { backgroundColor: colors.musclePrimary }]} />
        <View style={s.copy}>
          <Text style={s.roleTitle}>{t('muscle.primary')}</Text>
          <Text style={s.body}>{names(primary)}</Text>
        </View>
      </View>
      <View style={s.role}>
        <View style={[s.dot, { backgroundColor: colors.muscleSecondary }]} />
        <View style={s.copy}>
          <Text style={s.roleTitle}>{t('muscle.secondary')}</Text>
          <Text style={s.body}>{names(secondary)}</Text>
        </View>
      </View>
    </View>
  );
  const coverage = () => (
    <>
      {missing.length ? (
        <Text style={s.note}>
          {t('exerciseMuscles.coverage', { muscles: names(missing) })}
        </Text>
      ) : null}
      {involved.includes('adductors') ? (
        <Text style={s.note}>{t('muscle.adductorRegion')}</Text>
      ) : null}
      {involved.includes('rear-delts') ? (
        <Text style={s.note}>{t('muscle.rearDeltRegion')}</Text>
      ) : null}
      {involved.includes('upper-back') || involved.includes('rhomboids') ? (
        <Text style={s.note}>{t('muscle.upperBackProjection')}</Text>
      ) : null}
      {involved.includes('lower-back') ? (
        <Text style={s.note}>{t('exerciseMuscles.lowerBack')}</Text>
      ) : null}
    </>
  );
  return (
    <View style={s.card}>
      <Text accessibilityRole="header" style={s.title}>
        {t('exerciseMuscles.title')}
      </Text>
      <View
        testID="exercise-muscle-summary"
        style={[s.summary, stacked && s.stacked]}
      >
        <View
          style={stacked ? s.stackedMap : s.compactMap}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <MuscleMap
            muscles={muscles}
            regional={regional}
            focusHips={exercise.id === 'machine-hip-abduction'}
            height={muscleMapPresentation.compactHeight}
          />
        </View>
        <View style={s.copy}>
          {roles()}
          <Pressable
            ref={focus}
            accessibilityRole="button"
            accessibilityLabel={t('exerciseMuscles.open', { name })}
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen(true)}
            style={({ pressed }) => [s.more, pressed && s.pressed]}
          >
            <Text style={s.link}>{t('exerciseMuscles.more')}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.primary} />
          </Pressable>
        </View>
      </View>
      {coverage()}
      {open ? (
        <ScreenModal
          testID="exercise-muscle-details"
          visible
          animationType="slide"
          presentationStyle="pageSheet"
          allowSwipeDismissal
          onRequestClose={() => setOpen(false)}
        >
          <SafeAreaView
            edges={['top', 'left', 'right']}
            style={[s.modal, { paddingHorizontal }]}
            accessibilityViewIsModal
          >
            <BrandHeader
              backdropInset={paddingHorizontal}
              back={{
                accessibilityLabel: t('exerciseMuscles.close'),
                onPress: () => setOpen(false),
              }}
            />
            <View style={s.heading}>
              <Text accessibilityRole="header" style={s.modalTitle}>
                {t('exerciseMuscles.title')}
              </Text>
            </View>
            <AppScrollView
              safeAreaEdges={['bottom']}
              contentContainerStyle={s.details}
            >
              <Text style={s.title}>{name}</Text>
              <View
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                <MuscleMap
                  muscles={muscles}
                  regional={regional}
                  height={muscleMapPresentation.height}
                />
              </View>
              {roles()}
              <Text style={s.note}>{t('exerciseMuscles.meaning')}</Text>
              {involved.map((id) => (
                <MuscleFunction key={id} id={id} showName />
              ))}
              {coverage()}
            </AppScrollView>
          </SafeAreaView>
        </ScreenModal>
      ) : null}
    </View>
  );
}
const useStyles = createThemedStyles((colors) => ({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
    padding: spacing.md,
    gap: spacing.sm,
  },
  title: { ...typography.headline, color: colors.textPrimary },
  summary: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stacked: { flexDirection: 'column', alignItems: 'stretch' },
  compactMap: { flex: 1 },
  stackedMap: { alignSelf: 'center', width: '100%' },
  copy: { flex: 1, minWidth: 0 },
  roles: { gap: spacing.sm },
  role: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs },
  dot: {
    width: spacing.xs,
    height: spacing.xs,
    borderRadius: radius.pill,
    marginTop: spacing.xs,
  },
  roleTitle: {
    ...typography.footnote,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  body: { ...typography.footnote, color: colors.textSecondary },
  note: { ...typography.footnote, color: colors.textSecondary },
  more: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingVertical: spacing.xs,
  },
  pressed: { opacity: 0.6 },
  link: {
    ...typography.subheadline,
    color: colors.primary,
    flexShrink: 1,
    minWidth: 0,
  },
  modal: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  modalTitle: { ...typography.title2, color: colors.textPrimary, flex: 1 },
  details: { gap: spacing.md, paddingTop: spacing.sm },
}));
