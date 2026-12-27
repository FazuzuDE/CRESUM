import { useMemo, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import { AppFlatList } from './AppFlatList';
import { AppButton } from './AppButton';
import { AppPicker } from './AppPicker';
import { WheelPickerSheet } from './WheelPickerSheet';
import { SegmentedControl } from './SegmentedControl';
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
  type GymChange,
} from '@/lib/gym-profiles';
import { radius, spacing, typography } from '@/lib/theme';

type Filter = 'muscle' | 'equipment';
const inventory = equipmentTaxonomy.filter(
  (e) => e.id !== 'open-high-pulley-tower',
);
type Props = {
  initial: GymProfile;
  profiles: GymProfile[];
  disabled: boolean;
  error: boolean;
  save: (change: GymChange) => void;
  cancel: () => void;
  remove: () => void;
};
function Actions({
  cancel,
  disabled,
  remove,
  save,
  valid,
}: {
  cancel: () => void;
  disabled: boolean;
  remove?: () => void;
  save: () => void;
  valid: boolean;
}) {
  const s = useStyles(),
    c = useAppColors(),
    { t } = useLocalization();
  useBackSwipeAction({ onPress: cancel, disabled });
  return (
    <View style={s.actions}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={cancel}
        style={s.action}
      >
        <Text style={s.plain}>{t('common.cancel')}</Text>
      </Pressable>
      {remove && (
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          accessibilityLabel={t('gym.remove')}
          onPress={remove}
          style={s.icon}
        >
          <Icon name="trash-outline" color={c.dangerText} size={21} />
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('profile.savePersonalization')}
        accessibilityState={{ disabled: disabled || !valid }}
        disabled={disabled || !valid}
        onPress={save}
        style={[s.action, s.end]}
      >
        <Text style={valid ? s.save : s.muted}>{t('stack.save')}</Text>
      </Pressable>
    </View>
  );
}
export function GymEditor({
  initial,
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
  const [group, setGroup] = useState<string>();
  const [note, setNote] = useState<{
    id: string;
    name: string;
    text: string;
  }>();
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
      name !== initial.name && gymNameTaken(profiles, name, initial.id);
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
  const matches = useMemo(
    () =>
      searchLocalizedExercises(
        {
          query,
          muscle: muscleTaxonomy[filters.muscle - 1]?.id,
          equipment: inventory[filters.equipment - 1]?.id,
        },
        locale,
        true,
      ),
    [query, locale, filters],
  );
  const titles = {
    muscle: t('library.muscle'),
    equipment: t('library.equipment'),
  };
  const size = Math.max(
    44,
    Math.floor((width - spacing.md * 2) / 4) - spacing.xs,
  );
  const commit = () => {
    if (disabled || duplicate || !name) return;
    Keyboard.dismiss();
    if (
      initial.id &&
      draft.settings === initial.settings &&
      draft.equipment === initial.equipment &&
      draft.group === initial.group &&
      initial.name !== name
    ) {
      save({ rename: initial.id, name });
      return;
    }
    save({
      id: initial.id || undefined,
      save: {
        name,
        group: draft.group?.trim() || undefined,
        equipment: draft.equipment,
        settings: draft.settings,
      },
    });
  };
  const close = () => {
    Keyboard.dismiss();
    setGroup(undefined);
    setNote(undefined);
  };
  const header = (
    <View style={s.block}>
      <View style={s.line}>
        <Input
          value={draft.name}
          onChangeText={(name) => setDraft({ ...draft, name })}
          maxLength={gymNameLimit}
          placeholder={t('gym.name')}
          accessibilityLabel={t('gym.name')}
          editable={!disabled}
          style={[s.input, s.name]}
        />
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
                  <Icon name="chevron-down" size={16} color={c.accentText} />
                </Pressable>
              );
            })}
          </View>
        </>
      )}
      <SegmentedControl
        value={tab}
        options={[
          { value: 'exercise', label: t('muscle.results') },
          { value: 'equipment', label: t('library.equipment') },
        ]}
        onChange={(v) => {
          Keyboard.dismiss();
          setTab(v);
        }}
      />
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
          <Actions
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
        }
        contentContainerStyle={s.list}
        ListHeaderComponent={header}
        data={tab === 'exercise' ? matches : []}
        numColumns={4}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          tab === 'exercise' ? (
            <Text style={s.muted}>{t('library.empty')}</Text>
          ) : undefined
        }
        renderItem={({ item }) => {
          const label = catalogLabel(locale, 'exercise', item.id, item.name);
          const configured =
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
                  id: item.id,
                  name: label,
                  text: gymSetting(draft, item.id) ?? '',
                });
              }}
            >
              <View style={s.art}>
                <ExerciseArtwork
                  startOnly
                  imageKey={item.imageKey}
                  size={size}
                />
                {configured && (
                  <View style={s.mark}>
                    <Icon
                      name="checkmark-circle"
                      size={19}
                      color={c.libraryAddedText}
                    />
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
            <Text style={s.name}>{note?.name ?? t('gym.group')}</Text>
            {note ? (
              <Input
                multiline
                style={[s.input, s.note]}
                value={note.text}
                maxLength={gymSettingLimit}
                accessibilityLabel={t('gym.setup')}
                placeholder={t('gym.setupHint')}
                onChangeText={(text) => setNote({ ...note, text })}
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
              </>
            )}
            <AppButton
              title={t('common.done')}
              onPress={() => {
                if (note) {
                  const settings = { ...draft.settings };
                  if (note.text.trim()) settings[note.id] = note.text.trim();
                  else delete settings[note.id];
                  setDraft({ ...draft, settings });
                } else
                  setDraft({ ...draft, group: group?.trim() || undefined });
                close();
              }}
            />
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
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  action: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  end: { alignItems: 'flex-end' },
  icon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  save: { ...typography.headline, color: c.accentText },
  plain: { ...typography.body, color: c.textPrimary },
  muted: { ...typography.body, color: c.textSecondary },
  list: { paddingHorizontal: spacing.md },
  block: { gap: spacing.xs, paddingBottom: spacing.sm },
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
  name: { ...typography.title1, color: c.textPrimary },
  search: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.md,
  },
  group: {
    maxWidth: '41%',
    minWidth: 44,
    minHeight: 44,
    flexDirection: 'row',
    gap: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  groupName: { ...typography.caption, flexShrink: 1, color: c.accentText },
  filter: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.pill,
  },
  active: { ...typography.footnote, flex: 1, color: c.accentText },
  filterText: { ...typography.footnote, flex: 1, color: c.textPrimary },
  cell: {
    width: '25%',
    paddingHorizontal: 2,
    paddingVertical: spacing.xs,
    alignItems: 'center',
    gap: spacing.xxs,
  },
  art: { alignItems: 'center' },
  mark: {
    position: 'absolute',
    bottom: 2,
    end: 2,
    borderRadius: radius.pill,
    backgroundColor: c.surface,
    padding: 1,
  },
  caption: {
    ...typography.caption,
    fontSize: 11,
    lineHeight: 15,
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
