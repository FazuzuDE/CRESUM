import { useState, useMemo, type ReactNode } from 'react';
import { View, Pressable, StyleSheet, PanResponder } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { slotLabel, slotMovements } from '@/lib/i18n/slot-label';
import {
  withWorkoutSlots,
  slotCandidates,
  slotGym,
  type WorkoutSlot,
} from '@/lib/workout-slot';
import { MAX_PLANNED_SETS } from '@/lib/planned-exercise';
import { createWorkoutSnapshotId } from '@/lib/workout-snapshot-id';
import { resolveWorkoutSlot } from '@/lib/workout-engine';
import { gymEquipment } from '@/lib/gym-profiles';
import {
  equipmentLabel,
  muscleTaxonomy,
  type EquipmentId,
} from '@/lib/exercise-taxonomy';
import { catalogLabel, workoutExerciseLabel } from '@/lib/i18n/catalog';
import { formatNumber } from '@/lib/i18n/format';
import { relatedEquipment } from '@/lib/related-exercises';
import type { WorkoutSession } from '@/lib/workout-model';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
  LocalizedModal,
} from './LayoutDirection';
import { AppButton } from './AppButton';
import { ContentScrollView } from './ContentScrollView';
import { useLocalization } from './LocalizationProvider';
import {
  createThemedStyles,
  useAppColors,
  useAppTheme,
} from './AppThemeProvider';
import { useRawFace } from './RawPerformance';
import { useReducedMotionPreference } from './useReducedMotionPreference';
import { PlanArtwork } from './MetricWidget';
import { ExerciseLibrary } from './ExerciseLibrary';
import { AppScrollView } from './AppScrollView';

