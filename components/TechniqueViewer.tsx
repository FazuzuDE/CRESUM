import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import { ScreenModal } from './ScreenModal';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useBackSwipeAction } from './BackSwipe';
import { AppScrollView } from './AppScrollView';
import { TechniqueArtwork } from './TechniqueArtwork';
import { TechniqueVideo } from './TechniqueVideo';
import { TechniquePhaseControl } from './TechniquePhaseControl';
import type { TechniquePhase } from '@/lib/exercise-technique';
import { spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
export function TechniqueViewer({
  name,
  imageKey,
  phase,
  onPhase,
  video,
  onClose,
}: {
  name: string;
  imageKey: string;
  phase: TechniquePhase;
  onPhase: (phase: TechniquePhase) => void;
  video?: { source: number; selected: boolean; onSelect: () => void };
  onClose: () => void;
}) {
  return (
    <ScreenModal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <TechniqueViewerContent
        name={name}
        imageKey={imageKey}
        phase={phase}
        onPhase={onPhase}
        video={video}
        onClose={onClose}
      />
    </ScreenModal>
  );
}
function TechniqueViewerContent({
  name,
  imageKey,
  phase,
  onPhase,
  video,
  onClose,
}: Parameters<typeof TechniqueViewer>[0]) {
  const colors = useAppColors();
  const s = useStyles();
  const { t } = useLocalization();
  useBackSwipeAction({ onPress: onClose });
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={s.root}>
      <View style={s.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('technique.closeViewer')}
          onPress={onClose}
          style={s.close}
        >
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text accessibilityRole="header" style={s.title}>
          {name}
        </Text>
        <Text style={s.context}>
          {video?.selected ? 3 : phase === 'START' ? 1 : 2} / {video ? 3 : 2}
        </Text>
      </View>
      <AppScrollView
        safeAreaEdges={['bottom']}
        contentContainerStyle={s.content}
      >
        {video?.selected ? (
          <TechniqueVideo
            key={video.source}
            source={video.source}
            onBackToStart={() => onPhase('START')}
          />
        ) : (
          <TechniqueArtwork imageKey={imageKey} phase={phase} expanded />
        )}
        <TechniquePhaseControl phase={phase} onChange={onPhase} video={video} />
        {!video?.selected ? (
          <Text style={s.context}>{t('technique.viewerNote')}</Text>
        ) : null}
      </AppScrollView>
    </SafeAreaView>
  );
}
const useStyles = createThemedStyles((colors) => ({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
  },
  close: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...typography.headline, color: colors.textPrimary, flex: 1 },
  content: { padding: spacing.md, gap: spacing.lg },
  context: {
    ...typography.footnote,
    color: colors.textSecondary,
    textAlign: 'center',
  },
}));
