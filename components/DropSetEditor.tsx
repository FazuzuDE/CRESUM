import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { approvedGreen, rawColors } from '@/lib/theme';
import { LiquidSwitch } from './LiquidFeedback';
import { useAppColors } from './AppThemeProvider';
import { useRawFace } from './RawPerformance';
import { useWeightUnits } from './WeightUnitsProvider';
import { useLocalization } from './LocalizationProvider';
import { AppButton } from './AppButton';
import {
  formatEntryNumber,
  formatNumber,
  normalizeDecimalInput,
} from '@/lib/i18n/format';
import { entryIsValid, normalizedEntry, type SetValues } from '@/lib/set-entry';
import { displayWeight, storedWeight } from '@/lib/weight-units';
import type { WorkoutSet, WorkoutSetExtensions } from '@/lib/workout-model';
import { createWorkoutSnapshotId } from '@/lib/workout-snapshot-id';
import {
  maxDropSegments,
  readDropSet,
  readSetNumbers,
} from '@/lib/workout-set-extensions';

export type SetTool = 'drop' | 'quick' | 'copy' | 'plates';

export function SetToolHeading({
  caption,
  title,
  close,
}: {
  caption?: string;
  title: string;
  close: () => void;
}) {
  const c = useAppColors(),
    face = useRawFace(true),
    { t } = useLocalization();
  return (
    <>
      <View
        style={{
          width: 36,
          height: 4,
          backgroundColor: c.textSecondary,
          borderRadius: 4,
          alignSelf: 'center',
          marginBottom: 8,
        }}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ flex: 1 }}>
          {caption ? (
            <Text style={{ color: c.textSecondary, fontSize: 13 }}>
              {caption}
            </Text>
          ) : null}
          <Text
            accessibilityRole="header"
            style={[{ fontSize: 26, color: c.textPrimary }, face]}
          >
            {title}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('entry.cancelLabel')}
          onPress={close}
          style={{
            width: 44,
            minHeight: 44,
            backgroundColor: c.surfaceSubtle,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="close" color={c.textPrimary} size={23} />
        </Pressable>
      </View>
    </>
  );
}

const webThumb =
  Platform.OS === 'web' ? { activeThumbColor: rawColors.background } : {};
export function FailureSwitch(
  props: Pick<
    import('react-native').SwitchProps,
    'value' | 'disabled' | 'onValueChange' | 'accessibilityLabel'
  >,
) {
  return (
    <LiquidSwitch
      {...props}
      {...webThumb}
      trackColor={{ true: approvedGreen, false: rawColors.switchTrack }}
      thumbColor={props.value ? rawColors.background : rawColors.textPrimary}
    />
  );
}

export function ProtectedSets() {
  const c = useAppColors(),
    { t } = useLocalization();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 10,
      }}
    >
      <Icon name="lock-closed-outline" color={c.textSecondary} size={16} />
      <Text style={{ color: c.textSecondary, flex: 1, fontSize: 13 }}>
        {t('workout.protectedHint')}
      </Text>
    </View>
  );
}

export function SetChain({ set }: { set: WorkoutSet }) {
  const { t, locale } = useLocalization(),
    { entry, label } = useWeightUnits(),
    c = useAppColors();
  const n = set.dropSegments?.length ?? 0;
  if (!n && !set.performedToFailure) return null;
  return (
    <View style={{ paddingStart: 32, paddingVertical: 4, gap: 3 }}>
      {set.dropSegments?.map((row, i) => (
        <View
          key={row.id}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}
        >
          <Icon name="trending-down-outline" size={17} color={c.primary} />
          <Text style={{ color: c.textSecondary, flex: 1 }}>
            {entry(row.weight)} {label} ×{' '}
            {[row.reps, row.otherSideReps]
              .filter(Boolean)
              .map((r) => formatEntryNumber(locale, r!))
              .join(' / ')}
          </Text>
          {i === n - 1 && set.performedToFailure ? (
            <Icon name="flag-outline" color={c.primary} size={16} />
          ) : null}
        </View>
      ))}
      {set.performedToFailure ? (
        <Text style={{ color: c.primary }}>
          {n
            ? t('workout.dropStage', { index: formatNumber(locale, n) }) + ' · '
            : ''}
          {t('workout.toFailure')}
        </Text>
      ) : null}
    </View>
  );
}

