import { initialEquipment, type EquipmentDefaults } from '@/lib/equipment-load';
import { EquipmentProfile } from './EquipmentControls';
import { LiquidSwitch } from './LiquidFeedback';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import {
  gymHistoryKey,
  gymPreferences,
  gymHistorySet,
  type GymHistoryMode,
} from '@/lib/gym-history';
import { catalogLabel, workoutExerciseLabel } from '@/lib/i18n/catalog';
import { formatEntryNumber } from '@/lib/i18n/format';
import {
  isSetComplete,
  type WorkoutSession,
  type WorkoutTemplate,
} from '@/lib/workout-model';
import { previousExercise, suggestSetValues } from '@/lib/set-entry';
import {
  DirectionalIcon as Icon,
  LocalizedText as Text,
} from './LayoutDirection';
import { useAppColors, createThemedStyles } from './AppThemeProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import { useLocalization } from './LocalizationProvider';
import { GlassDialog } from './GlassDialog';
import { AppButton } from './AppButton';
import { ContentScrollView } from './ContentScrollView';

export function useGymHistory() {
  const pending = useRef<Promise<void> | undefined>(undefined);
  const [mode, setMode] = useState<GymHistoryMode>();
  const [equipment, setEquipment] = useState<EquipmentDefaults>();
  const [plans, setPlans] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    void AsyncStorage.getItem(gymHistoryKey).then(
      (value) => {
        if (alive) {
          const prefs = gymPreferences(value);
          setMode(prefs.mode);
          setPlans(prefs.plans);
          setEquipment(prefs.equipment);
        }
      },
      () => {
        if (alive) {
          setMode('ordinal');
          setFailed(true);
        }
      },
    );
    return () => {
      alive = false;
    };
  }, []);
  async function save(
    next: GymHistoryMode,
    selectedPlans = plans,
    gear = equipment,
  ) {
    if (!mode || saving || pending.current) return false;
    setSaving(true);
    try {
      pending.current = AsyncStorage.setItem(
        gymHistoryKey,
        selectedPlans.length || gear
          ? JSON.stringify({
              mode: next,
              plans: selectedPlans,
              equipment: gear,
            })
          : next,
      );
      await pending.current;
      setMode(next);
      setPlans(selectedPlans);
      setEquipment(gear);
      setFailed(false);
      return true;
    } catch {
      setFailed(true);
      return false;
    } finally {
      pending.current = undefined;
      setSaving(false);
    }
  }
  return {
    mode,
    plans,
    save,
    failed,
    saving,
    equipment: equipment ?? initialEquipment,
    saveEquipment: (gear: EquipmentDefaults) =>
      mode ? save(mode, plans, gear) : Promise.resolve(false),
    flush: () => pending.current,
    reset: () => {
      setPlans([]);
      setEquipment(undefined);
      setMode('ordinal');
      setFailed(false);
    },
  };
}

