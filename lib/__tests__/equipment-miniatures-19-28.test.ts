import { equipmentWordmark } from '@/components/EquipmentThumbnail';
import { equipmentSource } from '@/components/MetricWidget';
import { catalogArtwork } from '@/components/equipmentArtwork';
import {
  defaultExerciseEquipment,
  equipmentGroup,
  exerciseEquipmentCatalog,
  illustratedExerciseEquipment,
  parseExerciseEquipment,
} from '@/lib/exercise-equipment-catalog';
import { findExercise } from '@/lib/exercise-library';
import type { EquipmentId } from '@/lib/exercise-taxonomy';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import { localeRegistry, type AppLocale } from '@/lib/i18n/registry';
import { searchAliases } from '@/lib/i18n/search/aliases';

const cases: [EquipmentId, string[]][] = [
  [
    'smith-machine',
    [
      'bodyweight-inverted-row',
      'incline-smith-machine-press',
      'smith-machine-squat',
    ],
  ],
  ['inclined-leg-press-machine', ['leg-press', 'leg-press-calf-raise']],
  [
    'seated-leg-curl-machine',
    ['seated-leg-curl', 'single-leg-seated-leg-curl'],
  ],
  ['leg-extension-machine', ['leg-extension']],
  ['lying-leg-curl-machine', ['lying-leg-curl']],
  ['upright-exercise-bike', ['upright-stationary-bike']],
  ['plate-loaded-seated-chest-press-machine', ['machine-chest-press']],
  ['selectorized-shoulder-press-machine', ['machine-shoulder-press']],
  [
    'plate-loaded-shoulder-press-machine',
    ['single-arm-plate-loaded-shoulder-press'],
  ],
  ['plate-loaded-high-row-machine', ['machine-high-row']],
];

it.each(cases)(
  'shows dedicated artwork and exact filter for %s',
  (equipment, ids) => {
    expect(catalogArtwork[equipment]).toBeDefined();
    const matches = searchLocalizedExercises({ equipment }, 'en');
    expect(matches.map(({ id }) => id).sort()).toEqual([...ids].sort());
    for (const id of ids) {
      expect(illustratedExerciseEquipment(id)).toContain(equipment);
      expect(equipmentSource(id)).toBe(catalogArtwork[equipment]);
      if (equipment !== 'smith-machine')
        expect(defaultExerciseEquipment(id)).toEqual(['machine']);
    }
    for (const locale of Object.keys(localeRegistry) as AppLocale[]) {
      expect(catalogLabel(locale, 'equipment', equipment, '')).not.toBe('');
      expect(searchAliases[locale].equipment[equipment].length).toBeGreaterThan(
        equipment === 'smith-machine' ? 0 : 1,
      );
    }
    for (const locale of ['ru', 'de', 'lv', 'sq'] as const) {
      const query = catalogLabel(locale, 'equipment', equipment, '');
      expect(
        searchLocalizedExercises({ equipment, query }, locale)
          .map(({ id }) => id)
          .sort(),
      ).toEqual([...ids].sort());
    }
  },
);

it('keeps the upright bicycle in Cardio and keeps saved choices and exercise measurement', () => {
  const bike = exerciseEquipmentCatalog.find(
    ({ id }) => id === 'upright-exercise-bike',
  );
  expect(bike).toBeDefined();
  expect(equipmentGroup(bike!)).toBe('cardioGroup');
  expect(findExercise('upright-stationary-bike')?.measurement).toBe('duration');
  expect(illustratedExerciseEquipment('recumbent-bike')).toEqual([
    'recumbent-bike-machine',
  ]);
  expect(illustratedExerciseEquipment('vertical-leg-press')).not.toContain(
    'inclined-leg-press-machine',
  );
  expect(parseExerciseEquipment('["machine"]')).toEqual(['machine']);
  expect(parseExerciseEquipment('[]')).toEqual([]);
  expect(parseExerciseEquipment('["recumbent-bike-machine"]')).toEqual([
    'recumbent-bike-machine',
  ]);
});

it('uses the exact reviewed overlay for revised №23 and №28 only', () => {
  expect(equipmentWordmark('lying-leg-curl-machine')?.matrix).toEqual([
    0.52, 0, 0, 0.52, 253.68, 92.76,
  ]);
  expect(equipmentWordmark('plate-loaded-high-row-machine')?.matrix).toEqual([
    0, -0.42, 0.42, 0, 201.96, 373.22,
  ]);
  expect(
    equipmentWordmark('plate-loaded-seated-chest-press-machine'),
  ).toBeUndefined();
  expect(equipmentWordmark('upright-exercise-bike')).toBeUndefined();
});