export function DropSetEditor({
  set,
  number,
  libraryId,
  plan,
  busy,
  close,
  save,
}: {
  set: WorkoutSet;
  number: number;
  libraryId: string;
  plan: boolean;
  busy: boolean;
  close: () => void;
  save: (
    values: SetValues,
    type: 'working',
    extensions: WorkoutSetExtensions,
  ) => void;
}) {
  const { t, locale } = useLocalization(),
    { label, unit, entry } = useWeightUnits(),
    c = useAppColors(),
    face = useRawFace(true);
  const bilateral = set.otherSideReps !== undefined;
  const blank = () => ({
    id: createWorkoutSnapshotId(),
    weight: '',
    reps: '',
    otherSideReps: bilateral ? '' : undefined,
  });
  const [failure, setFailure] = useState(!plan && !!set.performedToFailure);
  const [rows, change] = useState(() =>
    [set, ...(set.dropSegments?.length ? set.dropSegments : [blank()])].map(
      (r) => ({
        id: r.id,
        weight: displayWeight(r.weight, unit),
        reps: r.reps,
        otherSideReps: r.otherSideReps,
      }),
    ),
  );
  const [head, ...steps] = rows.map(
    ({ id, weight, reps, otherSideReps }, i) => {
      const original = i
        ? set.dropSegments?.find((s) => s.id === id)?.weight
        : set.weight;
      const kg =
        original &&
        normalizeDecimalInput(weight) === displayWeight(original, unit)
          ? original
          : storedWeight(weight, unit);
      return {
        id,
        ...normalizedEntry({
          weight: kg,
          reps,
          ...(bilateral ? { otherSideReps } : {}),
        }),
      };
    },
  );
  const values = {
    weight: head.weight,
    reps: head.reps,
    ...(bilateral ? { otherSideReps: head.otherSideReps } : {}),
    ...(set.loadSetup ? { loadSetup: set.loadSetup } : {}),
  };
  const parent = readSetNumbers(values),
    drop =
      parent && steps.length
        ? readDropSet(steps, parent, 'working')
        : undefined;
  const valid =
    entryIsValid(values, libraryId) &&
    (!steps.length || !!drop) &&
    (set.loadSetup?.kind !== 'split' || values.weight === set.weight);
  const total =
    valid && parent
      ? entry(
          String(
            drop?.volume ??
              parent.weight * (parent.reps + (parent.otherSideReps ?? 0)),
          ),
        )
      : undefined;
  const fields = bilateral
    ? (['weight', 'reps', 'otherSideReps'] as const)
    : (['weight', 'reps'] as const);
  const names = bilateral
    ? [label, t('entry.phLeft'), t('entry.phRight')]
    : [label, t('entry.phReps')];
  const caption = t('entry.title', { index: number });
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{
        maxHeight: '96%',
        backgroundColor: c.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 16,
        paddingBottom: 14,
      }}
    >
      <View style={{ paddingVertical: 12 }}>
        <SetToolHeading
          caption={plan ? t('gym.plan') + ' · ' + caption : caption}
          title={t('workout.dropName')}
          close={close}
        />
      </View>
      <ScrollView style={{ flexGrow: 0 }} keyboardShouldPersistTaps="handled">
        <Text
          style={{ color: c.textSecondary, marginBottom: 14, lineHeight: 20 }}
        >
          {plan ? t('workout.plannedDropHint') : t('workout.dropHint')}
        </Text>
        <View
          style={{
            flexDirection: 'row',
            gap: 6,
            paddingStart: 34,
            paddingEnd: 50,
          }}
        >
          {names.map((name) => (
            <Text
              key={name}
              style={{
                flex: 1,
                textAlign: 'center',
                color: c.textSecondary,
                fontSize: 13,
              }}
            >
              {name}
            </Text>
          ))}
        </View>
        {rows.map((r, i) => (
          <View
            key={r.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              minHeight: 66,
            }}
          >
            <View
              style={{
                width: 28,
                alignItems: 'center',
                justifyContent: 'center',
                alignSelf: 'stretch',
              }}
            >
              {i ? (
                <View
                  style={{
                    backgroundColor: c.primary,
                    width: 1.5,
                    position: 'absolute',
                    top: 0,
                    bottom: '50%',
                  }}
                />
              ) : null}
              {i < rows.length - 1 ? (
                <View
                  style={{
                    backgroundColor: c.primary,
                    width: 1.5,
                    position: 'absolute',
                    bottom: 0,
                    top: '50%',
                  }}
                />
              ) : null}
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderColor: c.primary,
                  borderWidth: 1.5,
                  backgroundColor: i ? c.surface : c.primary,
                }}
              >
                {i ? (
                  <Text style={{ color: c.primary }}>
                    {formatNumber(locale, i)}
                  </Text>
                ) : (
                  <Icon name="barbell-outline" size={18} color={c.background} />
                )}
              </View>
            </View>
            {fields.map((key, j) => (
              <TextInput
                key={key}
                accessibilityLabel={
                  (i
                    ? t('workout.dropStage', { index: formatNumber(locale, i) })
                    : caption) +
                  ' · ' +
                  names[j]
                }
                keyboardType={key === 'weight' ? 'decimal-pad' : 'number-pad'}
                selectTextOnFocus
                editable={
                  !busy &&
                  !(
                    i === 0 &&
                    key === 'weight' &&
                    set.loadSetup?.kind === 'split'
                  )
                }
                style={[
                  {
                    flex: 1,
                    minWidth: 0,
                    padding: 0,
                    textAlign: 'center',
                    fontSize: 22,
                    minHeight: 48,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: i ? c.separator : c.primary,
                    backgroundColor: i ? c.background : c.primaryTint,
                    color: i ? c.textPrimary : c.primary,
                  },
                  face,
                ]}
                value={r[key]}
                onChangeText={(value) =>
                  change((current) =>
                    current.map((x, k) =>
                      k === i ? { ...x, [key]: value } : x,
                    ),
                  )
                }
              />
            ))}
            {i ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('workout.removeDrop', {
                  index: formatNumber(locale, i),
                })}
                disabled={busy}
                style={{
                  width: 44,
                  minHeight: 44,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                onPress={() =>
                  change((current) => current.filter((x) => x.id !== r.id))
                }
              >
                <Icon name="trash-outline" size={19} color={c.textSecondary} />
              </Pressable>
            ) : (
              <View style={{ width: 44 }} />
            )}
          </View>
        ))}
        <AppButton
          secondary
          title={
            t('workout.addDrop') +
            ' · ' +
            formatNumber(locale, steps.length) +
            '/' +
            formatNumber(locale, maxDropSegments)
          }
          disabled={busy || steps.length >= maxDropSegments}
          onPress={() => change([...rows, blank()])}
        />
        {!valid && rows.every((r) => r.weight.trim() && r.reps.trim()) ? (
          <Text style={{ color: c.dangerText, marginVertical: 6 }}>
            {t('workout.invalidDrop')}
          </Text>
        ) : null}
        {!plan ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              minHeight: 62,
              borderBottomWidth: 1,
              borderColor: c.separator,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: c.textPrimary }}>
                {t('workout.toFailure')}
              </Text>
              {steps.length ? (
                <Text style={{ color: c.textSecondary }}>
                  {t('workout.dropStage', {
                    index: formatNumber(locale, steps.length),
                  })}
                </Text>
              ) : null}
            </View>
            <FailureSwitch
              accessibilityLabel={t('workout.toFailure')}
              value={failure}
              disabled={busy}
              onValueChange={setFailure}
            />
          </View>
        ) : null}
        <View
          style={{ flexDirection: 'row', minHeight: 60, alignItems: 'center' }}
        >
          <Text style={{ flex: 1, color: c.textSecondary }}>
            {t('stats.volume')}
          </Text>
          <Text style={[{ color: c.primary, fontSize: 25 }, face]}>
            {total ? total + ' ' + label : '—'}
          </Text>
        </View>
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <AppButton
          paired
          title={t('common.cancel')}
          secondary
          onPress={close}
          disabled={busy}
        />
        <AppButton
          paired
          title={t(plan ? 'stack.save' : 'common.done')}
          disabled={!valid || busy}
          onPress={() => {
            if (valid && !busy)
              save(values, 'working', {
                ...(drop ? { dropSegments: drop.segments } : {}),
                ...(failure ? { performedToFailure: true } : {}),
              });
          }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
