import { copyGroups, validTemplateGroups } from './template-supersets';
import { validSlots, copySlots } from './workout-slot';
import { coverFields } from './workout-cover';
import { defaultTemplates } from './workout-catalog';
import {
  moveGroupedItems,
  validateExerciseGroupMembers,
} from './exercise-groups';
import { canonicalExerciseId, findExercise } from './exercise-library';
import type { PlannedExercise, WorkoutTemplate } from './workout-model';
import {
  normalizePlannedWeight,
  validPlannedSets,
  validPlannedTarget,
  validPlannedExerciseShape,
  dropsMatchExercise,
} from './planned-exercise';

export type TemplateDraft = Pick<
  WorkoutTemplate,
  | 'name'
  | 'exerciseIds'
  | 'plannedExercises'
  | 'coverId'
  | 'supersets'
  | 'slots'
  | 'gymId'
  | 'coverStyle'
>;

export type TemplateValidation =
  { ok: true; draft: TemplateDraft } | { ok: false; error: string };

export type CreatedTemplate = {
  template: WorkoutTemplate;
  templates: WorkoutTemplate[];
};

export type TemplateIdFactory = () => string;

const builtInIds = new Set(defaultTemplates.map((template) => template.id));

const defaultTemplateIdFactory: TemplateIdFactory = () =>
  `template-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const normalizeExerciseId = (id: string): string =>
  canonicalExerciseId(id) ?? id;

export const isBuiltInTemplate = (id: string): boolean => builtInIds.has(id);

export function templatePreferences(value?: {
  gymId?: unknown;
  coverStyle?: unknown;
}): Pick<WorkoutTemplate, 'gymId' | 'coverStyle'> {
  const { gymId, coverStyle } = value ?? {};
  return {
    ...(gymId === null ||
    (typeof gymId === 'string' && gymId.trim() && gymId.length <= 160)
      ? { gymId }
      : {}),
    ...(coverStyle === 'compact' ||
    coverStyle === 'poster' ||
    coverStyle === 'photo'
      ? { coverStyle }
      : {}),
  };
}

export const createTemplateDraft = (
  template?: WorkoutTemplate,
): TemplateDraft => ({
  ...coverFields(template?.coverId),
  ...templatePreferences(template),
  ...copySlots(template?.slots),
  ...copyGroups(template?.supersets),
  name: template?.name ?? '',
  exerciseIds: (template?.exerciseIds ?? []).map(normalizeExerciseId),
  ...(template?.plannedExercises === undefined
    ? {}
    : {
        plannedExercises: template.plannedExercises.map((item) => ({
          ...JSON.parse(JSON.stringify(item)),
          exerciseId: normalizeExerciseId(item.exerciseId),
        })),
      }),
});

export const staleExerciseIds = (draft: TemplateDraft): string[] =>
  draft.exerciseIds.filter((id) => !findExercise(id));

export const validateTemplateDraft = (
  draft: TemplateDraft,
): TemplateValidation => {
  const name = draft.name.trim();
  if (!name) return { ok: false, error: 'Enter a template name.' };
  if (
    (!draft.exerciseIds.length && !draft.slots?.length) ||
    !validSlots(draft.slots)
  )
    return { ok: false, error: 'Choose at least one exercise.' };

  const exerciseIds = draft.exerciseIds.map(normalizeExerciseId);
  if (new Set(exerciseIds).size !== exerciseIds.length)
    return {
      ok: false,
      error: 'Remove duplicate exercises before saving.',
    };
  if (exerciseIds.some((id) => !findExercise(id)))
    return {
      ok: false,
      error: 'Remove or replace unavailable exercises before saving.',
    };

  let plannedExercises: PlannedExercise[] | undefined;
  if (draft.plannedExercises !== undefined) {
    plannedExercises = [];
    const seen = new Set<string>();
    for (const item of draft.plannedExercises) {
      if (
        !validPlannedExerciseShape({ ...item, weight: undefined }) ||
        !dropsMatchExercise(
          item,
          findExercise(normalizeExerciseId(item.exerciseId)),
        ) ||
        !validPlannedSets(item.sets) ||
        (item.target !== undefined && !validPlannedTarget(item.target))
      )
        return {
          ok: false,
          error: 'Enter 1–20 planned sets for each exercise.',
        };
      const exerciseId = normalizeExerciseId(item.exerciseId);
      if (seen.has(exerciseId))
        return { ok: false, error: 'Remove duplicate planned exercises.' };
      seen.add(exerciseId);
      if (!exerciseIds.includes(exerciseId))
        return {
          ok: false,
          error: 'Planned exercise must belong to this workout.',
        };
      const weight = item.weight?.trim();
      const normalizedWeight = weight
        ? normalizePlannedWeight(weight)
        : undefined;
      if (weight && normalizedWeight === null)
        return { ok: false, error: 'Enter a valid non-negative weight.' };
      plannedExercises.push({
        exerciseId,
        sets: item.sets,
        ...(item.warmupRestSeconds === undefined
          ? {}
          : { warmupRestSeconds: item.warmupRestSeconds }),
        ...(item.restSeconds === undefined
          ? {}
          : { restSeconds: item.restSeconds }),
        ...(item.exerciseGroup
          ? { exerciseGroup: JSON.parse(JSON.stringify(item.exerciseGroup)) }
          : {}),
        ...(item.plannedSets
          ? { plannedSets: JSON.parse(JSON.stringify(item.plannedSets)) }
          : {}),
        ...(item.target
          ? { target: JSON.parse(JSON.stringify(item.target)) }
          : {}),
        ...(normalizedWeight ? { weight: normalizedWeight } : {}),
      });
    }
    const ordered = exerciseIds.map(
      (id) =>
        plannedExercises!.find((p) => p.exerciseId === id) ?? {
          exerciseId: id,
          sets: 3,
        },
    );
    if (!validateExerciseGroupMembers(ordered))
      return { ok: false, error: 'Invalid exercise group layout.' };
  }

  if (
    draft.supersets !== undefined &&
    !validTemplateGroups(draft.supersets, exerciseIds, plannedExercises)
  )
    return { ok: false, error: 'Invalid superset.' };
  return {
    ok: true,
    draft: {
      ...copyGroups(draft.supersets),
      ...coverFields(draft.coverId),
      ...templatePreferences(draft),
      ...copySlots(draft.slots),
      name,
      exerciseIds,
      ...(plannedExercises === undefined ? {} : { plannedExercises }),
    },
  };
};

export const toggleDraftExercise = (
  draft: TemplateDraft,
  exerciseId: string,
): TemplateDraft => {
  const canonicalId = normalizeExerciseId(exerciseId);
  const selected = draft.exerciseIds.some(
    (id) => normalizeExerciseId(id) === canonicalId,
  );
  return {
    ...draft,
    exerciseIds: selected
      ? draft.exerciseIds.filter(
          (id) => normalizeExerciseId(id) !== canonicalId,
        )
      : [...draft.exerciseIds, canonicalId],
    ...(selected && draft.plannedExercises
      ? {
          plannedExercises: draft.plannedExercises.filter(
            (item) => normalizeExerciseId(item.exerciseId) !== canonicalId,
          ),
        }
      : {}),
  };
};

export const moveDraftExercise = (
  draft: TemplateDraft,
  index: number,
  offset: -1 | 1,
): TemplateDraft => {
  const target = index + offset;
  if (index < 0 || index >= draft.exerciseIds.length) return draft;
  if (target < 0 || target >= draft.exerciseIds.length) return draft;
  const items = draft.exerciseIds.map((exerciseId) => ({
    exerciseId,
    exerciseGroup: draft.plannedExercises?.find(
      (e) => e.exerciseId === exerciseId,
    )?.exerciseGroup,
  }));
  const currentGroup = items[index].exerciseGroup?.id;
  let neighbor = target;
  while (currentGroup && items[neighbor]?.exerciseGroup?.id === currentGroup)
    neighbor += offset;
  if (!items[neighbor]) return draft;
  const exerciseIds = moveGroupedItems(items, index, neighbor).map(
    (e) => e.exerciseId,
  );
  return { ...draft, exerciseIds };
};

export const removeDraftExercise = (
  draft: TemplateDraft,
  index: number,
): TemplateDraft => {
  if (index < 0 || index >= draft.exerciseIds.length) return draft;
  return {
    ...draft,
    ...(draft.slots
      ? {
          slots: draft.slots.map((slot) =>
            slot.before !== undefined && slot.before > index
              ? { ...slot, before: slot.before - 1 }
              : slot,
          ),
        }
      : {}),
    exerciseIds: draft.exerciseIds.filter(
      (_exerciseId, exerciseIndex) => exerciseIndex !== index,
    ),
    ...(draft.plannedExercises
      ? {
          plannedExercises: draft.plannedExercises.filter(
            (item) =>
              normalizeExerciseId(item.exerciseId) !==
              normalizeExerciseId(draft.exerciseIds[index]),
          ),
        }
      : {}),
  };
};

const validDraft = (draft: TemplateDraft): TemplateDraft => {
  const validation = validateTemplateDraft(draft);
  if (!validation.ok) throw new Error(validation.error);
  return validation.draft;
};

const uniqueTemplateId = (
  templates: readonly WorkoutTemplate[],
  idFactory: TemplateIdFactory,
): string => {
  const existingIds = new Set([
    ...builtInIds,
    ...templates.map((template) => template.id),
  ]);
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const id = idFactory().trim();
    if (id && !existingIds.has(id)) return id;
  }
  throw new Error('Could not create a unique template ID.');
};

export const createTemplate = (
  templates: readonly WorkoutTemplate[],
  draft: TemplateDraft,
  idFactory: TemplateIdFactory = defaultTemplateIdFactory,
): CreatedTemplate => {
  const normalized = validDraft(draft);
  const template = {
    id: uniqueTemplateId(templates, idFactory),
    ...normalized,
  };
  return { template, templates: [...templates, template] };
};

export const updateTemplate = (
  templates: readonly WorkoutTemplate[],
  templateId: string,
  draft: TemplateDraft,
): WorkoutTemplate[] => {
  if (isBuiltInTemplate(templateId))
    throw new Error('Built-in templates cannot be changed.');
  const matchingTemplates = templates.filter(
    (template) => template.id === templateId,
  );
  if (!matchingTemplates.length) throw new Error('Template not found.');
  if (matchingTemplates.length > 1)
    throw new Error('Duplicate template IDs cannot be changed safely.');
  const normalized = validDraft(draft);
  return templates.map((template) =>
    template.id === templateId
      ? {
          ...template,
          ...(template.supersets ? { supersets: undefined } : {}),
          ...(template.slots ? { slots: undefined } : {}),
          // Omitting the field preserves the binding. Explicit undefined restores inheritance.
          ...('gymId' in draft && draft.gymId === undefined
            ? { gymId: undefined }
            : {}),
          coverId: normalized.coverId,
          ...normalized,
        }
      : template,
  );
};

export const deleteTemplate = (
  templates: readonly WorkoutTemplate[],
  templateId: string,
): WorkoutTemplate[] => {
  if (isBuiltInTemplate(templateId))
    throw new Error('Built-in templates cannot be deleted.');
  const matchingTemplates = templates.filter(
    (template) => template.id === templateId,
  );
  if (!matchingTemplates.length) throw new Error('Template not found.');
  if (matchingTemplates.length > 1)
    throw new Error('Duplicate template IDs cannot be deleted safely.');
  return templates.filter((template) => template.id !== templateId);
};

export const duplicateTemplate = (
  templates: readonly WorkoutTemplate[],
  templateId: string,
  idFactory: TemplateIdFactory = defaultTemplateIdFactory,
): CreatedTemplate => {
  const matches = templates.filter((template) => template.id === templateId);
  if (matches.length !== 1)
    throw new Error('Template cannot be duplicated safely.');
  const original = matches[0];
  const template: WorkoutTemplate = {
    ...original,
    ...copySlots(original.slots),
    ...copyGroups(original.supersets),
    id: uniqueTemplateId(templates, idFactory),
    name: `${original.name} Copy`,
    exerciseIds: [...original.exerciseIds],
    ...(original.plannedExercises
      ? {
          plannedExercises: original.plannedExercises.map((item) => ({
            ...JSON.parse(JSON.stringify(item)),
          })),
        }
      : {}),
  };
  return { template, templates: [...templates, template] };
};
