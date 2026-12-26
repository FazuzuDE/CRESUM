import { createThemedStyles } from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { formatDate } from '@/lib/i18n/format';
import { View } from 'react-native';
import { AppButton } from './AppButton';
import type { HistorySyncSnapshot } from '@/lib/sync/history-coordinator';
import { spacing, typography } from '@/lib/theme';
import type {
  HistoryComparison,
  HistoryConflictSummary,
} from '@/lib/sync/history-resolver';
import type { ResolutionChoice } from '@/lib/sync/history-rpc';
export type HistoryReviewActions = {
  conflicts(): Promise<HistoryConflictSummary[]>;
  compare(id: string): Promise<HistoryComparison>;
  resolve(view: HistoryComparison, choice: ResolutionChoice): Promise<void>;
  sync(): Promise<void>;
};
export type HistorySyncControls = {
  snapshot: HistorySyncSnapshot;
  onEnable: () => void;
  onSync: () => void;
  review?: HistoryReviewActions;
  onReview?: () => void;
};

const states = {
  disabled: ['sync.off', 'phone-portrait-outline', 'textSecondary'],
  paused: ['sync.paused', 'pause-circle-outline', 'warning'],
  pending: ['sync.pending', 'cloud-upload-outline', 'warning'],
  synced: ['sync.synced', 'cloud-done-outline', 'success'],
  syncing: ['sync.syncing', 'sync-outline', 'primary'],
  unavailable: ['sync.unavailable', 'cloud-outline', 'textSecondary'],
  error: ['sync.error', 'alert-circle-outline', 'danger'],
  conflict: ['sync.different', 'git-compare-outline', 'warning'],
  auth: ['sync.signIn', 'person-outline', 'textSecondary'],
} as const;
function syncState({ status, kind }: HistorySyncSnapshot) {
  return kind === 'auth' || kind === 'conflict' ? kind : status;
}
export function WorkoutSyncStatus({
  snapshot,
  workoutId,
  signedOut,
}: {
  snapshot: HistorySyncSnapshot;
  workoutId: string;
  signedOut: boolean;
}) {
  const s = useStyles();
  const { t } = useLocalization();
  const state = signedOut ? 'auth' : syncState(snapshot);
  // Account-wide success cannot vouch for a different owner's workout.
  if (state === 'synced' && !snapshot.confirmedIds?.has(workoutId)) return null;
  const [key, icon, color] = states[state];
  return (
    <View style={s.recap}>
      <Ionicons accessible={false} name={icon} size={20} style={s[color]} />
      <Text accessibilityLiveRegion="polite" style={[s.copy, s.flex]}>
        {t(key)}
      </Text>
    </View>
  );
}
export function HistorySyncPanel({
  snapshot,
  onEnable,
  onSync,
  review,
  onReview,
}: HistorySyncControls) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { status, kind, lastFullSyncAt } = snapshot;
  const [key, icon, color] = states[syncState(snapshot)];
  const detail =
    status === 'disabled'
      ? 'sync.offHint'
      : status === 'paused'
        ? 'sync.pausedHint'
        : status === 'synced'
          ? 'sync.syncedHint'
          : kind === 'conflict'
            ? 'sync.conflictHint'
            : kind === 'unsupported'
              ? 'equipment.syncPending'
              : kind === 'auth'
                ? 'sync.authHint'
                : kind === 'invalid'
                  ? 'sync.invalidHint'
                  : 'sync.localHint';
  const compare = kind === 'conflict' && review && onReview;
  const enable = status === 'disabled' || status === 'paused';
  const action = compare
    ? 'sync.review'
    : status === 'disabled'
      ? 'sync.enable'
      : status === 'paused'
        ? 'sync.resume'
        : status === 'error'
          ? 'common.retry'
          : status === 'syncing'
            ? 'sync.syncing'
            : 'sync.now';
  return (
    <View style={s.root}>
      <View style={s.row}>
        <Ionicons accessible={false} name={icon} size={24} style={s[color]} />
        <View style={s.flex}>
          <Text style={s.title} accessibilityLiveRegion="polite">
            {t(key)}
          </Text>
          <Text style={s.copy}>{t(detail)}</Text>
        </View>
      </View>
      {status !== 'disabled' && status !== 'unavailable' && kind !== 'auth' ? (
        <View style={s.time}>
          <Text style={s.label}>{t('sync.lastFull')}</Text>
          <Text style={s.stamp}>
            {lastFullSyncAt
              ? formatDate(locale, lastFullSyncAt, {
                  day: 'numeric',
                  month: 'short',
                  year:
                    new Date(lastFullSyncAt).getFullYear() ===
                    new Date().getFullYear()
                      ? undefined
                      : 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : t('sync.never')}
          </Text>
        </View>
      ) : null}
      <AppButton
        title={t(action)}
        disabled={status === 'syncing' || status === 'unavailable'}
        onPress={compare || (enable ? onEnable : onSync)}
      />
    </View>
  );
}
const useStyles = createThemedStyles((colors) => ({
  root: {
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.separator,
    paddingTop: spacing.md,
  },
  flex: { flex: 1, minWidth: 0, gap: spacing.xxs },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs },
  recap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingStart: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.separator,
    paddingBottom: spacing.sm,
  },
  title: { ...typography.headline, color: colors.textPrimary },
  copy: { ...typography.subheadline, color: colors.textSecondary },
  time: { gap: spacing.xxs },
  label: { ...typography.footnote, color: colors.textSecondary },
  stamp: {
    ...typography.subheadline,
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  success: { color: colors.success },
  primary: { color: colors.primary },
  danger: { color: colors.danger },
  warning: { color: colors.warning },
  textSecondary: { color: colors.textSecondary },
}));
