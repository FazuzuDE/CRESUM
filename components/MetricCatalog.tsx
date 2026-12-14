import { useState, useMemo } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { useAppColors, createThemedStyles } from './AppThemeProvider';
import { spacing, radius, typography } from '@/lib/theme';
import { searchLocalizedExercises } from '@/lib/i18n/catalog';
import { exerciseLibrary, findExercise } from '@/lib/exercise-library';
import {
  kindsFor,
  totals,
  windows,
  type Metric,
  type MetricKind,
} from '@/lib/widget-metrics';
import {
  MetricArt,
  metricKind,
  metricTitle,
  windowTitle,
} from './MetricWidget';
import { SegmentedControl } from './SegmentedControl';
import { AppButton } from './AppButton';
import { ExerciseArtwork } from './ExerciseArtwork';

// The generic historical cable exercises have no dedicated artwork. Use a
// representative approved variant only for the preview; keep their metric IDs.
export function metricExerciseThumbnailKey(imageKey: string): string {
  switch (imageKey) {
    case 'seated-cable-row':
      return 'seated-cable-row-close-neutral-v-handle';
    case 'lat-pulldown':
      return 'lat-pulldown-wide-pronated-bar';
    default:
      return imageKey;
  }
}

export function MetricCatalog({
  add,
  back,
}: {
  add: (spec: Metric) => void;
  back: () => void;
}) {
  const { t, locale } = useLocalization();
  const c = useAppColors(),
    s = styles();
  const [query, setQuery] = useState('');
  const entries = useMemo(() => {
    const exercises = query.trim()
      ? searchLocalizedExercises({ query }, locale, true)
      : exerciseLibrary;
    const all: Metric[] = [
      ...totals.map((kind) => ({ kind, period: '4W' as const })),
      ...exercises.map((e) => ({
        kind: kindsFor(e.id)[0],
        exercise: e.id,
        period: '4W' as const,
      })),
    ];
    return all.filter(
      (m) =>
        m.exercise ||
        metricTitle(t, locale, m)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    );
  }, [query, locale, t]);
  return (
    <>
      <AppButton secondary swipeBack title={t('home.cancel')} onPress={back} />
      <Text accessibilityRole="header" style={s.title}>
        {t('home.addWidgets')}
      </Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        accessibilityLabel={t('library.searchLabel')}
        placeholder={t('library.searchPlaceholder')}
        placeholderTextColor={c.textSecondary}
        style={s.input}
      />
      {!entries.length ? (
        <Text style={s.title}>{t('library.emptyHint')}</Text>
      ) : null}
      <FlatList
        data={entries}
        key={query}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(spec) => spec.exercise ?? spec.kind}
        contentContainerStyle={{ gap: spacing.md }}
        renderItem={({ item: spec }) => {
          const name = metricTitle(t, locale, spec);
          const exercise = spec.exercise ? findExercise(spec.exercise) : null;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('library.add') + ' · ' + name}
              style={({ pressed }) => [s.row, pressed && { opacity: 0.7 }]}
              onPress={() => add(spec)}
            >
              <View
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                {exercise ? (
                  <ExerciseArtwork
                    imageKey={metricExerciseThumbnailKey(exercise.imageKey)}
                    size={spacing.xxxl}
                  />
                ) : (
                  <MetricArt spec={spec} size={spacing.xxxl} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.label}>{name}</Text>
                {spec.exercise ? (
                  <Text style={s.sub}>{metricKind(t, spec.kind)}</Text>
                ) : null}
              </View>
              <Icon name="add-outline" color={c.primary} size={24} />
            </Pressable>
          );
        }}
      />
    </>
  );
}
export function MetricOptions({
  spec,
  change,
  disabled,
}: {
  spec: Metric;
  change: (m: Metric) => void;
  disabled: boolean;
}) {
  const { t } = useLocalization();
  const s = styles();
  const kinds = spec.exercise ? kindsFor(spec.exercise) : totals;
  return (
    <>
      {kinds.length > 1 ? (
        <>
          <Text style={s.sub}>{t('stats.metricGroup')}</Text>
          <SegmentedControl<MetricKind>
            accessibilityLabel={t('stats.metricGroup')}
            disabled={disabled}
            value={spec.kind}
            options={kinds.map((value) => ({
              value,
              label: metricKind(t, value),
            }))}
            onChange={(kind) => change({ ...spec, kind })}
          />
        </>
      ) : null}
      <Text style={s.sub}>{t('progress.periodGroup')}</Text>
      <SegmentedControl
        accessibilityLabel={t('progress.periodGroup')}
        disabled={disabled}
        value={spec.period}
        options={windows.map((value) => ({
          value,
          label: windowTitle(t, value),
        }))}
        onChange={(period) => change({ ...spec, period })}
      />
    </>
  );
}
const styles = createThemedStyles((c) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderColor: c.separator,
  },
  input: {
    ...typography.body,
    color: c.textPrimary,
    padding: spacing.md,
    backgroundColor: c.surface,
    borderRadius: radius.md,
  },
  title: { ...typography.title2, color: c.textPrimary },
  label: { ...typography.headline, color: c.textPrimary },
  sub: { ...typography.subheadline, color: c.textSecondary },
}));
