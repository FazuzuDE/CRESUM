import { useMemo, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import { AppFlatList } from './AppFlatList';
import { AppButton } from './AppButton';
import { AppPicker } from './AppPicker';
import { WheelPickerSheet } from './WheelPickerSheet';

import { GymAvatarField } from './GymAvatar';
import { WeightForm } from './ExerciseGym';
import { useWeightUnits } from './WeightUnitsProvider';
import type { LibraryExercise } from '@/lib/workout-model';
import { GlassDialog } from './GlassDialog';
import { ContentScrollView } from './ContentScrollView';
import { useBackSwipeAction } from './BackSwipe';
import { ExerciseArtwork } from './ExerciseArtwork';
import { useLocalization } from './LocalizationProvider';
import {
  DirectionalIcon as Icon,
  LocalizedText as Text,
  LocalizedTextInput as Input,
} from './LayoutDirection';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { equipmentTaxonomy, muscleTaxonomy } from '@/lib/exercise-taxonomy';
import {
  gymEquipment,
  gymNameLimit,
  gymSettingLimit,
  gymNameTaken,
  gymSetting,
  type GymProfile,
  type GymWeightEdit,
  type GymChange,
} from '@/lib/gym-profiles';
import { radius, spacing, typography } from '@/lib/theme';

// Opening rows from the approved gym layout. Preserve ranked search and
// filter results and leave every other catalog entry in its original order.
const openingRows = new Map(
  [
    'barbell-bench-press',
    'machine-chest-press',
    'lat-pulldown-wide-pronated-bar',
    'machine-shoulder-press',
    'leg-press',
    'leg-extension',
    'seated-leg-curl',
    'barbell-back-squat',
    'dumbbell-biceps-curl',
    'machine-high-row',
    'incline-dumbbell-press',
    'lying-leg-curl',
  ].map((id, index) => [id, index]),
);
const tabs = ['exercise', 'equipment'] as const;
type Filter = 'muscle' | 'equipment';
const inventory = equipmentTaxonomy.filter(
  (e) => e.id !== 'open-high-pulley-tower',
);
type Props = {
  route?: 'info' | 'machines';
  initial: GymProfile;
  target?: LibraryExercise;
  profiles: GymProfile[];
  disabled: boolean;
  error: boolean;
  save: (change: GymChange, photo?: string) => void;
  cancel: () => void;
  remove: () => void;
};
export function GymToolbar({
  cancel,
  disabled,
  remove,
  save,
  valid,
  add,
}: {
  cancel: () => void;
  disabled: boolean;
  remove?: () => void;
  save: () => void;
  valid: boolean;
  add?: () => void;
}) {
  const s = useStyles(),
    c = useAppColors(),
    { t } = useLocalization();
  useBackSwipeAction({ onPress: cancel, disabled });
  return (
    <View style={s.actions}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('profile.back')}
        disabled={disabled}
        onPress={cancel}
        style={s.icon}
      >
        <Icon name="chevron-back" color={c.accentText} size={22} />
      </Pressable>
      <View style={{ flex: 1 }} />
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        accessibilityLabel={add ? t('library.add') : t('common.cancel')}
        onPress={add ?? cancel}
        style={s.action}
      >
        <Icon name={add ? 'add' : 'close'} color={c.textPrimary} size={22} />
        <Text style={s.plain}>
          {add ? t('library.add') : t('common.cancel')}
        </Text>
      </Pressable>
      {remove && (
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          accessibilityLabel={t('gym.remove')}
          onPress={remove}
          style={s.action}
        >
          <Icon name="trash-outline" color={c.dangerText} size={20} />
          <Text style={[s.plain, s.error]}>{t('templates.delete')}</Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          add ? t('common.done') : t('profile.savePersonalization')
        }
        accessibilityState={{ disabled: disabled || !valid }}
        disabled={disabled || !valid}
        onPress={save}
        style={[s.action, s.end]}
      >
        <Icon
          name="checkmark"
          size={22}
          color={valid ? c.accentText : c.textSecondary}
        />
        <Text style={[s.plain, valid && s.save]}>
          {add ? t('common.done') : t('stack.save')}
        </Text>
      </Pressable>
    </View>
  );
}
export function GymEditor({
  route,
  initial,
  target,
  profiles,
  disabled,
  error,
  save,
  cancel,
  remove,
}: Props) {
  const { t, locale } = useLocalization(),
    s = useStyles(),
    c = useAppColors();
  const [draft, setDraft] = useState(initial);
  const [photo, preview] = useState<string>();
  const machines = route === 'machines';
  const [group, setGroup] = useState<string>();
  const { unit } = useWeightUnits();
  const [edits, setEdits] = useState<GymWeightEdit[]>([]);
  const [note, setNote] = useState<
    | {
        exercise: LibraryExercise;
        name: string;
        text: string;
      }
    | undefined
  >(() =>
    target
      ? {
          exercise: target,
          name: catalogLabel(locale, 'exercise', target.id, target.name),
          text: gymSetting(initial, target.id) ?? '',
        }
      : undefined,
  );
  const [tab, setTab] = useState<'exercise' | 'equipment'>('exercise');
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ muscle: 0, equipment: 0 });
  const [wheel, setWheel] = useState<{ key: Filter; row: number }>();
  const [width, setWidth] = useState(0);
  const groups = [
    ...new Set(profiles.flatMap((p) => (p.group ? [p.group] : []))),
  ];
  const name = draft.name.trim(),
    duplicate =
      (name !== initial.name || draft.note !== initial.note) &&
      gymNameTaken(profiles, name, initial.id, draft.note);
  const options = useMemo(
    () => ({
      muscle: [
        t('library.all'),
        ...muscleTaxonomy.map((x) =>
          catalogLabel(locale, 'muscle', x.id, x.label),
        ),
      ],
      equipment: [
        t('library.all'),
        ...inventory.map((x) =>
          catalogLabel(locale, 'equipment', x.id, x.label),
        ),
      ],
    }),
    [locale, t],
  );
  const matches = useMemo(() => {
    const results = searchLocalizedExercises(
      {
        query,
        muscle: muscleTaxonomy[filters.muscle - 1]?.id,
        equipment: inventory[filters.equipment - 1]?.id,
      },
      locale,
      true,
    );
    if (query.trim() || filters.muscle || filters.equipment) return results;
    return results.sort(
      (a, b) =>
        (openingRows.get(a.id) ?? openingRows.size) -
        (openingRows.get(b.id) ?? openingRows.size),
    );
  }, [query, locale, filters]);
  const titles = {
    muscle: t('library.muscle'),
    equipment: t('library.equipment'),
  };
  const size = Math.max(44, Math.floor((width - 26) / 4) - 8);
  const commit = () => {
    if (disabled || duplicate || !name) return;
    Keyboard.dismiss();
    if (
      initial.id &&
      !edits.length &&
      !photo &&
      draft.avatar === initial.avatar &&
      draft.settings === initial.settings &&
      draft.equipment === initial.equipment &&
      draft.group === initial.group &&
      draft.note === initial.note &&
      initial.name !== name
    ) {
      save({ rename: initial.id, name });
      return;
    }
    save(
      {
        id: initial.id || undefined,
        ...(edits.length ? { weightEdits: edits } : {}),
        save: {
          name,
          avatar: draft.avatar,
          ...(draft.note !== initial.note ? { note: draft.note?.trim() } : {}),
          group: draft.group?.trim() || undefined,
          equipment: draft.equipment,
          settings: draft.settings,
        },
      },
      photo,
    );
  };
  const close = () => {
    Keyboard.dismiss();
    setGroup(undefined);
    setNote(undefined);
    if (machines && target) cancel();
  };
  const header = (
    <View style={s.block}>
      <Text style={s.pageTitle} accessibilityRole="header">
        {machines
          ? t('setPlan.add')
          : initial.id
            ? t('gym.edit')
            : t('gym.new')}
      </Text>
      {machines ? (
        <Text style={s.secondary}>{initial.name}</Text>
      ) : (
        <>
          {route === 'info' ? (
            <GymAvatarField
              gym={draft}
              preview={photo}
              disabled={disabled}
              change={(avatar, uri) => {
                preview(uri);
                setDraft({
                  ...draft,
                  avatar,
                  name:
                    avatar &&
                    (!draft.name.trim() || draft.name === draft.avatar)
                      ? avatar
                      : draft.name,
                });
              }}
            />
          ) : null}
          <View style={s.line}>
            <Text style={[s.secondary, { flex: 1 }]}>{t('gym.name')}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('gym.group')}
              accessibilityValue={{ text: draft.group || t('gym.noGroup') }}
              style={s.group}
              disabled={disabled}
              onPress={() => {
                Keyboard.dismiss();
                setGroup(draft.group ?? '');
              }}
            >
              <Icon name="folder-outline" size={18} color={c.accentText} />
              <Text numberOfLines={1} style={s.groupName}>
                {draft.group || t('gym.noGroup')}
              </Text>
            </Pressable>
          </View>
          <Input
            value={draft.name}
            onChangeText={(name) => setDraft({ ...draft, name })}
            maxLength={gymNameLimit}
            placeholder={t('gym.name')}
            accessibilityLabel={t('gym.name')}
            editable={!disabled}
            style={[s.input, s.nameField]}
          />

          <Text style={s.secondary}>{t('gym.note')}</Text>
          <Input
            accessibilityLabel={t('gym.note')}
            editable={!disabled}
            value={draft.note ?? ''}
            onChangeText={(note) => setDraft({ ...draft, note })}
            multiline
            maxLength={gymSettingLimit}
            style={[
              s.input,
              s.nameField,
              { minHeight: 70, maxHeight: 124, textAlignVertical: 'top' },
            ]}
          />
        </>
      )}
      {duplicate && (
        <Text accessibilityRole="alert" style={s.error}>
          {t('library.alreadyAddedName', { name })}
        </Text>
      )}
      {error && (
        <Text accessibilityRole="alert" style={s.error}>
          {t('error.workoutOperation')}
        </Text>
      )}
      {route !== 'info' ? (
        <>
          {tab === 'exercise' && (
            <>
              <View style={s.search}>
                <Icon name="search" size={18} color={c.textSecondary} />
                <Input
                  style={s.input}
                  value={query}
                  onChangeText={setQuery}
                  accessibilityLabel={t('library.searchLabel')}
                  placeholder={t('library.searchPlaceholder')}
                  returnKeyType="search"
                  clearButtonMode="while-editing"
                />
              </View>
            </>
          )}
          {!machines ? (
            <View style={s.tabs}>
              {tabs.map((value) => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityLabel={
                    value === 'exercise'
                      ? t('muscle.results')
                      : t('gym.inventory')
                  }
                  accessibilityState={{ selected: tab === value }}
                  style={[s.tab, tab === value && s.chosen]}
                  onPress={() => {
                    Keyboard.dismiss();
                    setTab(value);
                  }}
                >
                  <Text style={[s.tabText, tab === value && s.chosenInk]}>
                    {value === 'exercise'
                      ? t('muscle.results')
                      : t('gym.inventory')}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {tab === 'exercise' && (
            <>
              <View style={s.line}>
                {(Object.keys(titles) as Filter[]).map((key) => {
                  const label = options[key][filters[key]];
                  return (
                    <Pressable
                      key={key}
                      accessibilityRole="button"
                      accessibilityLabel={
                        key === 'muscle'
                          ? t('library.filterMuscle', { label })
                          : t('library.filterEquipment', { label })
                      }
                      style={s.filter}
                      onPress={() => {
                        Keyboard.dismiss();
                        setWheel({ key, row: filters[key] });
                      }}
                    >
                      <Text
                        style={filters[key] ? s.active : s.filterText}
                        numberOfLines={1}
                      >
                        {filters[key] ? label : titles[key]}
                      </Text>
                      <Icon
                        name="chevron-down"
                        size={16}
                        color={c.textPrimary}
                      />
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}
          {tab === 'exercise' && (
            <View style={s.legend}>
              <Text style={s.subheading}>{t('muscle.results')}</Text>
              <View style={s.dot} />
              <Text style={s.savedLabel}>{t('gym.configured')}</Text>
            </View>
          )}
          {tab === 'equipment' &&
            gymEquipment.map(({ id, label }) => {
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
                        ? draft.equipment.filter((item) => item !== id)
                        : [...draft.equipment, id],
                    })
                  }
                />
              );
            })}
        </>
      ) : null}
    </View>
  );
  return (
    <>
      <AppFlatList
        dockAware
        hideScrollReturn
        keyboardShouldPersistTaps="handled"
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        fixedHeader={
          machines ? (
            <AppButton
              secondary
              swipeBack
              title={t('editor.back')}
              onPress={cancel}
              disabled={disabled}
            />
          ) : (
            <GymToolbar
              disabled={disabled}
              cancel={cancel}
              remove={
                initial.id
                  ? () => {
                      Keyboard.dismiss();
                      remove();
                    }
                  : undefined
              }
              save={commit}
              valid={!!name && !duplicate}
            />
          )
        }
        contentContainerStyle={s.list}
        ListHeaderComponent={header}
        data={route !== 'info' && tab === 'exercise' ? matches : []}
        numColumns={4}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          route !== 'info' && tab === 'exercise' ? (
            <Text style={s.muted}>{t('library.empty')}</Text>
          ) : undefined
        }
        renderItem={({ item }) => {
          const label = catalogLabel(locale, 'exercise', item.id, item.name);
          const configured =
            initial.stations?.includes(item.id) ||
            !!gymSetting(initial, item.id) ||
            !!Object.keys(initial.weights?.[item.id] ?? {}).length;
          return (
            <Pressable
              style={s.cell}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityHint={configured ? t('gym.saved') : undefined}
              disabled={disabled}
              onPress={() => {
                Keyboard.dismiss();
                setNote({
                  exercise: item,
                  name: label,
                  text: gymSetting(draft, item.id) ?? '',
                });
              }}
            >
              <View style={[s.art, configured && s.configured]}>
                <ExerciseArtwork
                  startOnly
                  imageKey={item.imageKey}
                  size={size}
                />
                {configured && (
                  <View style={s.mark}>
                    <Icon name="checkmark" size={13} color={c.surface} />
                  </View>
                )}
              </View>
              <Text numberOfLines={2} style={s.caption}>
                {label}
              </Text>
            </Pressable>
          );
        }}
      />
      {wheel && (
        <WheelPickerSheet
          title={titles[wheel.key]}
          onCancel={() => setWheel(undefined)}
          onConfirm={() => {
            setFilters({ ...filters, [wheel.key]: wheel.row });
            setWheel(undefined);
          }}
        >
          <AppPicker
            flexible
            columns={[options[wheel.key]]}
            labels={[titles[wheel.key]]}
            selected={[wheel.row]}
            onChange={(_, row) =>
              setWheel((prev) => (prev ? { ...prev, row } : prev))
            }
          />
        </WheelPickerSheet>
      )}
      {(group !== undefined || note) && (
        <GlassDialog opaque avoidKeyboard onClose={close}>
          <ContentScrollView
            keyboardShouldPersistTaps="handled"
            style={s.popup}
            contentContainerStyle={s.block}
          >
            {error ? (
              <Text accessibilityRole="alert" style={s.error}>
                {t('error.workoutOperation')}
              </Text>
            ) : null}
            {note ? (
              <View style={s.line}>
                <ExerciseArtwork
                  startOnly
                  imageKey={note.exercise.imageKey}
                  size={56}
                />
                <Text style={s.exerciseName}>{note.name}</Text>
              </View>
            ) : (
              <Text style={s.name}>{t('gym.group')}</Text>
            )}
            {note ? (
              <WeightForm
                key={JSON.stringify([initial.id, note.exercise.id, unit])}
                gym={initial}
                exercise={note.exercise}
                disabled={disabled}
                editor={{
                  immediate: machines,
                  pending: edits.find(
                    (e) => e.exerciseId === note.exercise.id && e.unit === unit,
                  )?.value,
                  note: (
                    <>
                      <Text style={s.secondary}>{t('gym.setup')}</Text>
                      <Input
                        multiline
                        style={[s.input, s.note]}
                        value={note.text}
                        maxLength={gymSettingLimit}
                        accessibilityLabel={t('gym.setup')}
                        placeholder={t('gym.setupHint')}
                        onChangeText={(text) => setNote({ ...note, text })}
                      />
                    </>
                  ),
                  apply: (value) => {
                    const exerciseId = note.exercise.id;
                    if (value !== undefined)
                      setEdits((current) => [
                        ...current.filter(
                          (e) => e.exerciseId !== exerciseId || e.unit !== unit,
                        ),
                        { exerciseId, unit, value },
                      ]);
                    const settings = { ...draft.settings };
                    if (note.text.trim())
                      settings[exerciseId] = note.text.trim();
                    else delete settings[exerciseId];
                    if (machines) {
                      const stations = [
                        ...new Set([...(initial.stations ?? []), exerciseId]),
                      ];
                      save({
                        id: initial.id,
                        save: {
                          name: initial.name,
                          settings,
                          equipment: initial.equipment,
                          stations,
                        },
                        ...(value !== undefined
                          ? { weightEdits: [{ exerciseId, unit, value }] }
                          : {}),
                      });
                      return;
                    }
                    setDraft({ ...draft, settings });
                    close();
                  },
                }}
              />
            ) : (
              <>
                <Input
                  value={group}
                  style={[s.input, s.field]}
                  placeholder={t('gym.noGroup')}
                  accessibilityLabel={t('gym.group')}
                  maxLength={gymNameLimit}
                  onChangeText={setGroup}
                />
                {['', ...groups].map((value) => (
                  <AppButton
                    key={value}
                    title={value || t('gym.noGroup')}
                    presentation="choice"
                    checked={group === value}
                    onPress={() => {
                      Keyboard.dismiss();
                      setGroup(value);
                    }}
                  />
                ))}
                <AppButton
                  title={t('common.done')}
                  onPress={() => {
                    setDraft({ ...draft, group: group?.trim() || undefined });
                    close();
                  }}
                />
              </>
            )}
            <AppButton
              secondary
              swipeBack
              title={t('common.cancel')}
              onPress={close}
            />
          </ContentScrollView>
        </GlassDialog>
      )}
    </>
  );
}
const useStyles = createThemedStyles((c) => ({
  pageTitle: {
    ...typography.title1,
    fontSize: 27,
    fontWeight: '700',
    color: c.textPrimary,
    marginTop: 16,
  },
  secondary: { ...typography.footnote, color: c.textSecondary },
  nameField: {
    ...typography.headline,
    paddingHorizontal: 12,
    minHeight: 48,
    flex: 0,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.separator,
    borderRadius: 13,
  },
  tabs: {
    flexDirection: 'row',
    borderRadius: 13,
    padding: 4,
    backgroundColor: c.surface,
  },
  tab: {
    minHeight: 40,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    paddingHorizontal: 4,
  },
  chosen: { backgroundColor: c.accentText },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.textPrimary,
    textAlign: 'center',
  },
  chosenInk: { color: c.background },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  subheading: {
    ...typography.headline,
    fontSize: 15,
    color: c.textPrimary,
    flex: 1,
  },
  dot: { height: 7, width: 7, borderRadius: 4, backgroundColor: c.primary },
  savedLabel: { fontSize: 11, color: c.textSecondary, flexShrink: 1 },
  configured: { borderColor: c.primary },
  actions: {
    backgroundColor: c.surface,
    paddingStart: 5,
    paddingEnd: 16,
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
  },
  action: {
    minWidth: 46,
    minHeight: 48,
    maxWidth: '26%',
    flexShrink: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    gap: 1,
  },
  end: {
    borderRadius: radius.pill,
    backgroundColor: c.primaryTint,
    paddingHorizontal: 8,
  },
  icon: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plain: {
    fontSize: 10,
    lineHeight: 13,
    textAlign: 'center',
    color: c.textSecondary,
  },
  save: { color: c.accentText },
  muted: { ...typography.body, color: c.textSecondary },
  list: { paddingHorizontal: 13 },
  block: { gap: 10, paddingHorizontal: 3, paddingBottom: 8 },
  line: { flexDirection: 'row', gap: spacing.xs, alignItems: 'center' },
  field: {
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    flex: 0,
  },
  input: {
    minWidth: 0,
    flex: 1,
    minHeight: 44,
    ...typography.body,
    color: c.textPrimary,
  },
  exerciseName: { ...typography.headline, color: c.textPrimary, flex: 1 },
  name: { ...typography.title1, color: c.textPrimary },
  search: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.separator,
    minHeight: 48,
    paddingHorizontal: 13,
    borderRadius: 13,
    marginTop: 2,
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    marginVertical: -11,
    maxWidth: '47%',
    gap: 4,
    justifyContent: 'flex-end',
  },
  groupName: { ...typography.caption, color: c.accentText, flexShrink: 1 },
  filter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 44,
    paddingHorizontal: 10,
    backgroundColor: c.surface,
    borderRadius: 12,
    borderColor: c.separator,
    borderWidth: 1,
  },
  active: {
    ...typography.footnote,
    fontWeight: '700',
    color: c.accentText,
    flex: 1,
  },
  filterText: {
    ...typography.footnote,
    fontWeight: '700',
    color: c.textPrimary,
    flex: 1,
  },
  cell: {
    width: '25%',
    paddingHorizontal: 2,
    paddingBottom: 22,
    alignItems: 'center',
    gap: spacing.xxs,
  },
  art: {
    alignItems: 'center',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: c.separator,
  },
  mark: {
    position: 'absolute',
    top: 4,
    end: 4,
    borderRadius: radius.pill,
    backgroundColor: c.accentText,
    borderColor: c.surface,
    borderWidth: 1,
    padding: 2,
  },
  caption: {
    ...typography.caption,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 13,
    color: c.textPrimary,
    textAlign: 'center',
    maxWidth: '100%',
  },
  error: { color: c.dangerText },
  popup: { flexGrow: 0, flexShrink: 1 },
  note: {
    minHeight: 96,
    flex: 0,
    padding: spacing.sm,
    textAlignVertical: 'top',
    borderRadius: radius.md,
    backgroundColor: c.surfaceSubtle,
  },
}));
