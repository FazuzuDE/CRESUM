import type { RelatedContext } from '@/lib/related-exercises';
import { useSheetInset } from './popupLayout';
import { exerciseMuscleRoles } from '@/lib/exercise-muscle-roles';
import {
  exerciseMuscleLabel,
  catalogLabel,
  searchLocalizedExercises,
} from '@/lib/i18n/catalog';
import {
  createThemedStyles,
  useAppColors,
  useAppTheme,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import { ScreenModal } from './ScreenModal';
import { AppButton } from './AppButton';
import { AppFlatList } from './AppFlatList';
import {
  GroupChoice,
  RawLibraryBar,
  RawLibraryHeader,
  RawLibraryRow,
} from './RawLibrary';
import { useLibraryFavorites } from './useLibraryFavorites';
import {
  libraryMatches,
  groupMuscleResults,
  recentExerciseIds,
  type LibraryScope,
} from '@/lib/library-discovery';
import { formatLocaleTag, formatNumber } from '@/lib/i18n/format';
import { BrandHeader } from './BrandHeader';
import { AppPicker } from './AppPicker';
import { WheelPickerSheet } from './WheelPickerSheet';
import { GlassMaterial } from './GlassMaterial';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, Keyboard, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExerciseEquipmentRow } from './ExerciseEquipmentRow';
import { ExerciseEquipmentSheet } from './ExerciseEquipmentSheet';
import { equipmentPolicyFor } from '@/lib/exercise-equipment';
import { isCardioExerciseId } from '@/lib/cardio-timer';
import {
  cardioExerciseIds,
  findExercise,
  isManualWorkoutExercise,
} from '@/lib/exercise-library';
import { ExerciseLibraryAction } from './ExerciseLibraryAction';
import { ExerciseTechnique } from './ExerciseTechnique';
import { ExerciseArtwork } from './ExerciseArtwork';
import { useLocalization } from './LocalizationProvider';
import {
  equipmentTaxonomy,
  EquipmentId,
  muscleTaxonomy,
  MuscleId,
} from '@/lib/exercise-taxonomy';
import { LibraryExercise, type WorkoutSession } from '@/lib/workout-model';
import { cardShadow, radius, spacing, typography } from '@/lib/theme';

type FilterGroup = 'muscle' | 'equipment';

// This photo is a manually selectable alternative, not a catalog exercise default.
const equipmentFilterOptions = equipmentTaxonomy.filter(
  ({ id }) => id !== 'open-high-pulley-tower',
);

type ExerciseLibraryProps = {
  grouping?: {
    exclude: readonly string[];
    workout: readonly string[];
    summary: ReactNode;
  };
  related?: RelatedContext;
  visible: boolean;
  presentation?: 'sheet' | 'page' | 'embedded';
  onDone?: () => void;
  onClose: () => void;
  onRemove?: (exercise: LibraryExercise) => void;
  actionDialog?: ReactNode;
  inlineFeedback?: ReactNode;
  alternatives?: {
    ids: readonly string[];
    busy: boolean;
    onSelect: (exercise: LibraryExercise) => void;
  };
  onAdd?: (exercise: LibraryExercise) => void;
  onEdit?: (exercise: LibraryExercise) => void;
  allowCardio?: boolean;
  selectedIds?: readonly string[];
  onToggle?: (id: string) => void;
  history?: readonly WorkoutSession[];
  now?: number;
  templateHeader?: ReactNode;
  overlay?: ReactNode;
  onCloseOverlay?: () => void;
};

