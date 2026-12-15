import React from 'react';
import { Image, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import {
  EquipmentThumbnail,
  equipmentWordmark,
} from '@/components/EquipmentThumbnail';
import { equipmentSource } from '@/components/MetricWidget';
import { catalogArtwork } from '@/components/equipmentArtwork';
import {
  defaultExerciseEquipment,
  illustratedExerciseEquipment,
  parseExerciseEquipment,
  exerciseEquipmentCatalog,
} from '@/lib/exercise-equipment-catalog';

const items = [
  ['machine-hip-adduction', 'seated-hip-adduction-machine'],
  ['captains-chair-knee-raise', 'captains-chair-station'],
  ['seated-plate-loaded-pullover', 'plate-loaded-pullover-machine'],
  ['plate-loaded-shrug-machine', 'plate-loaded-shrug-apparatus'],
  ['cable-chest-fly', 'bridged-high-cable-crossover'],
  ['cable-lateral-raise', 'compact-dual-adjustable-cable-station'],
  ['cable-rope-face-pull', 'single-adjustable-cable-tower'],
  ['lat-pulldown', 'lat-pulldown-low-row-station'],
  ['seated-cable-row', 'lat-pulldown-low-row-station'],
] as const;

it.each(items)(
  'uses the approved art for %s without dropping saved IDs',
  (exercise, id) => {
    expect(catalogArtwork[id]).toBeDefined();
    expect(equipmentSource(exercise)).toBe(catalogArtwork[id]);
    expect(defaultExerciseEquipment(exercise)).not.toContain(id);
    expect(illustratedExerciseEquipment(exercise)).toContain(id);
    expect(parseExerciseEquipment('["cable","rope"]')).toEqual(
      expect.arrayContaining(['cable', 'rope']),
    );
    expect(parseExerciseEquipment(JSON.stringify([id]))).toEqual([id]);
  },
);

it.each([
  ['compact-dual-adjustable-cable-station', [0, -0.65, 0.65, 0, 248.2, 325.15]],
])(
  'keeps the approved wordmark for %s in the contained artwork coordinates',
  (id, transform) => {
    let tree!: ReactTestRenderer;
    act(() => {
      tree = create(
        <View style={{ width: 40, direction: 'rtl' }}>
          <EquipmentThumbnail id={id} size={64} source={{ uri: 'fixture' }} />
        </View>,
      );
    });
    const image = tree.root.findByType(Image);
    expect(image.props.resizeMode).toBe('contain');
    const svg = tree.root.findByType(Svg);
    expect(svg.props.viewBox).toBe('0 0 512 512');
    expect(svg.props.pointerEvents).toBe('none');
    expect(tree.root.findByType(Path).props.transform).toEqual([
      { matrix: transform },
    ]);
    expect(equipmentWordmark('fixed-high-pulley-station')).toBeUndefined();
    expect(equipmentWordmark('fixed-low-pulley-station')).toBeUndefined();
    act(() => tree.unmount());
  },
);

it('does not replace the training hardware or attachment already chosen for a saved workout', () => {
  const combo = 'lat-pulldown-low-row-station';
  const single = 'single-adjustable-cable-tower';
  expect(
    exerciseEquipmentCatalog.filter((item) => item.id === combo),
  ).toHaveLength(1);
  expect(
    exerciseEquipmentCatalog.filter((item) => item.id === single),
  ).toHaveLength(1);
  expect(
    illustratedExerciseEquipment('seated-cable-row-close-neutral-v-handle'),
  ).toEqual(expect.arrayContaining(['cable', combo, 'v-handle']));
  expect(
    illustratedExerciseEquipment('lat-pulldown-wide-pronated-bar'),
  ).toEqual(expect.arrayContaining(['cable', combo, 'wide-bar']));
  expect(parseExerciseEquipment('["cable","v-handle"]')).toEqual(
    expect.arrayContaining(['cable', 'v-handle']),
  );
  expect(parseExerciseEquipment('["cable","v-handle"]')).not.toContain(combo);
  expect(
    illustratedExerciseEquipment('standing-cable-hip-abduction'),
  ).not.toContain(combo);
  expect(
    illustratedExerciseEquipment('standing-cable-hip-adduction'),
  ).not.toContain(single);
});

it.each([
  'bridged-high-cable-crossover',
  'lat-pulldown-low-row-station',
  'lever-belt-squat-machine',
  'plate-loaded-incline-chest-press-machine',
])(
  'does not draw a duplicate wordmark over the approved bitmap for %s',
  (id) => {
    expect(catalogArtwork[id]).toBeDefined();
    expect(equipmentWordmark(id)).toBeUndefined();
  },
);
