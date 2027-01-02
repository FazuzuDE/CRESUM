import {
  FreeLaunch,
  LaunchCard,
  type GymProgramActions,
  type LaunchRoute,
} from './GymLaunch';
import {
  SavedWorkoutSheet,
  type SavedManagement,
  type SavedSelection,
} from './SavedWorkoutSheet';
import { DockSpace } from './DockSpace';
import { GymPrograms } from './GymPrograms';
import { workoutTemplateLabel } from '@/lib/i18n/program';
import { useContext, useEffect, useState } from 'react';
import { View, Pressable, useWindowDimensions } from 'react-native';
import type { WorkoutSession, WorkoutTemplate } from '@/lib/workout-model';
import type { WorkoutStore } from '@/lib/workout-store';
import { isBuiltInTemplate } from '@/lib/workout-templates';
import { findExercise } from '@/lib/exercise-library';
import { templateDetails } from '@/lib/home-dashboard';
import { catalogLabel, exerciseMuscleLabel } from '@/lib/i18n/catalog';
import {
  approvedGreen,
  rawColors,
  spacing,
  radius,
  typography,
} from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useRawFace, RawWordmark } from './RawPerformance';
import { createThemedStyles, useAppTheme } from './AppThemeProvider';
import { AppScrollView } from './AppScrollView';
import { AppButton } from './AppButton';
import { ExerciseGyms } from './ExerciseGym';
import { GymPicker } from './GymPicker';
import { GymProfilePage } from './GymProfilePage';
import type { StartPrepared } from './PreWorkoutPlan';
import { TemplateEditor } from './TemplateEditor';
import { Confirmation } from './Confirmation';
import { CoverThumbnail, WorkoutCover } from './WorkoutCover';

export type GymTemplates = Pick<
  WorkoutStore,
  'createTemplate' | 'updateTemplate'
> & { management?: SavedManagement };
type Props = {
  gymProgram?: GymProgramActions;
  actions?: GymTemplates;
  busy: boolean;
  templates: readonly WorkoutTemplate[];
  history: WorkoutSession[];
  exerciseRestSeconds?: Readonly<Record<string, number>>;
  onStartTemplate?: (template: WorkoutTemplate) => void;
  onStartPlan?: () => void;
  onPlanSettings?: () => void;
  onStartEmpty?: () => void;
  onStartPrepared?: StartPrepared;
};

