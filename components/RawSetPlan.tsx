import { PlanSummary } from './PlanSummary';
import { MAX_PLANNED_SETS } from '@/lib/planned-exercise';
import { withWorkoutSlots } from '@/lib/workout-slot';
import { slotLabel } from '@/lib/i18n/slot-label';
import { popupInset } from './popupLayout';
import { useRef, useState, type ReactNode, type ComponentRef } from 'react';
import {
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  LocalizedModal as Modal,
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { Ionicons } from '@expo/vector-icons';
import { BlurTargetView, BlurView } from 'expo-blur';
import { useLiquidPolicy } from './LiquidPolicy';
import { useRawFace } from './RawPerformance';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { WorkoutListRow } from './WorkoutListRow';
import { PlanArtwork } from './MetricWidget';
import { RawSetRestControls } from './RawSetRestControls';
import { AppButton } from './AppButton';
import { spacing, radius, typography } from '@/lib/theme';
import {
  isSetComplete,
  type WorkoutSession,
  type WorkoutExercise,
} from '@/lib/workout-model';
import { workoutExerciseLabel, workoutMuscleLabel } from '@/lib/i18n/catalog';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import {
  exerciseRestPreference,
  hasExerciseProgress,
  setCurrentExercise,
} from '@/lib/workout-engine';
import { moveWorkoutStation } from '@/lib/training-programs/exercise-order';
import { projectExerciseGroups } from '@/lib/exercise-groups';
import {
  canMoveSet,
  changePlan,
  commitPlan,
  copyTargets,
  matchesPlan,
} from '@/lib/raw-set-plan';
import { volume } from '@/lib/workout-metrics';

function Tips() {
  const { t } = useLocalization(),
    c = useAppColors(),
    s = useStyles();
  return (
    <>
      {(
        [
          [
            'finger-print-outline',
            t('templates.edit') +
              ' · ' +
              t('raw.weight') +
              ' / ' +
              t('entry.phReps'),
            'pencil',
          ],
          ['arrow-forward', t('setPlan.copy'), 'copy-outline'],
          [
            'arrow-back',
            t('templates.delete') + ' · ' + t('stack.undo'),
            'trash-outline',
          ],
          ['hand-left-outline', t('workout.dragHint'), 'swap-vertical'],
        ] as const
      ).map(([gesture, caption, action]) => (
        <View key={gesture} style={s.tip}>
          <View style={s.diagram} accessible={false}>
            <View style={s.stripe} />
            <Ionicons name={gesture} size={26} color={c.primary} />
            <Icon
              name={action}
              size={22}
              color={action === 'trash-outline' ? c.dangerText : c.textPrimary}
            />
          </View>
          <Text style={[s.body, s.fill]}>{caption}</Text>
        </View>
      ))}
    </>
  );
}

export function RawSetPlan({
  session,
  busy,
  update,
  machines,
  setMachines,
  onClose,
  onEdit,
  onAdd,
  onRemove,
  template,
  onStart,
  onPickSlot,
  exerciseRestSeconds,
  gymControls,
  stepControls,
  dialog,
  entryOverlay,
  onEntryBack,
}: {
  session: WorkoutSession;
  busy: boolean;
  update: (transform: (s: WorkoutSession) => WorkoutSession) => void;
  machines: boolean;
  setMachines: (value: boolean) => void;
  onClose: () => void;
  onEdit: (id: string) => void;
  onAdd: () => void;
  onRemove?: (entries: WorkoutExercise[], name: string) => void;
  template?: { details: ReactNode; title: string; apply?: () => void };
  onStart?: () => void;
  onPickSlot?: (slotId: string) => void;
  exerciseRestSeconds?: Readonly<Record<string, number>>;
  gymControls?: ReactNode;
  stepControls?: ReactNode;
  dialog: ReactNode;
  entryOverlay?: ReactNode;
  onEntryBack?: () => void;
}) {
  const s = useStyles(),
    c = useAppColors(),
    face = useRawFace(true);
  const { t, locale } = useLocalization(),
    { entry, label, mass } = useWeightUnits();
  const { width, height, fontScale } = useWindowDimensions();
  const compactBadge = !!template && width < 360;
  const pinExercise = width >= 375 && height >= 700 && fontScale <= 1.2;
  const blurTarget = useRef<ComponentRef<typeof BlurTargetView> | null>(null);
  const { solid } = useLiquidPolicy();
  const blurPlan = !!entryOverlay && !solid;
  const [help, setHelp] = useState(false),
    [held, setHeld] = useState(false);
  const [menu, setMenu] = useState<string>();
  const [undo, setUndo] = useState<{
    before: WorkoutExercise;
    after: WorkoutExercise;
  }>();
  const e = session.exercises[session.currentExerciseIndex];
  const groups = projectExerciseGroups(session.exercises);
  const order = groups.map((g) => session.exercises[g.indices[0]].id);
  const blocked = busy || !!dialog || !!entryOverlay;
  const showMachines = (value: boolean) => {
    setMenu(undefined);
    setMachines(value);
  };
  const close = () => {
    if (dialog || held) return;
    if (help) setHelp(false);
    else if (machines && e && !e.cardio) showMachines(false);
    else onClose();
  };
  const requestClose = () => {
    if (entryOverlay) onEntryBack?.();
    else close();
  };
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
      !entryOverlay && g.dy > 8 && g.dy > Math.abs(g.dx),
    onPanResponderRelease: (_, g) => {
      if (g.dy > 65 || (g.dy > 24 && g.vy > 0.8)) close();
    },
  });
  const apply = (change: Parameters<typeof changePlan>[1]) => {
    if (blocked) return;
    const after = changePlan(session, change);
    if (!after) return;
    setMenu(undefined);
    setUndo({ before: e, after });
    update((current) => commitPlan(current, session.id, e, after));
  };
  const row = (id: string, index: number) => ({
    disabled: blocked,
    index,
    menu: menu === id,
    setMenu: (open: boolean) => setMenu(open ? id : undefined),
    onLift: setHeld,
  });
  const total = mass(
    volume({
      exercises: [
        { sets: e?.sets.map((set) => ({ ...set, done: true })) ?? [] },
      ],
    }),
  );
  const addDisabled =
    blocked ||
    (!!(template || e?.exerciseGroup) && e.sets.length >= MAX_PLANNED_SETS);
  const action = !machines && !help ? template : undefined;
  const launch = !machines && !help && onStart;
  let warmCount = 0,
    workCount = 0;
  const exercise =
    !machines && !help && e ? (
      <View style={s.exercise} testID="raw-plan-exercise">
        <View style={s.fill}>
          <Text testID="raw-plan-exercise-title" style={[s.heading, face]}>
            {workoutExerciseLabel(locale, e)}
          </Text>
          <Text style={s.small}>{workoutMuscleLabel(locale, e.muscle)}</Text>
        </View>
        <PlanArtwork exercise={e.libraryId} size={78} />
      </View>
    ) : null;
  const plan = (
    <SafeAreaView
      style={[s.screen, { paddingHorizontal: popupInset(width) }]}
      testID="raw-plan-content"
      aria-hidden={!!entryOverlay}
      pointerEvents={entryOverlay ? 'none' : 'auto'}
      accessibilityElementsHidden={!!entryOverlay}
      importantForAccessibility={entryOverlay ? 'no-hide-descendants' : 'auto'}
    >
      <View style={s.header} testID="raw-plan-header" {...pan.panHandlers}>
        <View style={s.handle} />
        <View style={s.bar}>
          <Pressable
            style={s.icon}
            onPress={close}
            accessibilityRole="button"
            accessibilityLabel={t('library.back')}
          >
            <Icon name="chevron-back" size={26} color={c.primary} />
          </Pressable>
          {machines && !template ? (
            <View>
              {[true, false].map((marked, i) => (
                <View key={i} style={s.bar}>
                  {marked ? (
                    <Icon name="checkbox-outline" size={14} color={c.primary} />
                  ) : (
                    <Icon name="square-outline" size={14} color={c.primary} />
                  )}
                  <View style={s.line} />
                </View>
              ))}
            </View>
          ) : null}
          <Text
            accessibilityRole="header"
            style={[s.title, face]}
            numberOfLines={2}
            adjustsFontSizeToFit
          >
            {machines
              ? template
                ? t('library.equipment')
                : t('setPlan.choose')
              : help
                ? t('setPlan.title')
                : t('equipment.configureSets')}
          </Text>
          {machines || help ? (
            <Pressable
              style={s.icon}
              onPress={close}
              accessibilityLabel={t('library.close')}
              accessibilityRole="button"
            >
              <Icon name="close" size={25} color={c.textPrimary} />
            </Pressable>
          ) : (
            <Pressable
              style={s.icon}
              onPress={() => showMachines(true)}
              accessibilityRole="button"
              accessibilityLabel={
                template ? t('library.equipment') : t('setPlan.choose')
              }
            >
              <Icon name="pencil-outline" size={26} color={c.primary} />
            </Pressable>
          )}
        </View>
      </View>
      {pinExercise ? exercise : null}
      <ScrollView
        key={machines ? 'machines' : help ? 'tips' : e.id}
        testID="raw-plan-scroll"
        style={s.scroll}
        scrollEnabled={!held}
        contentContainerStyle={s.list}
      >
        {help ? (
          <Tips />
        ) : machines && template ? (
          template.details
        ) : machines ? (
          <>
            <Pressable
              disabled={blocked}
              accessibilityRole="button"
              accessibilityLabel={t('setPlan.add')}
              style={s.add}
              onPress={onAdd}
            >
              <Icon name="add" size={22} color={c.primary} />
              <Text style={s.link}>{t('setPlan.add')}</Text>
            </Pressable>
            {withWorkoutSlots<ReactNode>(
              session.pendingSlots,
              session.exercises,
              (index) => {
                const i = groups.findIndex((g) => g.indices[0] === index);
                if (i < 0) return null;
                const g = groups[i];
                const items = g.indices.map((j) => session.exercises[j]),
                  first = items[0],
                  selected = g.indices.includes(session.currentExerciseIndex);
                const name = first.exerciseGroup
                  ? g.name
                  : workoutExerciseLabel(locale, first);
                return (
                  <WorkoutListRow
                    key={first.id}
                    {...row(first.id, i)}
                    label={name}
                    selected={selected}
                    onPress={() => {
                      if (!selected)
                        update((current) => {
                          const at = current.exercises.findIndex(
                            (x) => x.id === first.id,
                          );
                          return current.id === session.id && at >= 0
                            ? setCurrentExercise(current, at)
                            : current;
                        });
                      if (first.cardio) onClose();
                      else showMachines(false);
                    }}
                    canMove={(to) => to !== i && !!groups[to]}
                    onMove={(to) =>
                      update((current) =>
                        moveWorkoutStation(current, {
                          sessionId: session.id,
                          exerciseId: first.id,
                          order,
                          targetIndex: to,
                        }),
                      )
                    }
                    opensConfirmation={
                      !!onRemove && !onStart && items.some(hasExerciseProgress)
                    }
                    onDelete={
                      onRemove ? () => onRemove(items, name) : undefined
                    }
                  >
                    <View style={s.art}>
                      <PlanArtwork exercise={first.libraryId} size={56} />
                    </View>
                    <View style={s.fill}>
                      <Text
                        style={[s.machine, face, selected && s.accent]}
                        numberOfLines={2}
                        adjustsFontSizeToFit
                      >
                        {name}
                      </Text>
                      {first.cardio || first.exerciseGroup ? (
                        <Text style={s.small} numberOfLines={1}>
                          {workoutMuscleLabel(locale, first.muscle)}
                        </Text>
                      ) : (
                        <PlanSummary rows={first.sets} />
                      )}
                    </View>
                    {selected ? (
                      <Icon
                        name="checkmark-circle"
                        size={25}
                        color={c.primary}
                      />
                    ) : (
                      <Icon
                        name="ellipse-outline"
                        size={25}
                        color={c.textSecondary}
                      />
                    )}
                  </WorkoutListRow>
                );
              },
              (slot) => (
                <AppButton
                  key={slot.id}
                  presentation="settings"
                  title={slotLabel(slot.intent, locale, t)}
                  detail={
                    t('slot.choose') +
                    ' · ' +
                    t('editor.setCount', { count: slot.sets })
                  }
                  icon="time-outline"
                  forward
                  disabled={blocked || held || !onPickSlot}
                  onPress={() => onPickSlot?.(slot.id)}
                />
              ),
            )}
            {groups.length ? (
              <Text style={s.small}>{t('workout.dragHint')}</Text>
            ) : null}
          </>
        ) : (
          <>
            {pinExercise ? null : exercise}
            {gymControls}
            {onStart && e.exerciseGroup
              ? session.exercises.map((member, i) =>
                  member.exerciseGroup?.id === e.exerciseGroup?.id &&
                  i !== session.currentExerciseIndex ? (
                    <AppButton
                      key={member.id}
                      secondary
                      title={workoutExerciseLabel(locale, member)}
                      disabled={blocked}
                      onPress={() =>
                        update((current) => setCurrentExercise(current, i))
                      }
                    />
                  ) : null,
                )
              : null}
            <View style={s.section}>
              <View style={s.bar}>
                <Icon name="list" size={23} color={c.primary} />
                <Text accessibilityRole="header" style={[s.sectionTitle, face]}>
                  {t('setPlan.title')}
                </Text>
                <Pressable
                  style={s.icon}
                  accessibilityRole="button"
                  accessibilityLabel={t('workout.dragHint')}
                  onPress={() => setHelp(true)}
                >
                  <Icon
                    name="information-circle-outline"
                    size={23}
                    color={c.primary}
                  />
                </Pressable>
              </View>
              <Pressable
                style={[s.warm, addDisabled && s.off]}
                disabled={addDisabled}
                accessibilityRole="button"
                accessibilityLabel={t('setPlan.warm')}
                onPress={() => apply({ kind: 'add', type: 'warmup' })}
              >
                <Icon name="add" size={18} color={c.primary} />
                <Icon name="flame-outline" size={18} color={c.primary} />
                <Text style={s.link}>{t('setPlan.warm')}</Text>
              </Pressable>
            </View>
            <View style={s.legend}>
              <Text style={[s.small, s.kind]}>{t('workout.tableSet')}</Text>
              <Text style={[s.small, s.value]}>{t('raw.weight')}</Text>
              <Text style={[s.small, s.value]}>{t('workout.tableReps')}</Text>
            </View>
            {e.sets.map((set, i) => {
              const locked = isSetComplete(set),
                warm = set.type === 'warmup';
              const number = formatNumber(
                  locale,
                  warm ? ++warmCount : ++workCount,
                ),
                kind = warm
                  ? t('setPlan.warm')
                  : set.dropSegments
                    ? t('workout.dropName')
                    : t('setPlan.work');
              const weight = entry(set.weight) || '—';
              const reps = [
                set.reps,
                ...(set.otherSideReps === undefined ? [] : [set.otherSideReps]),
              ]
                .map((r) => formatEntryNumber(locale, r) || '—')
                .join(' / ');
              const name = [
                number,
                kind,
                weight,
                label,
                '×',
                reps,
                locked ? t('workout.tableDone') : '',
              ]
                .join(' ')
                .trim();
              return (
                <WorkoutListRow
                  key={set.id}
                  {...row(set.id, i)}
                  warm={warm}
                  label={name}
                  onPress={locked ? undefined : () => onEdit(set.id)}
                  onCopy={
                    copyTargets(e, i).length
                      ? () => apply({ kind: 'copy', index: i })
                      : undefined
                  }
                  onDelete={
                    !locked &&
                    e.sets.length > 1 &&
                    (!template ||
                      warm ||
                      e.sets.some(
                        (other) =>
                          other.id !== set.id && other.type !== 'warmup',
                      )) &&
                    session.restTrackingSetId !== set.id
                      ? () => apply({ kind: 'remove', index: i })
                      : undefined
                  }
                  canMove={(to) =>
                    canMoveSet(e, i, to) &&
                    (!template || e.sets[to].type === set.type)
                  }
                  onMove={(to) => apply({ kind: 'move', index: i, to })}
                >
                  <View
                    style={[
                      s.kind,
                      s.badge,
                      compactBadge &&
                        warm && { gap: 1, paddingStart: 5, paddingEnd: 15 },
                    ]}
                  >
                    <View style={[s.wedge, warm && s.hot]}>
                      {!warm
                        ? Array.from({ length: 6 }, (_, n) => (
                            <View key={n} style={s.slash} />
                          ))
                        : null}
                    </View>
                    <View style={s.rail} />
                    {warm ? (
                      <Icon
                        name="flame-outline"
                        size={compactBadge ? 14 : 19}
                        color={c.background}
                      />
                    ) : null}
                    <Text style={[s.number, face, warm && s.ink]}>
                      {number}
                    </Text>
                    <Text
                      numberOfLines={2}
                      adjustsFontSizeToFit
                      style={[
                        s.kindText,
                        warm && s.ink,
                        compactBadge && warm && { fontSize: 11 },
                      ]}
                    >
                      {kind}
                    </Text>
                  </View>
                  <Text
                    adjustsFontSizeToFit
                    numberOfLines={1}
                    style={[s.number, face, s.value, warm && s.accent]}
                  >
                    {weight}
                  </Text>
                  <Text style={s.small}>/</Text>
                  <Text
                    adjustsFontSizeToFit
                    numberOfLines={1}
                    style={[s.number, face, s.value, warm && s.accent]}
                  >
                    {reps}
                  </Text>
                  {locked ? (
                    <Icon name="checkmark" size={18} color={c.primary} />
                  ) : null}
                </WorkoutListRow>
              );
            })}
            <Pressable
              style={[s.add, addDisabled && s.off]}
              disabled={addDisabled}
              accessibilityRole="button"
              accessibilityLabel={t('setPlan.work')}
              onPress={() => apply({ kind: 'add', type: 'working' })}
            >
              <Icon name="add" size={22} color={c.primary} />
              <Text style={s.link}>{t('setPlan.work')}</Text>
            </Pressable>
            {stepControls}
            <RawSetRestControls
              showDuration={!!template}
              key={JSON.stringify([session.id, e.id])}
              preference={exerciseRestPreference(
                exerciseRestSeconds,
                e.libraryId,
              )}
              session={session}
              update={update}
              busy={blocked}
            />
          </>
        )}
      </ScrollView>
      {!machines && !help ? (
        <View style={s.total}>
          <Text style={s.small}>
            {t('common.setCount', { count: e.sets.length })}
          </Text>
          <Text style={s.small}>
            {t('home.totalVolume')}{' '}
            <Text style={s.body}>
              {total.value} {total.weightUnit}
            </Text>
          </Text>
          {undo && matchesPlan(e, undo.after) ? (
            <Pressable
              style={s.icon}
              disabled={blocked}
              accessibilityRole="button"
              accessibilityLabel={t('stack.undo')}
              onPress={() => {
                update((current) =>
                  commitPlan(current, session.id, undo.after, undo.before),
                );
                setUndo(undefined);
              }}
            >
              <Icon name="arrow-undo-outline" size={22} color={c.primary} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {launch ? (
        <Pressable
          style={s.add}
          disabled={blocked}
          accessibilityRole="button"
          onPress={onAdd}
        >
          <Icon name="add" size={22} color={c.primary} />
          <Text style={s.link}>{t('setPlan.add')}</Text>
        </Pressable>
      ) : null}
      {action ? (
        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          <AppButton
            paired
            secondary
            title={t('common.cancel')}
            disabled={blocked}
            onPress={close}
          />
          <AppButton
            paired
            title={action.title}
            onPress={action.apply ?? close}
            disabled={blocked || !action.apply}
          />
        </View>
      ) : (
        <AppButton
          title={launch ? t('templates.start') : t('common.done')}
          onPress={launch || close}
          disabled={blocked}
        />
      )}
      {dialog}
    </SafeAreaView>
  );
  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={requestClose}
      swipeBack={{ onPress: requestClose, disabled: !!entryOverlay }}
    >
      <View style={s.modalRoot}>
        {Platform.OS === 'android' ? (
          <BlurTargetView ref={blurTarget} style={s.planTarget}>
            {plan}
          </BlurTargetView>
        ) : (
          plan
        )}
        {entryOverlay ? (
          <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
            {blurPlan ? (
              <BlurView
                testID="raw-plan-background-blur"
                pointerEvents="none"
                accessible={false}
                aria-hidden
                style={StyleSheet.absoluteFill}
                intensity={18}
                tint="default"
                blurTarget={blurTarget}
                blurMethod="dimezisBlurViewSdk31Plus"
              />
            ) : null}
            {entryOverlay}
          </View>
        ) : null}
      </View>
    </Modal>
  );
}
const useStyles = createThemedStyles((c) => ({
  modalRoot: { flex: 1 },
  planTarget: { flex: 1 },
  header: { flexShrink: 0 },
  scroll: { flex: 1, minHeight: 0 },
  screen: {
    flex: 1,
    backgroundColor: c.background,
    paddingBottom: spacing.sm,
  },
  fill: { flex: 1 },
  off: { opacity: 0.45 },
  list: { paddingBottom: spacing.lg },
  handle: {
    width: 44,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: c.textSecondary,
    alignSelf: 'center',
    marginVertical: spacing.xs,
  },
  bar: { flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
  line: { width: 12, height: 2, marginStart: 2, backgroundColor: c.primary },
  icon: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...typography.largeTitle,
    flex: 1,
    textAlign: 'center',
    color: c.textPrimary,
  },
  heading: { ...typography.title1, color: c.textPrimary },
  sectionTitle: {
    ...typography.title2,
    marginStart: spacing.xs,
    color: c.textPrimary,
    flexShrink: 1,
  },
  body: { ...typography.callout, color: c.textPrimary },
  small: { ...typography.footnote, color: c.textSecondary, flexShrink: 1 },
  machine: {
    ...typography.title3,
    color: c.textPrimary,
    marginEnd: spacing.xs,
  },
  art: { marginHorizontal: spacing.xs },
  link: {
    ...typography.subheadline,
    color: c.primary,
    fontWeight: '700',
    flexShrink: 1,
  },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginVertical: spacing.xs,
  },
  exercise: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomColor: c.separator,
    borderBottomWidth: 1,
    paddingVertical: spacing.xs,
  },
  add: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
  },
  warm: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    gap: spacing.xxs,
    backgroundColor: c.primaryTint,
    borderRadius: radius.sm,
  },
  legend: { flexDirection: 'row', paddingEnd: 44, marginBottom: spacing.xxs },
  kind: { width: '44%' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    paddingStart: spacing.xs,
    gap: spacing.xxs,
    paddingEnd: spacing.sm,
    overflow: 'hidden',
  },
  wedge: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: -12,
    end: 10,
    transform: [{ skewX: '-16deg' }],
    backgroundColor: c.primaryTint,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xxs,
  },
  slash: { width: 3, height: 42, opacity: 0.14, backgroundColor: c.primary },
  rail: {
    width: 4,
    position: 'absolute',
    start: 0,
    top: 0,
    bottom: 0,
    backgroundColor: c.primary,
  },
  hot: { backgroundColor: c.primary },
  number: { ...typography.title1, color: c.textPrimary },
  value: { flex: 1, textAlign: 'center' },
  kindText: {
    ...typography.footnote,
    fontWeight: '600',
    color: c.textPrimary,
    flexShrink: 1,
  },
  ink: { color: c.background },
  accent: { color: c.primary },
  total: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 52,
    justifyContent: 'space-between',
    borderTopColor: c.separator,
    borderTopWidth: 1,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: c.separator,
  },
  diagram: {
    width: 100,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 54,
    borderRadius: radius.sm,
    backgroundColor: c.surfaceSubtle,
    overflow: 'hidden',
  },
  stripe: { width: 4, height: '100%', backgroundColor: c.primary },
}));
