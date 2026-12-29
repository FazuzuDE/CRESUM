import { useState } from 'react';
import { exerciseIdsMatch } from '@/lib/workout-engine';
import type { LibraryExercise } from '@/lib/workout-model';
import type { TechniquePhase } from '@/lib/exercise-technique';
import { equipmentPolicyFor } from '@/lib/exercise-equipment';
import { findExercise } from '@/lib/exercise-library';
import { TechniqueArtwork } from './TechniqueArtwork';
import { TechniquePhaseControl } from './TechniquePhaseControl';
import { ExerciseEquipmentRow } from './ExerciseEquipmentRow';
import { ExerciseEquipmentSheet } from './ExerciseEquipmentSheet';
import { LocalizedText as Text } from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { useAppColors } from './AppThemeProvider';
export function TemplatePlanEquipment({
  exerciseId,
  existing,
  select,
}: {
  exerciseId: string;
  existing: readonly string[];
  select: (variant: LibraryExercise) => void;
}) {
  const [phase, change] = useState<TechniquePhase>('START'),
    [open, show] = useState(false),
    [duplicate, warn] = useState(false);
  const policy = equipmentPolicyFor(exerciseId);
  const { t } = useLocalization(),
    colors = useAppColors();
  return (
    <>
      <TechniqueArtwork imageKey={exerciseId} phase={phase} />
      <TechniquePhaseControl phase={phase} onChange={change} />
      <ExerciseEquipmentRow
        exerciseId={exerciseId}
        onPress={() => show(true)}
      />
      {duplicate ? (
        <Text accessibilityRole="alert" style={{ color: colors.textPrimary }}>
          {t('error.editorDuplicate')}
        </Text>
      ) : null}
      {open && policy ? (
        <ExerciseEquipmentSheet
          policy={policy}
          selectedVariantId={exerciseId}
          onClose={() => show(false)}
          onSelect={(id) => {
            const variant = findExercise(id);
            const conflict = existing.some((other) =>
              exerciseIdsMatch(id, other),
            );
            warn(conflict);
            if (variant && !conflict) select(variant);
          }}
        />
      ) : null}
    </>
  );
}