export function GymHome({
  actions,
  gymProgram,
  busy,
  templates,
  history,
  onStartTemplate,
  onStartPlan,
  onPlanSettings,
  onStartEmpty,
  onStartPrepared,
  exerciseRestSeconds,
}: Props) {
  const { t, locale } = useLocalization(),
    s = useStyles(),
    raw = useAppTheme().palette === 'raw',
    face = useRawFace(raw);
  const { width, fontScale } = useWindowDimensions();
  const controls = useContext(ExerciseGyms);
  const [route, go] = useState<LaunchRoute>();
  const [plans, open] = useState(false);
  const [editing, edit] = useState<{ template?: WorkoutTemplate }>();
  const dock = useContext(DockSpace);
  const manage = raw ? actions?.management : undefined;
  const [notice, notify] = useState<{
    item: WorkoutTemplate;
    hidden: boolean;
  }>();
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(undefined), 5000);
    return () => clearTimeout(timer);
  }, [notice]);
  const [selection, select] = useState<SavedSelection>();
  const [review, ask] = useState<string>();
  const [showPlan, setShowPlan] = useState(false);
  const assignedIds = new Set(
    raw ? gymProgram?.assignment?.templates.map((t) => t.id) : [],
  );
  const planRows = templates.filter((t) => assignedIds.has(t.id));
  const saved = [
    ...templates.filter((x) => !isBuiltInTemplate(x.id)).reverse(),
    ...templates.filter((x) => isBuiltInTemplate(x.id)),
  ].filter((t) => !assignedIds.has(t.id));
  const name = (item: WorkoutTemplate) =>
    gymProgram
      ? workoutTemplateLabel(t, locale, item, gymProgram.assignment)
      : isBuiltInTemplate(item.id)
        ? catalogLabel(locale, 'template', item.id, item.name)
        : item.name;
  const selected = templates.find((item) => item.id === review);
  const gym = controls?.value?.profiles.find(
    (g) =>
      g.id ===
      (selected?.gymId === undefined
        ? controls.value?.selectedId
        : selected.gymId),
  );
  const summary = (item: WorkoutTemplate) => {
    const d = templateDetails(item);
    return [
      t('editor.exercises', { count: d.stationCount ?? d.availableCount }),
      t('editor.setCount', { count: d.plannedSetCount }),
    ].join(' · ');
  };
  if (raw && route && gymProgram)
    return (
      <GymPrograms
        key={route}
        initial={route}
        program={gymProgram}
        history={history}
        busy={busy}
        close={() => go(undefined)}
        advanced={onPlanSettings}
        sharing={onPlanSettings}
      />
    );
  if (plans && controls)
    return (
      <GymProfilePage
        {...controls}
        directory
        onClose={() => open(false)}
        extra={
          !raw && onStartEmpty ? (
            <AppButton
              title={t('workout.emptyStart')}
              secondary
              disabled={busy}
              onPress={onStartEmpty}
            />
          ) : undefined
        }
      />
    );
  if (editing && actions) {
    const item = editing.template;
    const update = item && !isBuiltInTemplate(item.id);
    return (
      <AppScrollView
        branded
        dockAware
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.body}
      >
        <TemplateEditor
          mode={update ? 'edit' : 'create'}
          template={item}
          history={history}
          busy={busy}
          composeFirst
          onCancel={() => edit(undefined)}
          onSave={async (draft) => {
            const result = await (update
              ? actions.updateTemplate(item.id, draft)
              : actions.createTemplate(draft));
            if (result.ok) edit(undefined);
            return result;
          }}
        />
      </AppScrollView>
    );
  }
  function renderTemplate(item: WorkoutTemplate) {
    const canManage = manage && !assignedIds.has(item.id);
    const boundGym = controls?.value?.profiles.find(
      (g) =>
        g.id ===
        (item.gymId === undefined ? controls.value?.selectedId : item.gymId),
    );
    const showMenu = () => select({ item });
    const muscles = [
      ...new Set(
        item.exerciseIds.flatMap(
          (id) => findExercise(id)?.primaryMuscles ?? [],
        ),
      ),
    ];
    return (
      <View
        style={[s.line, s.card, canManage && { gap: spacing.xxs }]}
        key={item.id}
      >
        <Pressable
          accessibilityRole="button"
          disabled={busy || !actions}
          accessibilityHint={t(
            isBuiltInTemplate(item.id) ? 'templates.customize' : 'editor.edit',
          )}
          style={[s.line, { flex: 1 }]}
          onLongPress={canManage ? showMenu : undefined}
          onPress={() =>
            edit({
              template: isBuiltInTemplate(item.id)
                ? { ...item, name: name(item) }
                : item,
            })
          }
        >
          {canManage ? (
            <WorkoutCover
              coverId={item.coverId}
              style={{
                width: narrow ? 46 : 60,
                height: narrow ? 52 : 64,
                borderRadius: radius.sm,
              }}
            />
          ) : (
            <CoverThumbnail coverId={item.coverId} />
          )}
          <View style={{ flex: 1, gap: spacing.xxs }}>
            <Text style={[s.name, face]} numberOfLines={2}>
              {name(item)}
            </Text>
            <Text style={s.hint}>{summary(item)}</Text>
            {canManage ? (
              <View
                style={[
                  s.line,
                  { justifyContent: 'flex-start', gap: spacing.xxs },
                ]}
              >
                {!isBuiltInTemplate(item.id) ? (
                  <Icon
                    name="location-outline"
                    color={s.hint.color}
                    size={14}
                  />
                ) : null}
                <Text numberOfLines={2} style={[s.hint, { flexShrink: 1 }]}>
                  {isBuiltInTemplate(item.id)
                    ? t('templates.builtIn')
                    : (boundGym?.name ?? t('gym.any'))}
                </Text>
                {manage.settings.plans.includes(item.id) ? (
                  <Icon
                    name="trending-up-outline"
                    color={approvedGreen}
                    size={17}
                  />
                ) : null}
              </View>
            ) : muscles.length ? (
              <Text numberOfLines={2} style={s.hint}>
                {muscles
                  .slice(0, 3)
                  .map((id) => exerciseMuscleLabel(locale, id))
                  .join(' · ')}
                {muscles.length > 3 ? ' +' + (muscles.length - 3) : ''}
              </Text>
            ) : null}
          </View>
        </Pressable>
        {canManage ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('templates.more', { name: name(item) })}
            disabled={busy}
            onPress={showMenu}
            style={s.more}
          >
            <Icon name="ellipsis-horizontal" size={22} color={s.hint.color} />
          </Pressable>
        ) : null}
        {onStartTemplate ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('templates.startNamed', {
              name: name(item),
            })}
            disabled={busy}
            style={[s.play, raw && { backgroundColor: rawColors.primaryTint }]}
            onPress={() => ask(item.id)}
          >
            <Icon
              name="play"
              color={raw ? approvedGreen : rawColors.background}
              size={22}
            />
          </Pressable>
        ) : null}
      </View>
    );
  }
  const narrow = width / fontScale < 362;
  const list = (
    <AppScrollView
      branded
      dockAware
      hideScrollReturn
      contentContainerStyle={s.body}
    >
      <View style={s.line}>
        {raw ? <RawWordmark /> : null}
        <Text style={[s.hint, { flexShrink: 1 }]}>{t('workout.noActive')}</Text>
      </View>
      <View style={s.line}>
        <Text accessibilityRole="header" style={[s.title, face]}>
          {raw ? t('raw.gym') : t('nav.workout')}
        </Text>
        {controls ? (
          <View style={{ flex: 1, alignItems: 'flex-end' }}>
            <GymPicker controls={controls} compact disabled={busy} />
          </View>
        ) : null}
      </View>
      {raw ? (
        <>
          {gymProgram ? (
            <LaunchCard
              program={gymProgram}
              busy={busy}
              history={history}
              start={onStartPlan}
              go={go}
            />
          ) : null}
          <FreeLaunch
            history={history}
            busy={busy}
            now={onStartEmpty}
            start={onStartPrepared}
            exerciseRestSeconds={exerciseRestSeconds}
          />
        </>
      ) : (
        <>
          {actions ? (
            <AppButton
              title={t('editor.create')}
              icon="add"
              disabled={busy}
              onPress={() => edit({})}
            />
          ) : null}
          {controls ? (
            <View style={s.panel}>
              <AppButton
                title={t('setPlan.title')}
                icon="options-outline"
                detail={[t('gym.title'), t('gym.setup')].join(' · ')}
                presentation="settings"
                disabled={busy}
                onPress={() => open(true)}
              />
            </View>
          ) : null}
          <View
            style={{
              flexDirection: narrow ? 'column' : 'row',
              gap: spacing.xs,
            }}
          >
            {onStartPlan ? (
              <View style={{ flex: narrow ? undefined : 1 }}>
                <AppButton
                  title={t('workout.startFromPlan')}
                  secondary
                  disabled={busy}
                  onPress={onStartPlan}
                />
              </View>
            ) : null}
            {onPlanSettings ? (
              <View style={{ flex: narrow ? undefined : 1 }}>
                <AppButton
                  title={t('workout.planSettings')}
                  secondary
                  disabled={busy}
                  onPress={onPlanSettings}
                />
              </View>
            ) : null}
          </View>
        </>
      )}
      <View style={s.line}>
        <Text
          accessibilityRole="header"
          style={[s.heading, face, { flexShrink: 1 }]}
        >
          {t('workout.savedTemplates')}
        </Text>
        <Text style={s.hint}>{saved.length}</Text>
      </View>
      {raw && actions ? (
        <AppButton
          title={t('editor.create')}
          showIcon
          icon="add"
          outlined
          disabled={busy}
          onPress={() => edit({})}
        />
      ) : null}
      {!saved.length ? (
        <Text style={s.hint}>{t('templates.empty')}</Text>
      ) : null}
      {saved.map(renderTemplate)}
      {manage ? (
        <AppButton
          title={t('profile.hidden')}
          presentation="settings"
          icon="eye-off-outline"
          value={String(manage.hidden.length)}
          disabled={busy || manage.visibilityBusy}
          onPress={() => select({})}
        />
      ) : null}
      {manage && selection && actions ? (
        <SavedWorkoutSheet
          selection={selection}
          management={{
            ...manage,
            visibility: async (id, hidden) => {
              const item = (hidden ? templates : manage.hidden).find(
                (x) => x.id === id,
              );
              if (!item || !isBuiltInTemplate(id)) return false;
              const ok = await manage.visibility(id, hidden);
              if (ok) notify({ item, hidden });
              return ok;
            },
          }}
          actions={actions}
          busy={busy}
          templates={templates}
          name={name}
          summary={summary}
          close={() => select(undefined)}
          edit={(template) => {
            select(undefined);
            edit({ template });
          }}
        />
      ) : null}
      {planRows.length ? (
        <View style={s.panel}>
          <AppButton
            presentation="settings"
            icon="calendar-outline"
            title={t('gym.plan')}
            value={String(planRows.length)}
            expanded={showPlan}
            disabled={busy}
            onPress={() => setShowPlan(!showPlan)}
          />
          {showPlan ? planRows.map(renderTemplate) : null}
        </View>
      ) : null}
      {raw && controls ? (
        <AppButton
          title={t('gym.title')}
          icon="options-outline"
          detail={t('gym.setup')}
          presentation="settings"
          disabled={busy}
          onPress={() => open(true)}
        />
      ) : null}
      {selected ? (
        <Confirmation
          visible
          title={t('templates.start') + '?'}
          message={gym?.name ?? t('gym.any')}
          review={
            <View style={{ gap: spacing.xs }}>
              <WorkoutCover
                coverId={selected.coverId}
                style={{ width: '100%', height: 128, borderRadius: radius.md }}
              />
              <Text style={[s.heading, face]}>{name(selected)}</Text>
              <Text style={s.hint}>{summary(selected)}</Text>
              <Text style={s.hint}>
                {selected.exerciseIds
                  .map((id) =>
                    catalogLabel(
                      locale,
                      'exercise',
                      id,
                      findExercise(id)?.name ?? t('editor.unavailable'),
                    ),
                  )
                  .join(' · ')}
              </Text>
            </View>
          }
          startAction
          confirmLabel={t('workout.confirmStart')}
          cancelLabel={t('common.cancel')}
          busy={busy}
          onCancel={() => ask(undefined)}
          onConfirm={() => {
            if (!busy) {
              ask(undefined);
              onStartTemplate?.(selected);
            }
          }}
        />
      ) : null}
    </AppScrollView>
  );
  return (
    <>
      {list}
      {manage && notice && !selection ? (
        <View
          accessibilityLiveRegion="polite"
          pointerEvents="box-none"
          style={[s.notice, { bottom: dock + spacing.sm }]}
        >
          <Icon name="checkmark-circle" size={22} color={approvedGreen} />
          <Text numberOfLines={2} style={[s.hint, { flex: 1 }]}>
            {name(notice.item)} ·{' '}
            {t(notice.hidden ? 'profile.hidden' : 'workout.savedTemplates')}
          </Text>
          {notice.hidden ? (
            <AppButton
              title={t('stack.undo')}
              presentation="text"
              disabled={busy || manage.visibilityBusy}
              onPress={async () => {
                if (await manage.visibility(notice.item.id, false))
                  notify(undefined);
                else select({});
              }}
            />
          ) : null}
        </View>
      ) : null}
    </>
  );
}
const useStyles = createThemedStyles((c) => ({
  body: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  title: { ...typography.largeTitle, color: c.textPrimary, flexShrink: 1 },
  heading: { ...typography.title2, color: c.textPrimary },
  name: { ...typography.title3, color: c.textPrimary },
  hint: { ...typography.footnote, color: c.textSecondary },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  panel: { borderRadius: radius.md, overflow: 'hidden' },
  card: {
    borderBottomWidth: 1,
    borderBottomColor: c.separator,
    paddingBottom: spacing.sm,
  },
  notice: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    minHeight: 56,
    borderColor: c.separator,
    borderWidth: 1,
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
  },
  more: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  play: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: approvedGreen,
  },
}));
