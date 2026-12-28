import { Edge, LiquidSwitch } from '@/components/LiquidFeedback';
import {
  createThemedStyles,
  themePreferences,
  rawSwatches,
  useAppColors,
  useAppTheme,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  DirectionalIcon,
} from '@/components/LayoutDirection';
import { AppSlider } from './AppSlider';
import { HomeDesignSelector, limeTempoName, rawName } from './HomeRouteHero';
import type { useHomeDesign } from './useHomeDesign';
import { formatNumber } from '@/lib/i18n/format';
import { useLocalization } from './LocalizationProvider';
import { displayAppVersion } from '@/lib/app-version';
import { GymProfilePage, type GymProfileControls } from './GymProfilePage';
import { FeedbackPage } from './FeedbackPage';
import { AccountPage } from './AccountPage';
import type { AccountSectionProps } from './AccountSection';

import type { BackupControlsProps } from './BackupControls';
import { BackupPage, type BackupPageOptions } from './BackupPage';
import { Children, useContext, useState, type ReactNode } from 'react';
import { useExerciseCharacter } from './ExerciseCharacterProvider';
import { LanguageSettings } from './LanguageSettings';
import { ExerciseCharacterSettings } from './ExerciseCharacterPicker';
import { AppScrollView } from './AppScrollView';
import { BackSwipeBoundary } from './BackSwipe';
import {
  BrandHeader,
  BrandHeaderBackdrop,
  HeaderBackdropProvided,
} from './BrandHeader';
import { DockSpace } from './DockSpace';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, StyleSheet, View } from 'react-native';
import { GlassCard } from './GlassCard';
import { AppButton } from './AppButton';
import { ExerciseLibrary } from './ExerciseLibrary';
import { WorkoutTemplates } from './WorkoutTemplates';
import { defaultTemplates } from '@/lib/workout-catalog';
import type { WorkoutTemplate, WorkoutSession } from '@/lib/workout-model';
import type { TemplateMutationResult } from '@/lib/workout-store';
import type { TemplateDraft } from '@/lib/workout-templates';
import { radius, spacing, typography } from '@/lib/theme';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';

export type ProfileSettingsProps = {
  displayName?: string;
  homeDesign?: ReturnType<typeof useHomeDesign>;
  workoutDisplay?: {
    enabled?: boolean;
    saving: boolean;
    error: boolean;
    select: (next: boolean) => Promise<void>;
  };
  dockTransparency?: number;
  notificationTransparency?: {
    value: number;
    preview: (value: number) => void;
    commit: (value: number) => void;
  };
  headerOpacity?: number;
  onHeaderOpacityChange?: (value: number) => void;
  onHeaderOpacityCommit?: (value: number) => void;
  onDockTransparencyChange?: (value: number) => void;
  onDockTransparencyCommit?: (value: number) => void;
  templates: WorkoutTemplate[];
  history?: readonly WorkoutSession[];
  gyms?: GymProfileControls;
  busy: boolean;
  version?: string;
  createTemplate: (draft: TemplateDraft) => Promise<TemplateMutationResult>;
  updateTemplate: (
    templateId: string,
    draft: TemplateDraft,
  ) => Promise<TemplateMutationResult>;
  deleteTemplate: (templateId: string) => Promise<TemplateMutationResult>;
  duplicateTemplate?: (templateId: string) => Promise<TemplateMutationResult>;
  onOpenPlans?: (onManage: () => void) => void;
  startTemplate?: (template: WorkoutTemplate) => void;
  hideBuiltIn?: (templateId: string) => Promise<boolean>;
  restoreBuiltIn?: (templateId: string) => Promise<boolean>;
  hiddenBuiltInIds?: string[];
  hiddenError?: string;
  hasActiveWorkout?: boolean;
  onPersonalize?: () => void;
  onResetLocalData?: () => void;
  account?: AccountSectionProps;
  backup?: BackupControlsProps & Partial<BackupPageOptions>;
};

