import { useWeightUnits } from './WeightUnitsProvider';
import { createThemedStyles } from '@/components/AppThemeProvider';
import { LocalizedText as Text } from '@/components/LayoutDirection';
import { ScreenModal } from './ScreenModal';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppScrollView } from './AppScrollView';
import { CalendarMonth } from './CalendarMonth';
import { GlassCard } from './GlassCard';
import { calendarTime } from '@/lib/picker-date';
import { volume } from '@/lib/workout-metrics';
import type { WorkoutSession } from '@/lib/workout-model';
import { spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
import { formatDate, formatWorkoutCompletion } from '@/lib/i18n/format';
import { localCalendarDay, workoutCompletionDay } from '@/lib/workout-time';

export function HomeCalendar({
  history,
  now,
  initialDate = now,
  onClose,
}: {
  history: WorkoutSession[];
  now: number;
  initialDate?: number;
  onClose: () => void;
}) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { mass } = useWeightUnits();
  const [selected, setSelected] = useState(() => {
    const d = new Date(initialDate);
    return calendarTime(d.getFullYear(), d.getMonth(), d.getDate());
  });
  const [month, setMonth] = useState(() => {
    const d = new Date(initialDate);
    return calendarTime(d.getFullYear(), d.getMonth(), 1);
  });
  const saved = history.filter(
    (s) => Number.isFinite(s.finishedAt) && s.finishedAt! <= now,
  );
  const counts: Record<number, number> = {};
  saved.forEach((s) => {
    const [year, month, date] = workoutCompletionDay(s).split('-').map(Number);
    const day = calendarTime(year, month - 1, date);
    counts[day] = (counts[day] ?? 0) + 1;
  });
  const sessions = saved
    .filter((s) => workoutCompletionDay(s) === localCalendarDay(selected))
    .sort((a, b) => a.finishedAt! - b.finishedAt!);
  return (
    <ScreenModal
      visible
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView edges={['left', 'right']} style={s.root}>
        <AppScrollView
          branded
          back={{ accessibilityLabel: t('calendar.close'), onPress: onClose }}
          contentContainerStyle={s.content}
        >
          <Text accessibilityRole="header" style={s.title}>
            {t('calendar.title')}
          </Text>
          <GlassCard>
            <CalendarMonth
              month={month}
              selected={selected}
              now={now}
              counts={counts}
              onSelect={setSelected}
              onMonth={(time) => {
                setMonth(time);
                setSelected(time);
              }}
            />
          </GlassCard>
          <Text accessibilityRole="header" style={s.date}>
            {formatDate(locale, selected, {
              dateStyle: 'full',
            })}
          </Text>
          {sessions.length ? (
            sessions.map((session) => (
              <GlassCard key={session.id}>
                <Text style={s.name}>{session.name}</Text>
                <Text style={s.context}>
                  {t('calendar.session', {
                    time: formatWorkoutCompletion(locale, session, {
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                    volume: t('home.volume', {
                      ...mass(volume(session)),
                    }),
                  })}
                </Text>
              </GlassCard>
            ))
          ) : (
            <Text style={s.context}>{t('calendar.empty')}</Text>
          )}
        </AppScrollView>
      </SafeAreaView>
    </ScreenModal>
  );
}
const useStyles = createThemedStyles((colors) => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.lg },
  title: { ...typography.largeTitle, color: colors.textPrimary },
  date: { ...typography.headline, color: colors.textPrimary },
  name: { ...typography.title3, color: colors.textPrimary },
  context: { ...typography.footnote, color: colors.textSecondary },
}));
