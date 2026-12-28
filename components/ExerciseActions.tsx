import { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
  useLayoutDirection,
} from './LayoutDirection';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { ExerciseGym } from './ExerciseGym';
import { NoteEditor } from './PersonalNotes';
import { FeedbackPage } from './FeedbackPage';
import { SegmentedControl } from './SegmentedControl';
import { SlidingSelection } from './SlidingSelection';
import { useLocalization } from './LocalizationProvider';
import { useExerciseCharacter } from './ExerciseCharacterProvider';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import { findTechnique, type TechniquePhase } from '@/lib/exercise-technique';
import type { LibraryExercise } from '@/lib/workout-model';
import { personalNotesRepository } from '@/lib/personal-notes-storage';
import { radius, spacing, typography, progressTypography } from '@/lib/theme';
import revisions from '@/lib/artwork-revisions.json';
import manifest from '../app.json';

const icons = {
  notes: 'create-outline',
  weight: 'options-outline',
  report: 'flag-outline',
} as const;
export type ExerciseAction = keyof typeof icons;
export function ExerciseHeader({
  readOnly,
  exercise,
  title,
  back,
  action,
  select,
  hasNote,
  setHasNote,
}: {
  exercise: LibraryExercise;
  readOnly?: boolean;
  title: string;
  back?: { accessibilityLabel: string; onPress: () => void };
  action?: ExerciseAction;
  select: (a?: ExerciseAction) => void;
  hasNote: boolean;
  setHasNote: (has: boolean) => void;
}) {
  const s = useStyles(),
    c = useAppColors(),
    { t } = useLocalization();
  const { width, fontScale } = useWindowDimensions();
  const canLoad =
    exercise.movementPattern !== 'cardio' &&
    exercise.equipment.some(
      (id) =>
        ![
          'bodyweight',
          'bench',
          'step-platform',
          'glute-ham-developer',
        ].includes(id),
    );
  const visible: ExerciseAction[] = canLoad
    ? ['notes', 'weight', 'report']
    : ['notes', 'report'];
  if (useLayoutDirection() === 'rtl') visible.reverse();
  const selected = action ? visible.indexOf(action) : -1;
  useEffect(() => {
    let active = true;
    personalNotesRepository.load('exercise', exercise.id).then(
      (note) => {
        if (active) setHasNote(!!note);
      },
      () => {},
    );
    return () => {
      active = false;
    };
  }, [exercise.id, setHasNote]);
  const size = Math.max(
    54,
    Math.min(68, Math.floor((width - 144) / visible.length)),
  );
  return (
    <View style={s.header}>
      {back && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={back.accessibilityLabel}
          onPress={back.onPress}
          style={s.back}
        >
          <Icon name="chevron-back" color={c.accentText} size={24} />
        </Pressable>
      )}
      <Text
        accessibilityRole="header"
        style={[s.title, fontScale > 1.3 && s.large]}
      >
        {title}
      </Text>
      {!readOnly && (
        <View style={{ width: size * visible.length }}>
          <SlidingSelection
            liquid
            count={visible.length}
            selected={selected}
            onPick={(i) => select(visible[i])}
            color={c.primaryTint}
          >
            {visible.map((key) => {
              const on = key === action;
              const label = t(`exerciseAction.${key}`);
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={
                    key === 'notes'
                      ? t('notes.title')
                      : key === 'weight'
                        ? t('gym.setup')
                        : t('feedback.title')
                  }
                  accessibilityState={{ expanded: on, selected: on }}
                  onPress={() => select(on ? undefined : key)}
                  style={s.tab}
                >
                  <Icon
                    name={icons[key]}
                    size={21}
                    color={on ? c.accentText : c.textPrimary}
                  />
                  <Text
                    adjustsFontSizeToFit
                    minimumFontScale={0.8}
                    numberOfLines={2}
                    style={[s.caption, on && s.selected]}
                  >
                    {label}
                  </Text>
                  {key === 'notes' && hasNote ? <View style={s.dot} /> : null}
                </Pressable>
              );
            })}
          </SlidingSelection>
        </View>
      )}
    </View>
  );
}
type Panel = {
  action?: ExerciseAction;
  exercise: LibraryExercise;
  name: string;
  phase: TechniquePhase;
  changePhase: (value: TechniquePhase) => void;
  close: () => void;
  onSaved: (value: boolean) => void;
};
export function ExerciseActions(props: Panel) {
  const s = useStyles();
  const { action, exercise, close, onSaved } = props;
  // Keep private drafts mounted across tab changes. A different variant remounts this subtree.
  const [seen, setSeen] = useState<ExerciseAction[]>([]);
  if (action && !seen.includes(action)) setSeen([...seen, action]);
  return (
    <>
      {seen.map((item) => (
        <View key={item} style={action === item ? undefined : s.hidden}>
          {item === 'notes' ? (
            <View style={s.panel}>
              <NoteEditor
                scope="exercise"
                id={exercise.id}
                inline
                close={close}
                onSaved={onSaved}
              />
            </View>
          ) : item === 'weight' ? (
            <ExerciseGym exercise={exercise} />
          ) : (
            <Report {...props} />
          )}
        </View>
      ))}
    </>
  );
}
function Report({
  exercise,
  name,
  phase: initialPhase,
  changePhase,
  close,
}: Panel) {
  const { t, locale } = useLocalization(),
    s = useStyles(),
    { model: currentModel } = useExerciseCharacter();
  // Retain the report target with its draft even if a buffered frame loads later.
  const [model] = useState(currentModel);
  const [phase, setPhase] = useState(initialPhase);
  const [kind, pick] = useState('art');
  const [section, setSection] = useState<
    'setup' | 'movement' | 'checks' | 'mistakes'
  >('setup');
  const art = kind === 'art';
  const available = !!resolveExerciseArtwork(
    exercise.imageKey,
    phase === 'START' ? 'start' : 'finish',
    model,
  );
  const rev = available
    ? (revisions as Record<string, number>)[exercise.imageKey + '/' + model]
    : undefined;
  const guide = findTechnique(exercise.id);
  const frame =
    phase === 'START' ? t('technique.start') : t('technique.finish');
  const details = art
    ? [
        t('exerciseAction.art'),
        frame,
        t(model === 'male' ? 'character.male' : 'character.female'),
        !available
          ? t('technique.imageUnavailable')
          : rev
            ? 'v' + rev
            : undefined,
      ]
    : [
        t('technique.title'),
        guide ? t(`technique.${section}`) : t('technique.unavailable'),
        locale,
        guide ? 'v' + guide.revision : undefined,
      ];
  const context =
    name + ' · ' + exercise.id + '\n' + details.filter(Boolean).join(' · ');
  return (
    <View style={s.panel}>
      <Text style={s.heading}>{t('feedback.title')}</Text>
      <SegmentedControl
        options={[
          { value: 'art', label: t('exerciseAction.art') },
          { value: 'text', label: t('technique.title') },
        ]}
        value={kind}
        onChange={pick}
      />
      {art ? (
        <SegmentedControl
          options={[
            { value: 'START', label: t('technique.start') },
            { value: 'FINISH', label: t('technique.finish') },
          ]}
          value={phase}
          onChange={(value) => {
            setPhase(value);
            changePhase(value);
          }}
        />
      ) : guide ? (
        <View style={s.sections}>
          {(['setup', 'movement', 'checks', 'mistakes'] as const).map((key) => (
            <Pressable
              accessibilityRole="button"
              key={key}
              accessibilityState={{ selected: section === key }}
              style={s.section}
              onPress={() => setSection(key)}
            >
              <Text style={[s.label, key === section && s.selected]}>
                {t(`technique.${key}`)}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <FeedbackPage
        version={manifest.expo.version}
        context={context}
        onBack={close}
      />
    </View>
  );
}
const useStyles = createThemedStyles((c) => ({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  back: {
    width: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginStart: -spacing.xs,
  },
  title: {
    ...typography.headline,
    color: c.textPrimary,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 72,
  },
  large: { flexBasis: '65%' },
  tab: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xxs,
  },
  caption: {
    ...progressTypography.chart,
    color: c.textSecondary,
    textAlign: 'center',
  },
  selected: { color: c.accentText },
  dot: {
    position: 'absolute',
    top: spacing.xxs,
    right: spacing.sm,
    width: 6,
    height: 6,
    backgroundColor: c.accentText,
    borderRadius: radius.pill,
  },
  panel: {
    backgroundColor: c.background,
    borderRadius: radius.lg,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  hidden: { display: 'none' },
  heading: { ...typography.headline, color: c.textPrimary },
  sections: { flexDirection: 'row', flexWrap: 'wrap' },
  section: {
    minHeight: 44,
    paddingHorizontal: spacing.xs,
    justifyContent: 'center',
  },
  label: { ...typography.footnote, color: c.textSecondary },
}));