export function ProfileSettings({
  displayName,
  homeDesign,
  workoutDisplay,
  dockTransparency,
  notificationTransparency,
  headerOpacity,
  onHeaderOpacityChange,
  onHeaderOpacityCommit,
  onDockTransparencyChange,
  onDockTransparencyCommit,
  templates,
  history = [],
  gyms,
  busy,
  version,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  duplicateTemplate,
  startTemplate,
  onOpenPlans,
  hideBuiltIn,
  restoreBuiltIn,
  hiddenBuiltInIds = [],
  hiddenError,
  hasActiveWorkout = false,
  onPersonalize,
  onResetLocalData,
  backup,
  account,
}: ProfileSettingsProps) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { preference, palette } = useAppTheme();
  const raw = palette === 'raw';
  const { model } = useExerciseCharacter();
  const dockSpace = useContext(DockSpace);
  const [detail, setDetail] = useState<
    'appearance' | 'character' | 'data' | 'feedback' | null
  >(null);
  const [gymsOpen, setGymsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [workoutsOpen, setWorkoutsOpen] = useState(false);
  const [workoutEditing, setWorkoutEditing] = useState(false);
  if (gymsOpen && gyms)
    return <GymProfilePage {...gyms} onClose={() => setGymsOpen(false)} />;
  if (accountOpen && account)
    return (
      <AccountPage account={account} onClose={() => setAccountOpen(false)} />
    );
  if (backupOpen && backup)
    return (
      <BackupPage
        backup={backup}
        history={history}
        onClose={() => setBackupOpen(false)}
      />
    );
  if (libraryOpen)
    return (
      <ExerciseLibrary
        visible
        presentation="page"
        related={{
          gym: gyms?.value?.profiles.find(
            ({ id }) => id === gyms.value?.selectedId,
          ),
        }}
        history={history}
        onClose={() => setLibraryOpen(false)}
      />
    );
  if (workoutsOpen)
    return (
      <AppScrollView
        branded
        dockAware
        contentContainerStyle={s.content}
        back={{
          accessibilityLabel: t('profile.back'),
          disabled: workoutEditing || busy,
          onPress: () => setWorkoutsOpen(false),
        }}
      >
        <Text
          style={[s.title, { letterSpacing: 4 }]}
          accessibilityRole="header"
        >
          {t('profile.workouts')}
        </Text>
        <Text style={s.subtitle}>{t('profile.routines')}</Text>
        <View style={s.section}>
          <WorkoutTemplates
            history={history}
            showHeading={false}
            templates={templates}
            busy={busy}
            onCreate={createTemplate}
            onUpdate={updateTemplate}
            onDelete={deleteTemplate}
            onDuplicate={duplicateTemplate}
            onStart={startTemplate}
            onHide={hideBuiltIn}
            hasActiveWorkout={hasActiveWorkout}
            onEditorChange={setWorkoutEditing}
          />
        </View>

        {hiddenBuiltInIds.length ? (
          <GlassCard style={s.card}>
            <Text style={s.sectionTitle} accessibilityRole="header">
              {t('profile.hidden')}
            </Text>
            <Text style={s.sub}>{t('profile.restoreHint')}</Text>
            {defaultTemplates
              .filter((template) => hiddenBuiltInIds.includes(template.id))
              .map((template) => (
                <View key={template.id} style={s.restoreRow}>
                  <Text style={s.restoreName}>
                    {catalogLabel(
                      locale,
                      'template',
                      template.id,
                      template.name,
                    )}
                  </Text>
                  <AppButton
                    title={t('profile.restore')}
                    accessibilityLabel={t('profile.restoreLabel', {
                      name: catalogLabel(
                        locale,
                        'template',
                        template.id,
                        template.name,
                      ),
                    })}
                    presentation="text"
                    disabled={busy || !restoreBuiltIn}
                    onPress={() => void restoreBuiltIn?.(template.id)}
                  />
                </View>
              ))}
          </GlassCard>
        ) : null}
        {hiddenError ? (
          <Text accessibilityRole="alert" style={s.error}>
            {t('error.hiddenWorkouts')}
          </Text>
        ) : null}
      </AppScrollView>
    );
  if (detail === 'feedback')
    return <FeedbackPage version={version} onBack={() => setDetail(null)} />;
  if (detail === 'character') {
    return (
      <BackSwipeBoundary
        style={s.characterPage}
        testID="profile-character-page"
      >
        <SafeAreaView edges={['top']} pointerEvents="box-none">
          <BrandHeaderBackdrop />
          <HeaderBackdropProvided.Provider value>
            <BrandHeader
              back={{
                accessibilityLabel: t('profile.back'),
                onPress: () => setDetail(null),
              }}
            />
          </HeaderBackdropProvided.Provider>
        </SafeAreaView>
        <View
          style={[
            s.characterContent,
            { paddingBottom: dockSpace + spacing.sm },
          ]}
        >
          <Text style={s.title} accessibilityRole="header">
            {t('character.title')}
          </Text>
          <ExerciseCharacterSettings />
        </View>
      </BackSwipeBoundary>
    );
  }
  if (detail) {
    const title =
      detail === 'appearance'
        ? t('profile.appearance')
        : t('profile.localData');
    return (
      <AppScrollView
        key={detail}
        branded
        dockAware
        back={{
          accessibilityLabel: t('profile.back'),
          onPress: () => setDetail(null),
        }}
        contentContainerStyle={s.content}
      >
        <Text style={s.title} accessibilityRole="header">
          {title}
        </Text>
        {detail === 'appearance' ? (
          <>
            {homeDesign ? (
              <ProfileGroup title={t('profile.homeDesign')}>
                <HomeDesignSelector
                  value={homeDesign.value}
                  disabled={homeDesign.loading || homeDesign.saving}
                  error={homeDesign.error}
                  onSelect={(next) => {
                    void homeDesign.select(next);
                  }}
                />
              </ProfileGroup>
            ) : null}
            {raw ? <RawAppearance /> : null}
            {!homeDesign || homeDesign.value === 'original' ? (
              <ThemeSetting />
            ) : null}
            {headerOpacity !== undefined ? (
              <PercentSetting
                label={t('profile.headerOpacity')}
                value={headerOpacity}
                onPreview={onHeaderOpacityChange}
                onCommit={onHeaderOpacityCommit}
              />
            ) : null}
            {dockTransparency !== undefined ? (
              <PercentSetting
                label={t('profile.dockTransparency')}
                value={dockTransparency}
                onPreview={onDockTransparencyChange}
                onCommit={onDockTransparencyCommit}
              />
            ) : null}
            {notificationTransparency ? (
              <PercentSetting
                label={t('profile.notificationTransparency')}
                value={notificationTransparency.value}
                onPreview={notificationTransparency.preview}
                onCommit={notificationTransparency.commit}
              />
            ) : null}
          </>
        ) : null}
        {detail === 'data' ? (
          <GlassCard style={s.card}>
            <Text style={s.sub}>{t('profile.removeHint')}</Text>
            {onResetLocalData ? (
              <AppButton
                title={t('profile.reset')}
                opensConfirmation
                destructive
                presentation="text"
                disabled={busy}
                onPress={onResetLocalData}
              />
            ) : null}
          </GlassCard>
        ) : null}
      </AppScrollView>
    );
  }
  return (
    <AppScrollView
      key="profile"
      branded
      dockAware
      contentContainerStyle={s.content}
    >
      <Text
        style={[
          s.title,
          raw && { ...typography.headline, textAlign: 'center' },
        ]}
        accessibilityRole="header"
      >
        {t('profile.title')}
      </Text>
      {raw ? (
        <View
          style={{
            flexDirection: 'row',
            gap: spacing.md,
            alignItems: 'center',
          }}
        >
          <View
            style={[
              s.groupCard,
              {
                width: 96,
                height: 96,
                borderRadius: 48,
                alignItems: 'center',
                justifyContent: 'center',
              },
            ]}
          >
            <Text style={s.title}>
              {Array.from(displayName?.trim() || 'C')[0]}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>
              {displayName?.trim() || t('profile.title')}
            </Text>
            <Text style={s.sub}>
              {t('home.workouts', { count: history?.length ?? 0 })}
            </Text>
          </View>
        </View>
      ) : null}
      <ProfileGroup title={t('profile.trainingSection')}>
        <AppButton
          title={t('profile.myWorkouts')}
          icon="barbell-outline"
          presentation="settings"
          onPress={() =>
            onOpenPlans
              ? onOpenPlans(() => setWorkoutsOpen(true))
              : setWorkoutsOpen(true)
          }
        />
        <AppButton
          title={t('library.title')}
          icon="book-outline"
          value={t('profile.exercises', {
            count: searchLocalizedExercises({}, locale).length,
          })}
          presentation="settings"
          onPress={() => setLibraryOpen(true)}
        />
        {gyms ? (
          <AppButton
            title={t('gym.title')}
            icon="location-outline"
            value={
              gyms.value?.profiles.find(
                ({ id }) => id === gyms.value?.selectedId,
              )?.name ?? t('gym.none')
            }
            presentation="settings"
            onPress={() => setGymsOpen(true)}
          />
        ) : null}
      </ProfileGroup>
      <ProfileGroup title={t('profile.settingsSection')}>
        {onPersonalize ? (
          <AppButton
            title={t('profile.personalize')}
            icon="person-outline"
            presentation="settings"
            onPress={onPersonalize}
          />
        ) : null}
        <LanguageSettings settingsRow />
        {workoutDisplay ? (
          <View>
            <Pressable
              accessibilityRole="switch"
              accessibilityLabel={t('profile.liveWorkout')}
              accessibilityState={{
                checked: !!workoutDisplay.enabled,
                disabled:
                  workoutDisplay.saving || workoutDisplay.enabled === undefined,
              }}
              disabled={
                workoutDisplay.saving || workoutDisplay.enabled === undefined
              }
              onPress={() =>
                void workoutDisplay.select(!workoutDisplay.enabled)
              }
              style={s.displaySetting}
            >
              <Text style={s.percentLabel}>{t('profile.liveWorkout')}</Text>
              <View
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                <LiquidSwitch
                  value={!!workoutDisplay.enabled}
                  disabled={
                    workoutDisplay.saving ||
                    workoutDisplay.enabled === undefined
                  }
                />
              </View>
            </Pressable>
            {workoutDisplay.error ? (
              <Text style={[s.error, s.displayError]} accessibilityRole="alert">
                {t('error.workoutOperation')}
              </Text>
            ) : null}
          </View>
        ) : null}
        <AppButton
          title={t('character.title')}
          icon="body-outline"
          value={
            model === 'female' ? t('character.female') : t('character.male')
          }
          presentation="settings"
          onPress={() => setDetail('character')}
        />
        <AppButton
          title={t('profile.appearance')}
          icon="sunny-outline"
          value={
            homeDesign?.value === 'raw'
              ? rawName
              : homeDesign?.value === 'bca'
                ? limeTempoName
                : t(`profile.theme.${preference}`)
          }
          presentation="settings"
          onPress={() => setDetail('appearance')}
        />
      </ProfileGroup>
      <ProfileGroup title={t('profile.dataSection')}>
        {account ? (
          <AppButton
            title={t('account.title')}
            icon="person-circle-outline"
            presentation="settings"
            onPress={() => setAccountOpen(true)}
          />
        ) : null}
        {backup ? (
          <AppButton
            title={t('backup.title')}
            icon="archive-outline"
            presentation="settings"
            onPress={() => setBackupOpen(true)}
          />
        ) : null}
        <AppButton
          title={t('profile.localData')}
          icon="save-outline"
          presentation="settings"
          onPress={() => setDetail('data')}
        />
      </ProfileGroup>
      <AppButton
        title={t('feedback.title')}
        icon="chatbubble-outline"
        presentation="settings"
        onPress={() => setDetail('feedback')}
      />
      <View style={s.about}>
        <Text style={s.aboutTitle}>CRESUM</Text>
        <Text style={s.sub}>{t('profile.about')}</Text>
        {version ? (
          <Text style={s.sub}>
            {t('profile.version', { version: displayAppVersion(version) })}
          </Text>
        ) : null}
      </View>
    </AppScrollView>
  );
}

