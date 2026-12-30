import { GymAvatar } from './GymAvatar';
import { storePhoto } from './WorkoutCover';
import { useRawFace } from './RawPerformance';
import { useWeightUnits } from './WeightUnitsProvider';
import { formatNumber } from '@/lib/i18n/format';
import { gymStep } from '@/lib/gym-profiles';
import { GymRow } from './ExerciseGym';
import { GlassDialog } from './GlassDialog';
import { GymEditor, GymToolbar } from './GymEditor';
import { SlideConfirm } from './SlideConfirm';
import { useState } from 'react';
import { Keyboard, View, Pressable } from 'react-native';
import type { GymProfile, GymProfiles } from '@/lib/gym-profiles';
import type { WorkoutStore } from '@/lib/workout-store';
import { radius, spacing, typography } from '@/lib/theme';
import { GymPicker } from './GymPicker';
import { exerciseLibrary } from '@/lib/workout-catalog';
import { catalogLabel } from '@/lib/i18n/catalog';
import { ExerciseArtwork } from './ExerciseArtwork';
import type { LibraryExercise } from '@/lib/workout-model';
import {
  createThemedStyles,
  useAppTheme,
  useAppColors,
} from './AppThemeProvider';
import { AppButton } from './AppButton';
import { AppScrollView } from './AppScrollView';

