import { getCatalogVariant } from './exercise-catalog-adapter';
import { canonicalExerciseId, findExercise } from './exercise-library';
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

// Illustrated equipment is a catalog default, not an exercise requirement.
const illustratedStations = new Map<string, string>([
  ['cable-chest-fly', 'bridged-high-cable-crossover'],
  ['cable-rope-face-pull', 'single-adjustable-cable-tower'],
  ['seated-cable-row', 'lat-pulldown-low-row-station'],
  ['seated-cable-row-close-neutral-v-handle', 'lat-pulldown-low-row-station'],
  ['seated-plate-loaded-pullover', 'plate-loaded-pullover-machine'],
  ['lat-pulldown', 'lat-pulldown-low-row-station'],
  ['lat-pulldown-wide-pronated-bar', 'lat-pulldown-low-row-station'],
  ['lat-pulldown-close-neutral-v-handle', 'lat-pulldown-low-row-station'],
  ['lat-pulldown-reverse-grip', 'lat-pulldown-low-row-station'],
  [
    'lat-pulldown-close-neutral-ergonomic-handle',
    'lat-pulldown-low-row-station',
  ],
  ['cable-lateral-raise', 'compact-dual-adjustable-cable-station'],
  ['overhead-cable-triceps-extension', 'single-adjustable-cable-tower'],
  ['machine-hip-adduction', 'seated-hip-adduction-machine'],
  ['captains-chair-knee-raise', 'captains-chair-station'],
  ['plate-loaded-shrug-machine', 'plate-loaded-shrug-apparatus'],
  ['standing-cable-anti-rotation-press', 'single-adjustable-cable-tower'],
  ['standing-cable-wood-chop-high-to-low', 'single-adjustable-cable-tower'],
  ['cable-rope-pull-through', 'single-adjustable-cable-tower'],
  ['machine-hack-squat', 'hack-squat-sled'],
  ['plate-loaded-v-squat', 'plate-loaded-v-squat-machine'],
  ['pendulum-squat-machine', 'pendulum-squat-apparatus'],
  ['lever-belt-squat', 'lever-belt-squat-machine'],
  ['assisted-pull-up', 'assisted-pull-up-station'],
  [
    'plate-loaded-incline-chest-press',
    'plate-loaded-incline-chest-press-machine',
  ],
  [
    'plate-loaded-decline-chest-press',
    'plate-loaded-decline-chest-press-machine',
  ],
  ['leg-press', 'inclined-leg-press-machine'],
  ['leg-press-calf-raise', 'inclined-leg-press-machine'],
  ['seated-leg-curl', 'seated-leg-curl-machine'],
  ['single-leg-seated-leg-curl', 'seated-leg-curl-machine'],
  ['leg-extension', 'leg-extension-machine'],
  ['lying-leg-curl', 'lying-leg-curl-machine'],
  ['upright-stationary-bike', 'upright-exercise-bike'],
  ['machine-chest-press', 'plate-loaded-seated-chest-press-machine'],
  ['machine-shoulder-press', 'selectorized-shoulder-press-machine'],
  [
    'single-arm-plate-loaded-shoulder-press',
    'plate-loaded-shoulder-press-machine',
  ],
  ['machine-high-row', 'plate-loaded-high-row-machine'],
]);

// Searchable compatibility does not change default equipment or saved selections.
const compatibleStations = new Map<string, readonly string[]>([
  ['assisted-dip-machine', ['assisted-dip-station']],
  ['standing-calf-raise', ['selectorized-standing-calf-machine']],
  ['roller-reverse-hyperextension', ['roller-reverse-hyper-machine']],
  ['sissy-squat-machine', ['sissy-squat-station']],
  [
    'plate-loaded-kneeling-leg-curl',
    ['plate-loaded-kneeling-leg-curl-machine'],
  ],
  ['kneeling-glute-kickback-machine', ['kneeling-glute-kickback-station']],
  ['donkey-calf-raise-machine', ['plate-loaded-donkey-calf-machine']],
  ['seated-calf-raise', ['plate-loaded-seated-calf-machine']],
  ['back-extension', ['roman-chair']],
  ['single-arm-landmine-press', ['floor-landmine-attachment']],
]);

export function compatibleExerciseEquipment(
  exerciseId: string,
  equipmentId: string,
): boolean {
  const canonical = canonicalExerciseId(exerciseId);
  return (
    !!canonical &&
    (compatibleStations.get(canonical)?.includes(equipmentId) ?? false)
  );
}

// Presentation only: a device can represent the same hardware class without
// changing required/saved equipment or how exercises are classified and found.
const equipmentPreviewFallback = new Map<string, string>([
  ['assisted-dip-machine', 'assisted-dip-station'],
  ['standing-calf-raise', 'selectorized-standing-calf-machine'],
  ['roller-reverse-hyperextension', 'roller-reverse-hyper-machine'],
  ['pull-up', 'pull-up-bar'],
  ['hanging-straight-leg-raise', 'pull-up-bar'],
  ['hanging-knee-raise', 'pull-up-bar'],
  ['cable-biceps-curl', 'single-adjustable-cable-tower'],
  ['cable-triceps-pushdown', 'open-high-pulley-tower'],
  ['cable-crunch', 'open-high-pulley-tower'],
]);

export function verifiedEquipmentPreview(
  exerciseId: string,
): string | undefined {
  const canonical = canonicalExerciseId(exerciseId);
  return canonical ? equipmentPreviewFallback.get(canonical) : undefined;
}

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

export function illustratedExerciseEquipment(exerciseId: string): string[] {
  const defaults = defaultExerciseEquipment(exerciseId);
  const exercise = findExercise(exerciseId);
  const station = exercise && illustratedStations.get(exercise.id);
  if (!station || defaults.includes(station)) return defaults;
  return [...defaults.slice(0, 1), station, ...defaults.slice(1)];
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

export const equipmentGroups = [
  'cardioGroup',
  'strengthGroup',
  'freeWeights',
  'supports',
  'accessories',
] as const;
export type EquipmentGroup = (typeof equipmentGroups)[number];
export type EquipmentItem = (typeof exerciseEquipmentCatalog)[number];
export function equipmentGroup(item: EquipmentItem): EquipmentGroup {
  if ('messageKey' in item) return 'accessories';
  switch (item.id) {
    case 'ski-erg-machine':
    case 'upright-exercise-bike':
    case 'recumbent-bike-machine':
    case 'elliptical-cross-trainer':
    case 'treadmill-machine':
    case 'rowing-machine':
    case 'stair-climber':
      return 'cardioGroup';
    case 'barbell':
    case 'ez-bar':
    case 'dumbbell':
    case 'kettlebell':
      return 'freeWeights';
    case 'step-platform':
    case 'bench':
    case 'preacher-curl-bench':
    case 'pull-up-bar':
    case 'parallel-dip-bars':
    case 'captains-chair-station':
    case 'glute-ham-developer':
    case 'roman-chair':
      return 'supports';
    case 'ab-wheel':
    case 'floor-landmine-attachment':
    case 'resistance-band':
      return 'accessories';
    default:
      return 'strengthGroup';
  }
}

export const exerciseEquipmentKey = (exerciseId: string) =>
  `cresum:exercise-equipment:${canonicalExerciseId(exerciseId) ?? exerciseId}`;
