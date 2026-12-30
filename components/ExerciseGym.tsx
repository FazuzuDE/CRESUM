import { Edge } from '@/components/LiquidFeedback';
import { AppButton } from './AppButton';
import { SlideConfirm } from './SlideConfirm';
import {
  createContext,
  useContext,
  useState,
  useMemo,
  useLayoutEffect,
  useRef,
} from 'react';
import { Animated, View, Pressable, Keyboard, Platform } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import {
  DirectionalIcon as Icon,
  LocalizedText as Text,
  LocalizedTextInput as Input,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import { GymPicker } from './GymPicker';
import {
  createThemedStyles,
  useAppTheme,
  useAppColors,
} from './AppThemeProvider';
import { SegmentedControl } from './SegmentedControl';
import { radius, spacing, typography } from '@/lib/theme';
import {
  gymNameLimit,
  gymSettingLimit,
  gymNameTaken,
  gymWeight,
  type GymProfile,
  type GymChange,
  type GymWeight,
} from '@/lib/gym-profiles';
import type { GymProfileControls } from './GymProfilePage';
import { plateWeights } from '@/lib/plate-calculator';
import {
  formatNumber,
  normalizeDecimalInput,
  normalizeInputDigits,
} from '@/lib/i18n/format';
import { catalogLabel } from '@/lib/i18n/catalog';
import { PlateChainSheet } from './PlateChainSheet';
import { WeightStepControls } from './WeightStepControls';
import { entryStep } from '@/lib/set-entry';
import { validChain } from '@/lib/plate-chain';
import type { LibraryExercise } from '@/lib/workout-model';
import { useReducedMotionPreference } from './useReducedMotionPreference';

export const ExerciseGyms = createContext<GymProfileControls | undefined>(
  undefined,
);
export function useNextGym() {
  const value = useContext(ExerciseGyms)?.value;
  return value?.profiles.find((g) => g.id === value.selectedId);
}
// React Native can expose HTMLElement without the browser event API.
export function bindGymTouch(node: unknown, dragging: () => boolean) {
  if (
    Platform.OS !== 'web' ||
    typeof HTMLElement === 'undefined' ||
    !(node instanceof HTMLElement) ||
    typeof node.addEventListener !== 'function' ||
    typeof node.removeEventListener !== 'function'
  )
    return;
  const keepDrag = (event: TouchEvent) => {
    if (dragging() && event.cancelable) event.preventDefault();
  };
  node.addEventListener('touchmove', keepDrag, { passive: false });
  return () => node.removeEventListener('touchmove', keepDrag);
}
type RowProps = {
  profile?: boolean;
  gym: GymProfile;
  index: number;
  count: number;
  selected: boolean;
  disabled: boolean;
  editing: boolean;
  revealed: boolean;
  editRevealed?: boolean;
  onEdit?: () => void;
  onShowEdit?: () => void;
  onHold: () => void;
  onReveal: (open: boolean) => void;
  select: () => void;
  remove: () => void;
  move: (to: number) => void;
};
const height = 50;
const tray = 96;
export function GymRow(props: RowProps) {
  const { t, locale } = useLocalization(),
    c = useAppColors(),
    s = useStyles(),
    reduced = useReducedMotionPreference();
  const { gym, index, count, selected, disabled, editing, revealed, profile } =
    props;
  const stride = profile ? 80 : height;
  const configured = new Set([
    ...Object.keys(gym.settings),
    ...Object.keys(gym.weights ?? {}),
  ]).size;
  // Keep the gesture instance stable while the held row enters editing mode.
  const [motion] = useState(() => {
    let latest = props,
      origin = 0,
      position = 0,
      lastGesture = 0;
    return {
      update: (next: RowProps) => {
        latest = next;
      },
      current: () => latest,
      start: () => {
        origin = position = latest.revealed
          ? -tray
          : latest.editRevealed
            ? tray
            : 0;
      },
      move: (dx: number) => {
        position = Math.min(
          latest.onEdit ? tray : 0,
          Math.max(-tray, origin + dx),
        );
        return position;
      },
      opened: () => position < -tray / 3,
      showEdit: () => position > tray / 3,
      finish: () => {
        lastGesture = Date.now();
      },
      justReleased: () => Date.now() - lastGesture < 160,
    };
  });
  const [held, setHeld] = useState(false);
  const row = useRef<React.ComponentRef<typeof View>>(null);
  const dragging = useRef(false);
  const [x] = useState(() => new Animated.Value(0)),
    [y] = useState(() => new Animated.Value(0));

  useLayoutEffect(() => {
    motion.update(props);
    dragging.current = held;
  }, [props, motion, held]);
  // Web decides whether it owns the pan on the first movement. Keep normal
  // scrolling until the long press activates, then let the drag finish.
  useLayoutEffect(() => {
    return bindGymTouch(row.current, () => dragging.current);
  }, []);
  useLayoutEffect(() => {
    const target = revealed ? -tray : props.editRevealed ? tray : 0;
    if (reduced) x.setValue(target);
    else
      Animated.timing(x, {
        toValue: target,
        duration: 160,
        useNativeDriver: false,
      }).start();
  }, [revealed, props.editRevealed, reduced, x]);
  const gesture = useMemo(() => {
    const swipe = Gesture.Pan()
      .enabled(!disabled && !editing)
      .maxPointers(1)
      .activeOffsetX([-10, 10])
      .failOffsetY([-10, 10])
      .runOnJS(true)
      .onStart(() => {
        motion.start();
      })
      .onUpdate((e) => x.setValue(motion.move(e.translationX)))
      .onEnd((_, ok) => {
        motion.finish();
        const shown = ok ? motion.opened() : motion.current().revealed;
        if (ok ? motion.showEdit() : motion.current().editRevealed) {
          x.setValue(tray);
          motion.current().onShowEdit?.();
          return;
        }
        x.setValue(shown ? -tray : 0);
        motion.current().onReveal(shown);
      })
      .onFinalize((_, ok) => {
        if (!ok)
          x.setValue(
            motion.current().revealed
              ? -tray
              : motion.current().editRevealed
                ? tray
                : 0,
          );
      });
    const drag = Gesture.Pan()
      .enabled(!disabled)
      .activateAfterLongPress(420)
      .maxPointers(1)
      .runOnJS(true)
      .onStart(() => {
        setHeld(true);
        motion.current().onHold();
      })
      .onUpdate((e) => {
        const p = motion.current();
        y.setValue(
          Math.max(
            -p.index * stride,
            Math.min((p.count - 1 - p.index) * stride, e.translationY),
          ),
        );
      })
      .onEnd((e, ok) => {
        const p = motion.current();
        const to = Math.max(
          0,
          Math.min(p.count - 1, p.index + Math.round(e.translationY / stride)),
        );
        motion.finish();
        if (ok && to !== p.index) p.move(to);
      })
      .onFinalize(() => {
        setHeld(false);
        y.setValue(0);
      });
    // On Web a pan activates at exactly the touch slop, but the hold
    // fails only beyond it. Let the timer alone start a reorder.
    if (Platform.OS === 'web') drag.minDistance(Number.MAX_SAFE_INTEGER);
    return Gesture.Race(swipe, drag);
  }, [disabled, editing, x, y, motion, stride]);
  const actions = [
    ...(index > 0
      ? [{ label: t('workout.moveUp'), run: () => props.move(index - 1) }]
      : []),
    ...(index < count - 1
      ? [{ label: t('workout.moveDown'), run: () => props.move(index + 1) }]
      : []),
    ...(props.onEdit ? [{ label: t('gym.edit'), run: props.onEdit }] : []),
    { label: t('gym.remove'), run: props.remove },
  ];
  return (
    <View ref={row} style={[s.slot, profile && s.profileSlot, held && s.front]}>
      <Pressable
        aria-hidden={!revealed}
        disabled={!revealed || disabled}
        accessibilityElementsHidden={!revealed}
        importantForAccessibility={revealed ? 'yes' : 'no-hide-descendants'}
        accessibilityRole="button"
        onPress={props.remove}
        style={[s.delete, profile && s.profileSlot]}
      >
        <Text style={s.danger}>{t('templates.delete')}</Text>
      </Pressable>
      {props.onEdit && (
        <Pressable
          accessibilityRole="button"
          aria-hidden={!props.editRevealed}
          accessibilityElementsHidden={!props.editRevealed}
          importantForAccessibility={
            props.editRevealed ? 'yes' : 'no-hide-descendants'
          }
          disabled={!props.editRevealed || disabled}
          onPress={props.onEdit}
          style={[
            s.delete,
            profile && s.profileSlot,
            { right: undefined, left: 0 },
          ]}
        >
          <Text style={s.link}>{t('templates.edit')}</Text>
        </Pressable>
      )}
      <Animated.View
        style={[
          s.row,
          profile && s.profileSlot,
          !profile && !selected && s.divider,
          selected && s.chosen,
          selected && profile && s.chosenProfile,
          {
            transform: [{ translateX: x }, { translateY: y }],
          },
          held && s.lift,
        ]}
      >
        <GestureDetector gesture={gesture} touchAction="pan-y">
          <View style={[s.fill, s.horizontal]}>
            <Pressable
              disabled={disabled}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={[gym.name, gym.note]
                .filter(Boolean)
                .join(' · ')}
              accessibilityActions={actions.map(({ label }) => ({
                name: label,
                label,
              }))}
              onAccessibilityAction={(e) =>
                actions.find((a) => a.label === e.nativeEvent.actionName)?.run()
              }
              onPress={() => {
                if (motion.justReleased()) return;
                if (revealed || props.editRevealed) props.onReveal(false);
                else if (!editing) props.select();
              }}
              style={[s.item, s.fill]}
            >
              <View style={s.fill}>
                <Text
                  numberOfLines={1}
                  style={[
                    s.body,
                    s.gymName,
                    profile && s.profileName,
                    selected && s.highlight,
                  ]}
                >
                  {gym.name}
                </Text>
                {gym.note ? (
                  <Text style={s.sub} numberOfLines={1}>
                    {gym.note}
                  </Text>
                ) : null}
                {(profile || gym.group) && (
                  <Text numberOfLines={1} style={s.sub}>
                    {gym.group ??
                      (selected
                        ? t('gym.next')
                        : t('muscle.results') +
                          ' · ' +
                          formatNumber(locale, configured))}
                  </Text>
                )}
              </View>
              {!editing && selected && !profile && (
                <Icon name="checkmark" size={21} color={c.accentText} />
              )}
            </Pressable>
            {props.onEdit && (editing || profile) && (
              <Pressable
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={[t('gym.edit'), gym.name, gym.note]
                  .filter(Boolean)
                  .join(' · ')}
                onPress={props.onEdit}
                style={s.cross}
              >
                <Icon name="create-outline" color={c.accentText} size={19} />
              </Pressable>
            )}
            {editing && (
              <Pressable
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={[t('gym.remove'), gym.name, gym.note]
                  .filter(Boolean)
                  .join(' · ')}
                onPress={props.remove}
                style={s.cross}
              >
                <Icon
                  name="close-circle-outline"
                  size={20}
                  color={c.dangerText}
                />
              </Pressable>
            )}
            {editing && (
              <View style={s.cross} pointerEvents="none">
                <Icon
                  name="reorder-three-outline"
                  size={23}
                  color={c.textSecondary}
                />
              </View>
            )}
          </View>
        </GestureDetector>
      </Animated.View>
    </View>
  );
}
export function NextGymPicker({ disabled }: { disabled?: boolean }) {
  const controls = useContext(ExerciseGyms);
  return controls ? (
    <GymPicker controls={controls} disabled={disabled} />
  ) : null;
}
export function ExerciseGym({ exercise }: { exercise: LibraryExercise }) {
  const controls = useContext(ExerciseGyms),
    gym = useNextGym();
  const { unit } = useWeightUnits(),
    { t } = useLocalization(),
    s = useStyles(),
    c = useAppColors();
  const raw = useAppTheme().palette === 'raw';
  const [open, setOpen] = useState(!gym),
    [adding, add] = useState(false),
    [rename, setRename] = useState<string>(),
    [editingTray, setEditingTray] = useState<string>(),
    [note, setNote] = useState(''),
    [name, setName] = useState('');
  const [editing, edit] = useState(false),
    [swiped, reveal] = useState<string>(),
    [removing, remove] = useState<GymProfile>();
  const [error, setError] = useState(false);
  const profiles = controls?.value?.profiles ?? [];
  const disabled = !controls || controls.disabled;
  const clearForm = () => {
    setNote('');
    setName('');
    setRename(undefined);
    add(false);
    setError(false);
    Keyboard.dismiss();
  };
  const change = async (action: GymChange) => {
    if (!controls || disabled) return false;
    setError(false);
    const ok = await controls.change(action);
    if (!ok) {
      setError(true);
      return false;
    }
    if ('select' in action || 'create' in action) {
      setOpen(false);
      clearForm();
    }
    if ('rename' in action) {
      clearForm();
      edit(false);
    }
    if ('remove' in action) {
      remove(undefined);
      edit(false);
    }
    setEditingTray(undefined);
    reveal(undefined);
    return true;
  };
  const duplicate = gymNameTaken(profiles, name, rename, note);
  return (
    <View style={s.card}>
      <Text style={s.head}>{t('gym.setup')}</Text>
      {raw && controls ? (
        <GymPicker controls={controls} />
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              t('gym.next') + ' · ' + (gym?.name ?? t('gym.none'))
            }
            accessibilityState={{ expanded: open }}
            style={s.picker}
            onPress={() => {
              setOpen(!open);
              edit(false);
              reveal(undefined);
              remove(undefined);
              setEditingTray(undefined);
              clearForm();
            }}
          >
            <Edge radius={radius.md} active={open} rest={false} />
            <Icon name="location-outline" color={c.accentText} size={20} />
            <Text numberOfLines={1} style={[s.body, { flex: 1 }]}>
              {gym?.name ?? t('gym.none')}
            </Text>
            {gym?.note ? (
              <Text numberOfLines={1} style={[s.sub, s.fill]}>
                {gym.note}
              </Text>
            ) : null}
            <Icon
              name={open ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={c.textSecondary}
            />
          </Pressable>
          {open && (
            <View style={s.group}>
              <Edge radius={radius.md} enter />
              {removing ? (
                <>
                  <Text style={[s.head, { padding: spacing.sm }]}>
                    {t('gym.removeQuestion')}
                  </Text>
                  <Text
                    style={[
                      s.body,
                      {
                        paddingHorizontal: spacing.sm,
                        marginBottom: spacing.sm,
                      },
                    ]}
                  >
                    {[removing.name, removing.note].filter(Boolean).join(' · ')}
                  </Text>
                  <SlideConfirm
                    title={t('gym.remove')}
                    disabled={disabled}
                    onConfirm={() => void change({ remove: removing.id })}
                  />
                  <Pressable
                    style={s.btn}
                    accessibilityRole="button"
                    disabled={disabled}
                    onPress={() => remove(undefined)}
                  >
                    <Text style={s.link}>{t('common.cancel')}</Text>
                  </Pressable>
                </>
              ) : adding || rename ? (
                <>
                  <Input
                    accessibilityLabel={t('gym.name')}
                    autoFocus
                    style={s.input}
                    placeholder={t('gym.name')}
                    placeholderTextColor={c.textSecondary}
                    value={name}
                    onChangeText={setName}
                    maxLength={gymNameLimit}
                  />
                  <Input
                    value={note}
                    onChangeText={setNote}
                    style={s.input}
                    accessibilityLabel={t('gym.note')}
                    placeholder={t('gym.note')}
                    placeholderTextColor={c.textSecondary}
                    multiline
                    maxLength={gymSettingLimit}
                    editable={!disabled}
                  />
                  {duplicate && (
                    <Text style={s.hint}>
                      {t('library.alreadyAddedName', { name: name.trim() })}
                    </Text>
                  )}
                  <View style={s.line}>
                    <Pressable
                      style={s.btn}
                      accessibilityRole="button"
                      disabled={disabled}
                      onPress={clearForm}
                    >
                      <Text style={s.link}>{t('common.cancel')}</Text>
                    </Pressable>
                    <Pressable
                      style={[s.btn, (!name.trim() || duplicate) && s.off]}
                      accessibilityRole="button"
                      disabled={disabled || duplicate || !name.trim()}
                      onPress={() =>
                        void change(
                          rename
                            ? {
                                rename,
                                name,
                                ...(note ||
                                profiles.find((g) => g.id === rename)?.note
                                  ? { note }
                                  : {}),
                              }
                            : { create: name, ...(note ? { note } : {}) },
                        )
                      }
                    >
                      <Text style={s.link}>
                        {rename ? t('stack.save') : t('library.add')}
                      </Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <>
                  {profiles.length > 0 && (
                    <>
                      <View style={s.pickerTitle}>
                        <Text numberOfLines={1} style={[s.hint, s.fill]}>
                          {t('gym.title')}
                        </Text>
                        <Pressable
                          style={s.done}
                          accessibilityRole="button"
                          disabled={disabled}
                          onPress={() => {
                            edit(false);
                            setEditingTray(undefined);
                            reveal(undefined);
                            if (!editing) setOpen(false);
                          }}
                        >
                          <Text style={[s.link, s.gymName]}>
                            {t('common.done')}
                          </Text>
                        </Pressable>
                      </View>
                      <Pressable
                        style={s.none}
                        accessibilityRole="button"
                        disabled={disabled}
                        onPress={() => {
                          edit(false);
                          void change({ select: undefined });
                        }}
                      >
                        <Text style={s.hint}>{t('gym.none')}</Text>
                      </Pressable>
                    </>
                  )}
                  {profiles.map((g, index) => (
                    <GymRow
                      key={g.id}
                      gym={g}
                      index={index}
                      count={profiles.length}
                      disabled={disabled}
                      selected={gym?.id === g.id}
                      editing={editing}
                      revealed={swiped === g.id}
                      editRevealed={editingTray === g.id}
                      onShowEdit={() => {
                        reveal(undefined);
                        setEditingTray(g.id);
                      }}
                      onEdit={() => {
                        setNote(g.note ?? '');
                        setName(g.name);
                        setRename(g.id);
                        setError(false);
                        setEditingTray(undefined);
                        reveal(undefined);
                      }}
                      onHold={() => {
                        setEditingTray(undefined);
                        edit(true);
                        reveal(undefined);
                      }}
                      onReveal={(show) => {
                        setEditingTray(undefined);
                        reveal(show ? g.id : undefined);
                      }}
                      select={() => void change({ select: g.id })}
                      remove={() => {
                        reveal(undefined);
                        remove(g);
                      }}
                      move={(to) => void change({ move: g.id, to })}
                    />
                  ))}
                  <Pressable
                    disabled={disabled}
                    style={[s.item, { justifyContent: 'flex-start' }]}
                    accessibilityRole="button"
                    onPress={() => {
                      reveal(undefined);
                      setEditingTray(undefined);
                      add(true);
                    }}
                  >
                    <Icon name="add" size={22} color={c.accentText} />
                    <Text style={[s.link, s.gymName]}>{t('gym.new')}</Text>
                  </Pressable>
                </>
              )}
            </View>
          )}
        </>
      )}
      {error && (
        <Text accessibilityRole="alert" style={s.danger}>
          {t('error.workoutOperation')}
        </Text>
      )}
      {gym && (
        <View style={!raw && open ? s.hidden : undefined}>
          <WeightForm
            key={JSON.stringify([gym.id, exercise.id, unit])}
            gym={gym}
            exercise={exercise}
            disabled={disabled}
            save={(value) =>
              change({
                weight: { id: gym.id, exerciseId: exercise.id, unit, value },
              })
            }
          />
        </View>
      )}
      {!raw && !gym && !open && (
        <Pressable
          style={[s.item, { justifyContent: 'flex-start' }]}
          accessibilityRole="button"
          onPress={() => {
            setOpen(true);
            add(true);
          }}
        >
          <Icon name="add" size={22} color={c.accentText} />
          <Text style={s.link}>{t('gym.new')}</Text>
        </Pressable>
      )}
    </View>
  );
}
export function WeightForm({
  gym,
  exercise,
  save,
  editor,
  disabled,
}: {
  gym: GymProfile;
  exercise: LibraryExercise;
  disabled: boolean;
} & (
  | { save: (value: GymWeight) => Promise<boolean>; editor?: never }
  | {
      save?: never;
      editor: {
        immediate?: boolean;
        pending?: GymWeight;
        note: React.ReactNode;
        apply: (value?: GymWeight) => void;
      };
    }
)) {
  const { unit, label } = useWeightUnits(),
    { t, locale } = useLocalization(),
    s = useStyles(),
    c = useAppColors();
  const initial = editor?.pending ?? gymWeight(gym, exercise.id, unit);
  const plate =
    initial && typeof initial === 'object' && 'bar' in initial
      ? initial
      : undefined;
  const isBar =
    exercise.equipment.includes('barbell') ||
    exercise.equipment.includes('ez-bar');
  const [mode, setMode] = useState(Array.isArray(initial) ? 'marks' : 'step');
  const [step, stepText] = useState(
    typeof initial === 'number'
      ? String(initial)
      : editor?.immediate && !isBar && initial === undefined
        ? String(entryStep(exercise.id, unit))
        : '',
  );
  const [marks, markText] = useState(
    Array.isArray(initial)
      ? initial.map((n) => String(n / 100)).join(' · ')
      : '',
  );
  const [bar, barText] = useState(plate?.bar ?? '');
  const [pairs, setPairs] = useState<string[]>(() =>
    plateWeights[unit].map((_, i) => plate?.pairs[i] ?? ''),
  );
  const [saved, setSaved] = useState(!!initial);
  const [ruler, showRuler] = useState(false);
  const decimal = (input: string) => {
    const value = normalizeDecimalInput(input);
    return value && /^\d{1,3}(\.\d{1,2})?$/.test(value) ? value : undefined;
  };
  const levels = marks
    .trim()
    .split(/[\s;·]+/)
    .map((x) => Math.round(Number(decimal(x)) * 100));
  const amount = Number(decimal(step));
  const valid = isBar
    ? Number(decimal(bar)) > 0 && pairs.every((v) => /^\d{0,2}$/.test(v))
    : mode === 'step'
      ? amount > 0
      : validChain(levels);
  const empty = isBar
    ? !bar.trim() && pairs.every((v) => !v)
    : !(mode === 'step' ? step : marks).trim();
  const noteOnly = saved || (initial === undefined && empty);
  const value = isBar
    ? { bar: decimal(bar)!, pairs }
    : mode === 'step'
      ? amount
      : levels;
  const submit = async () => {
    if (!valid || disabled || !save) return;
    if (await save(value)) {
      setSaved(true);
      Keyboard.dismiss();
    }
  };
  const unitInfo = { weightUnit: label };
  const field = (
    title: string,
    value: string,
    set: (v: string) => void,
    placeholder: string,
  ) => (
    <>
      <Text style={s.hint}>{title}</Text>
      <Input
        editable={!disabled}
        accessibilityLabel={title}
        style={s.input}
        keyboardType="decimal-pad"
        placeholder={placeholder}
        placeholderTextColor={c.textSecondary}
        value={value}
        onChangeText={(v) => {
          set(v);
          setSaved(false);
        }}
      />
    </>
  );
  return (
    <View style={s.form}>
      {isBar ? (
        <>
          {field(t('plates.bar', unitInfo), bar, barText, '—')}
          <Text style={s.hint}>{t('plates.inventory')}</Text>
          <View style={s.pairs}>
            {plateWeights[unit].map((n, i) => (
              <View key={n} style={s.coin}>
                <Text style={s.hint}>
                  {formatNumber(locale, n)} {label}
                </Text>
                <Input
                  accessibilityLabel={t('plates.pairsFor', {
                    weight: formatNumber(locale, n) + ' ' + label,
                  })}
                  editable={!disabled}
                  maxLength={2}
                  style={[s.input, s.count]}
                  keyboardType="number-pad"
                  placeholder="—"
                  placeholderTextColor={c.textSecondary}
                  value={pairs[i]}
                  onChangeText={(v) => {
                    setPairs(
                      pairs.map((prev, j) =>
                        i === j ? normalizeInputDigits(v) : prev,
                      ),
                    );
                    setSaved(false);
                  }}
                />
              </View>
            ))}
          </View>
        </>
      ) : editor?.immediate ? (
        <>
          <WeightStepControls
            step={
              mode === 'marks' && validChain(levels)
                ? levels
                : amount || entryStep(exercise.id, unit)
            }
            onOpen={() => showRuler(true)}
          />
          {ruler ? (
            <PlateChainSheet
              exerciseId={exercise.id}
              name={catalogLabel(
                locale,
                'exercise',
                exercise.id,
                exercise.name,
              )}
              initial={
                mode === 'marks' && validChain(levels) ? levels : undefined
              }
              fixed={{
                step: amount || entryStep(exercise.id, unit),
                weight: '',
                apply: (v) => {
                  stepText(String(v));
                  setMode('step');
                  setSaved(false);
                  showRuler(false);
                },
              }}
              onApply={(v) => {
                markText(v.map((n) => String(n / 100)).join(' · '));
                setMode('marks');
                setSaved(false);
                showRuler(false);
              }}
              onClose={() => showRuler(false)}
            />
          ) : null}
        </>
      ) : (
        <>
          <SegmentedControl
            value={mode}
            disabled={disabled}
            onChange={(v) => {
              setMode(v);
              setSaved(false);
            }}
            options={[
              { value: 'step', label: t('stack.weightStep') },
              { value: 'marks', label: t('stack.marks') },
            ]}
          />
          {mode === 'step' ? (
            <>
              <View style={s.line}>
                {(unit === 'kg' ? [2.5, 5, 10] : [5, 10, 15]).map((n) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: n === amount }}
                    key={n}
                    disabled={disabled}
                    style={[s.btn, n === amount && s.active]}
                    onPress={() => {
                      stepText(String(n));
                      setSaved(false);
                    }}
                  >
                    <Text style={n === amount ? s.link : s.hint}>
                      {formatNumber(locale, n)} {label}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {field(t('stack.step') + ' · ' + label, step, stepText, '—')}
            </>
          ) : (
            <>
              <Text style={s.hint}>
                {t('stack.sequence')} · {label}
              </Text>
              <Input
                editable={!disabled}
                multiline
                maxLength={8000}
                style={s.input}
                accessibilityLabel={t('stack.sequence')}
                value={marks}
                onChangeText={(v) => {
                  markText(v);
                  setSaved(false);
                }}
                placeholder="5 · 10 · 15 · 20"
                placeholderTextColor={c.textSecondary}
              />
            </>
          )}
        </>
      )}
      {editor ? (
        <>
          {editor.note}
          <AppButton
            title={t(editor.immediate ? 'stack.save' : 'common.done')}
            disabled={disabled || (!noteOnly && !valid)}
            onPress={() => editor.apply(noteOnly ? undefined : value)}
          />
        </>
      ) : (
        <Pressable
          accessibilityRole="button"
          style={[s.btn, s.active, (!valid || disabled) && s.off]}
          disabled={!valid || saved || disabled}
          onPress={() => void submit()}
        >
          {saved && <Icon name="checkmark" size={18} color={c.accentText} />}
          <Text style={s.link}>{saved ? t('gym.saved') : t('stack.save')}</Text>
        </Pressable>
      )}
    </View>
  );
}
const useStyles = createThemedStyles((c) => ({
  card: {
    backgroundColor: c.background,
    padding: spacing.sm,
    borderRadius: radius.lg,
    gap: spacing.sm,
  },
  head: { ...typography.headline, color: c.textPrimary },
  body: { ...typography.subheadline, color: c.textPrimary, flexShrink: 1 },
  link: { ...typography.caption, color: c.accentText },
  hint: { ...typography.footnote, color: c.textSecondary },
  highlight: { color: c.accentText },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    minHeight: 48,
    backgroundColor: c.surface,
    borderRadius: radius.md,
  },
  input: {
    backgroundColor: c.surfaceSubtle,
    color: c.textPrimary,
    ...typography.body,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    minHeight: 44,
  },
  form: { gap: spacing.xs },
  line: { flexDirection: 'row', gap: spacing.xs },
  btn: {
    flexGrow: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xxs,
    borderRadius: radius.md,
    backgroundColor: c.surface,
    minHeight: 44,
    paddingHorizontal: spacing.xxs,
    flexShrink: 1,
  },
  active: { backgroundColor: c.primaryTint },
  off: { opacity: 0.45 },
  hidden: { display: 'none' },
  pairs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  coin: {
    flexBasis: 56,
    minWidth: 56,
    maxWidth: 84,
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.xxs,
  },
  count: { width: '100%', minWidth: 0, textAlign: 'center' },

  group: {
    paddingVertical: spacing.xxs,
    borderRadius: radius.md,

    backgroundColor: c.surface,
    overflow: 'hidden',
  },
  horizontal: { flexDirection: 'row', alignItems: 'center' },
  profileSlot: { height: 72, borderRadius: 16 },
  divider: { borderBottomWidth: 1, borderColor: c.separator },
  chosen: { backgroundColor: c.primaryTint, borderRadius: 10 },
  chosenProfile: { borderRadius: 16, borderWidth: 1, borderColor: c.primary },
  gymName: { fontSize: 14, fontWeight: '700' },
  profileName: { fontSize: 17, lineHeight: 22 },
  sub: { fontSize: 11, lineHeight: 14, color: c.textSecondary },
  none: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 10 },
  pickerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
  },
  done: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  slot: { height, overflow: 'hidden' },
  front: { zIndex: 2, overflow: 'visible' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.surface,
    height,
  },
  fill: { flex: 1 },
  lift: { backgroundColor: c.primaryTint, borderRadius: radius.md },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    justifyContent: 'space-between',
  },
  cross: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  delete: {
    position: 'absolute',
    right: 0,
    width: tray,
    height,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: c.surfaceSubtle,
  },
  danger: { ...typography.subheadline, color: c.dangerText },
}));
