import { GymRow } from './ExerciseGym';
import { GlassDialog } from './GlassDialog';
import { GymEditor } from './GymEditor';
import { SlideConfirm } from './SlideConfirm';
import { useState } from 'react';
import { Keyboard, View, Pressable } from 'react-native';
import type { GymProfile, GymProfiles } from '@/lib/gym-profiles';
import type { WorkoutStore } from '@/lib/workout-store';
import { radius, spacing, typography } from '@/lib/theme';
import { createThemedStyles } from './AppThemeProvider';
import { AppButton } from './AppButton';
import { AppScrollView } from './AppScrollView';
import { GlassCard } from './GlassCard';
import { LocalizedText as Text } from './LayoutDirection';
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
  const { t } = useLocalization();
  const s = useStyles();
  const [draft, setDraft] = useState<GymProfile>();
  const [removing, setRemoving] = useState<GymProfile>();
  const [editing, edit] = useState(false);

  const [filter, setFilter] = useState<string>();
  const [tray, reveal] = useState<{ id: string; edit: boolean }>();
  const all = value?.profiles ?? [];
  const groups = [...new Set(all.flatMap((g) => (g.group ? [g.group] : [])))];
  const selectedGroup = filter && groups.includes(filter) ? filter : undefined;
  const profiles = selectedGroup
    ? all.filter((g) => g.group === selectedGroup)
    : all;
  const [error, setError] = useState(false);
  const closeEditor = () => {
    setDraft(undefined);
    setRemoving(undefined);
    reveal(undefined);
    Keyboard.dismiss();
    setError(false);
  };
  const commit = async (action: Parameters<typeof change>[0]) => {
    if (disabled) return;
    setError(false);
    if (await change(action)) {
      if ('save' in action || 'rename' in action) {
        setFilter(undefined);
        edit(false);
      }
      if ('remove' in action) edit(false);
      closeEditor();
    } else setError(true);
  };
  const cancelRemoval = () => {
    setRemoving(undefined);
    setError(false);
  };
  const confirmation = (
    <>
      {removing && (
        <GlassDialog
          opaque
          onClose={() => {
            if (!disabled) cancelRemoval();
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
            onPress={cancelRemoval}
          />
        </GlassDialog>
      )}
    </>
  );
  if (draft)
    return (
      <>
        <GymEditor
          initial={draft}
          profiles={all}
          disabled={disabled}
          error={error && !removing}
          save={commit}
          cancel={closeEditor}
          remove={() => setRemoving(draft)}
        />
        {confirmation}
      </>
    );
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
        onPress: onClose,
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
      {confirmation}
    </AppScrollView>
  );
}

const useStyles = createThemedStyles((colors) => ({
  list: { overflow: 'hidden', borderRadius: radius.md },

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

  title: { ...typography.title1, color: colors.textPrimary },
  heading: { ...typography.body, color: colors.textPrimary },
  error: { color: colors.danger },
}));
