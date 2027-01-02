import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { type WorkoutSession, type WorkoutSuperset } from '@/lib/workout-model';
import { supersetHistory } from '@/lib/workout-supersets';
import { radius, spacing, typography } from '@/lib/theme';
import { formatNumber } from '@/lib/i18n/format';
import { GroupFooter, GroupHeader, GroupMarker } from './Superset';
import { useLocalization } from './LocalizationProvider';
import { LocalizedText as Text } from './LayoutDirection';
import { createThemedStyles } from './AppThemeProvider';

export function HistorySuperset({
  session,
  group,
  renderMember,
}: {
  session: WorkoutSession;
  group: WorkoutSuperset;
  renderMember: (index: number, round: number | undefined) => ReactNode;
}) {
  const { t, locale } = useLocalization();
  const styles = useStyles();
  const [selected, setSelected] = useState<number>();
  const { members, rounds } = supersetHistory(session, group);
  const completed = rounds.filter((r) => r.done === r.total).length;
  return (
    <View style={styles.frame} testID="history-superset">
      <GroupHeader count={members.length} />
      {rounds.length > 0 ? (
        <View style={styles.rounds}>
          <Text
            style={styles.summary}
            accessibilityLabel={t('workout.hiitProgress', {
              completed,
              total: rounds.length,
            })}
          >
            {t('workout.rounds')} · {formatNumber(locale, completed)} /{' '}
            {formatNumber(locale, rounds.length)}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.picker}
          >
            {[undefined, ...rounds.keys()].map((index) => {
              const active = selected === index;
              const label =
                index === undefined
                  ? t('filter.all')
                  : formatNumber(locale, index + 1);
              return (
                <Pressable
                  key={index ?? 'all'}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={
                    index === undefined
                      ? label
                      : t('workout.rounds') +
                        ' ' +
                        label +
                        ' · ' +
                        t('workout.reviewSets', {
                          ratio:
                            formatNumber(locale, rounds[index].done) +
                            '/' +
                            formatNumber(locale, rounds[index].total),
                        })
                  }
                  onPress={() => setSelected(index)}
                  style={[styles.chip, active && styles.selected]}
                >
                  <Text style={[styles.label, active && styles.ink]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}
      {members.map(({ exercise, index }, position) => (
        <View key={exercise.id} style={styles.row}>
          <GroupMarker index={position} count={members.length} />
          <View style={styles.results}>{renderMember(index, selected)}</View>
        </View>
      ))}
      <GroupFooter group={group} />
    </View>
  );
}
const useStyles = createThemedStyles((c) => ({
  frame: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: c.primary,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.xs,
  },
  rounds: { gap: spacing.xs, paddingVertical: spacing.sm },
  summary: { ...typography.footnote, color: c.textSecondary },
  picker: { gap: spacing.xs },
  chip: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: c.primaryTint,
  },
  selected: { backgroundColor: c.primary },
  label: { ...typography.headline, color: c.textPrimary },
  ink: { color: c.background },
  row: { flexDirection: 'row', alignItems: 'center' },
  results: { flex: 1, paddingBottom: spacing.sm },
}));
