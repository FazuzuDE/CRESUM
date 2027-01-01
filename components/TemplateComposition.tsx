import { useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  compositionRows,
  type CompositionRow,
} from '@/lib/template-composition';
import type { TemplateDraft } from '@/lib/workout-templates';
import type { WorkoutOrderMove } from '@/lib/training-programs/exercise-order';
import { isCardioExerciseId } from '@/lib/cardio-timer';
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
import { Confirmation } from './Confirmation';
import {
  SupersetEditor,
  type GroupRequest,
  type PlanEditor,
} from './SupersetEditor';
import {
  GroupIcon,
  GroupHeader,
  GroupFooter,
  GroupMarker,
  type Page,
  groupNameKey,
} from './Superset';
import type { WorkoutSession } from '@/lib/workout-model';
import { arrangeGroup, groupFor, roundCount } from '@/lib/template-supersets';

import { PlanSummary } from './PlanSummary';

type Props = {
  draft: TemplateDraft;
  history?: readonly WorkoutSession[];
  Editor: PlanEditor;
  setComposition: (next: TemplateDraft) => void;
  photo?: string;
  gym: ReactNode;
  saving: boolean;
  disabled: boolean;
  error?: string;
  back: () => void;
  details?: () => void;
  add: () => void;
  newSlot?: () => void;
  oneOff?: boolean;
  libraryBack?: () => void;
  edit: (row: CompositionRow) => void;
  remove: (row: CompositionRow) => void;
  move: (request: WorkoutOrderMove) => void;
  save: () => void;
  children: ReactNode;
};

