import { useRef, useState } from 'react';
import manifest from '../app.json';
import { Platform, Share, View } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { LocalizedText as Text, LocalizedTextInput } from './LayoutDirection';
import { AppScrollView } from './AppScrollView';
import { AppButton } from './AppButton';
import { GlassCard } from './GlassCard';
import { useLocalization } from './LocalizationProvider';
import { spacing, typography } from '@/lib/theme';
import { displayAppVersion } from '@/lib/app-version';
import {
  feedbackAttachmentCountLimit,
  feedbackAttachmentName,
  shareFeedbackWithAttachments,
  validateFeedbackAttachments,
} from '@/lib/feedback-attachments';

export function FeedbackPage({
  version,
  onBack,
  context,
}: {
  version?: string;
  context?: string;
  onBack: () => void;
}) {
  const { t } = useLocalization();
  const colors = useAppColors();
  const s = useStyles();
  const [message, setMessage] = useState('');
  const [details, setDetails] = useState(false);
  const [attachments, setAttachments] = useState<ImagePickerAsset[]>([]);
  const [error, setError] = useState<
    'feedback.error' | 'feedback.attachmentError'
  >();
  const canAttach = Platform.OS === 'ios' || Platform.OS === 'android';
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const app =
    version && /^\d+\.\d+\.\d+$/.test(version)
      ? manifest.expo.name + ' ' + displayAppVersion(version)
      : manifest.expo.name;
  const diagnostics =
    app +
    ' · ' +
    Platform.OS +
    (Platform.OS === 'ios' || Platform.OS === 'android'
      ? ' ' + Platform.Version
      : '');
  async function pickAttachments() {
    const remaining = feedbackAttachmentCountLimit - attachments.length;
    if (pending.current || remaining <= 0) return;
    pending.current = true;
    setBusy(true);
    setError(undefined);
    try {
      const {
        launchImageLibraryAsync,
        UIImagePickerPreferredAssetRepresentationMode,
      } = await import('expo-image-picker');
      const result = await launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsMultipleSelection: true,
        selectionLimit: remaining,
        preferredAssetRepresentationMode:
          UIImagePickerPreferredAssetRepresentationMode.Current,
      });
      if (result.canceled) return;

      const selected = [
        ...new Map(
          [...attachments, ...result.assets].map((asset) => [asset.uri, asset]),
        ).values(),
      ];
      validateFeedbackAttachments(selected);
      setAttachments(selected);
    } catch {
      setError('feedback.attachmentError');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  async function share() {
    const body = [context, message.trim()].filter(Boolean).join('\n\n');
    if ((!body && !attachments.length) || pending.current) return;
    pending.current = true;
    setBusy(true);
    setError(undefined);
    const payload = details
      ? [body, diagnostics].filter(Boolean).join('\n\n')
      : body;
    try {
      if (attachments.length)
        await shareFeedbackWithAttachments(payload, attachments);
      else await Share.share({ message: payload });
    } catch {
      setError('feedback.error');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  const form = (
    <>
      {context ? (
        <Text selectable style={s.label}>
          {context}
        </Text>
      ) : (
        <Text accessibilityRole="header" style={s.title}>
          {t('feedback.title')}
        </Text>
      )}
      <GlassCard style={s.card}>
        <Text style={s.label}>{t('feedback.prompt')}</Text>
        <LocalizedTextInput
          multiline
          maxLength={2000}
          accessibilityLabel={t('feedback.prompt')}
          value={message}
          onChangeText={setMessage}
          style={s.input}
          selectionColor={colors.textPrimary}
        />
        <AppButton
          presentation="choice"
          checked={details}
          selected={details}
          title={t('feedback.details')}
          disabled={busy}
          onPress={() => setDetails(!details)}
        />
        {details && (
          <Text selectable style={s.label}>
            {diagnostics}
          </Text>
        )}
      </GlassCard>
      {canAttach && (
        <GlassCard style={s.card}>
          <AppButton
            title={t('feedback.addMedia')}
            icon="attach-outline"
            presentation="settings"
            disabled={
              busy || attachments.length >= feedbackAttachmentCountLimit
            }
            onPress={() => void pickAttachments()}
          />
          <Text style={s.label}>{t('feedback.attachmentHint')}</Text>
          {attachments.map((asset) => (
            <View key={asset.uri} style={s.attachment}>
              <Text numberOfLines={2} style={[s.label, s.fileName]}>
                {feedbackAttachmentName(asset)}
              </Text>
              <AppButton
                title={t('feedback.removeMedia')}
                accessibilityLabel={t('feedback.removeMediaNamed', {
                  name: feedbackAttachmentName(asset),
                })}
                presentation="text"
                disabled={busy}
                onPress={() => {
                  setError(undefined);
                  setAttachments((current) =>
                    current.filter(({ uri }) => uri !== asset.uri),
                  );
                }}
              />
            </View>
          ))}
        </GlassCard>
      )}
      {error && (
        <Text accessibilityRole="alert" style={s.error}>
          {t(error)}
        </Text>
      )}
      <AppButton
        disabled={busy || (!context && !message.trim() && !attachments.length)}
        title={t(
          attachments.length ? 'feedback.shareWithMedia' : 'feedback.share',
        )}
        onPress={() => void share()}
      />
    </>
  );
  return context ? (
    form
  ) : (
    <AppScrollView
      branded
      dockAware
      contentContainerStyle={s.page}
      back={{ accessibilityLabel: t('profile.back'), onPress: onBack }}
    >
      {form}
    </AppScrollView>
  );
}
const useStyles = createThemedStyles((colors) => ({
  page: {
    padding: spacing.md,
    gap: spacing.lg,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  card: { gap: spacing.md },
  title: { ...typography.largeTitle, color: colors.textPrimary },
  label: { ...typography.subheadline, color: colors.textSecondary },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    minHeight: 100,
    padding: spacing.sm,
    textAlignVertical: 'top',
  },
  attachment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  fileName: { flex: 1 },
  error: { ...typography.footnote, color: colors.danger },
}));
