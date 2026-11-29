import type { TechniquePhase } from '@/lib/exercise-technique';
import { useLocalization } from './LocalizationProvider';
import { SegmentedControl } from './SegmentedControl';

export function TechniquePhaseControl({
  phase,
  onChange,
}: {
  phase: TechniquePhase;
  onChange: (value: TechniquePhase) => void;
}) {
  const { t } = useLocalization();
  return (
    <SegmentedControl
      options={[
        {
          value: 'START',
          label: t('technique.start'),
          accessibilityLabel: t('technique.showStart'),
        },
        {
          value: 'FINISH',
          label: t('technique.finish'),
          accessibilityLabel: t('technique.showFinish'),
        },
      ]}
      value={phase}
      onChange={onChange}
    />
  );
}