function ThemeSetting() {
  const { t } = useLocalization();
  const { preference, select } = useAppTheme();
  const s = useStyles();
  return (
    <GlassCard style={s.card}>
      <Text style={s.sectionTitle} accessibilityRole="header">
        {t('profile.theme')}
      </Text>
      {themePreferences.map((mode) => (
        <AppButton
          key={mode}
          title={t(`profile.theme.${mode}`)}
          presentation="choice"
          selected={preference === mode}
          onPress={() => select(mode)}
        />
      ))}
      <Text style={s.sub}>{t('profile.theme.systemHint')}</Text>
    </GlassCard>
  );
}

function PercentSetting({
  label,
  value,
  onPreview,
  onCommit,
}: {
  label: string;
  value: number;
  onPreview?: (value: number) => void;
  onCommit?: (value: number) => void;
}) {
  const s = useStyles();
  const { locale } = useLocalization();
  const [gestureValue, setGestureValue] = useState<number | null>(null);
  const percent = formatNumber(locale, value / 100, { style: 'percent' });
  return (
    <GlassCard style={s.card}>
      <Edge radius={radius.xxl} active={gestureValue !== null} rest={false} />
      <View style={s.percentHeading}>
        <Text style={s.percentLabel} accessibilityRole="header">
          {label}
        </Text>
        <Text style={s.percentValue}>{percent}</Text>
      </View>
      <AppSlider
        accessibilityLabel={label}
        accessibilityRole="adjustable"
        accessibilityValue={{ min: 0, max: 100, now: value, text: percent }}
        minimumValue={0}
        maximumValue={100}
        step={1}
        value={gestureValue ?? value}
        onSlidingStart={() => setGestureValue(value)}
        onValueChange={(next) => {
          if (gestureValue === null) onCommit?.(next);
          else onPreview?.(next);
        }}
        onSlidingComplete={(next) => {
          setGestureValue(null);
          onCommit?.(next);
        }}
      />
    </GlassCard>
  );
}

