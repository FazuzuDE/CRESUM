import { SetChain, FailureSwitch, type SetTool } from './DropSetEditor';
import {
  EquipmentSheet,
  BarPreview,
  type EquipmentSettings,
  type LoadPanel,
} from './EquipmentControls';
import {
  changePart,
  configureExercise,
  configureLoad,
  formatLoad,
  loadPart,
  preferenceOnly,
  type LoadSetup,
} from '@/lib/equipment-load';
import { slotLabel } from '@/lib/i18n/slot-label';
import { slotBoundary, withWorkoutSlots } from '@/lib/workout-slot';
import { GymProgression } from './GymProgression';
import type { PlateSetup } from '@/lib/plate-calculator';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Pressable, View, useWindowDimensions } from 'react-native';
import { findExercise } from '@/lib/exercise-library';
import { equipmentLabel } from '@/lib/exercise-taxonomy';
import {
  catalogLabel,
  workoutExerciseLabel,
  workoutMuscleLabel,
} from '@/lib/i18n/catalog';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import { adjacentLevel, type WeightStep } from '@/lib/plate-chain';
import { LiveSetRow } from './WorkoutListRow';
import { useReducedMotionPreference } from './useReducedMotionPreference';
import {
  changePlan,
  commitPlan,
  matchesPlan,
  canMoveSet,
  copyTargets,
} from '@/lib/raw-set-plan';
import {
  adjustEntry,
  entryIsValid,
  saveSetEntry,
  type SetValues,
} from '@/lib/set-entry';
import { displayWeight, storedWeight } from '@/lib/weight-units';
import { duration } from '@/lib/workout-time';
import {
  isSetComplete,
  type WorkoutExercise,
  type WorkoutSession,
  type SetType,
} from '@/lib/workout-model';
import { PlanArtwork } from './MetricWidget';
import { RawSetRestControls } from './RawSetRestControls';
import { useRawFace } from './RawPerformance';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import {
  DirectionalIcon as Icon,
  LocalizedText as Text,
} from './LayoutDirection';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { Confirmation } from './Confirmation';
import { AppButton } from './AppButton';

export function GymHeader({
  session,
  elapsed,
  overview,
  picking,
  exercises,
  focus,
}: {
  session: WorkoutSession;
  elapsed: string;
  overview: () => void;
  picking?: string;
  exercises: () => void;
  focus?: () => void;
}) {
  const s = useStyles(),
    c = useAppColors(),
    { t } = useLocalization();
  const segments = withWorkoutSlots(
    session.pendingSlots,
    session.exercises,
    (i) => {
      const e = session.exercises[i];
      return {
        id: e.id,
        lit:
          (!picking && i === session.currentExerciseIndex) ||
          e.sets.some(isSetComplete),
      };
    },
    (slot) => ({ id: 'slot-' + slot.id, lit: slot.id === picking }),
  );
  return (
    <View style={s.header}>
      <View style={s.row}>
        <Pressable
          style={[s.row, s.fill]}
          accessibilityRole="button"
          accessibilityLabel={t('setPlan.choose')}
          onPress={exercises}
        >
          <Icon name="list" color={c.textPrimary} size={22} />
          <Text numberOfLines={1} style={[s.name, s.fill]}>
            {session.name}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('raw.focus')}
          disabled={!focus}
          style={s.row}
          onPress={focus}
        >
          <Icon name="time-outline" size={18} color={c.primary} />
          <Text style={s.name}>{elapsed}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('history.details')}
          style={s.hit}
          onPress={overview}
        >
          <Icon name="ellipsis-horizontal" size={22} color={c.textPrimary} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {segments.map(({ id, lit }) => (
          <View
            key={id}
            style={[s.line, { backgroundColor: lit ? c.primary : c.separator }]}
          />
        ))}
      </View>
    </View>
  );
}

export function GymFooter({
  title,
  accessibilityLabel,
  rest,
  skip,
  extend,
  disabled,
  save,
}: {
  title: string;
  accessibilityLabel: string;
  rest: number;
  skip: () => void;
  extend: () => void;
  disabled: boolean;
  save: () => void;
}) {
  const s = useStyles(),
    c = useAppColors(),
    face = useRawFace(true),
    { t } = useLocalization();
  return rest > 0 ? (
    <View style={[s.row, s.rest]}>
      <Icon name="time-outline" color={c.textPrimary} size={21} />
      <Text
        accessibilityLabel={t('workout.remaining', { count: rest })}
        style={[s.number, face, { color: c.primary }]}
      >
        {duration(rest * 1000)}
      </Text>
      <Pressable
        accessibilityRole="button"
        style={[s.fill, s.hit]}
        onPress={extend}
      >
        <Text style={s.link}>{t('workout.plus15')}</Text>
      </Pressable>
      <View style={{ flexShrink: 1 }}>
        <AppButton
          title={t('workout.skipRest')}
          presentation="text"
          onPress={skip}
        />
      </View>
    </View>
  ) : (
    <AppButton
      title={title}
      confirmMark
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={save}
    />
  );
}

function stepSummary(step: WeightStep) {
  if (typeof step === 'number') return [step];
  const deltas = step.slice(1).map((value, i) => (value - step[i]) / 100);
  for (let n = 1; n <= Math.min(deltas.length, 3); n++)
    if (deltas.every((v, i) => v === deltas[i % n])) return deltas.slice(0, n);
  return [];
}

