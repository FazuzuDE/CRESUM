import { exerciseMuscleRoles } from '@/lib/exercise-muscle-roles';
import { exerciseMuscleLabel, catalogLabel } from '@/lib/i18n/catalog';
import {
  createThemedStyles,
  useAppColors,
  useAppTheme,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import {
  ExerciseHeader,
  ExerciseActions,
  type ExerciseAction,
} from './ExerciseActions';

import { useBackSwipeAction } from './BackSwipe';
import { ScreenModal } from './ScreenModal';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { BrandHeader } from './BrandHeader';
import { ExerciseMuscles } from './ExerciseMuscles';
import { ExerciseStatistics } from './ExerciseStatistics';
import { ExerciseArtwork } from './ExerciseArtwork';
import { Linking, Pressable, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppScrollView } from './AppScrollView';
import { TechniqueArtwork } from './TechniqueArtwork';
import { TechniquePhaseControl } from './TechniquePhaseControl';
import { TechniqueViewer } from './TechniqueViewer';
import { TechniqueVideo } from './TechniqueVideo';
import { useExerciseCharacter } from './ExerciseCharacterProvider';
import { resolveTechniqueVideo } from '@/lib/exercise-technique-video';
import { ExerciseEquipmentRow } from './ExerciseEquipmentRow';
import { ExerciseEquipmentSheet } from './ExerciseEquipmentSheet';
import { equipmentPolicyFor } from '@/lib/exercise-equipment';
import { useEquipmentFocus } from './useEquipmentFocus';
import { findExercise } from '@/lib/exercise-library';
import {
  techniqueSources,
  type TechniquePhase,
} from '@/lib/exercise-technique';
import { equipmentLabel } from '@/lib/exercise-taxonomy';
import type { LibraryExercise, WorkoutSession } from '@/lib/workout-model';
import { radius, spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
import { formatDate } from '@/lib/i18n/format';
import { localizedTechnique } from '@/lib/i18n/technique';

import { RelatedExercises } from './RelatedExercises';
import type { RelatedContext } from '@/lib/related-exercises';
type DetailTab = 'Technique' | 'Statistics' | 'Related';
export function ExerciseTechnique({
  related,
  readOnly,
  exercise: initialExercise,
  onClose,
  history,
  initialTab = 'Technique',
  now,
  onEquipmentChange,
  renderAction,
  actionDialog,
}: {
  exercise: LibraryExercise;
  related?: RelatedContext;
  readOnly?: boolean;
  onClose: () => void;
  history?: readonly WorkoutSession[];
  initialTab?: 'Technique' | 'Statistics';
  now?: number;
  actionDialog?: ReactNode;
  renderAction?: (exercise: LibraryExercise, name: string) => ReactNode;
  onEquipmentChange?: (id: string) => void;
}) {
  const { t, locale } = useLocalization();
  const raw = useAppTheme().palette === 'raw';
  const { width } = useWindowDimensions();
  const compact = raw && width < 360;
  const thumbnailSize = compact ? 60 : 76;
  const back = {
    accessibilityLabel: t(
      history !== undefined ? 'technique.closeDetails' : 'technique.close',
    ),
    onPress: onClose,
  };
  useBackSwipeAction(raw ? back : undefined);
  const [action, setAction] = useState<ExerciseAction>();
  const [reportStart, setReportStart] = useState<{
    exerciseId: string;
    phase: TechniquePhase;
  }>();
  const visibleArtwork = useRef<
    | {
        imageKey: string;
        model: ReturnType<typeof useExerciseCharacter>['model'];
        phase: TechniquePhase;
      }
    | undefined
  >(undefined);
  const onVisiblePhaseChange = useCallback(
    (
      imageKey: string,
      model: ReturnType<typeof useExerciseCharacter>['model'],
      phase: TechniquePhase | undefined,
    ) => {
      visibleArtwork.current = phase ? { imageKey, model, phase } : undefined;
    },
    [],
  );
  const [hasNote, setHasNote] = useState(false);
  const colors = useAppColors();
  const s = useStyles();
  const [viewedId, setViewedId] = useState(initialExercise.id);
  const exercise = findExercise(viewedId) ?? initialExercise;
  const [equipmentOpen, setEquipmentOpen] = useState(false);
  const equipmentFocus = useEquipmentFocus(equipmentOpen);
  const equipmentPolicy = equipmentPolicyFor(exercise.id);

  const exerciseName = catalogLabel(
    locale,
    'exercise',
    exercise.id,
    exercise.name,
  );
  const [tab, setTab] = useState<DetailTab>(initialTab);
  const [detail, setDetail] = useState<LibraryExercise>();
  const labels = {
    Technique: t('technique.title'),
    Statistics: t('technique.statistics'),
    Related: t('related.title'),
  };
  const tabs: DetailTab[] = related
    ? ['Technique', 'Statistics', 'Related']
    : ['Technique', 'Statistics'];
  const guide = localizedTechnique(locale, exercise.id);
  const [phase, setPhase] = useState<TechniquePhase>('START'),
    [videoSelected, setVideoSelected] = useState(false),
    [viewer, setViewer] = useState(false),
    [mistakes, setMistakes] = useState(false),
    [sources, setSources] = useState(false),
    [linkError, setLinkError] = useState(false);
  const { model } = useExerciseCharacter();
  const videoSource = resolveTechniqueVideo(exercise.id, model);
  const video =
    videoSource === undefined
      ? undefined
      : {
          source: videoSource,
          selected: videoSelected,
          onSelect: () => setVideoSelected(true),
        };
  const changePhase = (value: TechniquePhase) => {
    setVideoSelected(false);
    setPhase(value);
  };
  const selectAction = (next?: ExerciseAction) => {
    if (next === 'report') {
      const visible = visibleArtwork.current;
      setReportStart({
        exerciseId: exercise.id,
        phase:
          tab === 'Technique' &&
          !video?.selected &&
          !viewer &&
          !equipmentOpen &&
          visible?.imageKey === exercise.imageKey &&
          visible.model === model
            ? visible.phase
            : phase,
      });
    }
    setAction(next);
  };
  return (
    <ScreenModal
      visible
      animationType="slide"
      presentationStyle="pageSheet"
      allowSwipeDismissal={!equipmentOpen}
      onRequestClose={equipmentOpen ? () => setEquipmentOpen(false) : onClose}
    >
      <SafeAreaView edges={['top', 'left', 'right']} style={s.root}>
        <View
          style={s.contentSurface}
          pointerEvents={equipmentOpen ? 'none' : 'auto'}
          accessibilityElementsHidden={equipmentOpen}
          importantForAccessibility={
            equipmentOpen ? 'no-hide-descendants' : 'auto'
          }
        >
          <View style={s.grabber} />
          {!raw && <BrandHeader back={back} />}
          <ExerciseHeader
            key={exercise.id}
            exercise={exercise}
            readOnly={readOnly}
            title={labels[tab]}
            back={raw ? back : undefined}
            action={action}
            select={selectAction}
            hasNote={hasNote}
            setHasNote={setHasNote}
          />
          <AppScrollView
            safeAreaEdges={['bottom']}
            keyboardShouldPersistTaps="handled"
            hideScrollReturn={tab === 'Related'}
            contentContainerStyle={[
              s.content,
              tab === 'Related' && s.relatedContent,
            ]}
          >
            <View testID={`detail-${exercise.id}`} style={s.detailHeading}>
              <View style={s.headingCopy}>
                <Text
                  accessibilityRole="header"
                  style={[s.title, compact && typography.title2]}
                >
                  {exerciseName}
                </Text>
                <Text style={[s.metadata, compact && typography.caption]}>
                  {exerciseMuscleRoles(exercise)
                    .primary.map((id) => exerciseMuscleLabel(locale, id))
                    .join(' · ')}{' '}
                  ·{' '}
                  {exercise.equipment
                    .map((id) =>
                      catalogLabel(locale, 'equipment', id, equipmentLabel(id)),
                    )
                    .join(' · ')}
                  {tab === 'Related' &&
                    exercise.perSide &&
                    ' · ' + t('sharing.perSide')}
                </Text>
              </View>
              {history !== undefined ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('technique.expand')}
                  onPress={() => setViewer(true)}
                  style={{ minWidth: thumbnailSize, minHeight: thumbnailSize }}
                >
                  <ExerciseArtwork
                    imageKey={exercise.imageKey}
                    size={thumbnailSize}
                  />
                </Pressable>
              ) : null}
            </View>
            {renderAction?.(exercise, exerciseName)}
            <ExerciseActions
              key={exercise.id}
              action={action}
              exercise={exercise}
              name={exerciseName}
              phase={
                reportStart?.exerciseId === exercise.id
                  ? reportStart.phase
                  : phase
              }
              changePhase={changePhase}
              close={() => setAction(undefined)}
              onSaved={setHasNote}
            />
            {history !== undefined ? (
              <View style={s.tabs}>
                {tabs.map((value) => (
                  <Pressable
                    key={value}
                    accessibilityRole="button"
                    accessibilityLabel={t('technique.tab', {
                      tab: labels[value],
                    })}
                    accessibilityState={{ selected: tab === value }}
                    aria-selected={tab === value}
                    onPress={() => setTab(value)}
                    style={[s.tab, value === tab && s.activeTab]}
                  >
                    <Text
                      style={[s.metadata, value === tab && s.activeTabText]}
                    >
                      {labels[value]}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            {history !== undefined ? (
              <View
                style={tab === 'Statistics' ? undefined : { display: 'none' }}
                accessibilityElementsHidden={tab !== 'Statistics'}
                importantForAccessibility={
                  tab === 'Statistics' ? 'auto' : 'no-hide-descendants'
                }
              >
                <ExerciseStatistics
                  history={history}
                  exerciseId={exercise.id}
                  name={exerciseName}
                  now={now}
                />
              </View>
            ) : null}
            {tab === 'Related' && related && (
              <RelatedExercises
                key={exercise.id}
                source={exercise}
                context={related}
                open={setDetail}
              />
            )}
            <View
              accessibilityElementsHidden={tab !== 'Technique'}
              importantForAccessibility={
                tab === 'Technique' ? 'auto' : 'no-hide-descendants'
              }
              style={[
                s.techniqueContent,
                tab !== 'Technique' && { display: 'none' },
              ]}
            >
              {video?.selected &&
              tab === 'Technique' &&
              !viewer &&
              !equipmentOpen ? (
                <TechniqueVideo
                  key={video.source}
                  source={video.source}
                  onBackToStart={() => changePhase('START')}
                />
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('technique.expand')}
                  onPress={() => setViewer(true)}
                  style={s.artwork}
                >
                  <TechniqueArtwork
                    imageKey={exercise.imageKey}
                    phase={phase}
                    onVisiblePhaseChange={onVisiblePhaseChange}
                  />
                  <View style={s.expand}>
                    <Ionicons
                      name="expand-outline"
                      size={20}
                      color={colors.textPrimary}
                    />
                  </View>
                </Pressable>
              )}
              <TechniquePhaseControl
                phase={phase}
                onChange={changePhase}
                video={video}
              />
              <ExerciseMuscles key={exercise.id} exercise={exercise} />
              {!readOnly && (
                <ExerciseEquipmentRow
                  exerciseId={exercise.id}
                  focusRef={equipmentFocus}
                  onPress={() => setEquipmentOpen(true)}
                />
              )}
              {guide ? (
                <>
                  <Text style={s.metadata}>{guide.scope}</Text>
                  <Section title={t('technique.setup')} items={guide.setup} />
                  <Section
                    title={t('technique.movement')}
                    items={guide.movement}
                  />
                  <Section title={t('technique.checks')} items={guide.checks} />
                  <Disclosure
                    title={t('technique.mistakes')}
                    open={mistakes}
                    onPress={() => setMistakes(!mistakes)}
                  />
                  {mistakes ? (
                    <Section
                      title={t('technique.mistakes')}
                      items={guide.mistakes}
                      hideTitle
                    />
                  ) : null}
                  <Disclosure
                    title={t('technique.sources')}
                    open={sources}
                    onPress={() => setSources(!sources)}
                  />
                  {sources ? (
                    <View style={s.sourceList}>
                      <Text style={s.metadata}>
                        {t('technique.sourceNote')}
                      </Text>
                      {guide.adaptation ? (
                        <Text style={s.metadata}>{guide.adaptation}</Text>
                      ) : null}
                      {guide.sources.map((id) => {
                        const source = techniqueSources[id];
                        const checkedOn = t('technique.sourceCheckedOn', {
                          date: formatDate(
                            locale,
                            Date.parse(source.checkedOn),
                            {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              timeZone: 'UTC',
                            },
                          ),
                        });
                        return (
                          <Pressable
                            key={id}
                            accessibilityRole="link"
                            accessibilityLabel={[
                              t('technique.openSource', {
                                title: source.title,
                              }),
                              checkedOn,
                            ].join('. ')}
                            onPress={() => {
                              setLinkError(false);
                              void Linking.openURL(source.url).catch(() =>
                                setLinkError(true),
                              );
                            }}
                            style={s.source}
                          >
                            <Text style={s.link}>{source.title}</Text>
                            <Text style={s.metadata}>{source.publisher}</Text>
                            <Text style={s.metadata}>{checkedOn}</Text>
                          </Pressable>
                        );
                      })}
                      {linkError ? (
                        <Text accessibilityRole="alert" style={s.error}>
                          {t('technique.linkError')}
                        </Text>
                      ) : null}
                    </View>
                  ) : null}
                  <Text style={s.metadata}>{t('technique.safety')}</Text>
                </>
              ) : (
                <Text style={s.metadata}>{t('technique.unavailable')}</Text>
              )}
            </View>
          </AppScrollView>
        </View>
        {equipmentOpen && equipmentPolicy ? (
          <ExerciseEquipmentSheet
            inline
            policy={equipmentPolicy}
            selectedVariantId={exercise.id}
            onSelect={(id) => {
              setVideoSelected(false);
              setAction(undefined);
              setHasNote(false);
              setViewedId(id);
              onEquipmentChange?.(id);
            }}
            onClose={() => setEquipmentOpen(false)}
          />
        ) : null}
        {actionDialog}
        {detail && (
          <ExerciseTechnique
            key={detail.id}
            readOnly
            exercise={detail}
            history={history}
            now={now}
            onClose={() => setDetail(undefined)}
          />
        )}
        {viewer ? (
          <TechniqueViewer
            name={exerciseName}
            imageKey={exercise.imageKey}
            phase={phase}
            onPhase={changePhase}
            video={video}
            onClose={() => setViewer(false)}
          />
        ) : null}
      </SafeAreaView>
    </ScreenModal>
  );
}
function Section({
  title,
  items,
  hideTitle = false,
}: {
  title: string;
  items: readonly string[];
  hideTitle?: boolean;
}) {
  const s = useStyles();
  return (
    <View style={s.section}>
      {!hideTitle ? (
        <Text accessibilityRole="header" style={s.sectionTitle}>
          {title}
        </Text>
      ) : null}
      {items.map((item, index) => (
        <Text key={item} style={s.body}>
          {items.length > 1 ? `${index + 1}. ` : ''}
          {item}
        </Text>
      ))}
    </View>
  );
}
function Disclosure({
  title,
  open,
  onPress,
}: {
  title: string;
  open: boolean;
  onPress: () => void;
}) {
  const colors = useAppColors();
  const s = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ expanded: open }}
      aria-expanded={open}
      onPress={onPress}
      style={s.disclosure}
    >
      <Text style={[s.body, { flex: 1, flexShrink: 1 }]}>{title}</Text>
      <Ionicons
        name={open ? 'chevron-up' : 'chevron-forward'}
        size={18}
        color={colors.textSecondary}
      />
    </Pressable>
  );
}
const useStyles = createThemedStyles((colors) => ({
  contentSurface: { flex: 1 },
  root: { flex: 1, backgroundColor: colors.surface },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.separator,
    alignSelf: 'center',
    marginTop: spacing.xs,
  },
  content: { padding: spacing.md, gap: spacing.md },
  relatedContent: { paddingTop: spacing.xs, gap: spacing.sm },
  techniqueContent: { gap: spacing.md },
  detailHeading: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  headingCopy: { flex: 1, minWidth: 120 },

  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceSubtle,
    padding: spacing.xxs,
    borderRadius: radius.md,
  },
  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    borderRadius: radius.sm,
  },
  activeTab: { backgroundColor: colors.primaryTint },
  activeTabText: { color: colors.accentText },
  title: { ...typography.title1, color: colors.textPrimary },
  metadata: { ...typography.footnote, color: colors.textSecondary },
  artwork: { position: 'relative' },
  expand: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { gap: spacing.xs },
  sectionTitle: { ...typography.headline, color: colors.textPrimary },
  body: { ...typography.callout, color: colors.textPrimary },
  disclosure: {
    minHeight: 48,
    borderTopWidth: 1,
    borderTopColor: colors.separator,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sourceList: { gap: spacing.sm },
  source: { minHeight: 44, gap: spacing.xxs, paddingVertical: spacing.xs },
  link: { ...typography.footnote, color: colors.accentText },
  error: { ...typography.footnote, color: colors.danger },
}));
