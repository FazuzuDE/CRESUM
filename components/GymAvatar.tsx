import { useState } from 'react';
import { View, Pressable } from 'react-native';
import type { GymProfile } from '@/lib/gym-profiles';
import { gymChains } from '@/lib/gym-avatars';
import { isPhotoId } from '@/lib/workout-cover';
import { spacing, radius, typography } from '@/lib/theme';
import { useAppColors } from './AppThemeProvider';
import { AppButton } from './AppButton';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { GlassDialog } from './GlassDialog';
import { ContentScrollView } from './ContentScrollView';
import { WorkoutCover, pickLocalPhoto } from './WorkoutCover';

export function GymAvatar({
  gym,
  preview,
  size = 60,
}: {
  gym: Pick<GymProfile, 'name' | 'avatar'>;
  preview?: string;
  size?: number;
}) {
  const c = useAppColors();
  const dims = { width: size, height: size, borderRadius: radius.md };
  if (preview || isPhotoId(gym.avatar))
    return <WorkoutCover style={dims} coverId={gym.avatar} preview={preview} />;
  const badge =
    gym.avatar ??
    gymChains.find((n) => gym.name.toLowerCase().startsWith(n.toLowerCase()));
  const compact = size < 50;
  // Long chain names have a full label next to the badge in the picker.
  const mark =
    compact && badge && badge.length > 5
      ? badge
          .split(/[ ./-]+/)
          .filter(Boolean)
          .map((part) => part[0])
          .join('')
          .slice(0, 3)
          .toUpperCase()
      : badge;
  return (
    <View
      style={[
        dims,
        {
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: c.primaryTint,
          padding: spacing.xxs,
        },
      ]}
    >
      {badge ? (
        <Text
          adjustsFontSizeToFit
          numberOfLines={compact ? 1 : 2}
          style={{
            ...typography.headline,
            color: c.accentText,
            textAlign: 'center',
            fontSize: compact
              ? mark && mark.length >= 5
                ? 10
                : 12
              : size > 65
                ? 20
                : 14,
          }}
        >
          {mark}
        </Text>
      ) : (
        <Icon name="barbell-outline" size={size / 2} color={c.accentText} />
      )}
    </View>
  );
}
export function GymAvatarField({
  gym,
  preview,
  disabled,
  change,
}: {
  gym: GymProfile;
  preview?: string;
  disabled: boolean;
  change: (brand?: string, photo?: string) => void;
}) {
  const [open, show] = useState(false),
    [busy, wait] = useState(false),
    [failed, fail] = useState(false);
  const c = useAppColors(),
    { t } = useLocalization();
  const pick = async () => {
    wait(true);
    fail(false);
    try {
      const photo = await pickLocalPhoto();
      if (photo) {
        change(undefined, photo);
        show(false);
      }
    } catch {
      fail(true);
    } finally {
      wait(false);
    }
  };
  return (
    <>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={() => show(true)}
        style={{ alignItems: 'center', gap: spacing.xs }}
      >
        <GymAvatar gym={gym} preview={preview} size={88} />
        <Text style={{ color: c.accentText, ...typography.subheadline }}>
          {t('raw.photo')}
        </Text>
      </Pressable>
      {open ? (
        <GlassDialog
          onClose={() => {
            if (!busy) show(false);
          }}
        >
          <ContentScrollView contentContainerStyle={{ gap: spacing.sm }}>
            <AppButton
              title={t('raw.photo')}
              disabled={busy}
              onPress={() => void pick()}
            />
            {failed ? (
              <Text accessibilityRole="alert" style={{ color: c.dangerText }}>
                {t('error.editorSave')}
              </Text>
            ) : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {gymChains.map((name) => (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  accessibilityLabel={name}
                  accessibilityState={{ selected: gym.avatar === name }}
                  disabled={busy}
                  onPress={() => {
                    change(name);
                    show(false);
                  }}
                  style={{
                    width: '33.33%',
                    alignItems: 'center',
                    paddingVertical: spacing.xs,
                  }}
                >
                  <GymAvatar gym={{ name, avatar: name }} />
                  <Text
                    style={{
                      ...typography.caption,
                      textAlign: 'center',
                      color: c.textPrimary,
                    }}
                  >
                    {name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ContentScrollView>
          <AppButton
            title={t('common.cancel')}
            disabled={busy}
            secondary
            onPress={() => show(false)}
          />
        </GlassDialog>
      ) : null}
    </>
  );
}
