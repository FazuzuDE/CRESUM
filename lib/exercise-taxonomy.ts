export const muscleTaxonomy = [
  { id: 'chest', label: 'Chest' },
  { id: 'upper-back', label: 'Upper Back' },
  { id: 'lats', label: 'Lats' },
  { id: 'traps', label: 'Traps' },
  { id: 'front-delts', label: 'Front Delts' },
  { id: 'side-delts', label: 'Side Delts' },
  { id: 'rear-delts', label: 'Rear Delts' },
  { id: 'biceps', label: 'Biceps' },
  { id: 'triceps', label: 'Triceps' },
  { id: 'forearms', label: 'Forearms' },
  { id: 'abs', label: 'Abs' },
  { id: 'lower-back', label: 'Lower Back' },
  { id: 'glutes', label: 'Glutes' },
  { id: 'quadriceps', label: 'Quadriceps' },
  { id: 'hamstrings', label: 'Hamstrings' },
  { id: 'calves', label: 'Calves' },
  { id: 'adductors', label: 'Adductors' },
] as const;

export type MuscleId = (typeof muscleTaxonomy)[number]['id'];

export const equipmentTaxonomy = [
  { id: 'barbell', label: 'Barbell' },
  { id: 'dumbbell', label: 'Dumbbell' },
  { id: 'bench', label: 'Bench' },
  { id: 'step-platform', label: 'Step Platform' },
  { id: 'cable', label: 'Cable' },
  { id: 'machine', label: 'Machine' },
  { id: 'hip-thrust-machine', label: 'Hip Thrust Machine' },
  {
    id: 'chest-supported-t-bar-row-machine',
    label: 'Chest-Supported T-Bar Row Machine',
  },
  { id: 'smith-machine', label: 'Smith Machine' },
  { id: 'bodyweight', label: 'Bodyweight' },
  { id: 'elliptical-cross-trainer', label: 'Elliptical Cross-Trainer' },
  { id: 'treadmill-machine', label: 'Treadmill' },
  { id: 'rowing-machine', label: 'Rowing Machine' },
  { id: 'vertical-leg-press-machine', label: 'Vertical leg press machine' },
  { id: 'standing-leg-curl-machine', label: 'Standing leg curl machine' },
  { id: 'glute-ham-developer', label: 'Glute-ham developer (GHD)' },
  { id: 'abdominal-crunch-machine', label: 'Abdominal crunch machine' },
  { id: 'rotary-torso-machine', label: 'Rotary torso machine' },
  {
    id: 'selectorized-preacher-machine',
    label: 'Preacher Curl Machine',
  },
  {
    id: 'ski-erg-machine',
    label: 'Ski Ergometer',
  },
  {
    id: 'recumbent-bike-machine',
    label: 'Recumbent Exercise Bike',
  },
  {
    id: 'seated-triceps-press-machine',
    label: 'Seated Triceps Press Machine',
  },
  {
    id: 'seated-back-extension-machine',
    label: 'Seated Back Extension Machine',
  },
  { id: 'stair-climber', label: 'Revolving Stair Climber' },
  { id: 'pull-up-bar', label: 'Pull-Up Bar' },
  { id: 'preacher-curl-bench', label: 'Preacher Curl Bench' },
  { id: 'lateral-raise-machine', label: 'Lateral Raise Machine' },
  { id: 'parallel-dip-bars', label: 'Parallel Dip Bars' },
  { id: 'kettlebell', label: 'Kettlebell' },
  { id: 'ez-bar', label: 'EZ Bar' },
  { id: 'ab-wheel', label: 'Ab Wheel' },
  { id: 'resistance-band', label: 'Resistance Band' },
  { id: 'convertible-pec-deck', label: 'Convertible Pec Deck' },
  {
    id: 'lat-pulldown-low-row-station',
    label: 'Lat Pulldown and Low Cable Row Station',
  },
  { id: 'seated-hip-adduction-machine', label: 'Seated Hip Adduction Machine' },
  { id: 'captains-chair-station', label: 'Captain’s Chair Station' },
  {
    id: 'plate-loaded-pullover-machine',
    label: 'Seated Plate-Loaded Pullover Machine',
  },
  { id: 'plate-loaded-shrug-apparatus', label: 'Plate-Loaded Shrug Machine' },
  { id: 'bridged-high-cable-crossover', label: 'Bridged High Cable Crossover' },
  {
    id: 'compact-dual-adjustable-cable-station',
    label: 'Compact Dual Adjustable Cable Station',
  },
  {
    id: 'single-adjustable-cable-tower',
    label: 'Single Adjustable Cable Tower',
  },
  { id: 'seated-hip-abduction-machine', label: 'Seated Hip Abduction Machine' },
  { id: 'open-high-pulley-tower', label: 'Open High Pulley Tower' },
  { id: 'hack-squat-sled', label: 'Hack Squat Sled' },
  { id: 'plate-loaded-v-squat-machine', label: 'Plate-Loaded V-Squat Machine' },
  { id: 'pendulum-squat-apparatus', label: 'Pendulum Squat Apparatus' },
  { id: 'lever-belt-squat-machine', label: 'Lever Belt Squat Machine' },
  { id: 'assisted-pull-up-station', label: 'Assisted Pull-Up Machine' },
  {
    id: 'plate-loaded-incline-chest-press-machine',
    label: 'Plate-Loaded Incline Chest Press Machine',
  },
  {
    id: 'plate-loaded-decline-chest-press-machine',
    label: 'Plate-Loaded Decline Chest Press Machine',
  },
  { id: 'inclined-leg-press-machine', label: '45° Leg Press Machine' },
  { id: 'seated-leg-curl-machine', label: 'Seated Leg Curl Machine' },
  { id: 'leg-extension-machine', label: 'Leg Extension Machine' },
  { id: 'lying-leg-curl-machine', label: 'Lying Leg Curl Machine' },
  { id: 'upright-exercise-bike', label: 'Upright Exercise Bike' },
  {
    id: 'plate-loaded-seated-chest-press-machine',
    label: 'Plate-Loaded Seated Chest Press Machine',
  },
  {
    id: 'selectorized-shoulder-press-machine',
    label: 'Selectorized Shoulder Press Machine',
  },
  {
    id: 'plate-loaded-shoulder-press-machine',
    label: 'Independent Plate-Loaded Shoulder Press Machine',
  },
  {
    id: 'plate-loaded-high-row-machine',
    label: 'Plate-Loaded High Row Machine',
  },
  {
    id: 'strap-reverse-hyper-machine',
    label: 'Strap Reverse Hyperextension Machine',
  },
  { id: 'sissy-squat-station', label: 'Sissy Squat Station' },
  {
    id: 'plate-loaded-kneeling-leg-curl-machine',
    label: 'Plate-Loaded Kneeling Leg Curl Machine',
  },
  {
    id: 'kneeling-glute-kickback-station',
    label: 'Kneeling Glute Kickback Machine',
  },
  {
    id: 'plate-loaded-donkey-calf-machine',
    label: 'Plate-Loaded Donkey Calf Raise Machine',
  },
  {
    id: 'plate-loaded-seated-calf-machine',
    label: 'Plate-Loaded Seated Calf Raise Machine',
  },
  { id: 'roman-chair', label: 'Roman Chair' },
  {
    id: 'floor-landmine-attachment',
    label: 'Floor-Mounted Landmine Attachment',
  },
  { id: 'assisted-dip-station', label: 'Assisted Dip Station' },
  {
    id: 'selectorized-standing-calf-machine',
    label: 'Selectorized Standing Calf Raise Machine',
  },
  {
    id: 'roller-reverse-hyper-machine',
    label: 'Roller Reverse Hyperextension Machine',
  },
] as const;

export type EquipmentId = (typeof equipmentTaxonomy)[number]['id'];

export const movementPatterns = [
  'horizontal-push',
  'vertical-push',
  'horizontal-pull',
  'vertical-pull',
  'squat',
  'hinge',
  'lunge',
  'isolation',
  'carry',
  'cardio',
  'core',
] as const;

export type MovementPatternId = (typeof movementPatterns)[number];

export const muscleLabel = (id: string): string =>
  muscleTaxonomy.find((item) => item.id === id)?.label ?? id;

export const equipmentLabel = (id: EquipmentId): string =>
  equipmentTaxonomy.find((item) => item.id === id)?.label ?? id;