export function ExerciseLibrary({
  visible,
  grouping,
  related,
  presentation = 'sheet',
  onClose,
  onDone,
  onAdd,
  onEdit,
  allowCardio = false,
  onRemove,
  actionDialog,
  inlineFeedback,
  alternatives,
  selectedIds = [],
  onToggle,
  history,
  now,
  templateHeader,
  overlay,
  onCloseOverlay,
}: ExerciseLibraryProps) {
  const raw = useAppTheme().palette === 'raw';
  const favorites = useLibraryFavorites(raw && visible);
  const [scope, setScope] = useState<LibraryScope>('all');
  const paddingHorizontal = useSheetInset();
  const [scrolled, setScrolled] = useState(false);
  const [sorted, sort] = useState(false);
  const recent = useMemo(
    () =>
      raw && visible && scope === 'recent' && history
        ? recentExerciseIds(history)
        : [],
    [raw, visible, scope, history],
  );
  const colors = useAppColors();
  const s = useStyles();
  const { locale, t } = useLocalization();
  const [detailAddition, setDetailAddition] = useState<string>();
  const [guide, setGuide] = useState<LibraryExercise | null>(null);
  const [guideTab, setGuideTab] = useState<'Technique' | 'Statistics'>(
    'Technique',
  );
  const openGuide = (
    exercise: LibraryExercise,
    tab: 'Technique' | 'Statistics' = 'Technique',
  ) => {
    setDetailAddition(undefined);
    Keyboard.dismiss();
    setGuideTab(tab);
    setGuide(exercise);
  };
  const [gobletId, setGobletId] = useState<string>();
  const [gobletEquipmentOpen, setGobletEquipmentOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<MuscleId>();
  const [equipment, setEquipment] = useState<EquipmentId>();
  const [filterDraft, setFilterDraft] = useState<{
    group: FilterGroup;
    row: number;
  }>();
  const filterTitles = {
    muscle: t('library.muscle'),
    equipment: t('library.equipment'),
  };
  const filters = {
    muscle: [
      t('library.all'),
      ...muscleTaxonomy.map(({ id, label }) =>
        catalogLabel(locale, 'muscle', id, label),
      ),
    ],
    equipment: [
      t('library.all'),
      ...equipmentFilterOptions.map(({ id, label }) =>
        catalogLabel(locale, 'equipment', id, label),
      ),
    ],
  };
  const selectedRows = {
    muscle: muscleTaxonomy.findIndex((item) => item.id === muscle) + 1,
    equipment:
      equipmentFilterOptions.findIndex((item) => item.id === equipment) + 1,
  };

  const openFilter = (group: FilterGroup) => {
    Keyboard.dismiss();
    setFilterDraft({ group, row: selectedRows[group] });
  };
  const reset = () => {
    setFilterDraft(undefined);
    setQuery('');
    setMuscle(undefined);
    setEquipment(undefined);
  };
  const closeGuide = () => {
    setDetailAddition(undefined);
    setGuide(null);
  };
  const close = () => {
    setDetailAddition(undefined);
    setGuide(null);
    setGobletId(undefined);
    setGobletEquipmentOpen(false);
    reset();
    setScope('all');
    sort(false);
    onClose();
  };

  useEffect(() => {
    if (!visible) {
      setScrolled(false);
      setScope('all');
      sort(false);
      setDetailAddition(undefined);
      setGobletId(undefined);
      setGobletEquipmentOpen(false);
      setGuide(null);
      setFilterDraft(undefined);
      setQuery('');
      setMuscle(undefined);
      setEquipment(undefined);
    }
  }, [visible]);

  const overlayOpen = Boolean(overlay);
  useEffect(() => {
    if (overlayOpen) {
      setGuide(null);
      setDetailAddition(undefined);
    }
  }, [overlayOpen]);

  const detailAdded =
    detailAddition !== undefined && selectedIds.includes(detailAddition);
  useEffect(() => {
    if (!visible || !detailAdded) return;
    const timer = setTimeout(() => {
      setDetailAddition(undefined);
      setGuide(null);
    }, 500);
    return () => clearTimeout(timer);
  }, [visible, detailAdded, detailAddition]);

  const exact = Boolean(grouping || alternatives) || (raw && scope !== 'all');
  const matches = useMemo(
    () =>
      visible
        ? searchLocalizedExercises(
            { query, muscle, equipment },
            locale,
            exact,
          ).filter(
            (exercise) =>
              (!grouping ||
                (isManualWorkoutExercise(exercise) &&
                  !grouping.exclude.includes(exercise.id))) &&
              (!alternatives || alternatives.ids.includes(exercise.id)),
          )
        : [],
    [visible, query, muscle, equipment, locale, alternatives, exact, grouping],
  );
  const favoriteIds = scope === 'favorites' ? favorites.ids : undefined;
  const ranked = useMemo(() => {
    if (!raw) return matches;
    const searching = !!(query.trim() || muscle || equipment);
    const list = libraryMatches(
      matches,
      scope,
      favoriteIds ?? recent,
      searching,
      muscle === 'chest' && equipment === 'machine',
    );
    if (!sorted || searching) return list;
    const collator = new Intl.Collator(formatLocaleTag(locale));
    const label = (x: LibraryExercise) =>
      catalogLabel(locale, 'exercise', x.id, x.name);
    return list.sort((a, b) => collator.compare(label(a), label(b)));
  }, [
    matches,
    raw,
    sorted,
    scope,
    locale,
    query,
    muscle,
    equipment,
    favoriteIds,
    recent,
  ]);
  const { items: results, primaryCount } = useMemo(
    () =>
      grouping
        ? {
            items: [...ranked].sort(
              (a, b) =>
                Number(grouping.workout.includes(b.id)) -
                Number(grouping.workout.includes(a.id)),
            ),
            primaryCount: ranked.length,
          }
        : groupMuscleResults(
            ranked,
            raw && scope === 'all' ? muscle : undefined,
          ),
    [ranked, raw, scope, muscle, grouping],
  );
  const selectionMode = Boolean(onToggle);
  const browsing = !selectionMode && !onAdd && !alternatives;
  const CopyContainer = browsing ? Pressable : View;
  const canAdd = (exercise: LibraryExercise) =>
    isManualWorkoutExercise(exercise) ||
    (allowCardio && isCardioExerciseId(exercise.id));

  const renderAction = (
    exercise: LibraryExercise,
    name: string,
    inGuide = false,
  ) => {
    if (browsing) return null;
    if (alternatives)
      return (
        <ExerciseLibraryAction
          selected={false}
          toggle={false}
          unavailable={
            alternatives.busy || !alternatives.ids.includes(exercise.id)
          }
          label={t('library.select')}
          accessibilityLabel={t('library.selectName', { name })}
          onPress={() => alternatives.onSelect(exercise)}
        />
      );
    const selected = selectedIds.includes(exercise.id);
    const removable = selected && Boolean(onRemove);
    const editable = selected && !!onEdit && !isCardioExerciseId(exercise.id);
    const unavailable = !removable && !canAdd(exercise);
    const programOnly =
      unavailable &&
      Object.values(cardioExerciseIds).some((id) => id === exercise.id);
    return (
      <ExerciseLibraryAction
        selected={selected}
        editable={editable}
        techniqueAdd={inGuide && !selectionMode}
        toggle={selectionMode || removable}
        unavailable={unavailable}
        accessibilityHint={programOnly ? t('library.programCardio') : undefined}
        label={
          selectionMode
            ? t(selected ? 'library.selected' : 'library.select')
            : t(selected ? 'library.added' : 'library.add')
        }
        accessibilityLabel={t(
          selectionMode
            ? 'library.selectName'
            : editable
              ? 'editor.editNamed'
              : selected
                ? removable
                  ? 'library.removeName'
                  : 'library.alreadyAddedName'
                : 'library.addName',
          { name },
        )}
        onPress={() => {
          if (unavailable) return;
          if (inGuide && !selected) setDetailAddition(exercise.id);
          if (editable) onEdit?.(exercise);
          else if (removable) onRemove?.(exercise);
          else if (onToggle) onToggle(exercise.id);
          else onAdd?.(exercise);
        }}
      />
    );
  };

  const live =
    !!onAdd &&
    allowCardio &&
    !templateHeader &&
    !onEdit &&
    presentation !== 'embedded';
  const builder = raw && !grouping && !!(templateHeader || onDone);
  const previous = useRef(selectedIds);
  const [notice, notify] = useState<string>();
  useEffect(() => {
    const before = previous.current;
    previous.current = selectedIds;
    if (
      !builder ||
      !visible ||
      overlayOpen ||
      selectedIds.length < before.length
    ) {
      notify(undefined);
    } else if (selectedIds.length > before.length) {
      notify(selectedIds.find((id) => !before.includes(id)));
    }
  }, [builder, visible, overlayOpen, selectedIds]);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => notify(undefined), 1800);
    return () => clearTimeout(timeout);
  }, [notice]);
  const added = notice && findExercise(notice);
  const libraryBack = overlay ? (onCloseOverlay ?? close) : close;
  const content = (
    <SafeAreaView edges={[]} style={s.sheet}>
      <View
        style={s.libraryContent}
        accessibilityElementsHidden={Boolean(overlay)}
        importantForAccessibility={overlay ? 'no-hide-descendants' : undefined}
      >
        <AppFlatList
          safeAreaEdges={['top', 'left', 'right']}
          dockAware={!raw && presentation === 'page'}
          hideScrollReturn={raw && !scrolled}
          onScroll={
            raw
              ? ({ nativeEvent }) => {
                  const next = nativeEvent.contentOffset.y > 60;
                  if (next !== scrolled) setScrolled(next);
                }
              : undefined
          }
          fixedHeader={
            grouping ? undefined : raw ? (
              <RawLibraryBar
                browse={browsing}
                close={libraryBack}
                backLabel={t(
                  browsing
                    ? 'library.backProfile'
                    : live
                      ? 'library.backWorkout'
                      : 'library.back',
                )}
                openFilter={openFilter}
              />
            ) : (
              <BrandHeader
                back={{
                  accessibilityLabel: t(
                    presentation === 'page'
                      ? 'library.backProfile'
                      : 'library.closeLibrary',
                  ),
                  onPress: overlay ? (onCloseOverlay ?? close) : close,
                }}
              />
            )
          }
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            !raw && s.content,
            { paddingHorizontal: grouping ? spacing.xs : paddingHorizontal },
          ]}
          data={results}
          keyExtractor={(exercise) => exercise.id}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={5}
          ListHeaderComponent={
            raw ? (
              <>
                <RawLibraryHeader
                  compactGroup={!!grouping}
                  title={t(
                    grouping
                      ? 'workout.supersetAdd'
                      : alternatives
                        ? 'workout.replaceExercise'
                        : browsing
                          ? 'library.shortTitle'
                          : 'library.addTitle',
                  )}
                  scope={scope}
                  onScope={(next) => {
                    setScope(next);
                    sort(false);
                  }}
                  query={query}
                  search={setQuery}
                  openFilter={openFilter}
                  reset={reset}
                  filters={{
                    muscle:
                      muscle === 'chest'
                        ? t('muscle.group.chest')
                        : muscle
                          ? filters.muscle[selectedRows.muscle]
                          : undefined,
                    equipment: equipment
                      ? filters.equipment[selectedRows.equipment]
                      : undefined,
                  }}
                  sorted={sorted}
                  sort={() => sort(!sorted)}
                  count={primaryCount}
                  selected={live ? selectedIds.length : undefined}
                  browse={browsing}
                  favorites={favorites}
                  feedback={inlineFeedback}
                  hasHistory={history !== undefined}
                />
                {grouping?.summary ?? templateHeader}
              </>
            ) : (
              <View style={s.listHeader}>
                <View style={s.header}>
                  <View style={s.headerCopy}>
                    <Text style={s.title}>
                      {alternatives
                        ? t('workout.replaceExercise')
                        : t('library.title')}
                    </Text>
                    <Text style={s.subtitle}>
                      {t('library.count', { count: results.length })}
                    </Text>
                  </View>
                </View>

                {inlineFeedback}
                <TextInput
                  accessibilityLabel={t('library.searchLabel')}
                  value={query}
                  onChangeText={setQuery}
                  onSubmitEditing={Keyboard.dismiss}
                  placeholder={t('library.searchPlaceholder')}
                  placeholderTextColor={colors.textSecondary}
                  returnKeyType="search"
                  style={s.search}
                />

                <View style={s.filterBar}>
                  <GlassMaterial borderRadius={radius.pill} />
                  {(['muscle', 'equipment'] as const).map((group) => (
                    <FilterButton
                      key={group}
                      group={group}
                      title={filterTitles[group]}
                      value={filters[group][selectedRows[group]]}
                      filtered={selectedRows[group] > 0}
                      onPress={() => {
                        Keyboard.dismiss();
                        setFilterDraft({ group, row: selectedRows[group] });
                      }}
                    />
                  ))}
                </View>
              </View>
            )
          }
          ListEmptyComponent={
            raw &&
            scope === 'favorites' &&
            favorites.state !== 'ready' ? undefined : (
              <View style={s.empty}>
                <Text style={s.emptyTitle}>{t('library.empty')}</Text>
                <Text style={s.subtitle}>{t('library.emptyHint')}</Text>
              </View>
            )
          }
          ItemSeparatorComponent={raw ? undefined : LibraryRowSpacer}
          renderItem={({ item: listedExercise, index }) => {
            const exercise =
              !exact && listedExercise.id === 'goblet-squat'
                ? findExercise(
                    gobletId ??
                      selectedIds.find(
                        (id) =>
                          id === 'goblet-squat' ||
                          id === 'kettlebell-goblet-squat',
                      ) ??
                      (equipment === 'kettlebell'
                        ? 'kettlebell-goblet-squat'
                        : 'goblet-squat'),
                  )!
                : listedExercise;
            const name = catalogLabel(
              locale,
              'exercise',
              exercise.id,
              exercise.name,
            );
            const selected = selectedIds.includes(exercise.id);
            const readOnly = !browsing && !canAdd(exercise);
            const programOnly =
              readOnly &&
              Object.values(cardioExerciseIds).some((id) => id === exercise.id);
            const equipmentControl =
              !exact && listedExercise.id === 'goblet-squat' ? (
                <ExerciseEquipmentRow
                  exerciseId={exercise.id}
                  onPress={() => setGobletEquipmentOpen(true)}
                />
              ) : null;
            if (grouping && raw) {
              const local = grouping.workout.includes(exercise.id);
              const boundary =
                !index ||
                local !== grouping.workout.includes(results[index - 1].id);
              return (
                <View>
                  {boundary ? (
                    <Text
                      style={{
                        ...typography.caption,
                        color: colors.textSecondary,
                        marginTop: spacing.sm,
                      }}
                    >
                      {local ? t('nav.workout') : t('library.title')}
                    </Text>
                  ) : null}
                  <GroupChoice
                    exercise={exercise}
                    name={name}
                    selected={selected}
                    toggle={() => onToggle?.(exercise.id)}
                    favorites={favorites}
                  />
                </View>
              );
            }
            if (raw)
              return (
                <RawLibraryRow
                  filtered={!!(query.trim() || muscle || equipment)}
                  secondaryCount={
                    index === primaryCount
                      ? results.length - primaryCount
                      : undefined
                  }
                  exercise={exercise}
                  name={name}
                  selected={selected}
                  favorites={favorites}
                  action={renderAction(exercise, name)}
                  technique={() => openGuide(exercise)}
                  statistics={
                    history !== undefined
                      ? () => openGuide(exercise, 'Statistics')
                      : undefined
                  }
                >
                  {equipmentControl}
                  {programOnly ? (
                    <Text style={s.metadata}>{t('library.programCardio')}</Text>
                  ) : null}
                </RawLibraryRow>
              );
            return (
              <View
                key={exercise.id}
                style={[s.row, selected && s.selectedRow]}
              >
                <View style={s.copy}>
                  <CopyContainer
                    accessibilityRole={browsing ? 'button' : undefined}
                    accessibilityLabel={
                      browsing ? t('library.view', { name }) : undefined
                    }
                    onPress={browsing ? () => openGuide(exercise) : undefined}
                    style={s.nameCopy}
                  >
                    <Text style={s.name}>{name}</Text>
                    <Text style={s.metadata}>
                      {exerciseMuscleRoles(exercise)
                        .primary.map((id) => exerciseMuscleLabel(locale, id))
                        .join(' · ')}
                    </Text>
                    <Text style={s.metadata}>
                      {exercise.equipment
                        .map((id) => catalogLabel(locale, 'equipment', id, id))
                        .join(' · ')}
                    </Text>
                  </CopyContainer>
                  {history !== undefined ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('library.statisticsFor', {
                        name,
                      })}
                      accessibilityHint={t('library.statisticsHint')}
                      onPress={() => openGuide(exercise, 'Statistics')}
                      style={s.statisticsAction}
                    >
                      <Text style={s.techniqueLabel}>
                        {t('library.statistics')}
                      </Text>
                    </Pressable>
                  ) : null}
                  {equipmentControl}
                  {renderAction(exercise, name)}
                  {programOnly ? (
                    <Text style={s.metadata}>{t('library.programCardio')}</Text>
                  ) : null}
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('library.techniqueFor', { name })}
                  accessibilityHint={t('library.techniqueHint')}
                  onPress={() => openGuide(exercise)}
                  style={s.techniqueAction}
                >
                  <ExerciseArtwork imageKey={exercise.imageKey} size={76} />
                  <Text style={s.techniqueLabel}>{t('library.technique')}</Text>
                </Pressable>
              </View>
            );
          }}
        />
        {grouping ? (
          <View
            style={{
              flexDirection: 'row',
              padding: spacing.sm,
              gap: spacing.xs,
            }}
          >
            <View style={{ flex: 1 }}>
              <AppButton
                title={t('common.cancel')}
                secondary
                onPress={onClose}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton
                title={
                  t('editor.next') +
                  ' · ' +
                  formatNumber(locale, selectedIds.length)
                }
                disabled={!selectedIds.length}
                onPress={onDone!}
              />
            </View>
          </View>
        ) : null}
        {builder && selectedIds.length > 0 ? (
          <SafeAreaView
            edges={['bottom', 'left', 'right']}
            style={{
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
            }}
          >
            {added ? (
              <Text
                accessibilityLiveRegion="polite"
                numberOfLines={1}
                style={s.notice}
              >
                {t('library.added') +
                  ' · ' +
                  catalogLabel(locale, 'exercise', added.id, added.name)}
              </Text>
            ) : null}
            <AppButton
              title={
                t('common.done') +
                ' · ' +
                formatNumber(locale, selectedIds.length)
              }
              disabled={!!overlay}
              onPress={onDone ?? close}
            />
          </SafeAreaView>
        ) : null}
      </View>
      {overlay ? <View style={s.overlay}>{overlay}</View> : null}
      {visible && filterDraft ? (
        <WheelPickerSheet
          title={filterTitles[filterDraft.group]}
          onCancel={() => setFilterDraft(undefined)}
          onConfirm={() => {
            if (filterDraft.group === 'muscle') {
              setMuscle(muscleTaxonomy[filterDraft.row - 1]?.id);
            } else {
              setEquipment(equipmentFilterOptions[filterDraft.row - 1]?.id);
            }
            setFilterDraft(undefined);
          }}
        >
          <AppPicker
            flexible
            columns={[filters[filterDraft.group]]}
            labels={[filterTitles[filterDraft.group]]}
            selected={[filterDraft.row]}
            onChange={(_, row) =>
              setFilterDraft((current) =>
                current?.group === filterDraft.group
                  ? { ...current, row }
                  : current,
              )
            }
          />
        </WheelPickerSheet>
      ) : null}
      {gobletEquipmentOpen ? (
        <ExerciseEquipmentSheet
          policy={equipmentPolicyFor('goblet-squat')!}
          selectedVariantId={
            gobletId ??
            selectedIds.find(
              (id) => id === 'goblet-squat' || id === 'kettlebell-goblet-squat',
            ) ??
            (equipment === 'kettlebell'
              ? 'kettlebell-goblet-squat'
              : 'goblet-squat')
          }
          onSelect={setGobletId}
          onClose={() => setGobletEquipmentOpen(false)}
        />
      ) : null}
      {!guide ? actionDialog : null}
      {guide && !overlay ? (
        <ExerciseTechnique
          key={guide.id}
          related={browsing && presentation === 'page' ? related : undefined}
          exercise={guide}
          actionDialog={actionDialog}
          renderAction={(exercise, name) => renderAction(exercise, name, true)}
          onEquipmentChange={
            !alternatives &&
            (guide.id === 'goblet-squat' ||
              guide.id === 'kettlebell-goblet-squat')
              ? setGobletId
              : undefined
          }
          history={history}
          initialTab={guideTab}
          now={now}
          onClose={closeGuide}
        />
      ) : null}
    </SafeAreaView>
  );
  if (presentation === 'embedded' || (presentation === 'page' && !raw))
    return visible ? content : null;
  return (
    <ScreenModal
      visible={visible}
      animationType="slide"
      presentationStyle={raw ? 'fullScreen' : 'pageSheet'}
      onRequestClose={overlay ? onCloseOverlay : close}
    >
      {content}
    </ScreenModal>
  );
}

