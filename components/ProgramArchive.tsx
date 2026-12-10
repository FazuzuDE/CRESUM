import { useState } from 'react';
import { View } from 'react-native';
import { createThemedStyles } from './AppThemeProvider';
import { LocalizedText as Text } from './LayoutDirection';
import { AppButton } from './AppButton';
import { AppScrollView } from './AppScrollView';
import { GlassCard } from './GlassCard';
import { ScreenModal } from './ScreenModal';
import { useLocalization } from './LocalizationProvider';
import {
  isAssignmentWorkout,
  type ProgramAssignment,
} from '@/lib/training-programs/assignment';
import type { WorkoutSession } from '@/lib/workout-model';
import { programTitle } from '@/lib/i18n/program';
import { formatDate } from '@/lib/i18n/format';
import { spacing, typography } from '@/lib/theme';

export function ProgramArchive({
  assignment,
  archived,
  activeWorkout,
  busy,
  change,
  onClose,
}: {
  assignment?: ProgramAssignment | null;
  archived: readonly ProgramAssignment[];
  activeWorkout: WorkoutSession | null;
  busy: boolean;
  change: (id: string, operation: 'archive' | 'restore') => Promise<boolean>;
  onClose: () => void;
}) {
  const { t, locale } = useLocalization();
  const s = useStyles();
  const [confirmId, setConfirmId] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const close = () => {
    if (!saving) onClose();
  };
  const submit = async (id: string, operation: 'archive' | 'restore') => {
    if (busy || saving) return;
    setSaving(true);
    setError(false);
    try {
      if (await change(id, operation)) setConfirmId(undefined);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };
  const workoutInProgress =
    assignment && isAssignmentWorkout(assignment, activeWorkout);

  return (
    <ScreenModal
      visible
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={close}
    >
      <AppScrollView
        branded
        back={{ onPress: close }}
        style={s.background}
        contentContainerStyle={s.content}
      >
        <Text accessibilityRole="header" style={s.heading}>
          {t('plan.archiveTitle')}
        </Text>
        {error ? (
          <Text accessibilityRole="alert" style={s.body}>
            {t('error.workoutOperation')}
          </Text>
        ) : null}
        {assignment ? (
          <GlassCard style={s.card}>
            <Text style={s.body}>{t('plan.title')}</Text>
            <Text style={s.name}>
              {programTitle(t, locale, assignment.program)}
            </Text>
            {workoutInProgress ? (
              <Text style={s.body}>{t('plan.archiveActiveWorkout')}</Text>
            ) : confirmId === assignment.id ? (
              <View style={s.card}>
                <Text style={s.body}>{t('plan.archiveConfirm')}</Text>
                <AppButton
                  title={t('plan.archiveAction')}
                  onPress={() => void submit(assignment.id, 'archive')}
                  disabled={busy || saving}
                />
                <AppButton
                  title={t('common.cancel')}
                  secondary
                  onPress={() => {
                    setConfirmId(undefined);
                    setError(false);
                  }}
                  disabled={saving}
                />
              </View>
            ) : (
              <AppButton
                title={t('plan.archiveAction')}
                secondary
                disabled={busy || saving}
                onPress={() => {
                  setError(false);
                  setConfirmId(assignment.id);
                }}
              />
            )}
          </GlassCard>
        ) : null}
        {assignment && archived.length ? (
          <Text style={s.body}>{t('plan.archiveRestoreConflict')}</Text>
        ) : null}
        {archived.map((program) => {
          const title = programTitle(t, locale, program.program);
          const date = formatDate(
            locale,
            new Date(`${program.startDate}T00:00:00`).getTime(),
          );
          return (
            <GlassCard key={program.id} style={s.card}>
              <Text style={s.name}>{title}</Text>
              <Text style={s.body}>{date}</Text>
              <AppButton
                title={t('profile.restore')}
                accessibilityLabel={t('profile.restoreLabel', {
                  name: [title, date].join(' · '),
                })}
                secondary
                disabled={busy || saving || !!assignment}
                onPress={() => void submit(program.id, 'restore')}
              />
            </GlassCard>
          );
        })}
      </AppScrollView>
    </ScreenModal>
  );
}

const useStyles = createThemedStyles((colors) => ({
  background: { backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  card: { gap: spacing.sm },
  heading: { ...typography.title1, color: colors.textPrimary },
  name: { ...typography.headline, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
}));
