import { distanceUnits } from '@/lib/i18n/measurements';
import {
  useRef,
  useState,
  type ComponentRef,
  type ComponentProps,
} from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  View,
} from 'react-native';
import { calendarTime } from '@/lib/picker-date';
import { localDate } from '@/lib/training-programs/schedule';
import { normalizeBirthDate } from '@/lib/personal-profile';
import { parseBodyWeight } from '@/lib/body-weight';
import {
  formatDate,
  formatEntryNumber,
  normalizeDecimalInput,
} from '@/lib/i18n/format';
import type {
  OnboardingAnswers,
  TrainingExperience,
  TrainingGoal,
} from '@/lib/onboarding';
import {
  displayWeight,
  resolveWeightUnit,
  storedWeight,
  type WeightPreference,
} from '@/lib/weight-units';
import { radius, spacing, typography } from '@/lib/theme';
import { AppButton } from './AppButton';
import { AppDatePicker } from './AppDatePicker';
import { AppScrollView } from './AppScrollView';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import {
  DirectionalIcon,
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { SegmentedControl } from './SegmentedControl';

const goals = {
  universal: 'program.universal',
  build_muscle: 'onboarding.muscle',
  get_stronger: 'onboarding.strength',
  lose_weight: 'onboarding.loseWeight',
  general_fitness: 'onboarding.fitness',
} as const;
const experience = {
  beginner: 'onboarding.beginner',
  some: 'onboarding.some',
  experienced: 'onboarding.experienced',
} as const;

function EditableRow({
  label,
  unit,
  ...input
}: ComponentProps<typeof TextInput> & { label: string; unit?: string }) {
  const s = useStyles();
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <Pressable
      accessible={false}
      focusable={false}
      disabled={input.editable === false}
      onPress={() => ref.current?.focus()}
      style={s.row}
    >
      <Text style={s.label}>{label}</Text>
      <TextInput
        {...input}
        ref={ref}
        accessibilityLabel={input.accessibilityLabel ?? label}
        style={s.input}
      />
      {unit ? <Text style={s.unit}>{unit}</Text> : null}
    </Pressable>
  );
}

