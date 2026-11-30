import type { AnatomicalMuscleId } from './exercise-muscle-roles';
import atlas from '@/assets/muscle-map/male-anatomy-v1/runtime-atlas.json';
import { muscleTaxonomy, type MuscleId } from './exercise-taxonomy';

export const anatomicalAtlas = atlas;
export const anatomicalGroups = muscleTaxonomy.filter((m) =>
  atlas.regions.some((r) => r.groupId === m.id),
);
export const anatomicalMissingGroups = muscleTaxonomy.filter(
  (m) => !anatomicalGroups.some((g) => g.id === m.id),
);
export const anatomicalRegions = atlas.regions as (Omit<
  (typeof atlas.regions)[number],
  'groupId'
> & { groupId: MuscleId | null })[];

export const regionalAnatomicalPatches = {
  'pectoralis-major-clavicular': [
    'pectoralis-major-clavicular-left',
    'pectoralis-major-clavicular-right',
  ],
  'pectoralis-major-sternocostal': [
    'pectoralis-major-sternocostal-left',
    'pectoralis-major-sternocostal-right',
  ],
  'front-delts': ['deltoid-anterior-left', 'deltoid-anterior-right'],
  triceps: ['triceps-left-approved', 'triceps-right-approved'],
  'gluteus-maximus': ['gluteus-maximus-left', 'gluteus-maximus-right'],
  'external-obliques': ['external-oblique-left', 'external-oblique-right'],
  hamstrings: [
    'hamstrings-left-biceps-femoris',
    'hamstrings-right-biceps-femoris',
    'hamstrings-left-semitendinosus',
    'hamstrings-right-semitendinosus',
  ],
  'rear-delts': [
    'posterior-shoulder-surface-left-reference',
    'posterior-shoulder-surface-right-reference',
  ],
  rhomboids: ['upper-back-projection-left', 'upper-back-projection-right'],
  'trapezius-middle': [],
  infraspinatus: ['infraspinatus-left', 'infraspinatus-right'],
  biceps: ['biceps-left-reference', 'biceps-right-reference'],
  'gluteus-medius': ['gluteus-medius-left', 'gluteus-medius-right'],
  'gluteus-minimus': [],
  'tensor-fasciae-latae': [
    'tensor-fasciae-latae-left',
    'tensor-fasciae-latae-right',
  ],
  'gluteus-maximus-upper': [],
} as const satisfies Record<AnatomicalMuscleId, readonly string[]>;
