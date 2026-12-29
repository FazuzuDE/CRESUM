import { slotLabel } from '@/lib/i18n/slot-label';
import { useState, useEffect } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { LocalizedText as Text, DirectionalIcon } from './LayoutDirection';
import { ExerciseArtwork } from './ExerciseArtwork';
import { createThemedStyles, useAppTheme } from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';
import { catalogLabel } from '@/lib/i18n/catalog';
import { formatNumber } from '@/lib/i18n/format';
import { findExercise } from '@/lib/exercise-library';
import { finishReview } from '@/lib/finish-review';
import { duration } from '@/lib/workout-time';
import type { WorkoutSession } from '@/lib/workout-model';
import { spacing, typography } from '@/lib/theme';

type Row = ReturnType<typeof finishReview>['completed'][number];

export function FinishReview({ session }: { session: WorkoutSession }) {
  const { t, locale } = useLocalization();
  const light = useAppTheme().palette === 'light';
  const s = useStyles();
  const [selected, select] = useState<string>();
  const [, refresh] = useState(0);
  const running = session.exercises.some(
    (e) => e.cardio?.startedAt !== undefined,
  );
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => refresh((i) => i + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);
  const { done, total, percent, completed, pending } = finishReview(session);
  const detail = completed.find((r) => r.exercise.id === selected);
  const ratio = (done: number, total: number) =>
    t('workout.reviewCount', { done, total });
  const count = (row: Row) =>
    row.elapsed === undefined
      ? ratio(row.count, row.planned)
      : duration(row.elapsed) +
        ' / ' +
        duration(row.exercise.cardio!.goalSeconds * 1000);
  const name = ({ exercise }: Row) =>
    catalogLabel(locale, 'exercise', exercise.libraryId, exercise.name);
  const color =
    percent === 100
      ? light
        ? '#087638'
        : '#43DC80'
      : percent !== null && percent >= 80
        ? light
          ? '#546D00'
          : '#D9FC53'
        : percent !== null && percent >= 50
          ? light
            ? '#995500'
            : '#FFC26A'
          : light
            ? '#BC302D'
            : '#FF8583';
  function artwork({ exercise, complete }: Row) {
    return (
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <ExerciseArtwork
          startOnly
          imageKey={
            findExercise(exercise.libraryId)?.imageKey ?? exercise.libraryId
          }
          size={complete ? 50 : 44}
        />
        <View
          style={[
            s.badge,
            { backgroundColor: complete ? '#087638' : '#BC302D' },
          ]}
        >
          <DirectionalIcon
            name={complete ? 'checkmark' : 'close'}
            size={16}
            color="white"
          />
        </View>
      </View>
    );
  }
  return (
    <View style={s.sheet}>
      {percent !== null ? (
        <View style={s.row}>
          <Text style={s.heading}>
            {t('workout.reviewSets', { ratio: ratio(done, total) })}
          </Text>
          <Text style={[typography.title3, { color }]}>
            {formatNumber(locale, percent)}%
          </Text>
        </View>
      ) : null}
      {completed.length ? (
        <>
          <Text style={s.label}>{t('workout.reviewComplete')}</Text>
          <View style={s.grid}>
            {completed.map((row) => (
              <Pressable
                key={row.exercise.id}
                accessibilityRole="button"
                accessibilityState={{ expanded: row === detail }}
                accessibilityLabel={[
                  name(row),
                  count(row),
                  t('workout.reviewComplete'),
                ].join(', ')}
                style={s.cell}
                onPress={() =>
                  select(row === detail ? undefined : row.exercise.id)
                }
              >
                {artwork(row)}
              </Pressable>
            ))}
          </View>
          {detail ? (
            <Text accessibilityLiveRegion="polite" style={s.name}>
              {name(detail)} · {count(detail)}
            </Text>
          ) : null}
        </>
      ) : null}
      {pending.length || session.pendingSlots?.length ? (
        <Text style={s.label}>{t('workout.reviewPending')}</Text>
      ) : null}
      {session.pendingSlots?.map((item) => (
        <View key={item.id} style={s.row}>
          <Text style={s.name}>{slotLabel(item.intent, locale, t)}</Text>
          <Text style={s.count}>
            {t('editor.setCount', { count: item.sets })}
          </Text>
        </View>
      ))}
      {pending.map((row) => (
        <View
          key={row.exercise.id}
          style={s.row}
          accessible
          accessibilityLabel={[
            name(row),
            count(row),
            t('workout.reviewPending'),
          ].join(', ')}
        >
          {artwork(row)}
          <Text style={s.name}>{name(row)}</Text>
          <Text style={s.count}>{count(row)}</Text>
        </View>
      ))}
    </View>
  );
}
const useStyles = createThemedStyles((c) => ({
  sheet: { gap: spacing.xs, paddingHorizontal: spacing.xs },
  heading: {
    ...typography.subheadline,
    fontWeight: '600',
    color: c.textPrimary,
    flex: 1,
  },
  label: { ...typography.footnote, fontWeight: '600', color: c.textSecondary },
  name: {
    ...typography.subheadline,
    color: c.textPrimary,
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  count: {
    ...typography.subheadline,
    color: c.textPrimary,
    maxWidth: '50%',
    flexShrink: 0,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: c.separator,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 12,
    paddingBottom: spacing.xs,
  },
  cell: { width: '25%', alignItems: 'center' },
  badge: {
    position: 'absolute',
    end: -3,
    bottom: -3,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: c.separator,
  },
}));
