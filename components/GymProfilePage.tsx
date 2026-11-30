import { useState } from 'react';
import { Keyboard, View } from 'react-native';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { findExercise } from '@/lib/exercise-library';
import {
  gymEquipment,
  gymNameLimit,
  gymSetting,
  gymSettingLimit,
  type GymProfile,
  type GymProfiles,
} from '@/lib/gym-profiles';
import type { WorkoutStore } from '@/lib/workout-store';
import { radius, spacing, typography } from '@/lib/theme';
import { createThemedStyles } from './AppThemeProvider';
import { AppButton } from './AppButton';
import { AppScrollView } from './AppScrollView';
import { GlassCard } from './GlassCard';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';

export type GymProfileControls = {
  value?: GymProfiles;
  change: WorkoutStore['changeGyms'];
  disabled: boolean;
};

export function GymProfilePage({
  value,
  change,
  disabled,
  onClose,
}: GymProfileControls & { onClose: () => void }) {
  const { locale, t } = useLocalization();
  const s = useStyles();
  const [draft, setDraft] = useState<GymProfile>();
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const [exerciseId, setExerciseId] = useState<string>();
  const exercise = exerciseId ? findExercise(exerciseId) : undefined;
  const found = query.trim()
    ? searchLocalizedExercises({ query }, locale, true).slice(0, 12)
    : [];
  const closeEditor = () => {
    setDraft(undefined);
    setRemoving(false);
    setExerciseId(undefined);
    setQuery('');
    setError(false);
  };
  const commit = async (action: Parameters<typeof change>[0]) => {
    if (disabled) return;
    setError(false);
    if (await change(action)) closeEditor();
    else setError(true);
  };
  const updateSetting = (id: string, note: string) => {
    if (!draft) return;
    const settings = { ...draft.settings };
    // Exercise IDs come from the canonical library.
    if (note.trim()) settings[id] = note;
    else delete settings[id];
    setDraft({ ...draft, settings });
  };
  return (
    <AppScrollView
      branded
      dockAware
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.content}
      back={{
        accessibilityLabel: t('profile.back'),
        disabled,
        onPress: draft ? closeEditor : onClose,
      }}
    >
      <Text style={s.title} accessibilityRole="header">
        {t('gym.title')}
      </Text>
      {error ? (
        <Text style={s.error} accessibilityRole="alert">
          {t('error.workoutOperation')}
        </Text>
      ) : null}
      {!draft ? (
        <GlassCard style={s.card}>
          <Text style={s.heading}>{t('gym.next')}</Text>
          <AppButton
            title={t('gym.none')}
            presentation="choice"
            selected={!value?.selectedId}
            disabled={disabled}
            onPress={() => void commit({ select: undefined })}
          />
          {value?.profiles.map((gym) => (
            <View key={gym.id} style={s.group}>
              <AppButton
                title={gym.name}
                presentation="choice"
                selected={value.selectedId === gym.id}
                disabled={disabled}
                onPress={() => void commit({ select: gym.id })}
              />
              <AppButton
                title={t('gym.edit')}
                accessibilityLabel={gym.name + ' · ' + t('gym.edit')}
                presentation="text"
                disabled={disabled}
                onPress={() => {
                  setError(false);
                  setDraft(gym);
                }}
              />
            </View>
          ))}
          <AppButton
            title={t('gym.add')}
            disabled={disabled}
            onPress={() => {
              setError(false);
              setDraft({ id: '', name: '', equipment: [], settings: {} });
            }}
          />
        </GlassCard>
      ) : (
        <GlassCard style={s.card}>
          <Text style={s.heading}>{t('gym.name')}</Text>
          <TextInput
            value={draft.name}
            onChangeText={(name) => setDraft({ ...draft, name })}
            accessibilityLabel={t('gym.name')}
            maxLength={gymNameLimit}
            editable={!disabled}
            style={s.input}
          />
          <Text style={s.heading}>{t('library.equipment')}</Text>
          {gymEquipment.map(({ id, label }) => {
            const checked = draft.equipment.includes(id);
            return (
              <AppButton
                key={id}
                title={catalogLabel(locale, 'equipment', id, label)}
                presentation="choice"
                checked={checked}
                disabled={disabled}
                onPress={() =>
                  setDraft({
                    ...draft,
                    equipment: checked
                      ? draft.equipment.filter((equipment) => equipment !== id)
                      : [...draft.equipment, id],
                  })
                }
              />
            );
          })}
          <Text style={s.heading}>{t('gym.setup')}</Text>
          {Object.entries(draft.settings).map(([id, note]) => (
            <AppButton
              key={id}
              title={catalogLabel(locale, 'exercise', id, id)}
              detail={note}
              presentation="row"
              onPress={() => setExerciseId(id)}
              disabled={disabled}
            />
          ))}
          <TextInput
            value={query}
            onChangeText={setQuery}
            accessibilityLabel={t('library.searchLabel')}
            placeholder={t('library.searchPlaceholder')}
            style={s.input}
            editable={!disabled}
          />
          {query.trim() && !found.length ? (
            <Text style={s.heading}>{t('library.empty')}</Text>
          ) : null}
          {found.map((item) => (
            <AppButton
              key={item.id}
              title={catalogLabel(locale, 'exercise', item.id, item.name)}
              presentation="row"
              disabled={disabled}
              onPress={() => {
                Keyboard.dismiss();
                setExerciseId(item.id);
                setQuery('');
              }}
            />
          ))}
          {exercise ? (
            <View style={s.group}>
              <Text style={s.heading}>
                {catalogLabel(locale, 'exercise', exercise.id, exercise.name)}
              </Text>
              <TextInput
                value={gymSetting(draft, exercise.id) ?? ''}
                onChangeText={(note) => updateSetting(exercise.id, note)}
                accessibilityLabel={t('gym.setup')}
                placeholder={t('gym.setupHint')}
                maxLength={gymSettingLimit}
                editable={!disabled}
                multiline
                style={[s.input, s.note]}
              />
            </View>
          ) : null}
          <AppButton
            title={t('profile.savePersonalization')}
            disabled={disabled || !draft.name.trim()}
            onPress={() =>
              void commit({
                id: draft.id || undefined,
                save: {
                  name: draft.name.trim(),
                  equipment: draft.equipment,
                  settings: Object.fromEntries(
                    Object.entries(draft.settings).map(([id, note]) => [
                      id,
                      note.trim(),
                    ]),
                  ),
                },
              })
            }
          />
          {draft.id ? (
            <View style={s.group}>
              {removing ? (
                <Text style={s.heading}>{t('gym.removeQuestion')}</Text>
              ) : null}
              <AppButton
                title={t('gym.remove')}
                destructive
                disabled={disabled}
                onPress={() =>
                  removing
                    ? void commit({ remove: draft.id })
                    : setRemoving(true)
                }
              />
              {removing ? (
                <AppButton
                  title={t('common.cancel')}
                  secondary
                  disabled={disabled}
                  onPress={() => setRemoving(false)}
                />
              ) : null}
            </View>
          ) : null}
        </GlassCard>
      )}
    </AppScrollView>
  );
}

const useStyles = createThemedStyles((colors) => ({
  content: { padding: spacing.lg, gap: spacing.md },
  card: { gap: spacing.sm, padding: spacing.md },
  group: { gap: spacing.xs },
  title: { ...typography.largeTitle, color: colors.textPrimary },
  heading: { ...typography.body, color: colors.textPrimary },
  input: {
    color: colors.textPrimary,
    borderColor: colors.separator,
    borderWidth: 1,
    borderRadius: radius.md,
    minHeight: 44,
    padding: spacing.sm,
  },
  note: { minHeight: 88, textAlignVertical: 'top' },
  error: { color: colors.danger },
}));
