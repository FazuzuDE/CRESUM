import { withMemberChange } from '@/lib/template-supersets';
import { TemplateComposition } from './TemplateComposition';
import {
  moveCompositionRow,
  removeCompositionRow,
} from '@/lib/template-composition';
import { PreWorkoutPlan } from './PreWorkoutPlan';
import { ExerciseGyms, useNextGym, NextGymPicker } from './ExerciseGym';
import { TemplateFields, TemplateDetails } from './TemplateDetails';
import { SlotEditor } from './WorkoutSlots';
import { slotLabel } from '@/lib/i18n/slot-label';
import { slotBoundary, type WorkoutSlot } from '@/lib/workout-slot';
import { WorkoutCover, CoverPicker, storePhoto } from './WorkoutCover';
import { WeightInput } from './WeightInput';
import { useWeightUnits } from './WeightUnitsProvider';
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
import { parseOptionalRest, RestSecondsInput } from './RestSecondsInput';
import { isCardioExerciseId } from '@/lib/cardio-timer';
import { ExerciseEquipmentCatalog } from './ExerciseEquipmentCatalog';
import { AppScrollView } from './AppScrollView';
import {
  ExerciseGroupComposer,
  type EquipmentCompositionDraft,
} from './ExerciseGroupComposer';
import { createWorkoutSnapshotId } from '@/lib/workout-snapshot-id';
import type {
  PlannedSet,
  WorkoutTemplate,
  WorkoutSession,
} from '@/lib/workout-model';
import { applyEquipmentGroupDraft } from '@/lib/exercise-groups';
import { useContext, useRef, useState } from 'react';
import { ExerciseEquipmentRow } from './ExerciseEquipmentRow';
import { ExerciseEquipmentSheet } from './ExerciseEquipmentSheet';
import { TechniqueArtwork } from './TechniqueArtwork';
import { TechniquePhaseControl } from './TechniquePhaseControl';
import { equipmentPolicyFor } from '@/lib/exercise-equipment';
import { useEquipmentFocus } from './useEquipmentFocus';
import type { TechniquePhase } from '@/lib/exercise-technique';
import { Pressable, View } from 'react-native';