function LibraryRowSpacer() {
  return <View style={{ height: spacing.sm }} />;
}

function FilterButton({
  title,
  value,
  group,
  filtered,
  onPress,
}: {
  title: string;
  value: string;
  group: FilterGroup;
  filtered: boolean;
  onPress: () => void;
}) {
  const colors = useAppColors();
  const s = useStyles();
  const { t } = useLocalization();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(
        group === 'muscle' ? 'library.filterMuscle' : 'library.filterEquipment',
        { label: value },
      )}
      onPress={onPress}
      style={({ pressed }) => [
        s.filter,
        filtered && s.selectedFilter,
        pressed && s.pressedFilter,
      ]}
    >
      <View style={s.filterCopy}>
        <Text style={s.filterLabel}>{title}</Text>
        <Text style={[s.filterValue, filtered && s.selectedFilterText]}>
          {value}
        </Text>
      </View>
      <Ionicons name="chevron-down" size={16} color={colors.primary} />
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) => ({
  sheet: {
    flex: 1,
    backgroundColor: colors.background,
  },
  libraryContent: { flex: 1 },
  notice: {
    ...typography.footnote,
    color: colors.libraryAddedText,
    backgroundColor: colors.background,
    textAlign: 'center',
    position: 'absolute',
    bottom: '100%',
    left: 0,
    right: 0,
    padding: spacing.sm,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.background,
  },
  content: { paddingTop: spacing.sm },
  header: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerCopy: { flex: 1, minWidth: 0 },
  title: { ...typography.largeTitle, color: colors.textPrimary },
  subtitle: { ...typography.footnote, color: colors.textSecondary },
  search: {
    ...typography.body,
    minHeight: 48,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    marginVertical: spacing.sm,
  },
  filterBar: {
    flexDirection: 'row',
    padding: spacing.xxs,
    borderRadius: radius.pill,
    ...cardShadow,
  },
  filterLabel: { ...typography.caption, color: colors.textSecondary },
  filter: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    gap: spacing.xxs,
    borderRadius: radius.pill,
  },
  filterCopy: { flex: 1, minWidth: 0 },
  filterValue: { ...typography.subheadline, color: colors.textPrimary },
  selectedFilter: { backgroundColor: colors.primaryTint },
  selectedFilterText: { color: colors.accentText },
  pressedFilter: { opacity: 0.65 },
  listHeader: { paddingBottom: spacing.sm },
  row: {
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  selectedRow: { backgroundColor: colors.surfaceSubtle },
  copy: { flex: 1, minWidth: 0, gap: spacing.xs },
  nameCopy: { minHeight: 44, justifyContent: 'center', gap: spacing.xxs },
  techniqueAction: { width: 76, alignItems: 'center', gap: spacing.xxs },
  techniqueLabel: {
    ...typography.caption,
    color: colors.accentText,
    maxWidth: '100%',
    textAlign: 'center',
  },
  statisticsAction: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.xs,
  },
  name: { ...typography.headline, color: colors.textPrimary, flexWrap: 'wrap' },
  metadata: { ...typography.footnote, color: colors.textSecondary },
  empty: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xxl,
  },
  emptyTitle: { ...typography.headline, color: colors.textPrimary },
}));
