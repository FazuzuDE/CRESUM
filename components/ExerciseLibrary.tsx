import { exerciseMuscleRoles } from '@/lib/exercise-muscle-roles';
import {
  exerciseMuscleLabel,
  catalogLabel,
  searchLocalizedExercises,
} from '@/lib/i18n/catalog';
import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import { ScreenModal } from './ScreenModal';
import { AppFlatList } from './AppFlatList';
import { BrandHeader } from './BrandHeader';
import { AppPicker } from './AppPicker';
import { WheelPickerSheet } from './WheelPickerSheet';
import { GlassMaterial } from './GlassMaterial';
import { DockSpace } from './DockSpace';
import {
  FloatingGlassButton,
  FLOATING_GLASS_BUTTON_SIZE,
} from './ScrollReturnButton';
import Svg, { Path } from 'react-native-svg';
import { useReducedTransparency } from './useReducedTransparency';

import {
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  Pressable,
  Keyboard,
  Platform,
  View,
  type KeyboardEvent,
  type LayoutRectangle,
} from 'react-native';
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

type ExerciseLibraryProps = {
  visible: boolean;
  presentation?: 'sheet' | 'page';
  onClose: () => void;
  onRemove?: (exercise: LibraryExercise) => void;
  actionDialog?: ReactNode;
  onAdd?: (exercise: LibraryExercise) => void;
  allowCardio?: boolean;
  selectedIds?: readonly string[];
  onToggle?: (id: string) => void;
  history?: readonly WorkoutSession[];
  now?: number;
  overlay?: ReactNode;
  onCloseOverlay?: () => void;
};