export function TemplateComposition({
  draft,
  history,
  Editor,
  setComposition,
  photo,
  gym,
  saving,
  disabled,
  error,
  back,
  details,
  add,
  newSlot,
  oneOff,
  libraryBack,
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
  const [setup, configure] = useState<GroupRequest>();
  const [deleting, confirm] = useState<CompositionRow>();
  const [collapsed, fold] = useState<string[]>([]);
  const rows = compositionRows(draft);
  const header = (id: string) => groupFor(draft, id)?.exerciseIds[0];
  const folded = (id: string) => collapsed.includes(header(id) ?? '');
  const show = (id: string, page: Page) => {
    open(undefined);
    configure({ anchor: id, page });
  };
  const eligible = (row: CompositionRow) =>
    !row.groupName &&
    !row.slot &&
    !!findExercise(row.exerciseIds[0]) &&
    !isCardioExerciseId(row.exerciseIds[0]);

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
    const group = groupFor(draft, id);
    const ids = group?.exerciseIds ?? [];
    const first = ids[0] === id,
      last = ids.at(-1) === id;
    const hidden = !!group && folded(id);
    const timing = (page: Page) => show(id, page);
    return {
      canEdit: eligible(row) || !!row.slot,
      onDelete: () => confirm(row),
      collapsed: hidden,
      linked: group
        ? {
            first,
            last: last || hidden,
            header: first ? (
              <GroupHeader
                count={ids.length}
                rounds={Math.max(
                  ...ids.map((x) =>
                    roundCount(
                      draft.plannedExercises?.find((p) => p.exerciseId === x),
                    ),
                  ),
                )}
                show={timing}
                folded={hidden}
                toggle={() =>
                  fold(
                    hidden
                      ? collapsed.filter((x) => x !== id)
                      : [...collapsed, id],
                  )
                }
              />
            ) : null,
            marker: <GroupMarker count={ids.length} index={ids.indexOf(id)} />,
            footer:
              last && !hidden ? (
                <GroupFooter group={group} show={timing} />
              ) : null,
          }
        : undefined,
      id: row.id,
      name,
      content: (
        <>
          <View style={[s.art, group && { width: 40 }]}>
            {slot ? (
              <Icon name="time-outline" size={28} color={c.primary} />
            ) : exercise ? (
              <PlanArtwork exercise={id} size={group ? 40 : 56} />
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
            {isCardioExerciseId(id) ? (
              <Text style={s.secondary}>{t('equipment.cardioGroup')}</Text>
            ) : plan?.plannedSets && !row.groupName ? (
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
  const selected = current?.exerciseIds[0];
  const activeGroup = groupFor(draft, selected);
  const visible = items.filter(
    (item, i) =>
      !item.collapsed ||
      header(rows[i].exerciseIds[0]) === rows[i].exerciseIds[0],
  );

  const requestMove = (request: WorkoutOrderMove) => {
    open(undefined);
    const target = request.order[request.targetIndex];
    if (!target) return;
    move({
      ...request,
      order: items.map((item) => item.id),
      targetIndex: items.findIndex((i) => i.id === target),
    });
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
  const screen = (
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
        {oneOff || !draft.coverStyle || draft.coverStyle === 'photo' ? (
          <Text accessibilityRole="header" style={[s.title, face]}>
            {draft.name.trim()}
          </Text>
        ) : null}
        {details ? (
          <EditableCover
            testID="template-edit-details"
            layout={draft.coverStyle}
            title={draft.name}
            compact
            value={draft.coverId}
            preview={photo}
            label={t('editor.edit')}
            disabled={blocked}
            onPress={details}
          />
        ) : null}
        {oneOff ? (
          <View style={{ gap: spacing.xs }}>
            <Text style={s.secondary}>{t('slot.note')}</Text>
            {gym}
            <Text style={[s.exercise, face]}>{t('muscle.results')}</Text>
          </View>
        ) : (
          <View style={s.info}>
            <Text style={s.count}>{count}</Text>
            {gym}
          </View>
        )}
        <ReorderableProgram
          scope={draft.name}
          scroll={control}
          suppressTapRef={suppressTapRef}
          busy={disabled || !!current}
          items={visible}
          onMove={requestMove}
          onMenu={open}
          onSelect={(id) => {
            const row = rows.find((r) => r.id === id);
            if (!row) return;
            if (
              !row.slot &&
              (!findExercise(row.exerciseIds[0]) ||
                isCardioExerciseId(row.exerciseIds[0]))
            )
              open(id);
            else edit(row);
          }}
        />
        <View style={s.add}>
          <AppButton
            leadingIcon={oneOff ? 'add' : undefined}
            secondary={!oneOff || !!rows.length}
            highlighted={!oneOff || !!rows.length}
            title={
              oneOff
                ? t('workout.addExercise')
                : '＋ ' + t('editor.addExercise')
            }
            disabled={blocked}
            onPress={add}
          />
          {newSlot ? (
            <AppButton
              presentation="text"
              title={t('slot.choose')}
              disabled={blocked}
              onPress={newSlot}
            />
          ) : null}
        </View>
      </AppScrollView>
      <View style={[s.footer, { paddingHorizontal }]}>
        {error ? (
          <Text accessibilityRole="alert" style={s.error}>
            {error}
          </Text>
        ) : null}
        <AppButton
          leadingIcon={oneOff && rows.length ? 'play' : undefined}
          secondary={oneOff && !rows.length}
          title={
            oneOff
              ? rows.length
                ? t('templates.start')
                : t('common.cancel')
              : saving
                ? t('editor.saving')
                : t('editor.save')
          }
          disabled={blocked || (!oneOff && !rows.length)}
          onPress={oneOff && !rows.length ? close : save}
        />
      </View>
      {current ? (
        <GlassDialog opaque bottom onClose={() => open(undefined)}>
          <ContentScrollView contentContainerStyle={s.options}>
            <Text accessibilityRole="header" style={[s.exercise, face]}>
              {items[index].name}
            </Text>
            {eligible(current) ? (
              <>
                <AppButton
                  secondary
                  title={t('templates.edit')}
                  onPress={() => {
                    open(undefined);
                    edit(current);
                  }}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    show(selected, activeGroup ? 'settings' : 'pick')
                  }
                  style={{
                    flexDirection: 'row',
                    gap: spacing.sm,
                    alignItems: 'center',
                    minHeight: 48,
                  }}
                >
                  <GroupIcon count={activeGroup?.exerciseIds.length} />
                  <Text
                    style={{
                      ...typography.headline,
                      color: c.primary,
                      flexShrink: 1,
                    }}
                  >
                    {activeGroup
                      ? t(groupNameKey(activeGroup.exerciseIds.length)) +
                        ' · ' +
                        t('gym.settings')
                      : t('workout.supersetAdd')}
                  </Text>
                </Pressable>
              </>
            ) : null}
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
            {activeGroup ? (
              <AppButton
                title={t('workout.detach')}
                secondary
                onPress={() => {
                  open(undefined);
                  setComposition(
                    arrangeGroup(
                      draft,
                      {
                        ...activeGroup,
                        exerciseIds: activeGroup.exerciseIds.filter(
                          (id) => id !== selected,
                        ),
                      },
                      selected,
                    ),
                  );
                }}
              />
            ) : null}
            <AppButton
              title={t('templates.delete')}
              destructive
              opensConfirmation
              onPress={() => {
                open(undefined);
                confirm(current);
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
      {setup ? (
        <SupersetEditor
          Editor={Editor}
          history={history}
          draft={draft}
          request={setup}
          close={() => configure(undefined)}
          apply={setComposition}
        />
      ) : null}
      {deleting ? (
        <Confirmation
          visible
          busy={disabled}
          destructive
          title={t('templates.delete') + '?'}
          message={items.find((item) => item.id === deleting.id)?.name ?? ''}
          confirmLabel={t('templates.delete')}
          cancelLabel={t('common.cancel')}
          onCancel={() => confirm(undefined)}
          onConfirm={() => {
            remove(deleting);
            confirm(undefined);
          }}
        />
      ) : null}
      {children}
    </SafeAreaView>
  );
  if (oneOff) return screen;
  return (
    <ScreenModal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={libraryBack ?? close}
    >
      {/* Keep one native presenter for both pages. Confirming a plan
          then dismisses only RawSetPlan, even on a direct return. */}
      {libraryBack ? children : screen}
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
