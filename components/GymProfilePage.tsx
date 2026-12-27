import { GymRow } from './ExerciseGym';
import { GlassDialog } from './GlassDialog';
import { ContentScrollView } from './ContentScrollView';
import { SlideConfirm } from './SlideConfirm';
import { useState } from 'react';
import { Keyboard, View, Pressable } from 'react-native';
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
  const [removing, setRemoving] = useState<GymProfile>();
  const [editing, edit] = useState(false);
  const [more, setMore] = useState(false);
  const [filter, setFilter] = useState<string>();
  const [tray, reveal] = useState<{ id: string; edit: boolean }>();
  const all = value?.profiles ?? [];
  const groups = [...new Set(all.flatMap((g) => (g.group ? [g.group] : [])))];
  const selectedGroup = filter && groups.includes(filter) ? filter : undefined;
  const profiles = selectedGroup
    ? all.filter((g) => g.group === selectedGroup)
    : all;
  const duplicate =
    draft &&
    all.some(
      (g) =>
        g.id !== draft.id &&
        g.name.trim().toLowerCase() === draft.name.trim().toLowerCase() &&
        draft.name !== all.find((old) => old.id === draft.id)?.name,
    );
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const [exerciseId, setExerciseId] = useState<string>();
  const exercise = exerciseId ? findExercise(exerciseId) : undefined;
  const found = query.trim()
    ? searchLocalizedExercises({ query }, locale, true).slice(0, 12)
    : [];
  const closeEditor = () => {
    setDraft(undefined);
    setRemoving(undefined);
    reveal(undefined);
    setMore(false);
    Keyboard.dismiss();
    setExerciseId(undefined);
    setQuery('');
    setError(false);
  };
  const commit = async (action: Parameters<typeof change>[0]) => {
    if (disabled) return;
    setError(false);
    if (await change(action)) {
      if ('save' in action) {
        setFilter(undefined);
        edit(false);
      }
      if ('remove' in action) edit(false);
      closeEditor();
    } else setError(true);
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
      hideScrollReturn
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

      {error && !draft && !removing && (
        <Text style={s.error} accessibilityRole="alert">
          {t('error.workoutOperation')}
        </Text>
      )}
      <GlassCard style={s.card}>
        <Text style={s.heading}>{t('gym.next')}</Text>
        {!!groups.length && !editing && (
          <View style={s.tags}>
            {[undefined, ...groups].map((group) => (
              <Pressable
                accessibilityRole="button"
                key={group ?? ''}
                accessibilityState={{ selected: group === selectedGroup }}
                style={[s.tag, group === selectedGroup && s.active]}
                onPress={() => {
                  reveal(undefined);
                  setFilter(group);
                }}
              >
                <Text style={group === selectedGroup ? s.link : s.heading}>
                  {group ?? t('library.all')}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
        <AppButton
          title={editing ? t('common.done') : t('gym.none')}
          presentation={editing ? 'text' : 'choice'}
          compactChoice
          selected={!editing && !value?.selectedId}
          disabled={disabled}
          onPress={() => {
            reveal(undefined);
            if (editing) edit(false);
            else void commit({ select: undefined });
          }}
        />
        <View style={s.list}>
          {profiles.map((gym, index) => (
            <GymRow
              key={gym.id}
              gym={gym}
              index={index}
              count={profiles.length}
              disabled={disabled}
              editing={editing}
              selected={gym.id === value?.selectedId}
              revealed={tray?.id === gym.id && !tray.edit}
              editRevealed={tray?.id === gym.id && tray.edit}
              onReveal={(open) =>
                reveal(open ? { id: gym.id, edit: false } : undefined)
              }
              onShowEdit={() => reveal({ id: gym.id, edit: true })}
              onHold={() => {
                edit(true);
                reveal(undefined);
              }}
              onEdit={() => {
                setError(false);
                reveal(undefined);
                setDraft(gym);
              }}
              remove={() => {
                setError(false);
                reveal(undefined);
                setRemoving(gym);
              }}
              move={(to) =>
                void commit({ move: gym.id, to: all.indexOf(profiles[to]) })
              }
              select={() => void commit({ select: gym.id })}
            />
          ))}
        </View>
        {!editing && (
          <AppButton
            title={t('gym.add')}
            disabled={disabled}
            onPress={() => {
              reveal(undefined);
              setError(false);
              setDraft({
                id: '',
                name: '',
                group: selectedGroup,
                equipment: [],
                settings: {},
              });
            }}
          />
        )}
      </GlassCard>
      {removing && (
        <GlassDialog
          opaque
          onClose={() => {
            if (!disabled) closeEditor();
          }}
        >
          <Text style={s.heading}>{t('gym.removeQuestion')}</Text>
          <Text style={s.name}>{removing.name}</Text>
          {error && (
            <Text style={s.error} accessibilityRole="alert">
              {t('error.workoutOperation')}
            </Text>
          )}
          <SlideConfirm
            title={t('gym.remove')}
            disabled={disabled}
            onConfirm={() => void commit({ remove: removing.id })}
          />
          <AppButton
            secondary
            swipeBack
            disabled={disabled}
            title={t('common.cancel')}
            onPress={closeEditor}
          />
        </GlassDialog>
      )}
      {draft && (
        <GlassDialog
          opaque
          avoidKeyboard
          onClose={() => {
            if (!disabled) closeEditor();
          }}
        >
          <ContentScrollView
            keyboardShouldPersistTaps="handled"
            style={s.scroll}
            contentContainerStyle={s.group}
          >
            <Text style={s.name}>
              {draft.id ? t('gym.edit') : t('gym.new')}
            </Text>
            <Text style={s.heading}>{t('gym.name')}</Text>
            <TextInput
              value={draft.name}
              onChangeText={(name) => setDraft({ ...draft, name })}
              accessibilityLabel={t('gym.name')}
              maxLength={gymNameLimit}
              editable={!disabled}
              style={s.input}
            />

            {duplicate && (
              <Text style={s.error} accessibilityRole="alert">
                {t('library.alreadyAddedName', { name: draft.name.trim() })}
              </Text>
            )}
            <Text style={s.heading}>{t('gym.group')}</Text>
            <TextInput
              value={draft.group ?? ''}
              onChangeText={(group) => setDraft({ ...draft, group })}
              maxLength={gymNameLimit}
              placeholder={t('gym.noGroup')}
              accessibilityLabel={t('gym.group')}
              editable={!disabled}
              style={s.input}
            />
            {!!groups.length && (
              <View style={s.tags}>
                {['', ...groups].map((group) => (
                  <Pressable
                    key={group}
                    accessibilityRole="button"
                    disabled={disabled}
                    accessibilityState={{
                      selected: group === (draft.group ?? ''),
                    }}
                    style={[s.tag, group === (draft.group ?? '') && s.active]}
                    onPress={() => {
                      Keyboard.dismiss();
                      setDraft({ ...draft, group });
                    }}
                  >
                    <Text
                      style={group === (draft.group ?? '') ? s.link : s.heading}
                    >
                      {group || t('gym.noGroup')}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
            <AppButton
              title={t('library.equipment')}
              presentation="settings"
              secondary
              expanded={more}
              disabled={disabled}
              onPress={() => {
                Keyboard.dismiss();
                setMore(!more);
              }}
            />
            {more && (
              <>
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
                            ? draft.equipment.filter(
                                (equipment) => equipment !== id,
                              )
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
                      {catalogLabel(
                        locale,
                        'exercise',
                        exercise.id,
                        exercise.name,
                      )}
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
              </>
            )}
            {error && (
              <Text style={s.error} accessibilityRole="alert">
                {t('error.workoutOperation')}
              </Text>
            )}
            <AppButton
              title={t('profile.savePersonalization')}
              disabled={disabled || !!duplicate || !draft.name.trim()}
              onPress={() =>
                void commit({
                  id: draft.id || undefined,
                  save: {
                    name: draft.name.trim(),
                    group: draft.group?.trim() || undefined,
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

            <AppButton
              secondary
              swipeBack
              disabled={disabled}
              title={t('common.cancel')}
              onPress={closeEditor}
            />
          </ContentScrollView>
        </GlassDialog>
      )}
    </AppScrollView>
  );
}

const useStyles = createThemedStyles((colors) => ({
  list: { overflow: 'hidden', borderRadius: radius.md },
  scroll: { flexShrink: 1, flexGrow: 0 },
  name: { ...typography.title1, color: colors.textPrimary },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  tag: {
    minHeight: 44,
    maxWidth: '100%',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSubtle,
  },
  active: { backgroundColor: colors.primaryTint },
  link: { ...typography.body, color: colors.accentText },
  content: { padding: spacing.md, gap: spacing.sm },
  card: { gap: spacing.xs, padding: spacing.sm },
  group: { gap: spacing.xs },
  title: { ...typography.title1, color: colors.textPrimary },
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
