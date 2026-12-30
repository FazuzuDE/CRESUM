import { createThemedStyles } from '@/components/AppThemeProvider';
import { Platform } from 'react-native';
import {
  LocalizedText as Text,
  useLayoutDirection,
} from '@/components/LayoutDirection';
import { ContentScrollView } from './ContentScrollView';
import { GlassDialog } from './GlassDialog';
import { spacing, typography } from '@/lib/theme';
import { AppButton } from './AppButton';
import { useLocalization } from './LocalizationProvider';

export function Confirmation({
  visible,
  title,
  message,
  review,
  confirmLabel,
  startAction,
  cancelLabel,
  busy = false,
  busyLabel,
  error,
  destructive = false,
  opaque = false,
  transparency,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  review?: React.ReactNode;
  confirmLabel: string;
  startAction?: boolean;
  cancelLabel: string;
  busy?: boolean;
  busyLabel?: string;
  error?: string;
  destructive?: boolean;
  opaque?: boolean;
  transparency?: number;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const s = useStyles();
  const { t } = useLocalization();
  // Web resolves logical start/end from the portal's locale context. CSS
  // direction alone leaves the thumb opposite the armed edge in RTL.
  const direction = useLayoutDirection();
  const webDirection = Platform.OS === 'web' ? { dir: direction } : {};
  const actions = (
    <>
      <AppButton
        startAction={startAction}
        title={busy ? (busyLabel ?? t('workout.saving')) : confirmLabel}
        disabled={busy}
        destructive={destructive}
        onPress={onConfirm}
      />
      <AppButton
        title={cancelLabel}
        swipeBack
        disabled={busy}
        secondary
        onPress={onCancel}
      />
    </>
  );
  return (
    <GlassDialog
      visible={visible}
      opaque={opaque}
      transparency={review ? Math.min(transparency ?? 26.5, 4) : transparency}
      onClose={() => {
        if (!busy) onCancel();
      }}
    >
      <ContentScrollView
        {...webDirection}
        style={s.scroll}
        contentContainerStyle={s.content}
      >
        {review ? (
          <Text style={s.reviewTitle}>{title}</Text>
        ) : (
          <Text style={s.title}>{title}</Text>
        )}

        {!review ? <Text style={s.body}>{message}</Text> : null}
        {error ? (
          <Text accessibilityRole="alert" style={s.body}>
            {error}
          </Text>
        ) : null}
        {review}
        {review ? <Text style={s.note}>{message}</Text> : null}
        {!review ? actions : null}
      </ContentScrollView>
      {review ? actions : null}
    </GlassDialog>
  );
}
const useStyles = createThemedStyles((colors) => ({
  reviewTitle: { ...typography.title2, color: colors.textPrimary },
  note: { ...typography.footnote, color: colors.textSecondary },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { gap: spacing.sm },
  title: { ...typography.title1, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textPrimary },
}));
