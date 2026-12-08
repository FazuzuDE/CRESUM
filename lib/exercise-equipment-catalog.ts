import { getCatalogVariant } from './exercise-catalog-adapter';
import { findExercise } from './exercise-library';
import { equipmentTaxonomy } from './exercise-taxonomy';

type Attachment = {
  id: string;
  messageKey: `equipment.${
    | 'shortStraightBar'
    | 'wideBar'
    | 'vHandle'
    | 'compact'
    | 'rope'
    | 'singleHandle'
    | 'ankleStrap'}`;
  artworkVariant?: string;
};
const attachments: readonly Attachment[] = [
  { id: 'short-straight-bar', messageKey: 'equipment.shortStraightBar' },
  {
    id: 'wide-bar',
    messageKey: 'equipment.wideBar',
    artworkVariant: 'lat-pulldown-wide-pronated-bar',
  },
  {
    id: 'v-handle',
    messageKey: 'equipment.vHandle',
    artworkVariant: 'lat-pulldown-close-neutral-v-handle',
  },
  {
    id: 'ergonomic-handle',
    messageKey: 'equipment.compact',
    artworkVariant: 'lat-pulldown-close-neutral-ergonomic-handle',
  },
  { id: 'rope', messageKey: 'equipment.rope' },
  { id: 'single-handle', messageKey: 'equipment.singleHandle' },
  { id: 'ankle-strap', messageKey: 'equipment.ankleStrap' },
];

export const exerciseEquipmentCatalog = [...equipmentTaxonomy, ...attachments];

const illustratedAttachments: ReadonlyMap<string, string> = new Map([
  ['standing-dual-cable-reverse-fly', 'single-handle'],
  ['standing-cable-wood-chop-high-to-low', 'single-handle'],
  ['cable-rope-pull-through', 'rope'],
  ['cable-straight-arm-pulldown', 'short-straight-bar'],
  ['cable-biceps-curl', 'short-straight-bar'],
  ['lat-pulldown-reverse-grip', 'wide-bar'],
  ['cable-triceps-pushdown', 'rope'],
  ['cable-rope-face-pull', 'rope'],
  ['overhead-cable-triceps-extension', 'rope'],
  ['cable-lateral-raise', 'single-handle'],
  ['cable-chest-fly', 'single-handle'],
  ['standing-cable-anti-rotation-press', 'single-handle'],
  ['cable-crunch', 'rope'],
  ['standing-cable-hip-abduction', 'ankle-strap'],
  ['standing-cable-hip-adduction', 'ankle-strap'],
  ['cable-glute-kickback', 'ankle-strap'],
]);

export function defaultExerciseEquipment(exerciseId: string): string[] {
  const exercise = findExercise(exerciseId);
  if (!exercise) return [];
  if (exercise.id === 'chest-supported-t-bar-row')
    return ['chest-supported-t-bar-row-machine'];
  if (exercise.id === 'selectorized-preacher-curl')
    return ['selectorized-preacher-machine'];
  if (exercise.id === 'standing-ski-erg') return ['ski-erg-machine'];
  if (exercise.id === 'recumbent-bike') return ['recumbent-bike-machine'];
  if (exercise.id === 'seated-triceps-press')
    return ['seated-triceps-press-machine'];
  if (exercise.id === 'machine-seated-back-extension')
    return ['seated-back-extension-machine'];
  if (exercise.id === 'rotary-torso') return ['rotary-torso-machine'];
  if (exercise.id === 'seated-abdominal-crunch')
    return ['abdominal-crunch-machine'];
  if (exercise.id === 'glute-ham-raise') return ['glute-ham-developer'];
  // The generic tag remains searchable; the illustrated machine is the default.
  const equipment =
    exercise.equipment.includes('hip-thrust-machine') ||
    exercise.equipment.includes('elliptical-cross-trainer') ||
    exercise.equipment.includes('treadmill-machine') ||
    exercise.equipment.includes('rowing-machine') ||
    exercise.equipment.includes('vertical-leg-press-machine') ||
    exercise.equipment.includes('standing-leg-curl-machine') ||
    exercise.equipment.includes('stair-climber') ||
    exercise.equipment.includes('lateral-raise-machine')
      ? exercise.equipment.filter((id) => id !== 'machine')
      : exercise.equipment.includes('preacher-curl-bench')
        ? exercise.equipment.filter((id) => id !== 'bench')
        : exercise.equipment;
  const attachment =
    getCatalogVariant(exercise.id)?.attachmentType?.id ??
    illustratedAttachments.get(exercise.id);
  return attachment ? [...equipment, attachment] : [...equipment];
}

export function parseExerciseEquipment(value: string | null): string[] | null {
  if (value === null) return null;
  try {
    const ids: unknown = JSON.parse(value);
    if (!Array.isArray(ids)) return null;
    return [
      ...new Set(
        exerciseEquipmentCatalog
          .filter((item) => ids.includes(item.id))
          .map((item) => item.id),
      ),
    ];
  } catch {
    return null;
  }
}
