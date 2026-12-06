import type { TechniquePhase } from '@/lib/exercise-technique';
import { techniqueVideoLabel } from '@/lib/i18n/technique-video';
import { useAppColors } from './AppThemeProvider';
import { DirectionalIcon } from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { SegmentedControl } from './SegmentedControl';

export function TechniquePhaseControl({
  phase,
  onChange,
  video,
}: {
  phase: TechniquePhase;
  onChange: (value: TechniquePhase) => void;
  video?: { selected: boolean; onSelect: () => void };
}) {
  const { t, locale } = useLocalization();
  const colors = useAppColors();
  const label = techniqueVideoLabel[locale];
  return (
    <SegmentedControl<TechniquePhase | 'VIDEO'>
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
        ...(video
          ? [
              {
                value: 'VIDEO' as const,
                label,
                icon: (
                  <DirectionalIcon
                    name="videocam-outline"
                    size={16}
                    color={
                      video.selected ? colors.primary : colors.textSecondary
                    }
                    accessible={false}
                  />
                ),
              },
            ]
          : []),
      ]}
      value={video?.selected ? 'VIDEO' : phase}
      onChange={(value) => {
        if (value === 'VIDEO') video?.onSelect();
        else onChange(value);
      }}
    />
  );
}