import { AppButton } from './AppButton';
import { Confirmation } from './Confirmation';
import { ExerciseLibrary } from './ExerciseLibrary';
import { GlassCard } from './GlassCard';
import { canonicalExerciseId, findExercise } from '@/lib/exercise-library';
import {
  normalizePlannedWeight,
  validPlannedSets,
} from '@/lib/planned-exercise';
import type { TemplateMutationResult } from '@/lib/workout-store';
import {
  createTemplateDraft,
  moveDraftExercise,
  removeDraftExercise,
  TemplateDraft,
  validateTemplateDraft,
  staleExerciseIds,
} from '@/lib/workout-templates';
import { radius, spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
import { catalogLabel } from '@/lib/i18n/catalog';
import { formatEntryNumber } from '@/lib/i18n/format';
import type { MessageKey } from '@/lib/i18n/messages';

type Props = {
  composeFirst?: boolean;
  history?: readonly WorkoutSession[];
  mode: 'create' | 'edit';
  template?: WorkoutTemplate;
  initialStep?: 'library' | 'composition';
  initialExerciseId?: string;
  busy: boolean;
  onSave: (draft: TemplateDraft) => Promise<TemplateMutationResult>;
  onCancel: () => void;
};
type Step = 'name' | 'library' | 'configure' | 'composition';
type Configuration = {
  exerciseId: string;
  sets: string;
  weight: string;
  rest?: string;
  editing: boolean;
  fromLibrary?: boolean;
  plannedSets?: PlannedSet[];
};

export function TemplateEditor(props: Props) {
  const controls = useContext(ExerciseGyms);
  const raw = useAppTheme().palette === 'raw';
  const [picked, pick] = useState<string | null | undefined>(
    props.template?.gymId,
  );
  if (!controls || !raw) return <EditorBody {...props} />;
  const profiles = controls.value?.profiles ?? [];
  const selectedId =
    picked === undefined
      ? controls.value?.selectedId
      : profiles.find((g) => g.id === picked)?.id;
  return (
    <ExerciseGyms.Provider
      value={{
        ...controls,
        value: { profiles, selectedId },
        change: async (change) => {
          if ('select' in change) {
            if (change.select && !profiles.some((g) => g.id === change.select))
              return false;
            pick(change.select ?? null);
            return true;
          }
          const ok = await controls.change(change);
          if (ok && 'create' in change) pick(undefined);
          return ok;
        },
      }}
    >
      <EditorBody
        {...props}
        onSave={(draft) =>
          props.onSave({
            ...draft,
            gymId:
              props.template && picked === undefined
                ? undefined
                : (selectedId ?? null),
          })
        }
      />
    </ExerciseGyms.Provider>
  );
}

function EditorBody({
  composeFirst = false,
  history,
  mode,
  template,
  busy,
  onSave,
  onCancel,
  initialStep,
  initialExerciseId,
}: Props) {
  const colors = useAppColors();
  const raw = useAppTheme().palette === 'raw';
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { unit, entry: weightText } = useWeightUnits();
  const [equipmentOpen, setEquipmentOpen] = useState(false);
  const equipmentFocus = useEquipmentFocus(equipmentOpen);
  const [phase, setPhase] = useState<TechniquePhase>('START');
  const [groupCache, setGroupCache] = useState<
    Record<string, EquipmentCompositionDraft>
  >({});
  const [groupDirty, setGroupDirty] = useState(false);
  const configurationCache = useRef<Record<string, Configuration>>({});
  const [keepComposition, keepOpen] = useState(false);
  const [detailsOpen, openDetails] = useState(false);
  const [photo, setPhoto] = useState<string>();
  const [draft, setDraft] = useState(() => createTemplateDraft(template));
  const [editingSlot, editSlot] = useState<WorkoutSlot>();
  const newSlot = () =>
    editSlot({
      id: '',
      sets: 3,
      before: draft.exerciseIds.length,
      intent: { movement: 'vertical-push' },
    });
  const entries = draft.exerciseIds.map((id) => ({
    exerciseGroup: draft.plannedExercises?.find((e) => e.exerciseId === id)
      ?.exerciseGroup,
  }));
  const slotsAt = (position: number) =>
    draft.slots
      ?.filter((item) => slotBoundary(item, entries) === position)
      .map((slot, ordinal, siblings) => {
        const name = slotLabel(slot.intent, locale, t);
        function move(offset: number) {
          const slots = [...(draft.slots ?? [])];
          const index = slots.indexOf(slot);
          const adjacent = siblings[ordinal + offset];
          if (adjacent) {
            slots[slots.indexOf(adjacent)] = slot;
            slots[index] = adjacent;
          } else {
            let before = position + offset;
            while (
              before >= 0 &&
              before <= entries.length &&
              slotBoundary({ ...slot, before }, entries) !== before
            )
              before += offset;
            if (before < 0 || before > entries.length) return;
            slots.splice(index, 1);
            const moved = { ...slot, before };
            // Crossing an exercise places this choice next to it.
            if (offset > 0) slots.unshift(moved);
            else slots.push(moved);
          }
          setDraft({ ...draft, slots });
        }
        return (
          <View
            style={[
              s.exerciseRow,
              {
                borderWidth: 1,
                borderColor: colors.primary,
                backgroundColor: colors.primaryTint,
                padding: 10,
                borderRadius: 12,
              },
            ]}
            key={slot.id}
          >
            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              onPress={() => editSlot(slot)}
              style={s.exerciseCopy}
            >
              <Text style={s.exerciseName}>{name}</Text>
              <Text style={{ color: colors.accentText }}>
                ◷ {t('slot.choose')} ·{' '}
                {t('editor.setCount', { count: slot.sets })}
              </Text>
            </Pressable>
            <View style={{ flexDirection: 'row' }}>
              <IconAction
                icon="arrow-up"
                label={t('editor.up', { name })}
                disabled={disabled || (position === 0 && ordinal === 0)}
                onPress={() => move(-1)}
              />
              <IconAction
                icon="arrow-down"
                label={t('editor.down', { name })}
                disabled={
                  disabled ||
                  (position === entries.length &&
                    ordinal === siblings.length - 1)
                }
                onPress={() => move(1)}
              />
              <IconAction
                icon="close"
                danger
                label={t('editor.remove', { name })}
                disabled={disabled}
                onPress={() =>
                  setDraft({
                    ...draft,
                    slots: draft.slots?.filter((x) => x.id !== slot.id),
                  })
                }
              />
            </View>
          </View>
        );
      });
  const selectedExercise = draft.exerciseIds.includes(initialExerciseId ?? '')
    ? initialExerciseId
    : undefined;
  const [step, setStep] = useState<Step>(
    selectedExercise
      ? 'configure'
      : (initialStep ?? (mode === 'create' ? 'name' : 'composition')),
  );
  const [configuration, setConfiguration] = useState<Configuration | undefined>(
    () => {
      if (!selectedExercise) return undefined;
      const planned = draft.plannedExercises?.find(
        (item) => item.exerciseId === selectedExercise,
      );
      return {
        exerciseId: selectedExercise,
        sets: String(planned?.sets ?? 3),
        weight: planned?.weight ?? '',
        rest:
          planned?.restSeconds === undefined
            ? undefined
            : formatEntryNumber(locale, String(planned.restSeconds)),
        editing: true,
        plannedSets: planned?.plannedSets?.map((row) => ({ ...row })),
      };
    },
  );
  const [saving, setSaving] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState<
    Extract<MessageKey, `error.editor${string}`> | ''
  >('');
  const disabled = busy || saving;
  const gym = useNextGym();
  const gymLink =
    raw && gym ? (
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        accessibilityLabel={[t('gym.single'), gym.name, gym.note]
          .filter(Boolean)
          .join(' · ')}
        onPress={() => openDetails(true)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          maxWidth: '47%',
          minHeight: 48,
          gap: spacing.xs,
        }}
      >
        <View style={{ flexShrink: 1, alignItems: 'flex-end' }}>
          <Text
            numberOfLines={1}
            style={{ color: colors.accentText, fontWeight: '700' }}
          >
            {gym.name}
          </Text>
          {gym.note ? (
            <Text style={s.secondary} numberOfLines={1}>
              {gym.note}
            </Text>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.accentText} />
      </Pressable>
    ) : null;

  const equipmentPolicy = configuration
    ? equipmentPolicyFor(configuration.exerciseId)
    : null;
  const configuredEntry = draft.plannedExercises?.find(
    (e) => e.exerciseId === configuration?.exerciseId,
  );
  const compositionKey = configuredEntry?.exerciseGroup
    ? 'group:' + configuredEntry.exerciseGroup.id
    : 'exercise:' + (configuration?.exerciseId ?? '');
  const invalidateGroupCache = (id: string) =>
    setGroupCache((cache) =>
      Object.fromEntries(
        Object.entries(cache).filter(
          ([, value]) => !value.entries.some((e) => e.exerciseId === id),
        ),
      ),
    );
  const chooseEquipment = (exerciseId: string) => {
    if (!configuration || configuration.exerciseId === exerciseId) return;
    if (
      draft.exerciseIds.includes(exerciseId) &&
      !configurationCache.current[exerciseId]?.editing
    ) {
      setError('error.editorDuplicate');
      return;
    }
    configurationCache.current[configuration.exerciseId] = { ...configuration };
    setConfiguration(
      configurationCache.current[exerciseId] ?? {
        exerciseId,
        sets: '3',
        weight: '',
        editing: false,
      },
    );
    setError('');
  };
  const changed =
    !!photo ||
    groupDirty ||
    JSON.stringify(draft) !== JSON.stringify(createTemplateDraft(template)) ||
    (configuration !== undefined &&
      (configuration.sets !== '3' ||
        configuration.weight.trim() !== '' ||
        parseOptionalRest(configuration.rest ?? '') !==
          configuredEntry?.restSeconds ||
        JSON.stringify(configuration.plannedSets) !==
          JSON.stringify(configuredEntry?.plannedSets)));

  const nextFromName = () => {
    if (!draft.name.trim()) {
      setError('error.editorName');
      return;
    }
    setError('');
    setStep(
      (raw && composeFirst) || draft.exerciseIds.length || draft.slots?.length
        ? 'composition'
        : 'library',
    );
  };
  const selectExercise = (exerciseId: string) => {
    const id = canonicalExerciseId(exerciseId) ?? exerciseId;
    if (draft.exerciseIds.includes(id)) {
      setError('error.editorDuplicate');
      return;
    }
    if (isCardioExerciseId(id)) {
      setDraft((current) =>
        current.exerciseIds.includes(id)
          ? current
          : {
              ...current,
              exerciseIds: [...current.exerciseIds, id],
            },
      );
      setError('');
      setConfiguration(undefined);
      if (composeFirst || !raw) setStep('composition');
      return;
    }
    setConfiguration((current) =>
      current?.exerciseId === id && !current.editing
        ? current
        : { exerciseId: id, sets: '3', weight: '', editing: false },
    );
    setError('');
    setStep('configure');
  };
  const editExercise = (exerciseId: string, fromLibrary = false) => {
    const planned = draft.plannedExercises?.find(
      (item) => item.exerciseId === exerciseId,
    );
    setConfiguration((current) =>
      current?.exerciseId === exerciseId &&
      current.editing &&
      !!current.fromLibrary === fromLibrary
        ? current
        : {
            exerciseId,
            sets: String(planned?.sets ?? 3),
            weight: planned?.weight ?? '',
            rest:
              planned?.restSeconds === undefined
                ? undefined
                : formatEntryNumber(locale, String(planned.restSeconds)),
            editing: true,
            fromLibrary,
            plannedSets: planned?.plannedSets?.map((row) => ({ ...row })),
          },
    );
    setError('');
    setStep('configure');
  };
  const applyConfiguration = () => {
    if (!configuration) return;
    const sets = Number(configuration.sets.trim());
    if (!/^\d+$/.test(configuration.sets.trim()) || !validPlannedSets(sets)) {
      setError('error.editorSets');
      return;
    }
    const weight = configuration.weight.trim();
    const normalizedWeight = weight
      ? normalizePlannedWeight(weight)
      : undefined;
    if (weight && normalizedWeight === null) {
      setError('error.editorWeight');
      return;
    }
    const restSeconds = parseOptionalRest(configuration.rest ?? '');
    if (restSeconds === null) return;
    const plannedSets = configuration.plannedSets
      ? Array.from({ length: sets }, (_, index) => {
          const row = configuration.plannedSets![index] ?? {
            id: createWorkoutSnapshotId(),
          };
          return {
            ...row,
            ...(row.weight === undefined
              ? {}
              : { weight: normalizePlannedWeight(row.weight) ?? row.weight }),
          };
        })
      : undefined;
    setDraft((current) => ({
      ...current,
      exerciseIds: configuration.editing
        ? current.exerciseIds
        : [...current.exerciseIds, configuration.exerciseId],
      plannedExercises: [
        ...(current.plannedExercises ?? []).filter(
          (item) => item.exerciseId !== configuration.exerciseId,
        ),
        {
          ...current.plannedExercises?.find(
            (item) => item.exerciseId === configuration.exerciseId,
          ),
          exerciseId: configuration.exerciseId,
          sets,
          ...(plannedSets ? { plannedSets } : {}),
          target: current.plannedExercises?.find(
            (item) => item.exerciseId === configuration.exerciseId,
          )?.target,
          weight: normalizedWeight ?? undefined,
          restSeconds,
        },
      ],
    }));
    setConfiguration(undefined);
    setError('');
    setStep(
      raw &&
        !composeFirst &&
        (!configuration.editing || configuration.fromLibrary)
        ? 'library'
        : 'composition',
    );
  };
  const goBack = () => {
    setError('');
    if (step === 'configure')
      setStep(
        configuration?.editing && !configuration.fromLibrary
          ? 'composition'
          : 'library',
      );
    else if (step === 'library')
      setStep(
        (raw && composeFirst) || draft.exerciseIds.length || draft.slots?.length
          ? 'composition'
          : 'name',
      );
    else if (step === 'composition') {
      keepOpen(false);
      setStep('name');
    }
  };
  const save = async () => {
    const validation = validateTemplateDraft(draft);
    if (!validation.ok) {
      setError(
        !draft.exerciseIds.length
          ? 'error.editorEmpty'
          : staleExerciseIds(draft).length
            ? 'error.editorUnavailable'
            : 'error.editorReview',
      );
      return;
    }
    setSaving(true);
    setError('');
    let pending: ReturnType<typeof storePhoto> | undefined;
    try {
      if (photo) pending = storePhoto(photo);
      const result = await onSave(
        pending
          ? { ...validation.draft, coverId: pending.name }
          : validation.draft,
      );
      if (result.ok) pending = undefined;
      if (!result.ok)
        setError(
          result.code === 'template_missing'
            ? 'error.editorMissing'
            : 'error.editorSave',
        );
    } catch {
      setError('error.editorSave');
    } finally {
      setSaving(false);
      if (pending) {
        try {
          pending.delete();
        } catch {
          /* Do not hide the original save error. */
        }
      }
    }
  };

  const configuringFromLibrary =
    step === 'configure' &&
    (!configuration?.editing || !!configuration.fromLibrary);
  const embeddedLibrary =
    raw && keepComposition && (step === 'library' || configuringFromLibrary);
  const item = configuration && findExercise(configuration.exerciseId);
  const strengthPlan =
    raw &&
    step === 'configure' &&
    configuration &&
    item &&
    !isCardioExerciseId(item.id) &&
    (item.measurement ?? 'repetitions') === 'repetitions' &&
    (!equipmentPolicy?.supportsSetGroups ||
      draft.supersets?.some((g) => g.exerciseIds.includes(item.id))) &&
    !configuredEntry?.exerciseGroup ? (
      <PreWorkoutPlan
        key={item.id}
        busy={disabled}
        close={goBack}
        template={{
          initial: configuredEntry ?? { exerciseId: item.id, sets: 3 },
          editing: configuration.editing,
          existing: draft.exerciseIds.filter(
            (id) => id !== configuration.exerciseId,
          ),
          apply: (plan) => {
            if (disabled) return;
            const old = configuration.exerciseId;
            setDraft((current) => ({
              ...withMemberChange(current, old, plan.exerciseId),
              exerciseIds: configuration.editing
                ? current.exerciseIds.map((id) =>
                    id === old ? plan.exerciseId : id,
                  )
                : [...current.exerciseIds, plan.exerciseId],
              plannedExercises: [
                ...(current.plannedExercises ?? []).filter(
                  (p) => p.exerciseId !== old,
                ),
                plan,
              ],
            }));
            setConfiguration(undefined);
            setError('');
            setStep(
              (configuration.editing && !configuration.fromLibrary) ||
                composeFirst
                ? 'composition'
                : 'library',
            );
          },
        }}
      />
    ) : null;
  const details = {
    coverStyle: draft.coverStyle,
    name: draft.name,
    coverId: draft.coverId,
    photo,
  };
  const detailsPage = detailsOpen ? (
    <TemplateDetails
      initial={details}
      disabled={disabled}
      onCancel={() => openDetails(false)}
      onApply={(next) => {
        setDraft((current) => ({
          ...current,
          name: next.name,
          coverId: next.coverId,
          coverStyle: next.coverStyle,
        }));
        setPhoto(next.photo);
        setError('');
        openDetails(false);
      }}
    />
  ) : null;
  const editorContent = (
    <>
      <Confirmation
        visible={confirmCancel}
        title={t('editor.discardTitle')}
        message={t('editor.discardMessage')}
        destructive
        confirmLabel={t('editor.discard')}
        cancelLabel={t('editor.keep')}
        onConfirm={onCancel}
        onCancel={() => setConfirmCancel(false)}
      />
      <GlassCard style={s.card}>
        <Text style={s.title} accessibilityRole="header">
          {mode === 'create' ? t('editor.create') : t('editor.edit')}
        </Text>
        {step === 'name' ? (
          <>
            {raw ? (
              <TemplateFields
                value={details}
                disabled={disabled}
                submit={nextFromName}
                change={(next) => {
                  setDraft((current) => ({
                    ...current,
                    name: next.name,
                    coverId: next.coverId,
                    coverStyle: next.coverStyle,
                  }));
                  setPhoto(next.photo);
                  setError('');
                }}
              />
            ) : (
              <>
                <Text style={s.heading}>{t('editor.name')}</Text>
                <TextInput
                  accessibilityLabel={t('editor.name')}
                  value={draft.name}
                  onChangeText={(name) => {
                    setDraft((current) => ({ ...current, name }));
                    setError('');
                  }}
                  editable={!disabled}
                  placeholder={t('editor.name')}
                  placeholderTextColor={colors.textSecondary}
                  returnKeyType="next"
                  onSubmitEditing={nextFromName}
                  style={s.input}
                />

                <CoverPicker
                  disabled={disabled}
                  value={draft.coverId}
                  preview={photo}
                  onChange={(coverId, uri) => {
                    setPhoto(uri);
                    setDraft((current) => ({ ...current, coverId }));
                  }}
                />
              </>
            )}
            {error ? (
              <Text accessibilityRole="alert" style={s.error}>
                {t(error)}
              </Text>
            ) : null}
            <AppButton
              title={t('editor.next')}
              disabled={disabled}
              onPress={nextFromName}
            />
            <AppButton
              secondary
              title={t('slot.choose')}
              disabled={disabled}
              onPress={() => {
                if (!draft.name.trim()) {
                  setError('error.editorName');
                  return;
                }
                setError('');
                newSlot();
              }}
            />
          </>
        ) : null}
        {step === 'configure' &&
        configuration &&
        (equipmentPolicy?.supportsSetGroups ||
          configuredEntry?.exerciseGroup) ? (
          <ExerciseGroupComposer
            editPlanRest
            key={configuration.exerciseId}
            initialExerciseId={configuration.exerciseId}
            initialDraft={
              groupCache[compositionKey]
                ? {
                    ...groupCache[compositionKey],
                    selectedId: configuration.exerciseId,
                  }
                : undefined
            }
            initialEntries={
              configuration.editing
                ? (() => {
                    const original = draft.plannedExercises?.find(
                      (e) => e.exerciseId === configuration.exerciseId,
                    );
                    return original?.exerciseGroup
                      ? draft.plannedExercises!.filter(
                          (e) =>
                            e.exerciseGroup?.id === original.exerciseGroup!.id,
                        )
                      : [
                          original ?? {
                            exerciseId: configuration.exerciseId,
                            sets: 3,
                          },
                        ];
                  })()
                : []
            }
            existingOutsideIds={draft.exerciseIds.filter((id) => {
              if (!configuration.editing) return true;
              const original = draft.plannedExercises?.find(
                (e) => e.exerciseId === configuration.exerciseId,
              );
              return original?.exerciseGroup
                ? draft.plannedExercises?.find((e) => e.exerciseId === id)
                    ?.exerciseGroup?.id !== original.exerciseGroup.id
                : id !== configuration.exerciseId;
            })}
            busy={disabled}
            onDirty={() => setGroupDirty(true)}
            onDraftChange={(value) => {
              setGroupCache((cache) => ({
                ...cache,
                [compositionKey]: value,
              }));
            }}
            onCancel={goBack}
            onApply={(entries) => {
              try {
                setDraft(
                  applyEquipmentGroupDraft(
                    draft,
                    configuration.exerciseId,
                    entries,
                    configuration.editing,
                  ),
                );
                setGroupCache((cache) => {
                  const next = { ...cache };
                  delete next[compositionKey];
                  for (const [key, value] of Object.entries(next)) {
                    if (
                      value.group.id === entries[0]?.exerciseGroup?.id ||
                      value.entries.some((e) =>
                        entries.some((n) => n.exerciseId === e.exerciseId),
                      )
                    )
                      delete next[key];
                  }
                  return next;
                });
                setConfiguration(undefined);
                setError('');
                setStep(
                  raw &&
                    !composeFirst &&
                    (!configuration.editing || configuration.fromLibrary)
                    ? 'library'
                    : 'composition',
                );
                return true;
              } catch {
                setError('error.editorDuplicate');
                return false;
              }
            }}
          />
        ) : step === 'configure' && configuration ? (
          <>
            <Text style={s.heading}>
              {catalogLabel(
                locale,
                'exercise',
                configuration.exerciseId,
                findExercise(configuration.exerciseId)?.name ??
                  t('editor.unavailable'),
              )}
            </Text>
            <TechniqueArtwork
              imageKey={configuration.exerciseId}
              phase={phase}
            />
            <TechniquePhaseControl phase={phase} onChange={setPhase} />
            <ExerciseEquipmentRow
              exerciseId={configuration.exerciseId}
              focusRef={equipmentFocus}
              onPress={disabled ? undefined : () => setEquipmentOpen(true)}
            />
            <Text style={s.label}>{t('editor.sets')}</Text>
            <TextInput
              accessibilityLabel={t('editor.sets')}
              value={configuration.sets}
              onChangeText={(sets) => {
                setConfiguration({ ...configuration, sets });
                setError('');
              }}
              editable={!disabled}
              keyboardType="number-pad"
              style={s.input}
            />
            <Text style={s.label}>{t('editor.weight')}</Text>
            <WeightInput
              key={configuration.exerciseId}
              accessibilityLabel={t(
                unit === 'kg' ? 'editor.weightLabel' : 'editor.weight',
              )}
              value={configuration.weight}
              onChangeText={(weight) => {
                setConfiguration({ ...configuration, weight });
                setError('');
              }}
              editable={!disabled}
              keyboardType="decimal-pad"
              placeholder={t('editor.unset')}
              placeholderTextColor={colors.textSecondary}
              style={s.input}
            />
            {!isCardioExerciseId(configuration.exerciseId) ? (
              <RestSecondsInput
                label={t('editor.restSeconds')}
                value={configuration.rest ?? ''}
                disabled={disabled}
                onChange={(rest) =>
                  setConfiguration({ ...configuration, rest })
                }
              />
            ) : null}
            {configuration.plannedSets?.map((row, index) => (
              <View key={row.id} style={{ gap: spacing.xs }}>
                <WeightInput
                  accessibilityLabel={t('equipment.rowWeight', {
                    index: index + 1,
                  })}
                  value={row.weight ?? ''}
                  editable={!disabled}
                  keyboardType="decimal-pad"
                  style={s.input}
                  onChangeText={(weight) =>
                    setConfiguration({
                      ...configuration,
                      plannedSets: configuration.plannedSets!.map((r) => {
                        if (r.id !== row.id) return r;
                        const next = { ...r };
                        if (weight.trim()) next.weight = weight;
                        else delete next.weight;
                        return next;
                      }),
                    })
                  }
                />
                <TextInput
                  accessibilityLabel={t('equipment.rowReps', {
                    index: index + 1,
                  })}
                  value={row.reps ?? ''}
                  editable={!disabled}
                  keyboardType="number-pad"
                  style={s.input}
                  onChangeText={(reps) =>
                    setConfiguration({
                      ...configuration,
                      plannedSets: configuration.plannedSets!.map((r) => {
                        if (r.id !== row.id) return r;
                        const next = { ...r };
                        if (reps.trim()) next.reps = reps;
                        else delete next.reps;
                        return next;
                      }),
                    })
                  }
                />
              </View>
            ))}
            <Text style={s.secondary}>{t('editor.help')}</Text>
            {error ? (
              <Text accessibilityRole="alert" style={s.error}>
                {t(error)}
              </Text>
            ) : null}
            <AppButton
              title={
                configuration.editing
                  ? t('editor.updateExercise')
                  : t('editor.addExercise')
              }
              disabled={
                disabled || parseOptionalRest(configuration.rest ?? '') === null
              }
              onPress={applyConfiguration}
            />
          </>
        ) : null}
        {step === 'composition' && !raw ? (
          <>
            <Text style={s.heading}>{draft.name.trim()}</Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: spacing.xs,
              }}
            >
              <Text style={[s.secondary, { flexShrink: 1 }]}>
                {t('editor.exercises', {
                  count:
                    new Set(
                      draft.exerciseIds.map(
                        (id) =>
                          draft.plannedExercises?.find(
                            (e) => e.exerciseId === id,
                          )?.exerciseGroup?.id ?? id,
                      ),
                    ).size + (draft.slots?.length ?? 0),
                })}
              </Text>
              {gymLink}
            </View>
            {draft.exerciseIds.flatMap((id, index) => {
              const exercise = findExercise(id);
              const label = exercise
                ? catalogLabel(locale, 'exercise', id, exercise.name)
                : t('editor.unavailableNamed', { id });
              const planned = draft.plannedExercises?.find(
                (item) => item.exerciseId === id,
              );
              return [
                ...(slotsAt(index) ?? []),
                <View key={`${id}-${index}`} style={s.exerciseRow}>
                  <View style={s.exerciseCopy}>
                    {planned?.exerciseGroup &&
                    draft.plannedExercises?.find(
                      (e) => e.exerciseId === draft.exerciseIds[index - 1],
                    )?.exerciseGroup?.id !== planned.exerciseGroup.id ? (
                      <Text accessibilityRole="header" style={s.heading}>
                        {planned.exerciseGroup.name}
                      </Text>
                    ) : null}
                    {planned?.exerciseGroup ? (
                      <ExerciseEquipmentRow exerciseId={id} />
                    ) : (
                      <ExerciseEquipmentCatalog exerciseId={id} />
                    )}
                    <Text style={s.exerciseName}>
                      {exercise ? label : t('editor.unavailable')}
                    </Text>
                    {planned?.plannedSets ? (
                      <View>
                        {planned.plannedSets.map((row, i) => (
                          <Text key={row.id} style={s.secondary}>
                            {t('history.set', {
                              index: i + 1,
                              weight: row.weight
                                ? weightText(row.weight)
                                : t('editor.unset'),
                              reps: row.reps
                                ? formatEntryNumber(locale, row.reps)
                                : t('editor.unset'),
                            })}
                          </Text>
                        ))}
                      </View>
                    ) : exercise ? (
                      <Text style={s.secondary}>
                        {t('editor.planned', {
                          sets: t('editor.setCount', {
                            count: planned?.sets ?? 3,
                          }),
                          weight: planned?.weight
                            ? t('editor.weightValue', {
                                weight: weightText(planned.weight),
                              })
                            : t('editor.weightUnset'),
                        })}
                      </Text>
                    ) : (
                      <Text style={s.error}>{id}</Text>
                    )}
                  </View>
                  <View style={s.actions}>
                    {exercise ? (
                      <IconAction
                        label={t('editor.editNamed', { name: label })}
                        icon="create-outline"
                        disabled={disabled}
                        onPress={() => editExercise(id)}
                      />
                    ) : null}
                    <IconAction
                      label={t('editor.up', { name: label })}
                      icon="arrow-up"
                      disabled={disabled || index === 0}
                      onPress={() =>
                        setDraft((current) =>
                          moveDraftExercise(current, index, -1),
                        )
                      }
                    />
                    <IconAction
                      label={t('editor.down', { name: label })}
                      icon="arrow-down"
                      disabled={
                        disabled || index === draft.exerciseIds.length - 1
                      }
                      onPress={() =>
                        setDraft((current) =>
                          moveDraftExercise(current, index, 1),
                        )
                      }
                    />
                    <IconAction
                      label={t('editor.remove', {
                        name: exercise
                          ? label
                          : label.toLocaleLowerCase(locale),
                      })}
                      icon="close"
                      danger
                      disabled={disabled}
                      onPress={() => {
                        invalidateGroupCache(id);
                        setDraft((current) =>
                          removeDraftExercise(current, index),
                        );
                        setError('');
                      }}
                    />
                  </View>
                </View>,
              ];
            })}
            {slotsAt(entries.length)}
            <AppButton
              title={t('slot.choose')}
              secondary
              disabled={disabled}
              onPress={newSlot}
            />
            {error ? (
              <Text accessibilityRole="alert" style={s.error}>
                {t(error)}
              </Text>
            ) : null}
            <AppButton
              title={t('editor.addExercise')}
              secondary
              disabled={disabled}
              onPress={() => {
                setError('');
                setStep('library');
              }}
            />
            <AppButton
              title={saving ? t('editor.saving') : t('editor.save')}
              disabled={disabled}
              onPress={() => {
                void save();
              }}
            />
          </>
        ) : null}
        {step === 'configure' || step === 'composition' ? (
          <AppButton
            key={step}
            title={t('editor.back')}
            swipeBack
            secondary
            disabled={disabled}
            onPress={goBack}
          />
        ) : null}
        {step !== 'library' ? (
          <AppButton
            title={t('editor.cancel')}
            swipeBack={step === 'name'}
            secondary
            disabled={disabled}
            onPress={() => (changed ? setConfirmCancel(true) : onCancel())}
          />
        ) : null}
      </GlassCard>
      {equipmentOpen && equipmentPolicy && configuration ? (
        <ExerciseEquipmentSheet
          policy={equipmentPolicy}
          selectedVariantId={configuration.exerciseId}
          onSelect={chooseEquipment}
          onClose={() => setEquipmentOpen(false)}
        />
      ) : null}
    </>
  );
  const overlays = (
    <>
      <ExerciseLibrary
        allowCardio
        presentation={embeddedLibrary ? 'embedded' : 'sheet'}
        onEdit={raw ? (exercise) => editExercise(exercise.id, true) : undefined}
        templateHeader={
          raw && (step === 'library' || configuringFromLibrary) ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.xs,
              }}
            >
              <Pressable
                testID="template-edit-details"
                accessibilityRole="button"
                accessibilityLabel={t('editor.edit')}
                disabled={disabled}
                onPress={() => openDetails(true)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.xs,
                  minHeight: 52,
                  flex: 1,
                }}
              >
                <WorkoutCover
                  coverId={draft.coverId}
                  preview={photo}
                  style={{ width: 36, height: 36, borderRadius: radius.sm }}
                />
                <Text numberOfLines={1} style={[s.heading, { flexShrink: 1 }]}>
                  {draft.name}
                </Text>
                <Ionicons
                  name="pencil-outline"
                  size={18}
                  color={colors.accentText}
                />
              </Pressable>
              {gymLink}
            </View>
          ) : undefined
        }
        history={raw ? history : undefined}
        visible={step === 'library' || configuringFromLibrary}
        onClose={goBack}
        onAdd={(exercise) => selectExercise(exercise.id)}
        selectedIds={draft.exerciseIds}
        onCloseOverlay={goBack}
        overlay={
          configuringFromLibrary
            ? (strengthPlan ?? (
                <AppScrollView keyboardShouldPersistTaps="handled">
                  {editorContent}
                </AppScrollView>
              ))
            : step === 'library'
              ? detailsPage
              : undefined
        }
      />
      {step === 'composition' ? detailsPage : null}

      {editingSlot ? (
        <SlotEditor
          slot={editingSlot}
          close={() => editSlot(undefined)}
          save={(slot) => {
            setDraft((current) => ({
              ...current,
              slots: editingSlot.id
                ? current.slots?.map((x) => (x.id === slot.id ? slot : x))
                : [...(current.slots ?? []), slot],
            }));
            editSlot(undefined);
            setError('');
            setStep('composition');
          }}
        />
      ) : null}
    </>
  );
  if (
    raw &&
    (step === 'composition' ||
      (keepComposition &&
        (step === 'library' || configuringFromLibrary || strengthPlan)))
  ) {
    return (
      <TemplateComposition
        Editor={PreWorkoutPlan}
        setComposition={setDraft}
        history={history}
        libraryBack={embeddedLibrary ? goBack : undefined}
        draft={draft}
        photo={photo}
        gym={
          gymLink ??
          (detailsOpen ? null : <NextGymPicker disabled={disabled} />)
        }
        saving={saving}
        disabled={
          disabled || step !== 'composition' || detailsOpen || !!editingSlot
        }
        error={error ? t(error) : undefined}
        back={goBack}
        details={() => openDetails(true)}
        newSlot={newSlot}
        add={() => {
          setError('');
          keepOpen(true);
          setStep('library');
        }}
        edit={(row) => {
          if (row.slot) editSlot(row.slot);
          else {
            keepOpen(true);
            editExercise(row.exerciseIds[0]);
          }
        }}
        move={(request) => {
          setDraft((current) => moveCompositionRow(current, request));
          setError('');
        }}
        remove={(row) => {
          row.exerciseIds.forEach(invalidateGroupCache);
          setDraft((current) => removeCompositionRow(current, row.id));
          setError('');
        }}
        save={() => void save()}
      >
        {overlays}
        {configuringFromLibrary ? null : strengthPlan}
      </TemplateComposition>
    );
  }
  return (
    <>
      {overlays}
      {configuringFromLibrary ? null : (strengthPlan ?? editorContent)}
    </>
  );
}