type Props = {
  equipmentSettings?: EquipmentSettings;
  defaultLoad?: LoadSetup;
  editingList: boolean;
  onLift: (held: boolean) => void;
  endEditing: () => void;
  reveal: (card: ComponentRef<typeof View>) => void;
  session: WorkoutSession;
  active: number;
  value: SetValues;
  previous?: SetValues;
  guidanceHistory?: readonly WorkoutSession[];
  configuredStep?: boolean;
  guidancePlates?: PlateSetup;
  step: WeightStep;
  preference?: number;
  busy: boolean;
  update: (change: (session: WorkoutSession) => WorkoutSession) => void;
  select: (id: string) => void;
  reopen: (index: number) => void;
  edit: (field?: 'weight' | 'reps', tool?: SetTool) => void;
  plan: () => void;
  settings: () => void;
  technique?: () => void;
};
export function RawGym({
  equipmentSettings,
  defaultLoad,
  editingList,
  onLift,
  endEditing,
  reveal,
  session,
  active,
  value,
  previous,
  guidanceHistory,
  configuredStep,
  guidancePlates,
  step,
  preference,
  busy,
  update,
  select,
  reopen,
  edit,
  plan,
  settings,
  technique,
}: Props) {
  const i = session.currentExerciseIndex,
    e = session.exercises[i],
    row = e.sets[active];
  const s = useStyles(),
    c = useAppColors(),
    face = useRawFace(true),
    { t, locale } = useLocalization(),
    { label, unit, entry } = useWeightUnits();
  const { width, height, fontScale } = useWindowDimensions();
  const compact = height <= 740;
  const small = height <= 660;
  const equipment = findExercise(e.libraryId)?.equipment[0];
  const [panel, setPanel] = useState<{ kind: LoadPanel; row: typeof row }>();
  const [problem, setProblem] = useState<string>();
  const currentSetup = value.loadSetup,
    base = currentSetup ?? defaultLoad;
  const openGear = (kind: LoadPanel) => {
    if (!busy && row && allowTap()) {
      setProblem(undefined);
      setPanel({ kind, row });
    }
  };
  const closeGear = () => setPanel(undefined);
  const ratio = currentSetup?.kind === 'split';
  const trigger =
    base?.kind === 'bar'
      ? t('load.bar') + ' ' + entry(base.bar) + ' ' + label
      : currentSetup?.kind === 'single'
        ? t('load.single')
        : currentSetup?.kind === 'pair'
          ? t('load.pair')
          : currentSetup?.kind === 'split'
            ? t('load.split')
            : t('catalog.equipment.dumbbell');
  const applyGear = async (next: LoadSetup, all: boolean, right = false) => {
    if (!row || busy || panel?.row !== row) return;
    const source =
      base?.kind === 'bar' &&
      !value.loadSetup &&
      Number(value.weight) >= Number(base.bar)
        ? { ...value, loadSetup: base }
        : value;
    const after = configureExercise(e, active, source, next, all, right);
    if (!after) {
      setProblem(t('plates.belowBar'));
      return;
    }
    if (all && equipmentSettings?.equipment.remember) {
      const settings = equipmentSettings.equipment;
      if (
        !(await equipmentSettings.saveEquipment({
          ...settings,
          overrides: {
            ...settings.overrides,
            [e.libraryId]: preferenceOnly(next),
          },
        }))
      ) {
        setProblem(t('equipment.saveError'));
        return;
      }
    }
    update((current) => commitPlan(current, session.id, e, after));
    closeGear();
  };
  const done = e.sets.filter(isSetComplete).length;
  const ordinary =
    !!row &&
    row.type !== 'warmup' &&
    !row.dropSegments &&
    !row.performedToFailure &&
    !ratio;
  const remaining = ordinary
    ? copyTargets(e, active, value).filter(
        (x) => e.sets.indexOf(x) > active && x.loadSetup?.kind !== 'split',
      ).length
    : 0;
  const tools = (tool: SetTool) => {
    if (!busy && allowTap()) edit(undefined, tool);
  };
  const canWrite = (v: SetValues) =>
    !row?.dropSegments || Number(v.weight) > Number(row.dropSegments[0].weight);
  const canFlag = !!row && entryIsValid(value, e.libraryId);
  function flag(next: boolean) {
    if (!canFlag || busy || !allowTap()) return;
    update((current) =>
      current.id === session.id && current.exercises[i]?.sets[active] === row
        ? saveSetEntry(current, session.id, e.id, row.id, value, 'always', {
            type: row.type ?? 'working',
            dropSegments: row.dropSegments,
            ...(next ? { performedToFailure: true } : {}),
          })
        : current,
    );
  }
  const summary = stepSummary(step);
  function write(values: SetValues) {
    if (busy || !row || !canWrite(values)) return;
    update((current) =>
      current.exercises[i] && matchesPlan(current.exercises[i], e)
        ? saveSetEntry(current, session.id, e.id, row.id, values, 'always')
        : current,
    );
  }
  const [undo, setUndo] = useState<{
    before: WorkoutExercise;
    after: WorkoutExercise;
    selected?: string;
  }>();
  const [deleting, setDeleting] = useState<typeof row>();
  const deleteIndex = deleting ? e.sets.indexOf(deleting) : -1;
  if (deleting && deleteIndex < 0) setDeleting(undefined);
  // Some hosts deliver a press immediately after a pan. Ignore only that release.
  const [{ allowTap, onRelease }] = useState(() => {
    let last = -Infinity;
    return {
      allowTap: () => performance.now() - last > 160,
      onRelease: () => {
        last = performance.now();
      },
    };
  });
  const reduced = useReducedMotionPreference();
  const [wiggle] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!editingList || reduced || deleting) return;
    const loop = Animated.loop(
      Animated.sequence(
        [1, -1].map((toValue) =>
          Animated.timing(wiggle, {
            toValue,
            duration: 155,
            useNativeDriver: true,
            isInteraction: false,
          }),
        ),
      ),
    );
    loop.start();
    return () => {
      loop.stop();
      wiggle.setValue(0);
    };
  }, [editingList, reduced, deleting, wiggle]);
  const canUndo = undo && matchesPlan(e, undo.after);
  if (undo && !canUndo && !matchesPlan(e, undo.before)) setUndo(undefined);
  function apply(change: Parameters<typeof changePlan>[1]) {
    if (busy) return;
    const after = changePlan(session, change);
    if (!after) return;
    if (change.kind === 'add' && defaultLoad && !e.loadDefault) {
      const added = after.sets.find(
        (set) => !e.sets.some((old) => old.id === set.id),
      );
      if (added?.loadSetup && added.otherSideReps === undefined)
        Object.assign(
          added,
          configureLoad(added, defaultLoad) ?? {
            weight: '',
            loadSetup: preferenceOnly(defaultLoad),
          },
        );
    }
    setUndo({ before: e, after, selected: row?.id });
    update((current) => commitPlan(current, session.id, e, after));
    if (change.kind === 'add') {
      const created = after.sets.find(
        (set) => !e.sets.some((old) => old.id === set.id),
      );
      if (created) select(created.id);
    } else if (row && after.sets.some((set) => set.id === row.id))
      select(row.id);
    else {
      const first = after.sets.find((set) => !isSetComplete(set));
      if (first) select(first.id);
    }
  }
  function restore() {
    if (!undo || !canUndo || busy) return;
    update((current) =>
      commitPlan(current, session.id, undo.after, undo.before),
    );
    if (undo.selected) select(undo.selected);
    setUndo(undefined);
  }
  function add(type: SetType) {
    if (editingList) endEditing();
    apply({ kind: 'add', type });
  }
  function card(field: 'weight' | 'reps', right = false) {
    const weight = field === 'weight',
      color = weight ? c.primary : c.textPrimary;
    const current = weight
      ? displayWeight(loadPart(value, right), unit)
      : value.reps;
    const text =
      weight && currentSetup?.kind === 'pair'
        ? formatLoad(value, entry)
        : current
          ? formatEntryNumber(locale, current)
          : '—';
    const name = !weight
      ? t('entry.phReps')
      : ratio
        ? t(right ? 'entry.phRight' : 'entry.phLeft') + ', ' + label
        : currentSetup?.kind === 'bar'
          ? t(currentSetup.perSide ? 'plates.perSide' : 'plates.total') +
            ', ' +
            label
          : currentSetup?.kind === 'pair' && currentSetup.display !== 'pair'
            ? t(
                currentSetup.display === 'total' ? 'plates.total' : 'load.each',
              ) +
              ', ' +
              label
            : t('raw.weight').replace(label.toUpperCase(), label);
    const precise = () => {
      if (weight && row.dropSegments) tools('drop');
      else if (weight && currentSetup) openGear(right ? 'right' : 'left');
      else if (allowTap()) edit(field);
    };
    const sub =
      weight && value.weight
        ? currentSetup?.kind === 'pair'
          ? currentSetup.display === 'total'
            ? t('load.each') + ' ' + entry(loadPart(value))
            : t('plates.total') + ' ' + entry(value.weight)
          : currentSetup?.kind === 'bar'
            ? currentSetup.perSide
              ? t('plates.total') + ' ' + entry(value.weight)
              : entry(loadPart(value, false, true)) + ' × 2'
            : undefined
        : undefined;
    function nudge(sign: number) {
      const next =
        weight && typeof step !== 'number'
          ? adjacentLevel(step, current || '0', sign)
          : adjustEntry(
              current ||
                (weight
                  ? currentSetup?.kind === 'bar' && !currentSetup.perSide
                    ? displayWeight(currentSetup.bar, unit)
                    : '0'
                  : '1'),
              sign,
              weight && typeof step === 'number' ? step : 1,
              weight ? 0 : 1,
            );
      const part = weight
        ? changePart(value, storedWeight(next, unit), right)
        : { reps: next };
      const changed = { ...value, ...part };
      const disabled =
        busy ||
        !part ||
        next === current ||
        !entryIsValid(changed, e.libraryId) ||
        !canWrite(changed);
      return (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(
            weight
              ? sign > 0
                ? 'entry.increaseWeight'
                : 'entry.decreaseWeight'
              : sign > 0
                ? 'entry.increaseReps'
                : 'entry.decreaseReps',
          )}
          disabled={disabled}
          style={[
            s.hit,
            weight && currentSetup && { minWidth: width < 360 ? 29 : 34 },
          ]}
          onPress={() => {
            if (allowTap()) write(changed);
          }}
        >
          <Icon
            name={sign > 0 ? 'add' : 'remove'}
            color={disabled ? c.textSecondary : color}
            size={20}
          />
        </Pressable>
      );
    }
    return (
      <View
        style={[
          s.card,
          compact && { minHeight: 90 },
          weight && s.load,
          weight && !!currentSetup && !ratio && { flexGrow: 1.28 },
        ]}
      >
        <Pressable
          style={[s.row, { justifyContent: 'center' }]}
          accessibilityRole="button"
          accessibilityLabel={name}
          onPress={() => {
            precise();
          }}
          disabled={busy}
        >
          <Icon
            name={weight ? 'scale-outline' : 'repeat'}
            color={color}
            size={17}
          />
          <Text style={[s.link, { color, flexShrink: 1 }]}>{name}</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {nudge(-1)}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              weight ? t('entry.exactWeight') : t('entry.exactReps')
            }
            accessibilityValue={{ text: current }}
            disabled={busy}
            style={[s.fill, { minHeight: 44 }]}
            onPress={() => {
              precise();
            }}
          >
            <Text
              testID="raw-set-value"
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[
                s.big,
                face,
                { color },
                weight &&
                  text.length > 4 && {
                    fontSize: Math.min(
                      31,
                      Math.max(
                        14,
                        Math.floor((width < 360 ? 145 : 190) / text.length),
                      ),
                    ),
                  },
              ]}
            >
              {text}
            </Text>
          </Pressable>
          {nudge(1)}
        </View>
        {sub ? (
          <Text style={[s.muted, { textAlign: 'center', paddingBottom: 7 }]}>
            {sub} {label}
          </Text>
        ) : null}
      </View>
    );
  }
  const activeRef = useRef<ComponentRef<typeof View>>(null);
  const lastRevealed = useRef<string | undefined>(undefined);
  const [review, setReview] = useState<{
    sessionId: string;
    exerciseId: string;
    index: number;
    set: typeof row;
    ordinal: string;
  }>();
  const reviewed =
    review &&
    review.sessionId === session.id &&
    review.exerciseId === e.id &&
    e.sets[review.index] === review.set &&
    isSetComplete(review.set)
      ? review
      : undefined;
  const summaryFor = (set: typeof row) =>
    t('entry.singleSummary', {
      weight: formatLoad(set, entry),
      reps: formatEntryNumber(locale, set.reps),
    });
  let warm = 0,
    work = 0;
  return (
    <View testID="gym-live">
      {base && row && panel?.row === row ? (
        <EquipmentSheet
          kind={panel.kind}
          base={base}
          step={step}
          value={value}
          busy={busy || !!equipmentSettings?.saving}
          write={(part) => {
            write({ ...value, ...part });
            closeGear();
          }}
          close={closeGear}
          apply={applyGear}
          error={problem}
        />
      ) : null}
      <Pressable
        style={[s.row, s.hero, compact && { paddingVertical: small ? 1 : 4 }]}
        accessibilityRole="button"
        disabled={!technique}
        onPress={technique}
      >
        <View style={s.fill}>
          <Text style={s.small}>
            {t('raw.exercise').toLocaleUpperCase()}{' '}
            {formatNumber(
              locale,
              i +
                1 +
                (session.pendingSlots?.filter(
                  (q) => slotBoundary(q, session.exercises) <= i,
                ).length ?? 0),
            )}{' '}
            /{' '}
            {formatNumber(
              locale,
              session.exercises.length + (session.pendingSlots?.length ?? 0),
            )}
          </Text>
          <Text
            style={[
              s.title,
              face,
              width < 375 && { fontSize: 24, lineHeight: 33 },
              small && { fontSize: 20, lineHeight: 25 },
            ]}
          >
            {workoutExerciseLabel(locale, e)}
          </Text>
          {e.plannedSlot ? (
            <Text style={s.muted}>
              {t('gym.plan')} · {slotLabel(e.plannedSlot.intent, locale, t)}
            </Text>
          ) : null}
          <Text style={s.muted}>
            {e.libraryId === 'machine-shoulder-press'
              ? t('muscle.group.shoulders')
              : workoutMuscleLabel(locale, e.muscle)}
            {equipment
              ? ' · ' +
                catalogLabel(
                  locale,
                  'equipment',
                  equipment,
                  equipmentLabel(equipment),
                )
              : ''}
          </Text>
        </View>
        <PlanArtwork
          exercise={e.libraryId}
          size={small ? 60 : width < 380 ? 72 : 88}
        />
      </Pressable>
      <View style={[s.row, { minHeight: compact ? 44 : 52 }]}>
        <Icon name="list" size={22} color={c.primary} />
        <Text
          style={[
            s.heading,
            face,
            s.fill,
            canUndo && width < 375 && fontScale <= 1.3 && s.undoHeading,
          ]}
        >
          {t('equipment.configureSets')} {formatNumber(locale, done)}
          {canUndo ? '\u202f/\u202f' : ' / '}
          {formatNumber(locale, e.sets.length)}
        </Text>
        {!editingList && ordinary ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('quick.title')}
            disabled={busy}
            onPress={() => tools('quick')}
            style={[s.row, { minHeight: 44, maxWidth: '38%' }]}
          >
            <Icon name="keypad-outline" size={18} color={c.primary} />
            {width >= 370 && !canUndo ? (
              <Text style={[s.link, { fontSize: 12, flexShrink: 1 }]}>
                {t('workout.quickInput')}
              </Text>
            ) : null}
          </Pressable>
        ) : null}
        {canUndo ? (
          <Pressable
            style={s.hit}
            accessibilityRole="button"
            accessibilityLabel={t('stack.undo')}
            disabled={busy}
            onPress={restore}
          >
            <Icon name="arrow-undo-outline" size={22} color={c.primary} />
          </Pressable>
        ) : null}
        {!editingList ? (
          <Pressable
            style={s.row}
            accessibilityRole="button"
            accessibilityLabel={t('setPlan.title')}
            onPress={plan}
          >
            <Icon name="pencil-outline" size={19} color={c.primary} />
            <Text style={s.link}>{t('gym.plan')}</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={{ gap: compact ? 4 : 6 }}>
        {e.sets.map((set, index) => {
          const isWarm = set.type === 'warmup',
            n = formatNumber(locale, isWarm ? ++warm : ++work),
            title = set.dropSegments
              ? t('workout.dropName')
              : t(isWarm ? 'setPlan.warm' : 'workout.setWorking'),
            complete = isSetComplete(set);
          const textColor = complete ? c.textSecondary : c.textPrimary;
          const displayed = index === active ? value : undefined;
          const shown = displayed ?? set;
          const remove =
            !complete &&
            e.sets.length > 1 &&
            session.restTrackingSetId !== set.id
              ? () => setDeleting(set)
              : undefined;
          const copy = copyTargets(e, index, displayed).length
            ? () => apply({ kind: 'copy', index, displayed })
            : undefined;
          const movable = (to: number) => canMoveSet(e, index, to);
          const move = (to: number) => apply({ kind: 'move', index, to });
          const actions = [
            ...(copy ? [{ name: t('setPlan.copy'), run: copy }] : []),
            ...(remove ? [{ name: t('templates.delete'), run: remove }] : []),
            ...(movable(index - 1)
              ? [{ name: t('workout.moveUp'), run: () => move(index - 1) }]
              : []),
            ...(movable(index + 1)
              ? [{ name: t('workout.moveDown'), run: () => move(index + 1) }]
              : []),
          ];
          const accessible = {
            accessibilityActions: actions.map(({ name }) => ({
              name,
              label: name,
            })),
            onAccessibilityAction: ({
              nativeEvent,
            }: {
              nativeEvent: { actionName: string };
            }) => {
              if (!busy)
                actions
                  .find((action) => action.name === nativeEvent.actionName)
                  ?.run();
            },
          };
          return (
            <LiveSetRow
              key={set.id}
              live
              index={index}
              gap={compact ? 4 : 6}
              wiggle={editingList && remove && !reduced ? wiggle : undefined}
              disabled={busy || !!reviewed || !!deleting}
              onRelease={onRelease}
              onCopy={copy}
              onDelete={remove}
              canMove={movable}
              onMove={move}
              onLift={(held) => {
                lastRevealed.current = undefined;
                onLift(held);
              }}
            >
              {index === active && !editingList ? (
                <View
                  style={s.active}
                  testID="gym-active"
                  collapsable={false}
                  ref={activeRef}
                  onLayout={() => {
                    if (lastRevealed.current === set.id) return;
                    lastRevealed.current = set.id;
                    requestAnimationFrame(() => {
                      if (activeRef.current && lastRevealed.current === set.id)
                        reveal(activeRef.current);
                    });
                  }}
                >
                  <View style={[s.row, width < 360 && { gap: 1 }]}>
                    <Pressable
                      accessibilityRole="button"
                      {...accessible}
                      accessibilityLabel={t('entry.title', {
                        index: index + 1,
                      })}
                      style={[s.row, s.fill]}
                      onPress={() => {
                        if (allowTap()) edit();
                      }}
                      disabled={busy}
                    >
                      <View style={s.tag}>
                        <Text style={[s.tagNumber, face]}>{n}</Text>
                      </View>
                      {isWarm ? (
                        <Icon
                          name="flame-outline"
                          size={18}
                          color={c.primary}
                        />
                      ) : null}
                      <Text
                        style={[
                          s.name,
                          s.fill,
                          { color: c.primary },
                          base && width < 360 && { fontSize: 13 },
                        ]}
                      >
                        {title}
                      </Text>
                    </Pressable>
                    {base ? (
                      <Pressable
                        testID="load-config"
                        accessibilityRole="button"
                        style={[s.row, { maxWidth: '49%' }]}
                        disabled={busy}
                        onPress={() => openGear('choose')}
                      >
                        <View
                          style={[
                            s.row,
                            {
                              minHeight: 30,
                              gap: width < 360 ? 0 : 3,
                              backgroundColor: c.primaryTint,
                              paddingHorizontal: width < 360 ? 3 : 7,
                              borderRadius: 8,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              s.link,
                              {
                                fontSize: width < 360 ? 12 : 14,
                                flexShrink: 1,
                              },
                            ]}
                          >
                            {trigger}
                          </Text>
                          <Icon
                            name="chevron-down"
                            size={16}
                            color={c.primary}
                          />
                        </View>
                      </Pressable>
                    ) : null}
                    {findExercise(e.libraryId)?.equipment.includes(
                      'barbell',
                    ) ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t('plates.title')}
                        disabled={busy}
                        onPress={() => tools('plates')}
                        style={s.hit}
                      >
                        <Icon
                          name="calculator-outline"
                          color={c.primary}
                          size={22}
                        />
                      </Pressable>
                    ) : null}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('gym.settings')}
                      style={s.hit}
                      disabled={busy}
                      onPress={() => {
                        if (allowTap()) edit();
                      }}
                    >
                      <Icon
                        name="options-outline"
                        size={21}
                        color={c.primary}
                      />
                    </Pressable>
                  </View>
                  <View
                    style={{
                      flexDirection: fontScale > 1.3 ? 'column' : 'row',
                      alignItems: 'stretch',
                      gap: ratio ? 2 : 8,
                    }}
                  >
                    {card('weight')}
                    {ratio ? (
                      <>
                        <Pressable
                          testID="load-link"
                          accessibilityLabel={t('load.link')}
                          accessibilityRole="button"
                          style={s.hit}
                          disabled={busy}
                          onPress={() => openGear('link')}
                        >
                          <Icon
                            name="unlink-outline"
                            size={22}
                            color={c.primary}
                          />
                        </Pressable>
                        {card('weight', true)}
                      </>
                    ) : (
                      card('reps')
                    )}
                  </View>
                  {ratio ? (
                    <>
                      <View style={s.row}>
                        <Text style={[s.muted, s.fill]}>
                          {t('plates.total')}
                        </Text>
                        <Text style={s.link}>
                          {value.weight
                            ? entry(value.weight) + ' ' + label
                            : '—'}
                        </Text>
                      </View>
                      {card('reps')}
                    </>
                  ) : null}
                  {set.dropSegments || set.performedToFailure ? (
                    <SetChain set={set} />
                  ) : null}
                  <View style={[s.row, { gap: 8, flexWrap: 'wrap' }]}>
                    {!isWarm && !ratio ? (
                      <Pressable
                        accessibilityRole="button"
                        disabled={busy}
                        onPress={() => tools('drop')}
                        style={[
                          s.row,
                          {
                            flex: 1,
                            minHeight: 46,
                            justifyContent: 'center',
                            borderWidth: 1,
                            borderRadius: 12,
                            borderColor: set.dropSegments
                              ? c.primary
                              : c.separator,
                            backgroundColor: set.dropSegments
                              ? c.primaryTint
                              : c.surfaceSubtle,
                            paddingHorizontal: 5,
                          },
                        ]}
                      >
                        <Icon
                          name="trending-down-outline"
                          size={18}
                          color={c.primary}
                        />
                        <Text
                          style={{
                            color: c.textPrimary,
                            fontWeight: '700',
                            fontSize: 14,
                            flexShrink: 1,
                          }}
                        >
                          {t('workout.dropName')}
                        </Text>
                      </Pressable>
                    ) : null}
                    <View
                      style={[
                        s.row,
                        {
                          flex: 1,
                          minHeight: 46,
                          justifyContent: 'center',
                          gap: 6,
                          borderRadius: 12,
                          paddingHorizontal: 7,
                          borderWidth: 1,
                          borderColor: c.separator,
                          backgroundColor: c.surfaceSubtle,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: c.textPrimary,
                          fontSize: 14,
                          fontWeight: '700',
                          flexShrink: 1,
                        }}
                      >
                        {t('workout.toFailure')}
                      </Text>
                      <FailureSwitch
                        accessibilityLabel={t('workout.toFailure')}
                        value={!!set.performedToFailure}
                        disabled={busy || !canFlag}
                        onValueChange={flag}
                      />
                    </View>
                  </View>
                  {remaining > 0 ? (
                    <Pressable
                      style={[
                        s.row,
                        { minHeight: 44, justifyContent: 'flex-end' },
                      ]}
                      disabled={busy}
                      accessibilityRole="button"
                      onPress={() => tools('copy')}
                    >
                      <Icon name="copy-outline" size={16} color={c.primary} />
                      <Text style={[s.link, { fontSize: 14, flexShrink: 1 }]}>
                        {t('workout.remainingCopy')} ·{' '}
                        {formatNumber(locale, remaining)}
                      </Text>
                    </Pressable>
                  ) : null}
                  {currentSetup?.kind === 'bar' ? (
                    <Pressable
                      disabled={busy}
                      accessibilityRole="button"
                      accessibilityLabel={t('plates.bar')}
                      onPress={() => openGear('choose')}
                    >
                      <BarPreview value={value} />
                    </Pressable>
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    disabled={!previous || busy}
                    testID="gym-copy"
                    onPress={() => {
                      if (previous && allowTap())
                        write({
                          ...previous,
                          loadSetup:
                            previous.loadSetup?.kind === 'split'
                              ? previous.loadSetup
                              : (currentSetup ?? previous.loadSetup),
                        });
                    }}
                    style={s.row}
                  >
                    <Text style={[s.muted, s.fill]}>{t('gym.previous')}</Text>
                    {previous ? (
                      <>
                        <Text style={s.link}>
                          {t('entry.singleSummary', {
                            weight: formatLoad(previous, entry),
                            reps: formatEntryNumber(locale, previous.reps),
                          })}
                        </Text>
                        <Icon name="copy-outline" size={17} color={c.primary} />
                      </>
                    ) : (
                      <Text style={s.muted}>{t('volume.noData')}</Text>
                    )}
                  </Pressable>
                  {guidanceHistory ? (
                    <GymProgression
                      key={set.id}
                      history={guidanceHistory}
                      session={session}
                      value={value}
                      index={active}
                      step={step}
                      configured={!!configuredStep}
                      plates={guidancePlates}
                      busy={busy}
                      update={update}
                      allowTap={allowTap}
                    />
                  ) : null}
                </View>
              ) : (
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {editingList && remove ? (
                      <Pressable
                        style={s.hit}
                        accessibilityRole="button"
                        accessibilityLabel={t('workout.removeNamed', {
                          index: index + 1,
                        })}
                        disabled={busy}
                        onPress={() => {
                          if (allowTap()) remove();
                        }}
                      >
                        <Icon
                          name="close-circle"
                          size={24}
                          color={c.dangerText}
                        />
                      </Pressable>
                    ) : null}
                    <Pressable
                      {...accessible}
                      style={[
                        s.row,
                        s.fill,
                        s.compact,
                        compact && { minHeight: 44 },
                      ]}
                      disabled={busy}
                      accessibilityRole="button"
                      accessibilityLabel={
                        complete
                          ? [
                              title,
                              n,
                              summaryFor(set),
                              t('workout.tableDone'),
                            ].join(', ')
                          : undefined
                      }
                      accessibilityHint={
                        complete ? t('workout.confirmHint') : undefined
                      }
                      accessibilityState={{ disabled: busy }}
                      onPress={() => {
                        if (busy || !allowTap()) return;
                        if (editingList) endEditing();
                        if (complete)
                          setReview({
                            sessionId: session.id,
                            exerciseId: e.id,
                            index,
                            set,
                            ordinal: n,
                          });
                        else select(set.id);
                      }}
                    >
                      <View
                        style={[
                          s.label,
                          isWarm && { backgroundColor: c.primaryTint },
                        ]}
                      >
                        {!isWarm ? (
                          <View pointerEvents="none" style={s.hatch}>
                            {Array.from({ length: 10 }, (_, k) => (
                              <View key={k} style={s.slash} />
                            ))}
                          </View>
                        ) : (
                          <Icon
                            name="flame-outline"
                            size={18}
                            color={c.primary}
                          />
                        )}
                        <Text
                          style={[
                            s.ordinal,
                            face,
                            { color: isWarm ? c.primary : textColor },
                          ]}
                        >
                          {n}
                        </Text>
                        <Text
                          style={[
                            s.link,
                            {
                              fontSize: 14,
                              flexShrink: 1,
                              color: isWarm ? c.primary : textColor,
                            },
                          ]}
                        >
                          {title}
                        </Text>
                      </View>
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        style={[
                          s.number,
                          face,
                          { color: textColor, flex: 1.55 },
                          shown.loadSetup && {
                            fontSize: Math.min(
                              22,
                              Math.max(
                                12,
                                Math.floor(
                                  (width < 360 ? 118 : 160) /
                                    formatLoad(shown, entry).length,
                                ),
                              ),
                            ),
                          },
                        ]}
                      >
                        {formatLoad(shown, entry)}
                      </Text>
                      <Text style={s.muted}>×</Text>
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        style={[
                          s.number,
                          face,
                          { color: textColor, flex: 0.8 },
                        ]}
                      >
                        {shown.reps
                          ? formatEntryNumber(locale, shown.reps)
                          : '—'}
                      </Text>
                      <View
                        style={[
                          s.check,
                          complete && { backgroundColor: c.primary },
                        ]}
                      >
                        <Icon
                          name={
                            complete
                              ? 'checkmark'
                              : editingList
                                ? 'reorder-two-outline'
                                : 'chevron-forward'
                          }
                          size={18}
                          color={complete ? c.background : c.textPrimary}
                        />
                      </View>
                      <View style={s.cut} />
                    </Pressable>
                  </View>
                  {set.dropSegments || set.performedToFailure ? (
                    <SetChain set={set} />
                  ) : null}
                </View>
              )}
            </LiveSetRow>
          );
        })}
      </View>
      {deleting && deleteIndex >= 0 ? (
        <Confirmation
          visible
          opaque
          destructive
          busy={busy}
          title={t('workout.removeTitle')}
          message={[
            deleting.type === 'warmup' ? t('gym.warmup') : t('setPlan.work'),
            formatNumber(
              locale,
              e.sets
                .slice(0, deleteIndex + 1)
                .filter(
                  (item) =>
                    (item.type === 'warmup') === (deleting.type === 'warmup'),
                ).length,
            ),
            '·',
            t('workout.removeMessage'),
          ].join(' ')}
          confirmLabel={t('workout.removeConfirm')}
          cancelLabel={t('workout.keepSet')}
          onCancel={() => setDeleting(undefined)}
          onConfirm={() => {
            if (busy) return;
            setDeleting(undefined);
            apply({ kind: 'remove', index: deleteIndex });
          }}
        />
      ) : null}
      {reviewed ? (
        <Confirmation
          visible
          opaque
          title={[
            reviewed.set.type === 'warmup'
              ? t('gym.warmup')
              : t('setPlan.work'),
            reviewed.ordinal,
          ].join(' ')}
          message={summaryFor(reviewed.set)}
          confirmLabel={t('gym.reopen')}
          cancelLabel={t('common.cancel')}
          busy={busy}
          onCancel={() => setReview(undefined)}
          onConfirm={() => {
            if (busy) return;
            setReview(undefined);
            reopen(reviewed.index);
          }}
        />
      ) : null}
      <View style={[s.row, s.tools]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('stack.weightStep')}
          disabled={busy}
          onPress={settings}
          style={[s.row, s.fill]}
        >
          <Icon name="layers-outline" size={18} color={c.primary} />
          <Text style={[s.muted, s.fill, { color: c.textPrimary }]}>
            {t('stack.step')}{' '}
            <Text style={{ fontWeight: '700' }}>
              {summary.length
                ? summary.map((x) => formatNumber(locale, x)).join(' / ') +
                  ' ' +
                  label
                : t('stack.sequence')}
            </Text>
          </Text>
        </Pressable>
        <View style={s.divider} />
        <RawSetRestControls
          session={session}
          busy={busy}
          update={update}
          preference={preference}
          compactType={row?.type ?? 'working'}
        />
      </View>
      <View style={s.row}>
        {(['warmup', 'working'] as const).map((type) => (
          <Pressable
            key={type}
            style={[s.row, s.fill, { justifyContent: 'center', gap: 3 }]}
            disabled={busy}
            accessibilityRole="button"
            onPress={() => add(type)}
          >
            <Icon name="add" size={18} color={c.primary} />
            <Text
              style={[
                s.link,
                { textAlign: 'center', flexShrink: 1, fontSize: 14 },
              ]}
            >
              {t(type === 'warmup' ? 'gym.warmup' : 'setPlan.work')}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const useStyles = createThemedStyles((c) => ({
  fill: { flex: 1, minWidth: 0 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 4,
    backgroundColor: c.background,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 7 },
  line: { height: 3, flex: 1, borderRadius: 3 },
  hero: { borderBottomWidth: 1, borderColor: c.separator, paddingVertical: 8 },
  hit: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 16, fontWeight: '700', color: c.textPrimary },
  title: {
    fontSize: 29,
    lineHeight: 39,
    fontWeight: '700',
    color: c.textPrimary,
  },
  heading: {
    fontSize: 24,
    lineHeight: 34,
    color: c.textPrimary,
    fontWeight: '700',
  },
  undoHeading: { fontSize: 20, lineHeight: 28 },
  muted: { fontSize: 14, color: c.textSecondary },
  small: {
    fontSize: 11,
    fontWeight: '700',
    color: c.primary,
    letterSpacing: 0.7,
  },
  link: { fontSize: 15, fontWeight: '700', color: c.primary },
  compact: {
    overflow: 'hidden',
    minHeight: 48,
    borderRadius: 8,
    borderStartWidth: 4,
    borderColor: c.primary,
    paddingEnd: 10,
    backgroundColor: c.surface,
  },
  label: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 7,
    width: '43%',
    backgroundColor: c.surfaceSubtle,
    overflow: 'hidden',
  },
  hatch: {
    position: 'absolute',
    end: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 7,
    opacity: 0.08,
  },
  slash: {
    width: 3,
    backgroundColor: c.textSecondary,
    transform: [{ skewX: '-25deg' }],
  },
  cut: {
    position: 'absolute',
    bottom: -10,
    end: -12,
    backgroundColor: c.background,
    width: 20,
    height: 20,
    transform: [{ rotate: '45deg' }],
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    fontSize: 22,
    fontWeight: '700',
    color: c.textPrimary,
    textAlign: 'center',
  },
  ordinal: {
    fontSize: 21,
    fontWeight: '700',
    transform: [{ skewX: '-10deg' }],
  },
  active: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.primary + '73',
    paddingHorizontal: 10,
    backgroundColor: c.primary + '0E',
  },
  tag: {
    backgroundColor: c.primary,
    borderRadius: 4,
    paddingHorizontal: 8,
    transform: [{ skewX: '-9deg' }],
  },
  tagNumber: { color: c.background, fontWeight: '700', fontSize: 18 },
  card: {
    flexGrow: 1,
    flexBasis: 0,
    minHeight: 94,
    borderWidth: 1,
    borderRadius: 13,
    borderColor: c.separator,
    backgroundColor: c.background + 'B0',
  },
  load: { borderColor: c.primary, backgroundColor: c.primaryTint },
  big: { fontSize: 31, lineHeight: 44, fontWeight: '700', textAlign: 'center' },
  tools: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: c.separator,
    marginTop: 8,
    minHeight: 48,
  },
  divider: { height: 22, width: 1, backgroundColor: c.separator },
  rest: {
    borderWidth: 1,
    borderColor: c.primary + '40',
    backgroundColor: c.primary + '15',
    borderRadius: 13,
    paddingHorizontal: 8,
    gap: 4,
    minHeight: 52,
  },
}));
