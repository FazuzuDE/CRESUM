import { useRef, useState } from 'react';
import manifest from '../app.json';
import { Platform, Share } from 'react-native';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { LocalizedText as Text, LocalizedTextInput } from './LayoutDirection';
import { AppScrollView } from './AppScrollView';
import { AppButton } from './AppButton';
import { GlassCard } from './GlassCard';
import { useLocalization } from './LocalizationProvider';
import { spacing, typography } from '@/lib/theme';
import { displayAppVersion } from '@/lib/app-version';

export function FeedbackPage({
  version,
  onBack,
}: {
  version?: string;
  onBack: () => void;
}) {
  const { t } = useLocalization();
  const colors = useAppColors();
  const s = useStyles();
  const [message, setMessage] = useState('');
  const [details, setDetails] = useState(false);
  const [failed, setFailed] = useState(false);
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
  async function share() {
    const body = message.trim();
    if (!body || pending.current) return;
    pending.current = true;
    setBusy(true);
    setFailed(false);
    try {
      await Share.share({
        message: details ? body + '\n\n' + diagnostics : body,
      });
    } catch {
      setFailed(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <AppScrollView
      branded
      dockAware
      contentContainerStyle={s.page}
      back={{ accessibilityLabel: t('profile.back'), onPress: onBack }}
    >
      <Text accessibilityRole="header" style={s.title}>
        {t('feedback.title')}
      </Text>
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
          onPress={() => setDetails(!details)}
        />
        {details && (
          <Text selectable style={s.label}>
            {diagnostics}
          </Text>
        )}
      </GlassCard>
      {failed && (
        <Text accessibilityRole="alert" style={s.error}>
          {t('feedback.error')}
        </Text>
      )}
      <AppButton
        disabled={busy || !message.trim()}
        title={t('feedback.share')}
        onPress={() => void share()}
      />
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
  error: { ...typography.footnote, color: colors.danger },
}));
