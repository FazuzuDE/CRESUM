import { createThemedStyles } from '@/components/AppThemeProvider';
import { LocalizedText as Text } from '@/components/LayoutDirection';
import { Image, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import type { AssetModel } from '@/lib/exercise-variant-model';
import { radius, spacing, typography } from '@/lib/theme';
import { AppButton } from './AppButton';
import { useLocalization } from './LocalizationProvider';
import { useExerciseCharacter } from './ExerciseCharacterProvider';

const artworkAspect = 1086 / 1448;
export function fitCharacterArtwork(width: number, height: number) {
  const fittedWidth = Math.max(0, Math.min(360, width, height * artworkAspect));
  return { width: fittedWidth, height: fittedWidth / artworkAspect };
}

const characterArtwork = require('../assets/onboarding/exercise-characters.webp');
export function ExerciseCharacterPicker({
  value,
  disabled = false,
  presentation = 'onboarding',
  onChange,
}: {
  value?: AssetModel;
  disabled?: boolean;
  presentation?: 'onboarding' | 'profile';
  onChange: (model: AssetModel) => void;
}) {
  const s = useStyles();
  const { t } = useLocalization();
  const onboarding = presentation === 'onboarding';
  const [available, setAvailable] = useState({ width: 0, height: 0 });
  const illustration = (
    <Image
      source={characterArtwork}
      resizeMode="contain"
      accessible={false}
      style={s.preview}
      testID="exercise-character-full-artwork"
    />
  );
  return (
    <View style={[s.root, onboarding ? s.welcome : s.profileFit]}>
      {onboarding ? (
        <Text accessibilityRole="header" style={s.welcomeTitle}>
          {t('character.title')}
        </Text>
      ) : null}
      <Text style={[s.copy, onboarding && s.welcomeCopy]}>
        {onboarding
          ? t('character.description')
          : t('character.profileDescription')}
      </Text>
      {onboarding ? (
        <View style={s.previewFrame}>{illustration}</View>
      ) : (
        <View
          testID="exercise-character-preview-space"
          style={s.profileArtworkSpace}
          onLayout={({
            nativeEvent: {
              layout: { width, height },
            },
          }) => {
            setAvailable((previous) =>
              previous.width === width && previous.height === height
                ? previous
                : { width, height },
            );
          }}
        >
          <View
            testID="exercise-character-preview-frame"
            style={[
              s.profilePreview,
              fitCharacterArtwork(available.width, available.height),
            ]}
          >
            {illustration}
            {value ? (
              <View pointerEvents="none" style={s.previewSelection}>
                {(['male', 'female'] as const).map((model) => (
                  <View
                    key={model}
                    testID="exercise-character-visual-state"
                    nativeID={model}
                    style={[s.previewHalf, model !== value && s.dimmed]}
                  />
                ))}
              </View>
            ) : null}
          </View>
        </View>
      )}
      <View style={s.options}>
        {(['male', 'female'] as const).map((model) => (
          <View key={model} style={s.option}>
            <AppButton
              title={t(
                model === 'male' ? 'character.male' : 'character.female',
              )}
              selected={value === model}
              secondary={value !== model}
              disabled={disabled}
              onPress={() => onChange(model)}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

export function ExerciseCharacterSettings() {
  const s = useStyles();
  const { t } = useLocalization();
  const { model, pendingModel, saving, error, disabled, select, retry } =
    useExerciseCharacter();
  const choose = (next: AssetModel) => {
    void select?.(next);
  };
  return (
    <View style={[s.root, s.profileFit]}>
      <ExerciseCharacterPicker
        value={pendingModel ?? model}
        presentation="profile"
        disabled={disabled || saving || !select}
        onChange={choose}
      />
      {error ? (
        <>
          <Text accessibilityRole="alert" style={s.error}>
            {t('character.saveError')}
          </Text>
          <AppButton
            title={t('character.retry')}
            disabled={disabled || saving || !retry}
            onPress={() => void retry?.()}
          />
        </>
      ) : null}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  root: { gap: spacing.sm },
  copy: { ...typography.footnote, color: colors.textSecondary },
  error: { ...typography.footnote, color: colors.danger },
  options: { direction: 'ltr', flexDirection: 'row', gap: spacing.xs },
  option: { flex: 1, gap: spacing.xs },
  welcome: { flexGrow: 1 },
  welcomeTitle: {
    ...typography.title1,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  welcomeCopy: { textAlign: 'center' },
  previewFrame: { flexGrow: 1, minHeight: 260 },
  preview: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  profileFit: { flex: 1, minHeight: 0 },
  profileArtworkSpace: {
    flex: 1,
    minHeight: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profilePreview: {
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  // The seam between the approved figures is at the centre of the composition.
  previewSelection: {
    ...StyleSheet.absoluteFill,
    direction: 'ltr',
    flexDirection: 'row',
  },
  previewHalf: { flex: 1 },
  dimmed: { backgroundColor: colors.scrim },
}));
