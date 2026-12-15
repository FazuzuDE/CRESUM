import { equipmentSource } from '@/components/MetricWidget';
import { catalogArtwork } from '@/components/equipmentArtwork';
import {
  defaultExerciseEquipment,
  illustratedExerciseEquipment,
  parseExerciseEquipment,
} from '@/lib/exercise-equipment-catalog';
import { catalogLabel, searchLocalizedExercises } from '@/lib/i18n/catalog';
import type { EquipmentId } from '@/lib/exercise-taxonomy';

const pairs: [string, EquipmentId][] = [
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
];

it.each(pairs)(
  'shows dedicated artwork for %s without rewriting saved equipment',
  (exercise, equipment) => {
    expect(defaultExerciseEquipment(exercise)).toEqual(['machine']);
    expect(illustratedExerciseEquipment(exercise)).toEqual([
      'machine',
      equipment,
    ]);
    expect(equipmentSource(exercise)).toBe(catalogArtwork[equipment]);
    expect(parseExerciseEquipment('["machine"]')).toEqual(['machine']);
    expect(parseExerciseEquipment('[]')).toEqual([]);
    expect(
      searchLocalizedExercises({ equipment }, 'en').map((item) => item.id),
    ).toEqual([exercise]);
    for (const locale of ['ru', 'de', 'lv'] as const) {
      const query = catalogLabel(locale, 'equipment', equipment, '');
      expect(query).not.toBe('');
      expect(
        searchLocalizedExercises({ query, equipment }, locale).map(
          (item) => item.id,
        ),
      ).toEqual([exercise]);
    }
    expect(
      searchLocalizedExercises({ equipment: 'machine' }, 'en').map(
        (item) => item.id,
      ),
    ).toContain(exercise);
  },
);

it('does not silently replace the existing adjustable tower with an optional image', () => {
  expect(catalogArtwork['open-high-pulley-tower']).toBeDefined();
  expect(parseExerciseEquipment('["open-high-pulley-tower"]')).toEqual([
    'open-high-pulley-tower',
  ]);
  expect(illustratedExerciseEquipment('cable-rope-face-pull')).toContain(
    'single-adjustable-cable-tower',
  );
});