import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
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
  directory = false,
  extra,
}: GymProfileControls & {
  onClose: () => void;
  directory?: boolean;
  extra?: React.ReactNode;
}) {
  const { t, locale } = useLocalization();
  const raw = useAppTheme().palette === 'raw';
  const [opened, open] = useState<string>();
  const [catalog, showCatalog] = useState(false);
  const face = useRawFace(raw);
  const { unit, label } = useWeightUnits();
  const [manage, setManage] = useState(false);
  const [target, setTarget] = useState<LibraryExercise>();
  const s = useStyles(),
    c = useAppColors();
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
    showCatalog(false);
    setTarget(undefined);
    setDraft(undefined);
    setRemoving(undefined);
    reveal(undefined);
    Keyboard.dismiss();
    setError(false);
  };
  const commit = async (
    action: Parameters<typeof change>[0],
    photo?: string,
  ) => {
    if (disabled) return;
    setError(false);
    let pending: ReturnType<typeof storePhoto> | undefined;
    try {
      if (photo && 'save' in action) {
        pending = storePhoto(photo);
        action = { ...action, save: { ...action.save, avatar: pending.name } };
      }
      if (await change(action)) {
        pending = undefined;
        if ('save' in action || 'rename' in action) {
          setFilter(undefined);
          edit(false);
        }
        if ('remove' in action) edit(false);
        closeEditor();
      } else setError(true);
    } catch {
      setError(true);
    } finally {
      if (pending) {
        try {
          pending.delete();
        } catch {
          setError(true);
        }
      }
    }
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
          <Text style={s.name}>
            {[removing.name, removing.note].filter(Boolean).join(' · ')}
          </Text>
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
          route={directory ? (catalog ? 'machines' : 'info') : undefined}
          initial={draft}
          target={target}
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
  const add = () => {
    reveal(undefined);
    setError(false);
    setDraft({
      id: '',
      name: '',
      group: selectedGroup,
      equipment: [],
      settings: {},
    });
  };
  if (directory) {
    const active = all.find((g) => g.id === opened);
    const entries = (g: GymProfile) =>
      exerciseLibrary.filter(
        (e) =>
          g.stations?.includes(e.id) ||
          g.settings[e.id] ||
          Object.keys(g.weights?.[e.id] ?? {}).length > 0,
      );
    const list = active ? entries(active) : [];
    return (
      <AppScrollView
        key={active?.id ?? 'directory'}
        branded
        dockAware
        hideScrollReturn
        back={{ onPress: active ? () => open(undefined) : onClose }}
        contentContainerStyle={s.content}
      >
        {active ? (
          <>
            <View style={s.none}>
              <GymAvatar gym={active} />
              <View style={{ flex: 1 }}>
                <Text style={[s.title, face]} accessibilityRole="header">
                  {active.name}
                </Text>
                {active.note ? <Text style={s.hint}>{active.note}</Text> : null}
              </View>
              <Pressable
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={t('gym.edit')}
                style={s.edit}
                onPress={() => setDraft(active)}
              >
                <Icon name="pencil-outline" size={22} color={c.accentText} />
              </Pressable>
            </View>
            <AppButton
              icon="add"
              title={t('setPlan.add')}
              disabled={disabled}
              onPress={() => {
                showCatalog(true);
                setDraft(active);
              }}
            />
            <Text style={[s.section, face]}>
              {t('gym.inventory')} · {list.length}
            </Text>
            {list.map((e) => {
              const step = gymStep(active, e.id, unit);
              return (
                <Pressable
                  key={e.id}
                  accessibilityRole="button"
                  style={s.none}
                  disabled={disabled}
                  onPress={() => {
                    showCatalog(true);
                    setTarget(e);
                    setDraft(active);
                  }}
                >
                  <ExerciseArtwork startOnly imageKey={e.imageKey} size={60} />
                  <View style={{ flex: 1 }}>
                    <Text style={[s.rowName, face]}>
                      {catalogLabel(locale, 'exercise', e.id, e.name)}
                    </Text>
                    <Text style={s.hint} numberOfLines={2}>
                      {[
                        typeof step === 'number'
                          ? formatNumber(locale, step) + ' ' + label
                          : step
                            ? t('stack.marks')
                            : t('gym.configured'),
                        active.settings[e.id],
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  </View>
                  <Icon name="chevron-forward" color={c.accentText} size={18} />
                </Pressable>
              );
            })}
          </>
        ) : (
          <>
            <Text style={[s.title, face]} accessibilityRole="header">
              {t('setPlan.title')}
            </Text>
            <AppButton
              title={t('gym.add')}
              icon="add"
              onPress={add}
              disabled={disabled}
            />
            {Array.from(new Set(all.map((g) => g.group))).map((group) => (
              <View key={group ?? ''}>
                <Text style={[s.section, face]}>{group ?? t('gym.title')}</Text>
                {all
                  .filter((g) => g.group === group)
                  .map((g) => (
                    <Pressable
                      key={g.id}
                      style={s.none}
                      accessibilityRole="button"
                      disabled={disabled}
                      onPress={() => open(g.id)}
                    >
                      <GymAvatar gym={g} />
                      <View style={{ flex: 1 }}>
                        <Text style={[s.rowName, face]}>{g.name}</Text>
                        {g.note ? (
                          <Text numberOfLines={1} style={s.hint}>
                            {g.note}
                          </Text>
                        ) : null}
                        <Text style={s.hint}>
                          {t('gym.inventory')} · {entries(g).length}
                        </Text>
                      </View>
                      <Icon
                        name="chevron-forward"
                        size={18}
                        color={c.accentText}
                      />
                    </Pressable>
                  ))}
              </View>
            ))}
            {extra}
          </>
        )}
      </AppScrollView>
    );
  }
  if (raw && !manage) {
    const gym = all.find((g) => g.id === value?.selectedId);
    const list = gym
      ? exerciseLibrary.filter(
          (e) =>
            gym.settings[e.id] ||
            Object.keys(gym.weights?.[e.id] ?? {}).length > 0,
        )
      : [];
    return (
      <AppScrollView
        branded
        dockAware
        back={{ onPress: onClose }}
        contentContainerStyle={s.content}
      >
        <Text style={s.title} accessibilityRole="header">
          {t('gym.title')}
        </Text>
        <GymPicker controls={{ value, change, disabled }} />
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          style={s.none}
          onPress={() => setManage(true)}
        >
          <Text style={[s.heading, { flex: 1 }]}>{t('gym.manage')}</Text>
          <Icon name="chevron-forward" color={c.accentText} size={18} />
        </Pressable>
        {gym ? (
          <>
            <Text style={s.heading}>
              {t('gym.inventory')} · {list.length}
            </Text>
            {list.map((e) => (
              <Pressable
                key={e.id}
                accessibilityRole="button"
                style={s.none}
                disabled={disabled}
                onPress={() => {
                  setTarget(e);
                  setDraft(gym);
                }}
              >
                <ExerciseArtwork startOnly imageKey={e.imageKey} size={60} />
                <View style={{ flex: 1 }}>
                  <Text style={s.heading}>
                    {catalogLabel(locale, 'exercise', e.id, e.name)}
                  </Text>
                  <Text numberOfLines={1} style={s.hint}>
                    {gym.settings[e.id] || t('gym.configured')}
                  </Text>
                </View>
                <Icon name="chevron-forward" color={c.accentText} size={18} />
              </Pressable>
            ))}
            <AppButton
              title={'+ ' + t('setPlan.add')}
              disabled={disabled}
              onPress={() => setDraft(gym)}
            />
          </>
        ) : null}
      </AppScrollView>
    );
  }
  const exit = () => {
    if (raw) {
      setManage(false);
      edit(false);
      setFilter(undefined);
      closeEditor();
    } else onClose();
  };
  return (
    <AppScrollView
      dockAware
      hideScrollReturn
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.content}
      fixedHeader={
        <GymToolbar
          cancel={exit}
          disabled={disabled}
          valid
          add={add}
          save={() => {
            reveal(undefined);
            if (editing) edit(false);
            else exit();
          }}
        />
      }
    >
      <Text style={s.title} accessibilityRole="header">
        {raw ? t('gym.manage') : t('gym.title')}
      </Text>

      {error && !draft && !removing && (
        <Text style={s.error} accessibilityRole="alert">
          {t('error.workoutOperation')}
        </Text>
      )}
      <>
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
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          accessibilityState={{ selected: !value?.selectedId }}
          style={s.none}
          onPress={() => {
            reveal(undefined);
            edit(false);
            void commit({ select: undefined });
          }}
        >
          <Icon name="location-outline" color={c.textSecondary} size={20} />
          <Text style={[s.heading, { flex: 1 }]}>{t('gym.none')}</Text>
          <Icon
            name={value?.selectedId ? 'ellipse-outline' : 'checkmark-circle'}
            color={value?.selectedId ? c.textSecondary : c.accentText}
            size={22}
          />
        </Pressable>
        <View style={s.list}>
          {profiles.map((gym, index) => (
            <GymRow
              key={gym.id}
              profile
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('gym.add')}
          style={s.add}
          disabled={disabled}
          onPress={add}
        >
          <Icon name="add" size={22} color={c.accentText} />
          <Text style={[s.link, { fontWeight: '700' }]}>{t('gym.add')}</Text>
        </Pressable>
        <Text style={s.hint}>{t('workout.dragHint')}</Text>
      </>
      {confirmation}
    </AppScrollView>
  );
}

const useStyles = createThemedStyles((colors) => ({
  section: {
    ...typography.title2,
    color: colors.textPrimary,
    marginVertical: spacing.sm,
  },
  rowName: { ...typography.title3, color: colors.textPrimary },
  edit: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
  },
  list: { gap: 8 },
  none: {
    minHeight: 50,
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 12,
    borderBottomWidth: 1,
    borderColor: colors.separator,
  },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    minHeight: 48,
  },
  hint: {
    ...typography.footnote,
    color: colors.textSecondary,
    marginTop: 8,
    lineHeight: 18,
  },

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
  content: { padding: spacing.md, gap: 8 },
  card: { gap: spacing.xs, padding: spacing.sm },

  title: {
    ...typography.largeTitle,
    fontSize: 32,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  heading: { ...typography.subheadline, color: colors.textSecondary },
  error: { color: colors.danger },
}));
