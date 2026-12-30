import { useContext, useRef, useState } from 'react';
import { View } from 'react-native';
import { SegmentedControl } from './SegmentedControl';
import { SafeAreaView } from 'react-native-safe-area-context';
import { editGyms, type GymChange, type GymProfiles } from '@/lib/gym-profiles';
import { createWorkoutSnapshotId } from '@/lib/workout-snapshot-id';
import { spacing, radius, typography } from '@/lib/theme';
import {
  LocalizedText as Text,
  LocalizedTextInput as Input,
} from './LayoutDirection';
import { useAppColors } from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';
import { useRawFace } from './RawPerformance';
import { AppButton } from './AppButton';
import { BrandHeader } from './BrandHeader';
import { AppScrollView } from './AppScrollView';
import { ScreenModal } from './ScreenModal';
import { CoverPicker } from './WorkoutCover';
import { ExerciseGyms, NextGymPicker } from './ExerciseGym';

type Details = {
  coverStyle?: import('@/lib/workout-model').WorkoutTemplate['coverStyle'];
  name: string;
  coverId?: string;
  photo?: string;
};

export function TemplateFields({
  value,
  change,
  disabled,
  submit,
}: {
  value: Details;
  change: (value: Details) => void;
  disabled: boolean;
  submit: () => void;
}) {
  const { t } = useLocalization(),
    c = useAppColors();
  return (
    <>
      <CoverPicker
        hero
        layout={value.coverStyle}
        title={value.name || t('editor.name')}
        disabled={disabled}
        value={value.coverId}
        preview={value.photo}
        onChange={(coverId, photo) => change({ ...value, coverId, photo })}
      />
      <SegmentedControl
        disabled={disabled}
        value={value.coverStyle ?? 'photo'}
        options={[
          { value: 'photo', label: t('workout.photo') },
          { value: 'poster', label: t('workout.poster') },
          { value: 'compact', label: t('workout.compact') },
        ]}
        onChange={(coverStyle) => change({ ...value, coverStyle })}
      />
      <View style={{ gap: spacing.xs }}>
        <Text style={{ ...typography.footnote, color: c.textSecondary }}>
          {t('editor.name')}
        </Text>
        <Input
          accessibilityLabel={t('editor.name')}
          value={value.name}
          placeholder={t('editor.name')}
          placeholderTextColor={c.textSecondary}
          editable={!disabled}
          onChangeText={(name) => change({ ...value, name })}
          onSubmitEditing={submit}
          returnKeyType="done"
          style={{
            ...typography.headline,
            color: c.textPrimary,
            backgroundColor: c.surface,
            borderRadius: radius.md,
            paddingHorizontal: spacing.md,
            minHeight: 52,
          }}
        />
      </View>
      <NextGymPicker disabled={disabled} />
    </>
  );
}

// Keep the caller mounted, including the library's query, active tab and scroll offset.
export function TemplateDetails({
  initial,
  disabled,
  onCancel,
  onApply,
}: {
  initial: Details;
  disabled: boolean;
  onCancel: () => void;
  onApply: (next: Details) => void;
}) {
  const { t } = useLocalization(),
    c = useAppColors(),
    face = useRawFace(true);
  const controls = useContext(ExerciseGyms);
  const [value, setValue] = useState(initial);
  const [gyms, setGyms] = useState<GymProfiles>(
    () => controls?.value ?? { profiles: [] },
  );
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const writing = useRef(false);
  const blocked = disabled || saving || !!controls?.disabled;
  const pending = useRef(new Map<string, GymChange>());
  const stage = async (change: GymChange) => {
    if (
      blocked ||
      writing.current ||
      !('create' in change || 'select' in change)
    )
      return false;
    const next = editGyms(gyms, change, createWorkoutSnapshotId);
    if (!next) return false;
    if ('create' in change && next.selectedId)
      pending.current.set(next.selectedId, change);
    setGyms(next);
    setFailed(false);
    return true;
  };
  const cancel = () => {
    if (!writing.current) onCancel();
  };
  async function apply() {
    if (blocked || writing.current || !value.name.trim()) return;
    writing.current = true;
    setSaving(true);
    setFailed(false);
    try {
      const id = gyms.selectedId;
      if (controls && id !== controls.value?.selectedId) {
        // Only the chosen gym is written. Temporary IDs never enter the store.
        const change = (id && pending.current.get(id)) || { select: id };
        if (!(await controls.change(change))) {
          setFailed(true);
          return;
        }
      }
      onApply({ ...value, name: value.name.trim() });
    } catch {
      setFailed(true);
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }
  return (
    <ScreenModal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={cancel}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
        <BrandHeader
          back={{
            onPress: cancel,
            disabled: saving,
            testID: 'template-details-back',
            label: t('editor.back'),
          }}
        />
        <AppScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}
        >
          <Text
            accessibilityRole="header"
            style={[typography.title1, face, { color: c.textPrimary }]}
          >
            {t('editor.edit')}
          </Text>
          <ExerciseGyms.Provider
            value={
              controls ? { ...controls, value: gyms, change: stage } : undefined
            }
          >
            <TemplateFields
              value={value}
              change={setValue}
              disabled={blocked}
              submit={() => void apply()}
            />
          </ExerciseGyms.Provider>
          {failed ? (
            <Text accessibilityRole="alert" style={{ color: c.dangerText }}>
              {t('error.editorSave')}
            </Text>
          ) : null}
        </AppScrollView>
        <View style={{ padding: spacing.md }}>
          <AppButton
            title={saving ? t('editor.saving') : t('equipment.save')}
            disabled={blocked || !value.name.trim()}
            onPress={() => void apply()}
          />
        </View>
      </SafeAreaView>
    </ScreenModal>
  );
}
