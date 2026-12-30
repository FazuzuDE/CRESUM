import { useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  compositionRows,
  type CompositionRow,
} from '@/lib/template-composition';
import type { TemplateDraft } from '@/lib/workout-templates';
import type { WorkoutOrderMove } from '@/lib/training-programs/exercise-order';
import { findExercise } from '@/lib/exercise-library';
import { catalogLabel } from '@/lib/i18n/catalog';
import { slotLabel } from '@/lib/i18n/slot-label';
import { spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import {
  DirectionalIcon as Icon,
  LocalizedText as Text,
} from './LayoutDirection';
import { AppScrollView } from './AppScrollView';
import { ContentScrollView } from './ContentScrollView';
import { ScreenModal } from './ScreenModal';
import { RawLibraryBar } from './RawLibrary';
import { GlassDialog } from './GlassDialog';
import { useSheetInset } from './popupLayout';
import { AppButton } from './AppButton';
import { useRawFace } from './RawPerformance';
import { EditableCover } from './WorkoutCover';
import { PlanArtwork } from './MetricWidget';
import { useProgramScroll } from './useProgramScroll';
import { ReorderableProgram } from './WorkoutProgram';
import { useWeightUnits } from './WeightUnitsProvider';
import type { PlannedSet } from '@/lib/workout-model';
import { formatEntryNumber } from '@/lib/i18n/format';

type Props = {
  draft: TemplateDraft;
  photo?: string;
  gym: ReactNode;
  saving: boolean;
  disabled: boolean;
  error?: string;
  back: () => void;
  details: () => void;
  add: () => void;
  newSlot: () => void;
  edit: (row: CompositionRow) => void;
  remove: (row: CompositionRow) => void;
  move: (request: WorkoutOrderMove) => void;
  save: () => void;
  children: ReactNode;
};

export function TemplateComposition({
  draft,
  photo,
  gym,
  saving,
  disabled,
  error,
  back,
  details,
  add,
  newSlot,
  edit,
  remove,
  move,
  save,
  children,
}: Props) {
  const { t, locale } = useLocalization(),
    s = useStyles(),
    c = useAppColors(),
    face = useRawFace(true),
    paddingHorizontal = useSheetInset();
  const { entry, label } = useWeightUnits();
  const {
    attachRef,
    control,
    dragging,
    onLayout,
    onContentSizeChange,
    onScroll,
  } = useProgramScroll();
  const suppressTapRef = useRef(0);
  const [menu, open] = useState<string>();
  const rows = compositionRows(draft);
  const count = t('editor.exercises', { count: rows.length });
  const total = t('editor.setCount', {
    count: rows.reduce((sum, row) => sum + row.sets, 0),
  });
  const blocked = disabled || dragging;
  const close = () => {
    if (!blocked) back();
  };
  const items = rows.map((row) => {
    const id = row.exerciseIds[0],
      slot = row.slot;
    const exercise = slot ? undefined : findExercise(id);
    const plan = draft.plannedExercises?.find((p) => p.exerciseId === id);
    const name = slot
      ? slotLabel(slot.intent, locale, t)
      : (row.groupName ??
        (exercise
          ? catalogLabel(locale, 'exercise', id, exercise.name)
          : t('editor.unavailableNamed', { id })));
    const summary = t('editor.setCount', { count: row.sets });
    return {
      id: row.id,
      name,
      content: (
        <>
          <View style={s.art}>
            {slot ? (
              <Icon name="time-outline" size={28} color={c.primary} />
            ) : exercise ? (
              <PlanArtwork exercise={id} size={56} />
            ) : (
              <Icon
                name="alert-circle-outline"
                size={28}
                color={c.dangerText}
              />
            )}
          </View>
          <View style={s.copy}>
            <Text style={[s.exercise, face]}>{name}</Text>
            {plan?.plannedSets && !row.groupName ? (
              <PlanSummary rows={plan.plannedSets} />
            ) : (
              <Text style={s.secondary}>
                {slot ? t('slot.choose') + ' · ' : ''}
                {summary}
                {plan?.weight && !row.groupName
                  ? ' · ' + entry(plan.weight) + '\u00a0' + label
                  : ''}
              </Text>
            )}
          </View>
        </>
      ),
    };
  });
  const index = rows.findIndex((row) => row.id === menu);
  const current = rows[index];
  const requestMove = (request: WorkoutOrderMove) => {
    open(undefined);
    move(request);
    AccessibilityInfo.announceForAccessibility(
      t('workout.moved', {
        index: request.targetIndex + 1,
        total: rows.length,
      }),
    );
  };
  const shift = (delta: number) =>
    requestMove({
      sessionId: draft.name,
      order: items.map((item) => item.id),
      exerciseId: current.id,
      targetIndex: index + delta,
    });
  return (
    <ScreenModal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={close}
    >
      <SafeAreaView style={s.screen}>
        <RawLibraryBar
          browse={false}
          close={close}
          backLabel={t('editor.back')}
          openFilter={() => {}}
        />
        <AppScrollView
          ref={attachRef}
          workoutFooter={
            <View style={s.totals}>
              <Text style={s.secondary}>{count}</Text>
              <Text style={s.total}>{total}</Text>
            </View>
          }
          scrollEnabled={!dragging}
          onLayout={onLayout}
          onScroll={onScroll}
          onContentSizeChange={onContentSizeChange}
          safeAreaEdges={[]}
          contentContainerStyle={{ paddingHorizontal }}
        >
          <Text accessibilityRole="header" style={[s.title, face]}>
            {draft.name.trim()}
          </Text>
          <EditableCover
            testID="template-edit-details"
            compact
            value={draft.coverId}
            preview={photo}
            label={t('editor.edit')}
            disabled={blocked}
            onPress={details}
          />
          <View style={s.info}>
            <Text style={s.count}>{count}</Text>
            {gym}
          </View>
          <ReorderableProgram
            scope={draft.name}
            scroll={control}
            suppressTapRef={suppressTapRef}
            busy={disabled || !!current}
            items={items}
            onMove={requestMove}
            onMenu={open}
            onSelect={(id) => {
              const row = rows.find((r) => r.id === id);
              if (!row) return;
              if (!row.slot && !findExercise(row.exerciseIds[0])) open(id);
              else edit(row);
            }}
          />
          <View style={s.add}>
            <AppButton
              secondary
              highlighted
              title={'＋ ' + t('library.addTitle')}
              disabled={blocked}
              onPress={add}
            />
            <AppButton
              presentation="text"
              title={t('slot.choose')}
              disabled={blocked}
              onPress={newSlot}
            />
          </View>
        </AppScrollView>
        <View style={[s.footer, { paddingHorizontal }]}>
          {error ? (
            <Text accessibilityRole="alert" style={s.error}>
              {error}
            </Text>
          ) : null}
          <AppButton
            title={saving ? t('editor.saving') : t('editor.save')}
            disabled={blocked || !rows.length}
            onPress={save}
          />
        </View>
        {current ? (
          <GlassDialog onClose={() => open(undefined)}>
            <ContentScrollView contentContainerStyle={s.options}>
              <Text accessibilityRole="header" style={[s.exercise, face]}>
                {items[index].name}
              </Text>
              {index > 0 ? (
                <AppButton
                  title={t('workout.moveUp')}
                  secondary
                  onPress={() => shift(-1)}
                  disabled={disabled}
                />
              ) : null}
              {index < items.length - 1 ? (
                <AppButton
                  title={t('workout.moveDown')}
                  secondary
                  onPress={() => shift(1)}
                  disabled={disabled}
                />
              ) : null}
              <AppButton
                title={t('templates.delete')}
                destructive
                onPress={() => {
                  open(undefined);
                  remove(current);
                }}
                disabled={disabled}
              />
              <AppButton
                title={t('common.cancel')}
                secondary
                swipeBack
                onPress={() => open(undefined)}
              />
            </ContentScrollView>
          </GlassDialog>
        ) : null}
        {children}
      </SafeAreaView>
    </ScreenModal>
  );
}

const useStyles = createThemedStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.background },
  title: {
    ...typography.title1,
    color: c.textPrimary,
    marginVertical: spacing.md,
  },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    minHeight: 52,
    borderBottomWidth: 1,
    borderColor: c.separator,
  },
  count: { ...typography.subheadline, color: c.textPrimary, flexShrink: 1 },
  art: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, gap: spacing.xxs },
  exercise: { ...typography.title3, color: c.textPrimary },
  secondary: { ...typography.footnote, color: c.textSecondary, flexShrink: 1 },
  add: { gap: spacing.xs, marginTop: spacing.sm },
  options: { gap: spacing.sm },
  footer: { paddingBottom: spacing.sm },
  totals: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    minHeight: 44,
    borderTopWidth: 1,
    borderColor: c.separator,
  },
  total: {
    ...typography.footnote,
    fontWeight: '700',
    color: c.textPrimary,
    flexShrink: 1,
  },
  error: { ...typography.footnote, color: c.dangerText },
}));
function PlanSummary({ rows }: { rows: PlannedSet[] }) {
  const { t, locale } = useLocalization();
  const { label: weightLabel, entry: weightText } = useWeightUnits();
  const s = useStyles();
  return (
    <Text style={s.secondary}>
      {rows
        .reduce<{ row: PlannedSet; count: number }[]>((groups, row) => {
          const last = groups[groups.length - 1];
          if (
            last &&
            last.row.type === row.type &&
            (row.type === 'warmup' ||
              (last.row.weight === row.weight &&
                last.row.reps === row.reps &&
                last.row.otherSideReps === row.otherSideReps))
          )
            last.count++;
          else groups.push({ row, count: 1 });
          return groups;
        }, [])
        .map(({ row, count }) =>
          row.type === 'warmup'
            ? t('setPlan.warm') +
              '\u00a0×\u00a0' +
              formatEntryNumber(locale, String(count))
            : [
                formatEntryNumber(locale, String(count)) +
                  '\u00a0×\u00a0' +
                  [row.reps, row.otherSideReps]
                    .filter((v, i) => !i || v !== undefined)
                    .map((v) => (v ? formatEntryNumber(locale, v) : '—'))
                    .join(' / '),
                row.weight
                  ? weightText(row.weight) + '\u00a0' + weightLabel
                  : null,
              ]
                .filter(Boolean)
                .join(' · '),
        )
        .join(' · ')}
    </Text>
  );
}
