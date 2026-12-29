import { formatLoad } from '@/lib/equipment-load';
import { useMemo, useState } from 'react';
import { Pressable, View, StyleSheet, PanResponder } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { progressionOffer } from '@/lib/authored-progression';
import { commitPlan, matchesPlan } from '@/lib/raw-set-plan';
import { saveSetEntry, type SetValues } from '@/lib/set-entry';
import type { WorkoutSession, WorkoutExercise } from '@/lib/workout-model';
import type { WeightStep } from '@/lib/plate-chain';
import type { PlateSetup } from '@/lib/plate-calculator';
import { formatEntryNumber } from '@/lib/i18n/format';
import { useAppColors, createThemedStyles } from './AppThemeProvider';
import {
  LocalizedModal,
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useLayoutDirection } from './LayoutDirectionContext';
import { useWeightUnits } from './WeightUnitsProvider';
import { useLocalization } from './LocalizationProvider';
import { useRawFace } from './RawPerformance';
import { useReducedMotionPreference } from './useReducedMotionPreference';
import { AppButton } from './AppButton';
import { ContentScrollView } from './ContentScrollView';

export function GymProgression({
  session,
  history,
  index,
  value,
  step,
  configured,
  plates,
  busy,
  update,
  allowTap,
}: {
  session: WorkoutSession;
  history: readonly WorkoutSession[];
  index: number;
  value: SetValues;
  step: WeightStep;
  configured: boolean;
  plates?: PlateSetup;
  busy: boolean;
  update: (change: (s: WorkoutSession) => WorkoutSession) => void;
  allowTap: () => boolean;
}) {
  const { unit, entry, label } = useWeightUnits(),
    { t, locale } = useLocalization(),
    s = useStyles(),
    c = useAppColors(),
    face = useRawFace(true),
    reduced = useReducedMotionPreference();
  const [open, setOpen] = useState(false),
    [dismissed, dismiss] = useState(false);
  const [undo, setUndo] = useState<{
    before: WorkoutExercise;
    after: WorkoutExercise;
  }>();
  const e = session.exercises[session.currentExerciseIndex];
  const direction = useLayoutDirection();
  const numeric = (text: string) =>
    direction === 'rtl' ? '\u2066' + text + '\u2069' : text;
  const { weight, reps, loadSetup } = value;
  const offer = useMemo(
    () =>
      progressionOffer(
        session,
        history,
        session.templateId,
        index,
        { weight, reps, loadSetup },
        unit,
        step,
        configured,
        plates,
      ),
    [
      session,
      history,
      index,
      weight,
      reps,
      loadSetup,
      unit,
      step,
      configured,
      plates,
    ],
  );
  const drag = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          g.dy > 8 && g.dy > Math.abs(g.dx),
        onPanResponderRelease: (_, g) => {
          if (g.dy > 48 || g.vy > 0.8) setOpen(false);
        },
      }),
    [],
  );
  if (undo && matchesPlan(e, undo.after))
    return (
      <Pressable
        testID="progression-undo"
        accessibilityRole="button"
        disabled={busy}
        style={s.strip}
        onPress={() => {
          if (!allowTap()) return;
          update((current) =>
            commitPlan(current, session.id, undo.after, undo.before),
          );
          setUndo(undefined);
        }}
      >
        <Icon name="checkmark" color={c.primary} size={22} />
        <Text style={[s.action, face]}>{t('gym.changed')}</Text>
        <Icon name="arrow-undo-outline" color={c.textPrimary} size={19} />
        <Text style={s.body}>{t('stack.undo')}</Text>
      </Pressable>
    );
  if (!offer || dismissed) return null;
  const n = (v: number | string) => formatEntryNumber(locale, String(v));
  const mass = (v: string) =>
    formatLoad({ weight: v, loadSetup }, entry) + ' ' + label;
  const load = mass(offer.weight);
  const close = () => setOpen(false);
  function apply() {
    if (!offer || busy) return;
    const after = saveSetEntry(
      session,
      session.id,
      e.id,
      e.sets[index].id,
      { weight: offer.weight, reps, loadSetup },
      'always',
    ).exercises[session.currentExerciseIndex];
    close();
    setUndo({ before: e, after });
    update((current) => commitPlan(current, session.id, e, after));
  }
  return (
    <>
      <Pressable
        testID="progression-offer"
        accessibilityRole="button"
        disabled={busy}
        style={s.strip}
        onPress={() => {
          if (allowTap()) setOpen(true);
        }}
      >
        <Icon name="trending-up" color={c.primary} size={24} />
        <Text style={[s.action, face]}>{t('gym.try', { load })}</Text>
        <Icon name="chevron-forward" color={c.primary} size={21} />
      </Pressable>
      {open ? (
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
                  <Text style={[s.title, face]}>{t('gym.why', { load })}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('progress.close')}
                    onPress={close}
                    style={s.close}
                  >
                    <Icon name="close" size={25} color={c.textPrimary} />
                  </Pressable>
                </View>
              </View>
              <ContentScrollView contentContainerStyle={s.content}>
                <Text style={[s.heading, face]}>{t('gym.previous')}</Text>
                <View style={s.results}>
                  {offer.results.map((set, i) => (
                    <View key={set.recordedSetId} style={s.column}>
                      <Text style={s.caption}>
                        {t('entry.title', { index: n(i + 1) })}
                      </Text>
                      <Text style={[s.heading, face]}>
                        {numeric(
                          formatLoad(
                            { weight: set.weightKg, loadSetup },
                            entry,
                          ) +
                            ' × ' +
                            n(set.reps),
                        )}
                      </Text>
                    </View>
                  ))}
                </View>
                <Text style={s.body}>
                  {t('gym.reason', {
                    range: numeric(n(offer.min) + '–' + n(offer.max)),
                  })}
                </Text>
                <View style={[s.row, s.step]}>
                  <Text style={[s.heading, face, { flex: 1 }]}>
                    {t('stack.weightStep')}
                  </Text>
                  <Text style={[s.heading, face, { color: c.primary }]}>
                    {numeric('+' + n(offer.increment))} {label}
                  </Text>
                </View>
                <AppButton
                  title={t('gym.apply')}
                  onPress={apply}
                  disabled={busy}
                  prominent
                />
                <Pressable
                  accessibilityRole="button"
                  style={s.keep}
                  onPress={() => {
                    close();
                    dismiss(true);
                  }}
                >
                  <Text style={[s.heading, face]}>
                    {t('gym.keep', { load: mass(weight) })}
                  </Text>
                </Pressable>
              </ContentScrollView>
            </SafeAreaView>
          </View>
        </LocalizedModal>
      ) : null}
    </>
  );
}
const useStyles = createThemedStyles((c) => ({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: c.primaryTint,
    paddingHorizontal: 10,
    minHeight: 44,
    borderRadius: 10,
    marginBottom: 8,
  },
  action: { color: c.primary, flex: 1, fontSize: 18, fontWeight: '700' },
  body: { color: c.textPrimary, fontSize: 16, flexShrink: 1 },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: c.dialogScrim,
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    maxHeight: '90%',
  },
  handle: {
    alignSelf: 'center',
    width: 50,
    height: 4,
    backgroundColor: c.textSecondary,
    borderRadius: 4,
    marginVertical: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 30, fontWeight: '700', color: c.textPrimary, flex: 1 },
  close: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { gap: 14, paddingVertical: 14 },
  heading: { fontSize: 20, fontWeight: '700', color: c.textPrimary },
  caption: { fontSize: 14, color: c.textSecondary },
  results: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 },
  column: {
    minWidth: 88,
    flexGrow: 1,
    alignItems: 'center',
    borderStartWidth: 1,
    borderColor: c.separator,
  },
  step: { borderTopWidth: 1, borderColor: c.separator, paddingVertical: 12 },
  keep: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
}));
