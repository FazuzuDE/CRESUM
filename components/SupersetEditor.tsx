import { useState, useRef } from 'react';
import { View, Pressable, useWindowDimensions } from 'react-native';
import {
  type WorkoutSession,
  type WorkoutSuperset,
  type PlannedExercise,
} from '@/lib/workout-model';
import { type TemplateDraft } from '@/lib/workout-templates';
import {
  arrangeGroup,
  groupFor,
  roundCount,
  resizeRounds,
} from '@/lib/template-supersets';
import { DEFAULT_REST_SECONDS, MAX_PLANNED_SETS } from '@/lib/planned-exercise';
import { findExercise } from '@/lib/exercise-library';
import { createWorkoutSnapshotId } from '@/lib/workout-snapshot-id';
import { spacing, typography } from '@/lib/theme';
import { catalogLabel } from '@/lib/i18n/catalog';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import { GroupHeader, GroupMarker, type Page } from './Superset';
import { GlassDialog } from './GlassDialog';
import { useAppColors, createThemedStyles } from './AppThemeProvider';
import {
  LocalizedText as Text,
  LocalizedTextInput as Input,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { AppButton } from './AppButton';
import { ExerciseLibrary } from './ExerciseLibrary';
import { ContentScrollView } from './ContentScrollView';
import { parseOptionalRest } from './RestSecondsInput';
import { WeightRuler, RulerArea } from './WeightRuler';
import { ReorderableProgram } from './WorkoutProgram';
import { useProgramScroll } from './useProgramScroll';
import { PlanSummary } from './PlanSummary';
import { PlanArtwork } from './MetricWidget';
import { useRawFace } from './RawPerformance';

export type PlanEditor = typeof import('./PreWorkoutPlan').PreWorkoutPlan;
export type GroupRequest = { anchor: string; page: Page };

type Timing = 'memberRestSeconds' | 'roundRestSeconds';
const restLabel = (field: Timing) =>
  field === 'memberRestSeconds'
    ? 'workout.supersetMemberRest'
    : 'workout.supersetRoundRest';

function Interval({
  value,
  field,
  save,
  cancel,
}: {
  value: number;
  field: Timing;
  save: (n: number) => void;
  cancel: () => void;
}) {
  const { t, locale } = useLocalization(),
    s = styles(),
    face = useRawFace(true);
  const [raw, set] = useState(formatEntryNumber(locale, String(value)));
  const seconds = parseOptionalRest(raw);
  const position = seconds ?? value;
  const change = (n: number) =>
    set(
      formatEntryNumber(
        locale,
        String(Math.max(0, Math.min(3600, Math.round(n)))),
      ),
    );
  const label = t(restLabel(field));
  return (
    <RulerArea edges={[]} style={s.stack}>
      <Text accessibilityRole="header" style={[s.title, face]}>
        {label}
      </Text>
      <View style={s.line}>
        <AppButton
          secondary
          title="−"
          onPress={() => change(position - 1)}
          disabled={!position}
        />
        <Input
          style={[s.number, face]}
          accessibilityLabel={label}
          maxLength={4}
          selectTextOnFocus
          keyboardType="number-pad"
          value={raw}
          onChangeText={set}
        />
        <Text style={s.accent}>{t('workout.sec')}</Text>
        <AppButton
          secondary
          title="＋"
          onPress={() => change(position + 1)}
          disabled={position >= 3600}
        />
      </View>
      {seconds == null ? (
        <Text style={s.caption}>{t('workout.restSecondsHint')}</Text>
      ) : null}
      <WeightRuler
        seconds
        position={position}
        minimum={0}
        maximum={3600}
        onSet={change}
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 3600, now: position }}
      />
      <View style={s.line}>
        {[0, 30, 60, 90, 120].map((n) => (
          <Pressable
            accessibilityRole="button"
            key={n}
            accessibilityState={{ selected: n === seconds }}
            style={[s.preset, n === seconds && s.highlight]}
            onPress={() => change(n)}
          >
            <Text style={n === seconds ? s.accent : s.caption}>
              {formatNumber(locale, n)} {t('workout.sec')}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={s.line}>
        <View style={s.fill}>
          <AppButton title={t('common.cancel')} secondary onPress={cancel} />
        </View>
        <View style={s.fill}>
          <AppButton
            title={t('common.done')}
            disabled={seconds == null}
            onPress={() => {
              if (seconds != null) save(seconds);
            }}
          />
        </View>
      </View>
    </RulerArea>
  );
}

export function SupersetEditor({
  draft,
  request,
  close,
  apply,
  history,
  Editor,
}: {
  draft: TemplateDraft;
  request: GroupRequest;
  close: () => void;
  apply: (draft: TemplateDraft) => void;
  history?: readonly WorkoutSession[];
  Editor: PlanEditor;
}) {
  const { t, locale } = useLocalization(),
    s = styles(),
    c = useAppColors(),
    face = useRawFace(true);
  const original = groupFor(draft, request.anchor);
  const [page, go] = useState(request.page);
  const [group, change] = useState<WorkoutSuperset>(
    original ?? {
      exerciseIds: [request.anchor],
      memberRestSeconds: 0,
      roundRestSeconds: DEFAULT_REST_SECONDS,
    },
  );
  const [pending, choose] = useState<string[]>([]);
  const [editing, edit] = useState<string>();
  const [options, menu] = useState<string>();
  const [plans, setPlans] = useState(draft.plannedExercises ?? []);
  const { height } = useWindowDimensions();
  const {
      attachRef,
      onLayout,
      onScroll,
      onContentSizeChange,
      dragging,
      control,
    } = useProgramScroll(),
    suppress = useRef(0);
  const ids = group.exerciseIds;
  const plan = (id: string) =>
    plans.find((p) => p.exerciseId === id) ?? { exerciseId: id, sets: 3 };
  const counts = ids.map((id) => roundCount(plan(id)));
  const rounds = Math.max(1, ...counts);
  const maximum = Math.min(
    ...ids.map((id) => MAX_PLANNED_SETS - plan(id).sets + roundCount(plan(id))),
  );
  const replace = (changes: PlannedExercise[]) =>
    setPlans([
      ...plans.filter(
        (p) => !changes.some((q) => q.exerciseId === p.exerciseId),
      ),
      ...changes,
    ]);
  const resize = (n: number) =>
    n >= 1 &&
    n <= maximum &&
    replace(
      ids.map((id) => resizeRounds(plan(id), n, createWorkoutSnapshotId)),
    );
  const name = (id: string) =>
    catalogLabel(locale, 'exercise', id, findExercise(id)?.name ?? id);
  const move = (id: string, to: number) => {
    const next = [...ids];
    if (!ids.includes(id) || !next[to]) return;
    next.splice(to, 0, ...next.splice(next.indexOf(id), 1));
    change({ ...group, exerciseIds: next });
    menu(undefined);
  };
  const exclude = (id: string) => {
    const next = ids.filter((x) => x !== id);
    change({ ...group, exerciseIds: next });
    setPlans(
      plans.filter(
        (p) =>
          draft.exerciseIds.includes(p.exerciseId) ||
          next.includes(p.exerciseId),
      ),
    );
    menu(undefined);
  };
  const save = (value: WorkoutSuperset) => {
    const next = arrangeGroup(
      { ...draft, plannedExercises: plans },
      value,
      request.anchor,
    );
    apply(next);
    close();
  };
  const back = () => {
    if (options) menu(undefined);
    else if (page === 'pick' && ids.length >= 2) {
      choose([]);
      go('settings');
    } else if (page !== 'settings' && page !== 'pick' && request.page !== page)
      go('settings');
    else close();
  };
  const index = options ? ids.indexOf(options) : -1;
  const canExclude = ids.length > 2;
  const clock = page === 'memberRestSeconds' || page === 'roundRestSeconds';
  if (editing)
    return (
      <Editor
        busy={false}
        close={() => edit(undefined)}
        template={{
          initial: plan(editing),
          editing: true,
          existing: [...new Set([...draft.exerciseIds, ...ids])].filter(
            (id) => id !== editing,
          ),
          apply: (p) => {
            setPlans([
              ...plans.filter(
                (x) =>
                  x.exerciseId !== p.exerciseId &&
                  (x.exerciseId !== editing ||
                    draft.exerciseIds.includes(editing)),
              ),
              p,
            ]);
            if (p.exerciseId !== editing)
              change({
                ...group,
                exerciseIds: ids.map((x) => (x === editing ? p.exerciseId : x)),
              });
            edit(undefined);
          },
        }}
      />
    );
  return (
    <GlassDialog opaque bottom onClose={back} avoidKeyboard={clock}>
      {page === 'pick' ? (
        <View style={{ height: Math.min(height * 0.84, 780), flexShrink: 1 }}>
          <ExerciseLibrary
            visible
            presentation="embedded"
            history={history}
            selectedIds={pending}
            onClose={back}
            grouping={{
              workout: draft.exerciseIds,
              exclude: [
                ...ids,
                ...(draft.supersets ?? []).flatMap((g) => g.exerciseIds),
                ...plans
                  .filter((p) => p.exerciseGroup)
                  .map((p) => p.exerciseId),
              ],
              summary: <GroupHeader count={ids.length + pending.length} />,
            }}
            onToggle={(id) =>
              choose((current) =>
                current.includes(id)
                  ? current.filter((x) => x !== id)
                  : [...current, id],
              )
            }
            onDone={() => {
              const additions = pending.filter(
                (id) =>
                  !draft.exerciseIds.includes(id) &&
                  !plans.some((p) => p.exerciseId === id),
              );
              replace(
                additions.map((exerciseId) => ({ exerciseId, sets: rounds })),
              );
              change({ ...group, exerciseIds: [...ids, ...pending] });
              choose([]);
              go('settings');
            }}
          />
        </View>
      ) : page === 'memberRestSeconds' || page === 'roundRestSeconds' ? (
        <ContentScrollView
          keyboardShouldPersistTaps="handled"
          style={{ flexShrink: 1, flexGrow: 0 }}
        >
          <Interval
            field={page}
            value={group[page]}
            cancel={back}
            save={(n) => {
              const next = { ...group, [page]: n };
              if (request.page === page) save(next);
              else {
                change(next);
                go('settings');
              }
            }}
          />
        </ContentScrollView>
      ) : options ? (
        <ContentScrollView contentContainerStyle={s.stack}>
          <Text style={[s.title, face]}>{name(options)}</Text>
          <AppButton
            title={t('templates.edit')}
            onPress={() => {
              menu(undefined);
              edit(options);
            }}
          />
          {index > 0 ? (
            <AppButton
              secondary
              title={t('workout.moveUp')}
              onPress={() => move(options, index - 1)}
            />
          ) : null}
          {index < ids.length - 1 ? (
            <AppButton
              secondary
              title={t('workout.moveDown')}
              onPress={() => move(options, index + 1)}
            />
          ) : null}
          {canExclude ? (
            <AppButton
              destructive
              title={t('workout.detach')}
              onPress={() => exclude(options)}
            />
          ) : null}
          <AppButton secondary title={t('common.cancel')} onPress={back} />
        </ContentScrollView>
      ) : (
        <>
          <GroupHeader count={ids.length} />
          <ContentScrollView
            ref={attachRef}
            onLayout={onLayout}
            onScroll={onScroll}
            onContentSizeChange={onContentSizeChange}
            scrollEnabled={!dragging}
            style={{ flexGrow: 0, flexShrink: 1 }}
            contentContainerStyle={s.stack}
          >
            <ReorderableProgram
              busy={false}
              scroll={control}
              suppressTapRef={suppress}
              scope={request.anchor}
              onSelect={edit}
              onMenu={menu}
              onMove={(r) => move(r.exerciseId, r.targetIndex)}
              items={ids.map((id, i) => ({
                id,
                name: name(id),
                canEdit: true,
                onDelete: canExclude ? () => exclude(id) : undefined,
                deleteLabel: t('workout.detach'),
                linked: {
                  first: i === 0,
                  last: i === ids.length - 1,
                  marker: <GroupMarker count={ids.length} index={i} />,
                },
                content: (
                  <>
                    <PlanArtwork exercise={id} size={36} />
                    <View style={s.fill}>
                      <Text style={[s.item, face]}>{name(id)}</Text>
                      {plan(id).plannedSets ? (
                        <PlanSummary rows={plan(id).plannedSets!} />
                      ) : (
                        <Text style={s.caption}>
                          {t('editor.setCount', { count: plan(id).sets })}
                        </Text>
                      )}
                    </View>
                  </>
                ),
              }))}
            />
            <AppButton
              secondary
              title={'＋ ' + t('editor.addExercise')}
              onPress={() => go('pick')}
            />
            <View style={s.line}>
              <Text style={[s.item, s.fill]}>{t('workout.rounds')}</Text>
              <AppButton
                secondary
                title="−"
                disabled={rounds <= 1 || maximum < 1}
                onPress={() => resize(Math.min(rounds - 1, maximum))}
              />
              <Text style={s.accent}>{formatNumber(locale, rounds)}</Text>
              <AppButton
                secondary
                title="＋"
                disabled={rounds >= maximum}
                onPress={() => resize(rounds + 1)}
              />
            </View>
            {(['memberRestSeconds', 'roundRestSeconds'] as const).map(
              (field) => (
                <Pressable
                  accessibilityRole="button"
                  key={field}
                  style={s.line}
                  onPress={() => go(field)}
                >
                  <Icon
                    name={
                      field === 'roundRestSeconds'
                        ? 'repeat-outline'
                        : 'stopwatch-outline'
                    }
                    color={c.primary}
                    size={19}
                  />
                  <Text style={[s.item, s.fill]}>{t(restLabel(field))}</Text>
                  <Text style={s.accent}>
                    {formatNumber(locale, group[field])} {t('workout.sec')}
                  </Text>
                  <Icon
                    name="chevron-forward"
                    color={c.textSecondary}
                    size={16}
                  />
                </Pressable>
              ),
            )}
          </ContentScrollView>
          <View style={s.line}>
            <View style={s.fill}>
              <AppButton secondary title={t('common.cancel')} onPress={close} />
            </View>
            <View style={s.fill}>
              <AppButton title={t('common.done')} onPress={() => save(group)} />
            </View>
          </View>
        </>
      )}
    </GlassDialog>
  );
}

const styles = createThemedStyles((c) => ({
  stack: { gap: spacing.sm },
  fill: { flex: 1, minWidth: 0 },
  line: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: { ...typography.title2, color: c.textPrimary },
  item: { ...typography.body, color: c.textPrimary },
  caption: { ...typography.footnote, color: c.textSecondary },
  accent: { ...typography.subheadline, color: c.primary, fontWeight: '700' },
  number: {
    ...typography.title1,
    color: c.primary,
    flex: 1,
    minWidth: 0,
    width: 0,
    textAlign: 'center',
  },
  preset: {
    flex: 1,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  highlight: { backgroundColor: c.surfaceSubtle },
}));
