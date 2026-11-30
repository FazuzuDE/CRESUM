import { equipmentTaxonomy, type EquipmentId } from './exercise-taxonomy';

export type GymProfile = {
  id: string;
  name: string;
  equipment: EquipmentId[];
  settings: Record<string, string>;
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
    textWithin(value.id, 160) &&
    textWithin(value.name, gymNameLimit) &&
    Array.isArray(value.equipment) &&
    value.equipment.every(
      (id) => typeof id === 'string' && equipmentIds.has(id),
    ) &&
    new Set(value.equipment).size === value.equipment.length &&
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
