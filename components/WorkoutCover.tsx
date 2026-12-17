import { useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  View,
  type ImageStyle,
  type StyleProp,
} from 'react-native';
import { randomUUID } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { coverIds, isPhotoId } from '@/lib/workout-cover';
import { spacing, radius, typography } from '@/lib/theme';
import { useAppColors } from './AppThemeProvider';
import { DirectionalIcon, LocalizedText as Text } from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { AppButton } from './AppButton';

const images = [
  require('../assets/raw/covers/01.jpg'),
  require('../assets/raw/covers/02.jpg'),
  require('../assets/raw/covers/03.jpg'),
  require('../assets/raw/covers/04.jpg'),
  require('../assets/raw/covers/05.jpg'),
  require('../assets/raw/covers/06.jpg'),
  require('../assets/raw/covers/07.jpg'),
  require('../assets/raw/covers/08.jpg'),
  require('../assets/raw/covers/09.jpg'),
  require('../assets/raw/covers/10.jpg'),
  require('../assets/raw/covers/11.jpg'),
  require('../assets/raw/covers/12.jpg'),
  require('../assets/raw/covers/13.jpg'),
  require('../assets/raw/covers/14.jpg'),
  require('../assets/raw/covers/15.jpg'),
  require('../assets/raw/covers/16.jpg'),
  require('../assets/raw/covers/17.jpg'),
  require('../assets/raw/covers/18.jpg'),
  require('../assets/raw/covers/19.jpg'),
  require('../assets/raw/covers/20.jpg'),
];
const grip = require('../assets/raw/grip.jpg');
const directory = () => new Directory(Paths.document, 'workout-covers');

export function clearWorkoutPhotos() {
  if (Platform.OS === 'web') return;
  const folder = directory();
  if (folder.exists) folder.delete();
}

export function storePhoto(uri: string) {
  const folder = directory();
  folder.create({ intermediates: true, idempotent: true });
  const source = new File(uri);
  const id = randomUUID() + source.extension.toLowerCase();
  if (!isPhotoId(id) || !source.size || source.size > 20000000)
    throw new Error('cover');
  const file = new File(folder, id);
  source.copy(file);
  return file;
}

export function WorkoutCover({
  coverId,
  preview,
  style,
  testID,
}: {
  coverId?: string;
  preview?: string;
  style?: StyleProp<ImageStyle>;
  testID?: string;
}) {
  const [failed, setFailed] = useState<string>();
  let source = grip;
  if (preview) source = { uri: preview };
  else if (coverId && failed !== coverId) {
    if (isPhotoId(coverId)) {
      try {
        source = { uri: new File(directory(), coverId).uri };
      } catch {
        /* Local documents are unavailable on some preview targets. */
      }
    } else source = images[coverIds.indexOf(coverId)] ?? grip;
  }
  return (
    <Image
      testID={testID}
      accessible={false}
      source={source}
      resizeMode="cover"
      style={style}
      onError={() => setFailed(coverId)}
    />
  );
}

export function CoverThumbnail({ coverId }: { coverId?: string }) {
  return (
    <WorkoutCover
      coverId={coverId}
      style={{ width: 68, height: 68, borderRadius: radius.sm }}
    />
  );
}

export function CoverPicker({
  value,
  preview,
  onChange,
  disabled,
}: {
  value?: string;
  preview?: string;
  onChange: (value?: string, preview?: string) => void;
  disabled: boolean;
}) {
  const { t } = useLocalization();
  const colors = useAppColors();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  async function pick() {
    setLoading(true);
    setError(false);
    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.82,
        exif: false,
      });
      if (!result.canceled) onChange(undefined, result.assets[0].uri);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }
  return (
    <View style={{ gap: spacing.sm }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        disabled={disabled || loading}
        onPress={() => setOpen(!open)}
        style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}
      >
        <WorkoutCover
          coverId={value}
          preview={preview}
          style={{ width: 72, height: 56, borderRadius: radius.sm }}
        />
        <Text
          style={{ ...typography.headline, flex: 1, color: colors.textPrimary }}
        >
          {t('raw.cover')}
        </Text>
        <DirectionalIcon
          name={open ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.accentText}
        />
      </Pressable>
      {open ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {coverIds.map((id) => {
              const selected = value === id && !preview;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={t('raw.cover') + ' ' + id}
                  accessibilityState={{ selected }}
                  disabled={disabled || loading}
                  onPress={() => {
                    setError(false);
                    onChange(selected ? undefined : id);
                  }}
                  style={{
                    width: '25%',
                    minHeight: 48,
                    aspectRatio: 1,
                    padding: 2,
                  }}
                >
                  <WorkoutCover
                    coverId={id}
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: radius.sm,
                      borderWidth: selected ? 3 : 0,
                      borderColor: colors.primary,
                    }}
                  />
                  {selected ? (
                    <View
                      style={{
                        position: 'absolute',
                        right: 4,
                        top: 4,
                        borderRadius: 12,
                        backgroundColor: colors.primary,
                      }}
                    >
                      <DirectionalIcon
                        name="checkmark"
                        size={20}
                        color={colors.surface}
                      />
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
          <AppButton
            secondary
            title={t(loading ? 'common.loading' : 'raw.photo')}
            disabled={disabled || loading}
            onPress={() => void pick()}
          />
          {error ? (
            <Text
              accessibilityRole="alert"
              style={{ color: colors.dangerText }}
            >
              {t('error.editorSave')}
            </Text>
          ) : null}
        </>
      ) : null}
    </View>
  );
}
