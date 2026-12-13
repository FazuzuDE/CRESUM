import { useRef, useState } from 'react';
import { View } from 'react-native';
import { presentAppError } from '@/lib/i18n/errors';
import { spacing, typography } from '@/lib/theme';
import { AppButton } from './AppButton';
import { Confirmation } from './Confirmation';
import { LocalizedText as Text } from './LayoutDirection';
import { createThemedStyles } from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';

export type CsvUndoControls = {
  batch?: { id: string; count: number; legacy?: boolean };
  onPrepare: (batchId: string) => Promise<string[]>;
  onUndo: (batchId: string, ids: readonly string[]) => Promise<number>;
};

export function CsvUndoAction({
  undo,
  disabled,
}: {
  undo?: CsvUndoControls;
  disabled: boolean;
}) {
  const { t } = useLocalization();
  const s = useStyles();
  const [confirm, setConfirm] = useState<{ id: string; ids: string[] }>();
  const [working, setWorking] = useState(false);
  const [unavailable, setUnavailable] = useState<string>();
  const [done, setDone] = useState<number>();
  const [error, setError] = useState<{ problem: unknown }>();
  const pending = useRef(false);
  const last = undo?.batch;
  const enabled = !!last?.count && !last.legacy && !disabled && !working;
  const prepare = async () => {
    if (!last || !undo || !enabled || pending.current) return;
    pending.current = true;
    setWorking(true);
    setDone(undefined);
    setError(undefined);
    setUnavailable(undefined);
    try {
      const ids = await undo.onPrepare(last.id);
      if (ids.length) setConfirm({ id: last.id, ids });
      else setUnavailable(last.id);
    } catch (problem) {
      setError({ problem });
    } finally {
      setWorking(false);
      pending.current = false;
    }
  };
  const run = async () => {
    if (
      !confirm ||
      !undo ||
      !enabled ||
      pending.current ||
      last?.id !== confirm.id
    )
      return;
    pending.current = true;
    setWorking(true);
    setError(undefined);
    try {
      setDone(await undo.onUndo(confirm.id, confirm.ids));
    } catch (problem) {
      setError({ problem });
    } finally {
      setConfirm(undefined);
      setWorking(false);
      pending.current = false;
    }
  };
  if (!last?.count && !working && done === undefined && !error) return null;
  return (
    <View style={s.section}>
      {last?.count && !last.legacy ? (
        <AppButton
          title={t('csv.undoImport')}
          onPress={() => void prepare()}
          disabled={!enabled}
          secondary
        />
      ) : null}
      {last?.legacy || (last && unavailable === last.id) ? (
        <Text style={s.copy} accessibilityLiveRegion="polite">
          {t('csv.undoUnavailable')}
        </Text>
      ) : null}
      {done !== undefined ? (
        <Text style={s.copy} accessibilityLiveRegion="polite">
          {t('csv.undoDone', { count: done })}
        </Text>
      ) : null}
      {error ? (
        <Text style={s.error} accessibilityRole="alert">
          {presentAppError(t, error.problem, 'error.localOperation')}
        </Text>
      ) : null}
      <Confirmation
        visible={!!confirm && (working || last?.id === confirm.id)}
        title={t('csv.undoImport')}
        message={
          confirm
            ? t('csv.undoQuestion', {
                count: confirm.ids.length,
              })
            : ''
        }
        confirmLabel={t('csv.undoImport')}
        cancelLabel={t('common.cancel')}
        busy={working}
        destructive
        opaque
        onCancel={() => setConfirm(undefined)}
        onConfirm={() => void run()}
      />
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  section: { gap: spacing.sm },
  copy: { ...typography.footnote, color: colors.textSecondary },
  error: { ...typography.body, color: colors.dangerText },
}));