export function Personalization({
  answers,
  region,
  busy,
  onClose,
  onSave,
}: {
  answers: OnboardingAnswers;
  region?: string | null;
  busy: boolean;
  onClose: () => void;
  onSave: (answers: OnboardingAnswers) => Promise<void>;
}) {
  const { t, locale } = useLocalization();
  const s = useStyles();
  const colors = useAppColors();
  const [draft, setDraft] = useState(answers);
  const [expanded, setExpanded] = useState<
    'dateOfBirth' | 'goal' | 'experience'
  >();
  const [weightText, setWeightText] = useState<string>();
  const [problem, setProblem] = useState<
    'name' | 'height' | 'weight' | 'save'
  >();
  const saving = useRef(false);
  const preference = draft.weightPreference ?? 'region';
  const [editingRegion] = useState(region);
  const unit = resolveWeightUnit(preference, editingRegion);
  const unitLabel = unit === 'kg' ? t('progress.kg') : 'lb';
  const birth = normalizeBirthDate(draft.dateOfBirth ?? '');
  const [today] = useState(() => new Date());
  const date = birth
    ? new Date(birth + 'T00:00:00').getTime()
    : calendarTime(today.getFullYear() - 18, today.getMonth(), today.getDate());
  const setField = <K extends keyof OnboardingAnswers>(
    key: K,
    value: OnboardingAnswers[K],
  ) => {
    setProblem(undefined);
    setDraft((current) => ({ ...current, [key]: value }));
  };
  const toggle = (field: typeof expanded) => {
    Keyboard.dismiss();
    setExpanded(expanded === field ? undefined : field);
  };
  const row = (
    key: NonNullable<typeof expanded>,
    label: string,
    value: string,
  ) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityValue={{ text: value }}
      accessibilityState={{ expanded: expanded === key }}
      aria-expanded={expanded === key}
      disabled={busy}
      onPress={() => toggle(key)}
      style={s.row}
    >
      <Text style={s.label}>{label}</Text>
      <Text style={s.value}>{value}</Text>
      <DirectionalIcon
        name={expanded === key ? 'chevron-up' : 'chevron-down'}
        size={16}
        color={colors.textSecondary}
      />
    </Pressable>
  );
  const save = async () => {
    if (busy || saving.current) return;
    const displayName = draft.displayName?.trim();
    if (answers.displayName && !displayName) return setProblem('name');
    const height = draft.heightCm?.trim();
    const heightCm = height ? normalizeDecimalInput(height) : undefined;
    if (
      height &&
      (!heightCm || Number(heightCm) <= 0 || Number(heightCm) > 300)
    )
      return setProblem('height');
    const bodyWeightKg =
      weightText === undefined
        ? draft.bodyWeightKg
        : weightText.trim()
          ? storedWeight(weightText, unit)
          : undefined;
    if (bodyWeightKg) {
      try {
        parseBodyWeight(bodyWeightKg);
      } catch {
        setProblem('weight');
        return;
      }
    }
    saving.current = true;
    Keyboard.dismiss();
    setProblem(undefined);
    try {
      await onSave({
        ...draft,
        displayName,
        dateOfBirth: birth,
        heightCm: heightCm ?? undefined,
        bodyWeightKg,
      });
    } catch {
      setProblem('save');
    } finally {
      saving.current = false;
    }
  };

  return (
    <KeyboardAvoidingView
      style={s.fill}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AppScrollView
        dockAware
        branded
        back={{
          accessibilityLabel: t('profile.back'),
          label: t('nav.profile'),
          onPress: onClose,
          disabled: busy,
        }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.content}
      >
        <Text accessibilityRole="header" style={s.title}>
          {t('profile.personalize')}
        </Text>
        <View style={s.group}>
          <Text accessibilityRole="header" style={s.heading}>
            {t('profile.personalDetails')}
          </Text>
          <EditableRow
            label={t('onboarding.name')}
            autoCapitalize="words"
            autoComplete="given-name"
            editable={!busy}
            maxLength={80}
            value={draft.displayName ?? ''}
            onFocus={() => setExpanded(undefined)}
            onChangeText={(value) => setField('displayName', value)}
          />
          {row(
            'dateOfBirth',
            t('onboarding.birth'),
            birth ? formatDate(locale, date) : t('onboarding.select'),
          )}
          {expanded === 'dateOfBirth' ? (
            <View style={s.date}>
              <AppDatePicker
                inline
                value={date}
                minimum={calendarTime(today.getFullYear() - 120, 0, 1)}
                maximum={today.getTime()}
                onChange={(value) =>
                  setField('dateOfBirth', localDate(new Date(value)))
                }
              />
              <AppButton
                title={t('common.done')}
                secondary
                disabled={busy}
                onPress={() => {
                  if (!birth)
                    setField('dateOfBirth', localDate(new Date(date)));
                  setExpanded(undefined);
                }}
              />
            </View>
          ) : null}
          <EditableRow
            label={t('onboarding.heightLabel')}
            accessibilityLabel={t('onboarding.height')}
            unit={t('onboarding.cm')}
            keyboardType="decimal-pad"
            editable={!busy}
            maxLength={12}
            value={draft.heightCm ?? ''}
            onFocus={() => setExpanded(undefined)}
            onChangeText={(value) => setField('heightCm', value)}
          />
          <EditableRow
            label={t('body.title')}
            unit={unitLabel}
            keyboardType="decimal-pad"
            editable={!busy}
            maxLength={16}
            value={
              weightText ??
              formatEntryNumber(
                locale,
                displayWeight(draft.bodyWeightKg ?? '', unit),
              )
            }
            onFocus={() => setExpanded(undefined)}
            onChangeText={(value) => {
              setProblem(undefined);
              setWeightText(value);
            }}
          />
        </View>
        <View style={s.group}>
          <Text accessibilityRole="header" style={s.heading}>
            {t('profile.trainingSection')}
          </Text>
          {row(
            'goal',
            t('profile.trainingGoal'),
            draft.goal ? t(goals[draft.goal]) : t('onboarding.select'),
          )}
          {expanded === 'goal'
            ? (Object.keys(goals) as TrainingGoal[]).map((value) => (
                <AppButton
                  key={value}
                  title={t(goals[value])}
                  selected={draft.goal === value}
                  secondary
                  disabled={busy}
                  onPress={() => {
                    setField('goal', value);
                    setExpanded(undefined);
                  }}
                />
              ))
            : null}
          {row(
            'experience',
            t('onboarding.experience'),
            draft.experience
              ? t(experience[draft.experience])
              : t('onboarding.select'),
          )}
          {expanded === 'experience'
            ? (Object.keys(experience) as TrainingExperience[]).map((value) => (
                <AppButton
                  key={value}
                  title={t(experience[value])}
                  selected={draft.experience === value}
                  secondary
                  disabled={busy}
                  onPress={() => {
                    setField('experience', value);
                    setExpanded(undefined);
                  }}
                />
              ))
            : null}
        </View>
        <View style={s.group}>
          <Text accessibilityRole="header" style={s.heading}>
            {t('profile.weightUnits')}
          </Text>
          <SegmentedControl<WeightPreference>
            options={[
              { value: 'region', label: t('profile.byRegion') },
              { value: 'kg', label: t('progress.kg') },
              { value: 'lb', label: t('profile.pounds') },
            ]}
            value={preference}
            disabled={busy}
            onChange={(value) => {
              if (value === preference || saving.current) return;
              if (
                weightText !== undefined &&
                weightText.trim() &&
                !normalizeDecimalInput(weightText)
              ) {
                setProblem('weight');
                return;
              }
              setDraft((current) => ({
                ...current,
                weightPreference: value,
                bodyWeightKg:
                  weightText === undefined
                    ? current.bodyWeightKg
                    : storedWeight(weightText, unit),
              }));
              setWeightText(undefined);
              setProblem(undefined);
            }}
          />
          <Text style={s.unit}>
            {preference === 'region' ? t('profile.byRegion') + ' · ' : ''}
            {unitLabel} · {distanceUnits(locale, unit)}
          </Text>
        </View>
        {problem ? (
          <Text accessibilityRole="alert" style={s.error}>
            {t(
              (
                {
                  name: 'error.nameRequired',
                  height: 'error.height',
                  weight: 'error.bodyWeight',
                  save: 'error.onboardingSave',
                } as const
              )[problem],
            )}
          </Text>
        ) : null}
        <AppButton
          title={busy ? t('workout.saving') : t('profile.savePersonalization')}
          disabled={busy}
          onPress={() => void save()}
        />
      </AppScrollView>
    </KeyboardAvoidingView>
  );
}

const useStyles = createThemedStyles((colors) => ({
  fill: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.lg },
  title: { ...typography.title1, color: colors.textPrimary },
  heading: {
    ...typography.headline,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  group: { gap: spacing.xs },
  row: {
    minHeight: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  label: { ...typography.body, color: colors.textPrimary, flex: 1 },
  value: {
    ...typography.footnote,
    color: colors.textSecondary,
    flexShrink: 1,
    textAlign: 'right',
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    minWidth: 60,
    maxWidth: '55%',
    textAlign: 'right',
    paddingVertical: spacing.xs,
  },
  unit: { ...typography.footnote, color: colors.textSecondary },
  date: { gap: spacing.xs },
  error: { ...typography.footnote, color: colors.danger },
}));