function IconAction({
  label,
  icon,
  danger = false,
  disabled,
  onPress,
}: {
  label: string;
  icon: 'create-outline' | 'arrow-up' | 'arrow-down' | 'close';
  danger?: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const colors = useAppColors();
  const s = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.iconAction, (pressed || disabled) && s.dimmed]}
    >
      <Ionicons
        name={icon}
        size={18}
        color={danger ? colors.danger : colors.textSecondary}
      />
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) => ({
  card: { gap: spacing.md },
  title: { ...typography.title3, color: colors.textPrimary },
  heading: {
    ...typography.headline,
    color: colors.textPrimary,
    flexWrap: 'wrap',
  },
  label: { ...typography.subheadline, color: colors.textPrimary },
  secondary: { ...typography.footnote, color: colors.textSecondary },
  error: { ...typography.footnote, color: colors.danger },
  input: {
    ...typography.body,
    minHeight: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    color: colors.textPrimary,
    paddingHorizontal: spacing.md,
  },
  exerciseRow: {
    minHeight: 60,
    alignItems: 'stretch',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.separator,
  },
  exerciseCopy: { flex: 1, minWidth: 0 },
  exerciseName: {
    ...typography.subheadline,
    color: colors.textPrimary,
    flexWrap: 'wrap',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.xxs,
  },
  iconAction: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimmed: { opacity: 0.5 },
}));
