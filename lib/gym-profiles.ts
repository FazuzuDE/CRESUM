import { validGymAvatar } from './gym-avatars';
import { validChain, maxLevel } from './plate-ranges';
import { plateWeights, type PlateSetup } from './plate-calculator';
import type { WeightStep } from './plate-chain';
import type { WeightUnit } from './weight-units';
import { equipmentTaxonomy, type EquipmentId } from './exercise-taxonomy';

export type GymProfile = {
  avatar?: string;
  stations?: string[];
  id: string;
  name: string;
  note?: string;
  group?: string;
  equipment: EquipmentId[];
  settings: Record<string, string>;
  weights?: Record<string, Partial<Record<WeightUnit, GymWeight>>>;
};

export type GymProfiles = {
  profiles: GymProfile[];
  selectedId?: string;
};

export const gymEquipment = equipmentTaxonomy.filter(
  ({ id }) => id !== 'bodyweight',
);
export const gymNameLimit = 80;
export const gymSettingLimit = 500;

const equipmentIds = new Set<string>(gymEquipment.map(({ id }) => id));
const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const textWithin = (value: unknown, limit: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= limit;

export function isGymProfile(value: unknown): value is GymProfile {
  return (
    record(value) &&
    validGymAvatar(value.avatar) &&
    (value.stations === undefined ||
      (Array.isArray(value.stations) &&
        value.stations.every((id) => textWithin(id, 160)) &&
        new Set(value.stations).size === value.stations.length)) &&
    textWithin(value.id, 160) &&
    textWithin(value.name, gymNameLimit) &&
    (value.note === undefined || textWithin(value.note, gymSettingLimit)) &&
    (value.group === undefined || textWithin(value.group, gymNameLimit)) &&
    Array.isArray(value.equipment) &&
    value.equipment.every(
      (id) => typeof id === 'string' && equipmentIds.has(id),
    ) &&
    new Set(value.equipment).size === value.equipment.length &&
    (value.weights === undefined ||
      (record(value.weights) &&
        Object.entries(value.weights).every(
          ([key, units]) =>
            textWithin(key, 160) &&
            record(units) &&
            Object.entries(units).every(
              ([unit, setting]) =>
                (unit === 'kg' || unit === 'lb') &&
                validGymWeight(setting, unit),
            ),
        ))) &&
    record(value.settings) &&
    Object.entries(value.settings).every(
      ([id, note]) => textWithin(id, 160) && textWithin(note, gymSettingLimit),
    )
  );
}

export function isGymProfiles(value: unknown): value is GymProfiles {
  if (!record(value) || !Array.isArray(value.profiles)) return false;
  const { profiles, selectedId } = value;
  if (!profiles.every(isGymProfile)) return false;
  const ids = new Set(profiles.map(({ id }) => id));
  return (
    ids.size === profiles.length &&
    (selectedId === undefined ||
      (typeof selectedId === 'string' && ids.has(selectedId)))
  );
}

export function gymSetting(
  gym: GymProfile | undefined,
  exerciseId: string,
): string | undefined {
  return gym && Object.hasOwn(gym.settings, exerciseId)
    ? gym.settings[exerciseId]
    : undefined;
}

export type GymWeight = WeightStep | PlateSetup;
export type GymWeightEdit = {
  exerciseId: string;
  unit: WeightUnit;
  value: GymWeight;
};
export type GymChange =
  | { select: string | undefined }
  | {
      save: Omit<GymProfile, 'id' | 'weights'>;
      id?: string;
      weightEdits?: GymWeightEdit[];
    }
  | { remove: string }
  | { create: string; note?: string }
  | { rename: string; name: string; note?: string }
  | { move: string; to: number }
  | { weight: GymWeightEdit & { id: string } };

function validGymWeight(value: unknown, unit: WeightUnit) {
  if (typeof value === 'number')
    return (
      Number.isFinite(value) &&
      value >= 0.01 &&
      value <= maxLevel / 100 &&
      Math.round(value * 100) / 100 === value
    );
  if (Array.isArray(value)) return validChain(value);
  return (
    record(value) &&
    typeof value.bar === 'string' &&
    /^\d{1,3}(?:\.\d{1,2})?$/.test(value.bar) &&
    Number(value.bar) > 0 &&
    Array.isArray(value.pairs) &&
    value.pairs.length === plateWeights[unit].length &&
    value.pairs.every((v) => typeof v === 'string' && /^\d{0,2}$/.test(v))
  );
}

export function gymWeight(
  gym: GymProfile | undefined,
  id: string,
  unit: WeightUnit,
) {
  return gym?.weights && Object.hasOwn(gym.weights, id)
    ? gym.weights[id][unit]
    : undefined;
}
export function gymStep(
  gym: GymProfile | undefined,
  id: string,
  unit: WeightUnit,
): WeightStep | undefined {
  const w = gymWeight(gym, id, unit);
  return w !== undefined && typeof w === 'object' && 'bar' in w ? undefined : w;
}
export function gymPlates(
  gym: GymProfile | undefined,
  id: string,
  unit: WeightUnit,
) {
  const w = gymWeight(gym, id, unit);
  return w !== undefined && typeof w === 'object' && 'bar' in w ? w : undefined;
}

export function gymNameTaken(
  profiles: GymProfile[],
  name: string,
  exceptId?: string,
  note = '',
) {
  const key = (s: string) =>
    s.trim().replace(/\s+/g, ' ').normalize('NFC').toLowerCase();
  return profiles.some(
    (g) =>
      g.id !== exceptId &&
      key(g.name) === key(name) &&
      key(g.note ?? '') === key(note),
  );
}

// Merge into the latest verified profile, never a captured workout or a stale form.
export function editGyms(
  current: GymProfiles,
  change: GymChange,
  newId: () => string,
): GymProfiles | undefined {
  let { profiles, selectedId } = current;
  if ('select' in change) selectedId = change.select;
  else if ('remove' in change) {
    profiles = profiles.filter((g) => g.id !== change.remove);
    if (selectedId === change.remove) selectedId = undefined;
  } else if ('move' in change) {
    const index = profiles.findIndex((g) => g.id === change.move);
    if (
      index < 0 ||
      !Number.isInteger(change.to) ||
      change.to < 0 ||
      change.to >= profiles.length
    )
      return;
    profiles = [...profiles];
    profiles.splice(change.to, 0, ...profiles.splice(index, 1));
  } else if ('weight' in change) {
    const { id, exerciseId, unit, value } = change.weight;
    if (!profiles.some((g) => g.id === id) || !validGymWeight(value, unit))
      return;
    profiles = profiles.map((g) =>
      g.id !== id
        ? g
        : {
            ...g,
            weights: {
              ...g.weights,
              [exerciseId]: { ...g.weights?.[exerciseId], [unit]: value },
            },
          },
    );
  } else if ('rename' in change) {
    const name = change.name.trim();
    const old = profiles.find((g) => g.id === change.rename);
    const note = 'note' in change ? change.note?.trim() : old?.note;
    if (!name || !old || gymNameTaken(profiles, name, change.rename, note))
      return;
    profiles = profiles.map((g) => {
      if (g.id !== change.rename) return g;
      const next = { ...g, name };
      if (note) next.note = note;
      else delete next.note;
      return next;
    });
  } else if ('create' in change) {
    const name = change.create.trim();
    const note = change.note?.trim();
    if (!name || gymNameTaken(profiles, name, undefined, note)) return;
    selectedId = newId();
    profiles = [
      ...profiles,
      {
        id: selectedId,
        name,
        ...(note ? { note } : {}),
        equipment: [],
        settings: {},
      },
    ];
  } else {
    const id = change.id ?? newId();
    if (change.id && !profiles.some((g) => g.id === id)) return;
    const name = change.save.name.trim();
    const previous = profiles.find((g) => g.id === id);
    const note =
      'note' in change.save
        ? change.save.note?.trim() || undefined
        : previous?.note;
    const key = (value: string) => value.trim().normalize('NFC').toLowerCase();
    if (
      !name ||
      ((previous?.name !== name || previous?.note !== note) &&
        gymNameTaken(profiles, name, id, note))
    )
      return;
    const requested = change.save.group?.trim();
    const group = requested
      ? (profiles.find((g) => g.group && key(g.group) === key(requested))
          ?.group ?? requested)
      : undefined;
    // Only explicit card edits can change weights. Never replay a form snapshot.
    const edits = change.weightEdits ?? [];
    const weights = { ...profiles.find((g) => g.id === id)?.weights };
    for (const { exerciseId, unit, value } of edits) {
      if (!textWithin(exerciseId, 160) || !validGymWeight(value, unit)) return;
      weights[exerciseId] = { ...weights[exerciseId], [unit]: value };
    }
    const gym = {
      id,
      name,
      ...(note ? { note } : {}),
      ...('group' in change.save ? { group } : {}),
      ...(edits.length ? { weights } : {}),
      ...('avatar' in change.save ? { avatar: change.save.avatar } : {}),
      ...(change.save.stations ? { stations: change.save.stations } : {}),
      equipment: change.save.equipment,
      settings: change.save.settings,
    };
    profiles = change.id
      ? profiles.map((g) => {
          if (g.id !== id) return g;
          const next = { ...g, ...gym };
          if (!note) delete next.note;
          if (!next.group) delete next.group;
          return next;
        })
      : [...profiles, gym];
  }
  const gyms = { profiles, selectedId };
  return isGymProfiles(gyms) ? gyms : undefined;
}
