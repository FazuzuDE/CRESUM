import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import { LocalizedText as Text } from '@/components/LayoutDirection';
import { techniqueVideoLabel } from '@/lib/i18n/technique-video';
import { palettes, radius, spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';

export function TechniqueVideo({
  source,
  onBackToStart,
}: {
  source: number;
  onBackToStart: () => void;
}) {
  const { locale, t } = useLocalization();
  const colors = useAppColors();
  const s = useStyles();
  const player = useVideoPlayer(source, (instance) => {
    instance.muted = true;
    instance.loop = true;
    instance.play();
  });
  const { status } = useEvent(player, 'statusChange', {
    status: player.status,
  });
  return (
    <View style={s.frame}>
      {status === 'error' ? (
        <Pressable
          style={s.back}
          accessibilityRole="button"
          accessibilityLabel={t('technique.showStart')}
          onPress={onBackToStart}
        >
          <Text style={s.label}>{t('technique.showStart')}</Text>
        </Pressable>
      ) : (
        <>
          <VideoView
            player={player}
            accessibilityLabel={techniqueVideoLabel[locale]}
            style={StyleSheet.absoluteFill}
            contentFit="contain"
            surfaceType="textureView"
            fullscreenOptions={{ enable: false }}
            nativeControls
          />
          {status === 'loading' || status === 'idle' ? (
            <View
              pointerEvents="none"
              accessibilityLabel={t('common.loading')}
              style={s.loading}
            >
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : null}
        </>
      )}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  frame: {
    width: '100%',
    aspectRatio: 1,
    direction: 'ltr',
    borderRadius: radius.lg,
    backgroundColor: palettes.light.surface,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loading: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  back: { minHeight: 44, padding: spacing.md, justifyContent: 'center' },
  label: { ...typography.subheadline, color: colors.primary },
}));
