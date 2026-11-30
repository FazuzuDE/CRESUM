import { createThemedStyles } from '@/components/AppThemeProvider';
import { LocalizedText as Text } from '@/components/LayoutDirection';
import { Image, StyleSheet, View } from 'react-native';
import type { AssetModel } from '@/lib/exercise-variant-model';
import { radius, spacing, typography } from '@/lib/theme';
import { AppButton } from './AppButton';
import { useLocalization } from './LocalizationProvider';
import { useExerciseCharacter } from './ExerciseCharacterProvider';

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
  return (
    <View style={[s.root, onboarding && s.welcome]}>
      <Text
        accessibilityRole="header"
        style={onboarding ? s.welcomeTitle : s.title}
      >
        {t('character.title')}
      </Text>
      <Text style={[s.copy, onboarding && s.welcomeCopy]}>
        {t('character.description')}
      </Text>
      <View style={onboarding ? s.previewFrame : s.profilePreview}>
        <Image
          source={characterArtwork}
          resizeMode="contain"
          accessible={false}
          style={s.preview}
          testID="exercise-character-full-artwork"
        />
        {!onboarding && value ? (
          <View pointerEvents="none" style={s.previewSelection}>
            {(['male', 'female'] as const).map((model) => (
              <View
                key={model}
                testID="exercise-character-visual-state"
                nativeID={model}
                style={[
                  s.previewHalf,
                  model === value ? s.highlight : s.dimmed,
                ]}
              />
            ))}
          </View>
        ) : null}
      </View>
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
    <View style={s.root}>
      <ExerciseCharacterPicker
        value={pendingModel ?? model}
        presentation="profile"
        disabled={disabled || saving || !select}
        onChange={choose}
      />
      {saving ? <Text style={s.copy}>{t('character.saving')}</Text> : null}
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
  title: { ...typography.title3, color: colors.textPrimary },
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
  profilePreview: {
    width: '100%',
    maxWidth: 360,
    aspectRatio: 1086 / 1448,
    alignSelf: 'center',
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
  highlight: {
    borderWidth: 2,
    borderRadius: radius.md,
    borderColor: colors.primary,
  },
  dimmed: { backgroundColor: colors.scrim },
}));