export function ExerciseLibrary({
  visible,
  presentation = 'sheet',
  onClose,
  onAdd,
  allowCardio = false,
  onRemove,
  actionDialog,
  selectedIds = [],
  onToggle,
  history,
  now,
  overlay,
  onCloseOverlay,
}: ExerciseLibraryProps) {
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
  const [searchFocused, setSearchFocused] = useState(false);
  const listFrame = useRef<ComponentRef<typeof View>>(null);
  const [listLayout, setListLayout] = useState<LayoutRectangle>();
  const dockSpace = useContext(DockSpace);
  const [keyboardTop, setKeyboardTop] = useState<number>();
  const [keyboardOverlap, setKeyboardOverlap] = useState(0);
  useEffect(() => {
    if (!visible || Platform.OS === 'web') return;
    const show = (event: KeyboardEvent) =>
      setKeyboardTop(event.endCoordinates.screenY);
    const hide = () => setKeyboardTop(undefined);
    const subscriptions = [
      Keyboard.addListener('keyboardDidShow', show),
      Keyboard.addListener('keyboardDidHide', hide),
    ];
    if (Platform.OS === 'ios') {
      subscriptions.push(
        Keyboard.addListener('keyboardWillChangeFrame', show),
        Keyboard.addListener('keyboardWillHide', hide),
      );
    }
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, [visible]);
  useEffect(() => {
    if (!visible || !searchFocused || keyboardTop === undefined) return;
    let active = true;
    // Measure in window coordinates so native sheets use their own bottom edge.
    listFrame.current?.measureInWindow((_x, y, _width, height) => {
      if (active) setKeyboardOverlap(Math.max(0, y + height - keyboardTop));
    });
    return () => {
      active = false;
    };
  }, [keyboardTop, listLayout, searchFocused, visible]);
  const [muscle, setMuscle] = useState<MuscleId>();
  const [equipment, setEquipment] = useState<EquipmentId>();
  const [filterDraft, setFilterDraft] = useState<{
    group: FilterGroup;
    row: number;
  }>();
  const reduceTransparency = useReducedTransparency(visible);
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
      ...equipmentTaxonomy.map(({ id, label }) =>
        catalogLabel(locale, 'equipment', id, label),
      ),
    ],
  };
  const selectedRows = {
    muscle: muscleTaxonomy.findIndex((item) => item.id === muscle) + 1,
    equipment: equipmentTaxonomy.findIndex((item) => item.id === equipment) + 1,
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
    onClose();
  };

  useEffect(() => {
    if (!visible) {
      setSearchFocused(false);
      setKeyboardTop(undefined);
      setKeyboardOverlap(0);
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

  const results = useMemo(
    () =>
      visible
        ? searchLocalizedExercises({ query, muscle, equipment }, locale)
        : [],
    [visible, query, muscle, equipment, locale],
  );
  const selectionMode = Boolean(onToggle);
  const browsing = !selectionMode && !onAdd;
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
    const selected = selectedIds.includes(exercise.id);
    const removable = selected && Boolean(onRemove);
    const unavailable = !removable && !canAdd(exercise);
    const programOnly =
      unavailable &&
      Object.values(cardioExerciseIds).some((id) => id === exercise.id);
    return (
      <ExerciseLibraryAction
        selected={selected}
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
          if (removable) onRemove?.(exercise);
          else if (onToggle) onToggle(exercise.id);
          else onAdd?.(exercise);
        }}
      />
    );
  };

  const keyboardButtonVisible =
    visible &&
    searchFocused &&
    keyboardTop !== undefined &&
    !guide &&
    !overlay &&
    !filterDraft &&
    !gobletEquipmentOpen;
  const keyboardButtonBottom = Math.max(
    keyboardOverlap,
    presentation === 'page' ? dockSpace : 0,
  );

  const content = (
    <SafeAreaView edges={[]} style={s.sheet}>
      <View
        ref={listFrame}
        collapsable={false}
        onLayout={(event) => setListLayout(event.nativeEvent.layout)}
        style={s.libraryContent}
        accessibilityElementsHidden={Boolean(overlay)}
        importantForAccessibility={overlay ? 'no-hide-descendants' : undefined}
      >
        <AppFlatList
          safeAreaEdges={['top', 'left', 'right']}
          dockAware={presentation === 'page'}
          hideScrollReturn={keyboardButtonVisible}
          ListFooterComponent={
            keyboardButtonVisible ? (
              <View
                style={{ height: keyboardOverlap + FLOATING_GLASS_BUTTON_SIZE }}
              />
            ) : undefined
          }
          fixedHeader={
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
          }
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.content}
          data={results}
          keyExtractor={(exercise) => exercise.id}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={5}
          ListHeaderComponent={
            <View style={s.listHeader}>
              <View style={s.header}>
                <View style={s.headerCopy}>
                  <Text style={s.title}>{t('library.title')}</Text>
                  <Text style={s.subtitle}>
                    {t('library.count', { count: results.length })}
                  </Text>
                </View>
              </View>

              <TextInput
                accessibilityLabel={t('library.searchLabel')}
                value={query}
                onChangeText={setQuery}
                onFocus={() => {
                  setSearchFocused(true);
                  const frame = Keyboard.metrics?.();
                  if (frame) setKeyboardTop(frame.screenY);
                }}
                onBlur={() => setSearchFocused(false)}
                onSubmitEditing={Keyboard.dismiss}
                placeholder={t('library.searchPlaceholder')}
                placeholderTextColor={colors.textTertiary}
                returnKeyType="search"
                style={s.search}
              />

              <View style={s.filterBar}>
                <GlassMaterial
                  borderRadius={radius.pill}
                  solid={Platform.OS === 'ios' && reduceTransparency}
                />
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
          }
          ListEmptyComponent={
            <View style={s.empty}>
              <Text style={s.emptyTitle}>{t('library.empty')}</Text>
              <Text style={s.subtitle}>{t('library.emptyHint')}</Text>
            </View>
          }
          ItemSeparatorComponent={LibraryRowSpacer}
          renderItem={({ item: listedExercise }) => {
            const exercise =
              listedExercise.id === 'goblet-squat'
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
                  {listedExercise.id === 'goblet-squat' ? (
                    <ExerciseEquipmentRow
                      exerciseId={exercise.id}
                      onPress={() => setGobletEquipmentOpen(true)}
                    />
                  ) : null}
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
        {keyboardButtonVisible ? (
          <View
            style={[
              s.keyboardButton,
              { bottom: spacing.sm + keyboardButtonBottom },
            ]}
          >
            <FloatingGlassButton
              accessibilityLabel={t('library.hideKeyboard')}
              onPress={Keyboard.dismiss}
            >
              <KeyboardOffIcon color={colors.textPrimary} />
            </FloatingGlassButton>
          </View>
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
              setEquipment(equipmentTaxonomy[filterDraft.row - 1]?.id);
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
          exercise={guide}
          actionDialog={actionDialog}
          renderAction={(exercise, name) => renderAction(exercise, name, true)}
          onEquipmentChange={
            guide.id === 'goblet-squat' ||
            guide.id === 'kettlebell-goblet-squat'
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
  if (presentation === 'page') return visible ? content : null;
  return (
    <ScreenModal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={overlay ? onCloseOverlay : close}
    >
      {content}
    </ScreenModal>
  );
}

function KeyboardOffIcon({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" accessible={false}>
      <Path
        d="M3 8v9a2 2 0 0 0 2 2h13M7 6h12a2 2 0 0 1 2 2v8M7 11h.01m3 0h.01m4 0h.01m3 0h.01M8 15h7M3 3l18 18"
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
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
  keyboardButton: { position: 'absolute', right: spacing.md },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.background,
  },
  content: { paddingTop: spacing.sm, paddingHorizontal: spacing.md },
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
  selectedFilterText: { color: colors.primary },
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
    color: colors.primary,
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
