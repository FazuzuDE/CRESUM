import { useState, useMemo } from 'react';
import {
  Image,
  ScrollView,
  Platform,
  Pressable,
  View,
  type ImageStyle,
  type StyleProp,
} from 'react-native';
import { createWorkoutSnapshotId } from '@/lib/workout-snapshot-id';
import { coverIds, isPhotoId } from '@/lib/workout-cover';
import { spacing, radius, typography } from '@/lib/theme';
import { useAppColors } from './AppThemeProvider';
import { DirectionalIcon, LocalizedText as Text } from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { GlassDialog } from './GlassDialog';
import { LiquidPressable } from './LiquidFeedback';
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
function bundledCover(id?: string) {
  return id ? (images[coverIds.indexOf(id)] ?? grip) : grip;
}

// Metro and web can serve bundled assets over HTTP. Never prefetch a user
// URI or pass a local photo to the network cache. Native bundles are local.
export function prefetchWorkoutCovers(ids: readonly (string | undefined)[]) {
  if (!Image.resolveAssetSource || !Image.prefetch) return;
  const urls = new Set<string>();
  for (const id of ids) {
    if (isPhotoId(id)) continue;
    const uri = Image.resolveAssetSource(bundledCover(id))?.uri;
    if (uri && /^https?:\/\//i.test(uri)) urls.add(uri);
  }
  for (const uri of urls) void Image.prefetch(uri).catch(() => {});
}

function photoStorage() {
  type Storage = typeof import('expo-file-system');
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- Bundled covers need no native file access.
  const { Directory, File, Paths } = require('expo-file-system') as Storage;
  return { File, folder: new Directory(Paths.document, 'workout-covers') };
}

export function clearWorkoutPhotos() {
  if (Platform.OS === 'web') return;
  const { folder } = photoStorage();
  if (folder.exists) folder.delete();
}

export function storePhoto(uri: string) {
  const { File, folder } = photoStorage();
  folder.create({ intermediates: true, idempotent: true });
  const source = new File(uri);
  const id = createWorkoutSnapshotId() + source.extension.toLowerCase();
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
  const source = useMemo(() => {
    if (preview) return { uri: preview };
    if (!coverId || coverId === failed) return grip;
    if (!isPhotoId(coverId)) return bundledCover(coverId);
    try {
      const { File, folder } = photoStorage();
      return { uri: new File(folder, coverId).uri };
    } catch {
      return grip;
    }
  }, [coverId, preview, failed]);
  return (
    <Image
      testID={testID}
      accessible={false}
      source={source}
      fadeDuration={0}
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

type HeaderLayout = {
  layout?: import('@/lib/workout-model').WorkoutTemplate['coverStyle'];
  title?: string;
};
export function EditableCover({
  layout,
  title,
  value,
  preview,
  onPress,
  label,
  disabled,
  expanded,
  testID,
  compact = false,
}: {
  value?: string;
  preview?: string;
  onPress: () => void;
  label: string;
  disabled: boolean;
  expanded?: boolean;
  testID?: string;
  compact?: boolean;
} & HeaderLayout) {
  const c = useAppColors();
  return (
    <LiquidPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded, disabled }}
      testID={testID}
      disabled={disabled}
      onPress={onPress}
      corner={radius.md}
      style={{
        width: '100%',
        height: layout === 'compact' ? 80 : compact ? 128 : 196,
        borderRadius: radius.md,
        overflow: 'hidden',
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
      }}
    >
      <WorkoutCover
        coverId={value}
        preview={preview}
        style={{
          width: layout === 'compact' ? 80 : '100%',
          height: '100%',
          position: 'absolute',
          start: 0,
          borderRadius: radius.md,
        }}
      />
      {layout && layout !== 'photo' ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            start: layout === 'compact' ? 80 : 0,
            end: 0,
            bottom: 0,
            minHeight: layout === 'compact' ? 80 : 52,
            justifyContent: 'center',
            paddingStart: spacing.sm,
            paddingEnd: 56,
            backgroundColor: layout === 'poster' ? c.scrim : undefined,
          }}
        >
          <Text
            accessibilityRole="header"
            numberOfLines={2}
            style={{ ...typography.title2, color: c.textPrimary }}
          >
            {title}
          </Text>
        </View>
      ) : null}
      <View
        pointerEvents="none"
        style={{
          width: 34,
          height: 34,
          borderRadius: 17,
          margin: spacing.xs,
          alignItems: 'center',
          justifyContent: 'center',

          borderColor: c.separator,
          borderWidth: 1,
        }}
      >
        <View
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: 17,
            backgroundColor: c.background,
            opacity: 0.8,
          }}
        />
        <DirectionalIcon
          accessible={false}
          name="pencil-outline"
          size={18}
          color={c.accentText}
          style={{
            width: 20,
            height: 20,
            lineHeight: 20,
            textAlign: 'center',
            includeFontPadding: false,
          }}
        />
      </View>
    </LiquidPressable>
  );
}

export async function pickLocalPhoto() {
  type Picker = typeof import('expo-image-picker');
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- Load only on an explicit library request.
  const picker = require('expo-image-picker') as Picker;
  const result = await picker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.82,
    exif: false,
  });
  return result.canceled ? undefined : result.assets[0].uri;
}
export function CoverPicker({
  inline = false,
  layout,
  title,
  hero = false,
  value,
  preview,
  onChange,
  disabled,
}: {
  value?: string;
  preview?: string;
  hero?: boolean;
  inline?: boolean;
  onChange: (value?: string, preview?: string) => void;
  disabled: boolean;
} & HeaderLayout) {
  const { t } = useLocalization();
  const colors = useAppColors();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  async function pick() {
    setLoading(true);
    setError(false);
    try {
      const photo = await pickLocalPhoto();
      if (photo) {
        onChange(undefined, photo);
        if (hero) setOpen(false);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }
  const photoAction = (
    <>
      <AppButton
        secondary
        title={t(loading ? 'common.loading' : 'raw.photo')}
        disabled={disabled || loading}
        onPress={() => void pick()}
      />
      {error ? (
        <Text accessibilityRole="alert" style={{ color: colors.dangerText }}>
          {t('error.editorSave')}
        </Text>
      ) : null}
    </>
  );
  const options =
    open || inline ? (
      <View style={{ gap: spacing.sm }}>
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
                  onChange(selected && !hero ? undefined : id);
                  if (hero) setOpen(false);
                }}
                style={{
                  width: hero || inline ? '33.333%' : '25%',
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
        {hero ? null : photoAction}
      </View>
    ) : null;
  if (inline) return options;
  if (hero)
    return (
      <>
        <EditableCover
          testID="template-cover-picker"
          layout={layout}
          title={title}
          value={value}
          preview={preview}
          disabled={disabled || loading}
          expanded={open}
          label={t('raw.cover')}
          onPress={() => setOpen(true)}
        />
        {open ? (
          <GlassDialog
            onClose={() => {
              if (!loading) setOpen(false);
            }}
          >
            <View
              style={{ flexShrink: 1, gap: spacing.sm, padding: spacing.md }}
            >
              <Text
                accessibilityRole="header"
                style={{ ...typography.headline, color: colors.textPrimary }}
              >
                {t('raw.cover')}
              </Text>
              <ScrollView style={{ flexShrink: 1 }}>{options}</ScrollView>
              {photoAction}
              <AppButton
                title={t('editor.cancel')}
                secondary
                disabled={loading}
                onPress={() => setOpen(false)}
              />
            </View>
          </GlassDialog>
        ) : null}
      </>
    );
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
      {options}
    </View>
  );
}