function useSlotUI() {
  const { t, locale } = useLocalization(),
    c = useAppColors(),
    s = useStyles(),
    face = useRawFace(useAppTheme().palette === 'raw');
  return {
    t,
    locale,
    c,
    s,
    face,
    label: (intent: WorkoutSlot['intent']) => slotLabel(intent, locale, t),
  };
}
function Sheet({
  title,
  close,
  children,
  footer,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  footer: ReactNode;
}) {
  const { t, c, s, face } = useSlotUI(),
    reduced = useReducedMotionPreference();
  const drag = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          g.dy > 10 && g.dy > Math.abs(g.dx),
        onPanResponderRelease: (_, g) => {
          if (g.dy > 45 || g.vy > 0.8) close();
        },
      }),
    [close],
  );
  return (
    <LocalizedModal
      transparent
      statusBarTranslucent
      animationType={reduced ? 'none' : 'slide'}
      onRequestClose={close}
    >
      <View style={s.overlay}>
        <Pressable
          accessible={false}
          style={StyleSheet.absoluteFill}
          onPress={close}
        />
        <SafeAreaView
          style={s.sheet}
          edges={['bottom', 'left', 'right']}
          accessibilityViewIsModal
        >
          <View {...drag.panHandlers}>
            <View style={s.handle} />
            <View style={s.row}>
              <Text style={[s.heading, face, s.fill]}>{title}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('progress.close')}
                onPress={close}
                style={s.hit}
              >
                <Icon name="close" size={24} color={c.textPrimary} />
              </Pressable>
            </View>
          </View>
          <ContentScrollView contentContainerStyle={s.list}>
            {children}
          </ContentScrollView>
          {footer}
        </SafeAreaView>
      </View>
    </LocalizedModal>
  );
}
export function SlotEditor({
  slot,
  close,
  save,
}: {
  slot: WorkoutSlot;
  close: () => void;
  save: (s: WorkoutSlot) => void;
}) {
  const { t, locale, c, s, face, label } = useSlotUI();
  const [intent, setIntent] = useState(slot.intent),
    [sets, count] = useState(slot.sets),
    [expanded, expand] = useState(false);
  const movements = Object.keys(
    slotMovements,
  ) as (keyof typeof slotMovements)[];
  const options: WorkoutSlot['intent'][] = intent.movement
    ? movements.map((movement) => ({ movement }))
    : muscleTaxonomy.map(({ id }) => ({ muscle: id }));
  return (
    <Sheet
      title={t('slot.choose')}
      close={close}
      footer={
        <AppButton
          prominent
          title={slot.id ? t('stack.save') : t('slot.add')}
          onPress={() =>
            save({
              ...slot,
              intent,
              sets,
              id: slot.id || createWorkoutSnapshotId(),
            })
          }
        />
      }
    >
      <View style={s.tabs}>
        {[true, false].map((motion) => {
          const active = motion === !!intent.movement;
          return (
            <Pressable
              key={String(motion)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => {
                if (!active)
                  setIntent(
                    motion
                      ? { movement: 'vertical-push' }
                      : { muscle: 'chest' },
                  );
                expand(true);
              }}
              style={[s.tab, active && { backgroundColor: c.primary }]}
            >
              <Text style={[s.name, face, active && { color: c.background }]}>
                {motion ? t('slot.movement') : t('library.muscle')}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        style={s.card}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => expand(!expanded)}
      >
        <Text style={[s.name, s.fill, face]}>{label(intent)}</Text>
        <Icon
          name={expanded ? 'chevron-up' : 'chevron-down'}
          color={c.textPrimary}
          size={19}
        />
      </Pressable>
      {expanded
        ? options.map((item) => (
            <AppButton
              key={item.movement ?? item.muscle}
              presentation="choice"
              checked={label(item) === label(intent)}
              title={label(item)}
              onPress={() => {
                setIntent(item);
                expand(false);
              }}
            />
          ))
        : null}
      <View style={s.row}>
        <Text style={[s.name, s.fill, face]}>{t('editor.sets')}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="−"
          style={s.hit}
          disabled={sets <= 1}
          onPress={() => count(sets - 1)}
        >
          <Icon name="remove" size={22} color={c.primary} />
        </Pressable>
        <Text style={[s.heading, face]}>{formatNumber(locale, sets)}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="+"
          style={s.hit}
          disabled={sets >= MAX_PLANNED_SETS}
          onPress={() => count(sets + 1)}
        >
          <Icon name="add" size={22} color={c.primary} />
        </Pressable>
      </View>
      <Text style={s.caption}>
        {t('slot.choose')} · {t('editor.setCount', { count: sets })}
      </Text>
    </Sheet>
  );
}
type Props = {
  session: WorkoutSession;
  slot: WorkoutSlot;
  busy: boolean;
  update: (fn: (s: WorkoutSession) => WorkoutSession) => void;
  later: () => void;
  accepted: () => void;
};
export function SlotPicker({
  session,
  slot,
  busy,
  update,
  later,
  accepted,
}: Props) {
  const { s, c, locale, t, label, face } = useSlotUI();
  const [selected, select] = useState<string>(),
    [library, showLibrary] = useState(false),
    [free, setFree] = useState<EquipmentId[]>(),
    [panel, configure] = useState<{ free: boolean; ids: EquipmentId[] }>();
  const inventory = slotGym(session)?.equipment ?? [];
  const available = free
    ? inventory.filter((id) => free.includes(id))
    : undefined;
  const rows = slotCandidates(
    available ? { ...session, slotInventory: available } : session,
    slot,
    [],
  );
  if (slot.intent.movement === 'vertical-push') {
    const featured = [
      'dumbbell-shoulder-press',
      'machine-shoulder-press',
      'barbell-overhead-press',
    ];
    const rank = (id: string) =>
      featured.includes(id) ? featured.indexOf(id) : featured.length;
    rows.sort((a, b) => rank(a.id) - rank(b.id));
  }
  const chosen = rows.find((row) => row.id === selected);
  const position =
    withWorkoutSlots(
      session.pendingSlots,
      session.exercises,
      () => false,
      (item) => item.id === slot.id,
    ).indexOf(true) + 1;
  function confirm() {
    if (!chosen || busy) return;
    update((current) =>
      resolveWorkoutSlot(
        current,
        { sessionId: session.id, slot, libraryId: chosen.id },
        free,
        createWorkoutSnapshotId,
      ),
    );
    accepted();
  }
  function check() {
    configure({ free: false, ids: inventory });
  }
  const empty = !rows.length;
  return (
    <>
      <AppScrollView
        branded
        dockAware
        safeAreaEdges={[]}
        hideScrollReturn
        contentContainerStyle={[s.list, { paddingHorizontal: 16 }]}
        workoutFooter={
          <AppButton
            prominent
            title={empty ? t('slot.later') : t('slot.start')}
            disabled={busy || (!empty && !chosen)}
            onPress={empty ? later : confirm}
          />
        }
      >
        <Text style={s.small}>
          {t('raw.exercise').toLocaleUpperCase()}{' '}
          {formatNumber(locale, position)} /{' '}
          {formatNumber(
            locale,
            session.exercises.length + (session.pendingSlots?.length ?? 0),
          )}
        </Text>
        <View>
          <Text accessibilityRole="header" style={[s.title, face]}>
            {label(slot.intent)}
          </Text>
          <Text style={s.caption}>
            {slot.intent.movement === 'vertical-push'
              ? t('muscle.group.shoulders') + ' · '
              : ''}
            {t('editor.setCount', { count: slot.sets })}
          </Text>
        </View>
        <Pressable accessibilityRole="button" onPress={check} style={s.row}>
          <Icon name="location-outline" color={c.primary} size={21} />
          <Text style={[s.name, face, s.fill]}>
            {session.gym?.name ?? t('gym.none')}
          </Text>
          <Icon name="options-outline" size={22} color={c.primary} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: !!free }}
          onPress={() =>
            inventory.length
              ? configure({ free: true, ids: free ?? [] })
              : check()
          }
          style={[s.row, free && s.selected]}
        >
          <Icon
            name={free ? 'checkbox' : 'square-outline'}
            size={21}
            color={c.primary}
          />
          <Text style={[s.link, s.fill]}>
            {t('slot.free')}
            {free ? ' · ' + formatNumber(locale, free.length) : ''}
          </Text>
          <Icon name="chevron-forward" size={18} color={c.primary} />
        </Pressable>
        {empty ? (
          <View style={s.empty}>
            <View>
              {slot.intent.movement === 'vertical-push' ? (
                <PlanArtwork exercise="machine-shoulder-press" size={124} />
              ) : (
                <Icon
                  name="barbell-outline"
                  size={96}
                  color={c.textSecondary}
                />
              )}
              <View style={{ position: 'absolute', bottom: 0, end: 0 }}>
                <Icon name="search" color={c.primary} size={42} />
              </View>
            </View>
            <Text style={[s.heading, face, { textAlign: 'center' }]}>
              {t('slot.empty')}
            </Text>
            <Text style={s.caption}>
              {t('slot.check')} · {t('slot.later')}
            </Text>
            <AppButton
              secondary
              title={t('slot.check')}
              icon="options-outline"
              onPress={check}
            />
          </View>
        ) : (
          <>
            <View style={[s.row, { borderBottomWidth: 0 }]}>
              <Icon name="list" color={c.primary} size={22} />
              <Text style={[s.heading, face, s.fill]}>
                {t('performance.choose')}
              </Text>
            </View>
            {rows
              .slice(0, 3)
              .concat(
                chosen && !rows.slice(0, 3).includes(chosen) ? [chosen] : [],
              )
              .map((e) => {
                const checked = e.id === selected;
                return (
                  <Pressable
                    key={e.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked }}
                    style={[s.card, checked && s.selected]}
                    onPress={() => select(e.id)}
                  >
                    <PlanArtwork exercise={e.id} size={60} />
                    <View style={s.fill}>
                      <Text style={[s.name, face]}>
                        {workoutExerciseLabel(locale, {
                          name: e.name,
                          libraryId: e.id,
                        })}
                      </Text>
                      <Text style={s.caption}>
                        {relatedEquipment(e)
                          .map((id) =>
                            catalogLabel(
                              locale,
                              'equipment',
                              id,
                              equipmentLabel(id),
                            ),
                          )
                          .join(' · ')}
                      </Text>
                    </View>
                    <Icon
                      name={checked ? 'checkmark-circle' : 'ellipse-outline'}
                      size={25}
                      color={checked ? c.primary : c.textSecondary}
                    />
                  </Pressable>
                );
              })}
            <AppButton
              presentation="settings"
              title={t('slot.library')}
              icon="book-outline"
              forward
              onPress={() => showLibrary(true)}
            />
            <Text style={[s.caption, { textAlign: 'center' }]}>
              {t('slot.note')}
            </Text>
            <AppButton
              presentation="text"
              title={t('slot.later')}
              onPress={later}
            />
          </>
        )}
      </AppScrollView>
      {library ? (
        <ExerciseLibrary
          visible
          onClose={() => showLibrary(false)}
          alternatives={{
            ids: rows.map((e) => e.id),
            busy,
            onSelect: (e) => {
              select(e.id);
              showLibrary(false);
            },
          }}
        />
      ) : null}
      {panel ? (
        <Sheet
          title={panel.free ? t('slot.free') : t('slot.check')}
          close={() => configure(undefined)}
          footer={
            <AppButton
              title={t('stack.save')}
              disabled={busy}
              onPress={() => {
                if (panel.free) setFree(panel.ids);
                else {
                  setFree(undefined);
                  update((current) =>
                    current.id === session.id &&
                    current.pendingSlots?.some((x) => x.id === slot.id)
                      ? { ...current, slotInventory: panel.ids }
                      : current,
                  );
                }
                configure(undefined);
              }}
            />
          }
        >
          <Text style={[s.caption, { textAlign: 'center' }]}>
            {t('slot.note')}
          </Text>
          {panel.free ? (
            <AppButton
              title={t('library.resetFilters')}
              secondary
              onPress={() => {
                setFree(undefined);
                configure(undefined);
              }}
            />
          ) : null}
          {gymEquipment
            .filter((item) => !panel.free || inventory.includes(item.id))
            .map(({ id, label: name }) => {
              const checked = panel.ids.includes(id);
              return (
                <AppButton
                  key={id}
                  title={catalogLabel(locale, 'equipment', id, name)}
                  presentation="choice"
                  checked={checked}
                  selected={checked}
                  onPress={() =>
                    configure({
                      ...panel,
                      ids: checked
                        ? panel.ids.filter((item) => item !== id)
                        : [...panel.ids, id],
                    })
                  }
                />
              );
            })}
        </Sheet>
      ) : null}
    </>
  );
}
const useStyles = createThemedStyles((c) => ({
  fill: { flex: 1, minWidth: 0 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    minHeight: 44,
    borderBottomWidth: 1,
    borderColor: c.separator,
  },
  list: { gap: 8, paddingVertical: 10 },
  hit: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 31, fontWeight: '700', color: c.textPrimary },
  heading: { fontSize: 24, fontWeight: '700', color: c.textPrimary },
  name: { fontSize: 18, fontWeight: '700', color: c.textPrimary },
  link: { fontSize: 16, fontWeight: '600', color: c.accentText },
  small: { fontSize: 12, fontWeight: '700', color: c.accentText },
  caption: { fontSize: 15, color: c.textSecondary },
  tabs: {
    flexDirection: 'row',
    borderRadius: 12,
    borderColor: c.separator,
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    borderRadius: 11,
    minHeight: 46,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: c.separator,
    borderRadius: 13,
    minHeight: 54,
    padding: 10,
    backgroundColor: c.surface,
    gap: 12,
  },
  selected: {
    backgroundColor: c.primaryTint,
    borderColor: c.primary,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
  },
  empty: { alignItems: 'center', gap: 18, paddingVertical: 24 },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: c.dialogScrim,
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    maxHeight: '88%',
  },
  handle: {
    alignSelf: 'center',
    width: 48,
    height: 4,
    backgroundColor: c.textSecondary,
    borderRadius: 4,
    marginBottom: 10,
  },
}));