export function GymSettings({
  settings,
  templates = [],
  session,
  history,
  selected,
}: {
  templates?: readonly WorkoutTemplate[];
  settings: ReturnType<typeof useGymHistory>;
  session?: WorkoutSession | null;
  history: readonly WorkoutSession[];
  selected?: string;
}) {
  const { mode, save, failed, saving } = settings;
  const [chosenPlans, choosePlans] = useState<string[]>([]);
  const [draft, setDraft] = useState<GymHistoryMode>();
  const s = useStyles(),
    c = useAppColors(),
    { t, locale } = useLocalization(),
    { entry, label } = useWeightUnits();
  const exercise = session?.exercises[session.currentExerciseIndex];
  const rows = exercise?.sets ?? [];
  const chosen = rows.findIndex(
    (row) => row.id === selected && !isSetComplete(row),
  );
  const index =
    chosen >= 0 ? chosen : rows.findIndex((row) => !isSetComplete(row));
  const prior =
    exercise && session
      ? previousExercise(history, exercise.libraryId, session)
      : undefined;
  const compare = (value: GymHistoryMode) =>
    gymHistorySet(rows, index, prior?.sets, value);
  const warm = rows[index]?.type === 'warmup';
  const ordinal =
    rows.slice(0, index).filter((set) => (set.type === 'warmup') === warm)
      .length + 1;
  const source = prior?.sets.filter((set) => (set.type === 'warmup') === warm);
  const showActual = !!source?.length && index >= 0;
  const current =
    exercise && index >= 0
      ? suggestSetValues(exercise, rows[index], compare(mode ?? 'ordinal'))
      : undefined;
  const summary = (v: NonNullable<typeof current>) =>
    t(
      v.otherSideReps === undefined
        ? 'entry.singleSummary'
        : 'entry.bilateralSummary',
      {
        weight: entry(v.weight || '0'),
        reps: formatEntryNumber(locale, v.reps || '8'),
        other: formatEntryNumber(locale, v.otherSideReps ?? ''),
      },
    );
  const title = (option: GymHistoryMode) =>
    t(option === 'ordinal' ? 'gym.ordinal' : 'gym.last');
  const close = () => {
    if (!saving) setDraft(undefined);
  };
  return (
    <>
      <Pressable
        accessibilityRole="button"
        disabled={!mode}
        onPress={() => {
          choosePlans(settings.plans);
          setDraft(mode);
        }}
        style={s.row}
        testID="gym-settings"
      >
        <View style={s.avatar}>
          <Icon name="layers-outline" size={24} color={c.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>{t('gym.settings')}</Text>
          <Text style={{ color: c.primary, fontSize: 14 }}>
            {mode ? title(mode) : '…'}
          </Text>
          {exercise && current ? (
            <Text style={s.caption}>
              {workoutExerciseLabel(locale, exercise)} · {summary(current)}
            </Text>
          ) : null}
        </View>
        <Icon name="chevron-forward" size={19} color={c.primary} />
      </Pressable>
      {draft ? (
        <GlassDialog opaque onClose={close}>
          <ContentScrollView contentContainerStyle={{ gap: 10 }}>
            <Text style={s.title}>{t('gym.settings')}</Text>
            <EquipmentProfile settings={settings} />
            <Text style={[s.caption, { fontSize: 16 }]}>
              {t('gym.previous')} ·{' '}
              {showActual
                ? workoutExerciseLabel(locale, exercise!)
                : t('muscle.guideExample')}
            </Text>
            <Text style={[s.caption, { color: c.textPrimary }]}>
              {(showActual
                ? source.map((set) =>
                    isSetComplete(set) ? entry(set.weight) : '—',
                  )
                : [20, 29, 36, 30].map((weight) => entry(String(weight)))
              ).join('  ·  ')}{' '}
              {label}
            </Text>
            {(['ordinal', 'last'] as const).map((option) => {
              const previous = compare(option);
              return (
                <View key={option}>
                  <AppButton
                    presentation="choice"
                    checked={option === draft}
                    selected={option === draft}
                    title={title(option)}
                    onPress={() => setDraft(option)}
                    disabled={saving}
                  />
                  <Text style={s.example}>
                    {t('entry.title', {
                      index: formatEntryNumber(
                        locale,
                        showActual ? String(ordinal) : '3',
                      ),
                    })}{' '}
                    →{' '}
                    {showActual
                      ? previous
                        ? summary(previous)
                        : t('entry.noPrevious')
                      : entry(String(option === 'ordinal' ? 36 : 30)) +
                        ' ' +
                        label}
                  </Text>
                </View>
              );
            })}
            {templates.length ? (
              <>
                <Text style={s.title}>{t('gym.progression')}</Text>
                <Text style={s.caption}>
                  {t('gym.previous')} · {t('entry.phReps')}{' '}
                  {templates.some((plan) =>
                    plan.plannedExercises?.some((e) => e.target),
                  )
                    ? t('gym.plan')
                    : formatEntryNumber(locale, '8') +
                      '–' +
                      formatEntryNumber(locale, '12')}{' '}
                  · {t('stack.weightStep')}
                </Text>
                {templates.map((plan) => {
                  const checked = chosenPlans.includes(plan.id);
                  return (
                    <Pressable
                      key={plan.id}
                      accessibilityRole="switch"
                      accessibilityState={{ checked, disabled: saving }}
                      style={s.row}
                      disabled={saving}
                      onPress={() =>
                        choosePlans((ids) =>
                          ids.includes(plan.id)
                            ? ids.filter((id) => id !== plan.id)
                            : [...ids, plan.id],
                        )
                      }
                    >
                      <Text style={[s.title, { flex: 1 }]}>
                        {catalogLabel(locale, 'template', plan.id, plan.name)}
                      </Text>
                      <View
                        pointerEvents="none"
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                      >
                        <LiquidSwitch
                          value={checked}
                          disabled={saving}
                          trackColor={{ true: c.primary }}
                        />
                      </View>
                    </Pressable>
                  );
                })}
              </>
            ) : null}
            {failed ? (
              <Text accessibilityRole="alert" style={s.caption}>
                {t('workout.retrySaveLoad')}
              </Text>
            ) : null}
            <AppButton
              title={t('stack.save')}
              confirmMark
              disabled={saving}
              onPress={async () => {
                if (await save(draft, chosenPlans)) setDraft(undefined);
              }}
            />
            <AppButton
              title={t('common.cancel')}
              secondary
              disabled={saving}
              onPress={close}
            />
          </ContentScrollView>
        </GlassDialog>
      ) : null}
    </>
  );
}
const useStyles = createThemedStyles((c) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: c.separator,
  },
  avatar: {
    height: 42,
    width: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.primaryTint,
  },
  title: { fontSize: 17, fontWeight: '700', color: c.textPrimary },
  caption: { color: c.textSecondary, fontSize: 14, paddingVertical: 4 },
  example: {
    fontSize: 17,
    textAlign: 'center',
    paddingTop: 8,
    color: c.primary,
  },
}));