function RawAppearance() {
  const { customization } = useAppTheme();
  const colors = useAppColors();
  const { t } = useLocalization();
  if (!customization) return null;
  return (
    <View style={{ gap: spacing.md }}>
      {(['buttons', 'accent'] as const).map((key) => {
        const title = t(key === 'buttons' ? 'raw.buttons' : 'raw.accent');
        return (
          <View key={key} style={{ gap: spacing.xs }}>
            <Text style={{ ...typography.headline, color: colors.textPrimary }}>
              {title}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {rawSwatches.map((color) => {
                const selected = customization.choices[key] === color;
                return (
                  <Pressable
                    key={color}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={title + ' ' + color}
                    onPress={() => customization.choose(key, color)}
                    style={{
                      width: 44,
                      height: 48,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <View
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 17,
                        backgroundColor: color,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {selected ? (
                        <DirectionalIcon
                          name="checkmark"
                          size={24}
                          color={colors.background}
                        />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
      {customization.failed ? (
        <Text accessibilityRole="alert" style={{ color: colors.dangerText }}>
          {t('home.saveError')}
        </Text>
      ) : null}
    </View>
  );
}

function ProfileGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const s = useStyles();
  const raw = useAppTheme().palette === 'raw';
  return (
    <View style={s.group}>
      <Text style={s.groupTitle} accessibilityRole="header">
        {title}
      </Text>
      <View
        style={[
          s.groupCard,
          raw && { borderRadius: 0, backgroundColor: 'transparent' },
        ]}
      >
        {Children.toArray(children).map((row, index) => (
          <View key={index}>
            {index > 0 ? <View style={s.menuSeparator} /> : null}
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  displaySetting: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  displayError: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  percentHeading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  percentLabel: { ...typography.headline, color: colors.textPrimary, flex: 1 },
  percentValue: {
    ...typography.footnote,
    color: colors.textSecondary,
  },
  group: { gap: spacing.xs },
  groupTitle: {
    ...typography.headline,
    color: colors.textSecondary,
    paddingHorizontal: spacing.xs,
  },
  groupCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  menuSeparator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
    marginHorizontal: spacing.md,
  },
  about: { gap: spacing.xxs, paddingHorizontal: spacing.xs },
  content: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    padding: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.lg,
  },
  characterPage: { flex: 1 },
  characterContent: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  title: { ...typography.largeTitle, color: colors.textPrimary },
  sub: { ...typography.footnote, color: colors.textSecondary },
  subtitle: { ...typography.subheadline, color: colors.textSecondary },
  section: { gap: spacing.sm },
  sectionTitle: {
    ...typography.title3,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  card: { gap: spacing.sm, borderRadius: radius.xxl },
  restoreRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  restoreName: { ...typography.headline, color: colors.textPrimary, flex: 1 },
  error: { ...typography.footnote, color: colors.danger },
  aboutTitle: { ...typography.headline, color: colors.textPrimary },
}));
