import { catalogArtwork } from '../../components/equipmentArtwork';
import { equipmentWordmark } from '../../components/EquipmentThumbnail';
import {
  exerciseEquipmentCatalog,
  illustratedExerciseEquipment,
  parseExerciseEquipment,
} from '../exercise-equipment-catalog';
import { catalogLabel, searchLocalizedExercises } from '../i18n/catalog';
import { localeRegistry, type AppLocale } from '../i18n/registry';
import { searchEquipment } from '../i18n/search/engine';

const options = [
  ['strap-reverse-hyper-machine', null],
  ['sissy-squat-station', 'sissy-squat-machine'],
  ['plate-loaded-kneeling-leg-curl-machine', 'plate-loaded-kneeling-leg-curl'],
  ['kneeling-glute-kickback-station', 'kneeling-glute-kickback-machine'],
  ['plate-loaded-donkey-calf-machine', 'donkey-calf-raise-machine'],
  ['plate-loaded-seated-calf-machine', 'seated-calf-raise'],
  ['roman-chair', 'back-extension'],
  ['floor-landmine-attachment', 'single-arm-landmine-press'],
] as const;

it.each(options)(
  '%s is selectable and does not change existing defaults',
  (id, exercise) => {
    expect(catalogArtwork[id]).toBeDefined();
    expect(parseExerciseEquipment(JSON.stringify([id, id]))).toEqual([id]);
    expect(parseExerciseEquipment('[]')).toEqual([]);
    expect(
      searchLocalizedExercises({ equipment: id }, 'en').map((item) => item.id),
    ).toEqual(exercise ? [exercise] : []);
    if (exercise)
      expect(illustratedExerciseEquipment(exercise)).not.toContain(id);
  },
);

it('does not replace the roller, selectorized seated back extension, or shared barbell default', () => {
  expect(
    illustratedExerciseEquipment('roller-reverse-hyperextension'),
  ).not.toContain('strap-reverse-hyper-machine');
  expect(illustratedExerciseEquipment('machine-seated-back-extension')).toEqual(
    ['seated-back-extension-machine'],
  );
  expect(illustratedExerciseEquipment('single-arm-landmine-press')).toContain(
    'barbell',
  );
});

it('finds the equipment by its localized name throughout the current registry', () => {
  for (const locale of Object.keys(localeRegistry) as AppLocale[]) {
    for (const [id] of options) {
      const label = catalogLabel(locale, 'equipment', id, '<untranslated>');
      expect(label).not.toBe('<untranslated>');
      expect(searchEquipment(label).map((item) => item.id)).toContain(id);
    }
  }
});

it('reuses the existing ab-wheel and kettlebell IDs and exposes the approved centered logo on kettlebell', () => {
  for (const id of ['ab-wheel', 'kettlebell']) {
    expect(
      exerciseEquipmentCatalog.filter((item) => item.id === id),
    ).toHaveLength(1);
    expect(catalogArtwork[id]).toBeDefined();
  }
  expect(equipmentWordmark('kettlebell')?.matrix).toEqual([
    0.85, 0, 0, 0.85, 177.65, 323.8,
  ]);
  expect(illustratedExerciseEquipment('kettlebell-swing')).toContain(
    'kettlebell',
  );
  expect(illustratedExerciseEquipment('kneeling-ab-wheel-rollout')).toContain(
    'ab-wheel',
  );
});
