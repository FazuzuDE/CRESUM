import {
  defaultExerciseEquipment,
  illustratedExerciseEquipment,
  exerciseEquipmentCatalog,
  parseExerciseEquipment,
} from '../exercise-equipment-catalog';
import { exerciseLibrary } from '../exercise-library';

it('uses the pictured short bar for cable curls and straight-arm pulldowns', () => {
  expect(defaultExerciseEquipment('cable-straight-arm-pulldown')).toEqual([
    'cable',
    'short-straight-bar',
  ]);
  expect(defaultExerciseEquipment('cable-biceps-curl')).toEqual([
    'cable',
    'short-straight-bar',
  ]);
  expect(
    illustratedExerciseEquipment('seated-cable-row-close-neutral-v-handle'),
  ).toEqual(['cable', 'lat-pulldown-low-row-station', 'v-handle']);
});

it('keeps defaults within the shared catalog', () => {
  const ids = new Set<string>(exerciseEquipmentCatalog.map((item) => item.id));
  expect(ids.size).toBe(exerciseEquipmentCatalog.length);
  for (const exercise of exerciseLibrary) {
    const defaults = illustratedExerciseEquipment(exercise.id);
    expect(defaults.length).toBeGreaterThan(0);
    expect(defaults.every((id) => ids.has(id))).toBe(true);
  }
});

it('distinguishes cleared equipment from missing or corrupt preferences', () => {
  expect(parseExerciseEquipment(null)).toBeNull();
  expect(parseExerciseEquipment('{invalid')).toBeNull();
  expect(parseExerciseEquipment('[]')).toEqual([]);
  expect(parseExerciseEquipment('["rope","rope","retired-item"]')).toEqual([
    'rope',
  ]);
});

it('uses the adjustable tower and keeps the cable tag and rope for Face Pull', () => {
  expect(illustratedExerciseEquipment('cable-rope-face-pull')).toEqual([
    'cable',
    'single-adjustable-cable-tower',
    'rope',
  ]);
});

it('uses one catalog image for both exercises on the convertible pec deck', () => {
  const id = 'convertible-pec-deck';
  expect(
    exerciseEquipmentCatalog.filter((item) => item.id === id),
  ).toHaveLength(1);
  expect(defaultExerciseEquipment('pec-deck-fly')).toContain(id);
  expect(defaultExerciseEquipment('reverse-pec-deck')).toContain(id);
  expect(parseExerciseEquipment(JSON.stringify([id]))).toEqual([id]);
});

it('uses the seated abduction machine for seated abduction, not cable or adduction', () => {
  const id = 'seated-hip-abduction-machine';
  expect(
    exerciseEquipmentCatalog.filter((item) => item.id === id),
  ).toHaveLength(1);
  expect(defaultExerciseEquipment('machine-hip-abduction')).toContain(id);
  expect(
    defaultExerciseEquipment('standing-cable-hip-abduction'),
  ).not.toContain(id);
  expect(
    defaultExerciseEquipment('standing-cable-hip-adduction'),
  ).not.toContain(id);
  expect(parseExerciseEquipment(JSON.stringify([id]))).toEqual([id]);
});

it('offers precise illustrated stations without changing generic exercise requirements', () => {
  for (const [id, station] of [
    ['lat-pulldown', 'lat-pulldown-low-row-station'],
    ['seated-cable-row', 'lat-pulldown-low-row-station'],
    ['standing-cable-anti-rotation-press', 'single-adjustable-cable-tower'],
    ['overhead-cable-triceps-extension', 'single-adjustable-cable-tower'],
  ]) {
    expect(
      exerciseLibrary.find((exercise) => exercise.id === id)?.equipment,
    ).toEqual(['cable']);
    expect(defaultExerciseEquipment(id)).not.toContain(station);
    expect(illustratedExerciseEquipment(id)).toContain(station);
  }
  expect(illustratedExerciseEquipment('cable-glute-kickback')).not.toContain(
    'lat-pulldown-low-row-station',
  );
});
