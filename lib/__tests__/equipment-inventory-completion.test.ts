import { catalogArtwork } from '../../components/equipmentArtwork';
import { PlanArtwork, equipmentSource } from '../../components/MetricWidget';
import {
  exerciseEquipmentCatalog,
  illustratedExerciseEquipment,
  verifiedEquipmentPreview,
} from '../exercise-equipment-catalog';
import { catalogLabel, searchLocalizedExercises } from '../i18n/catalog';
import { localeRegistry, type AppLocale } from '../i18n/registry';
import { searchEquipment } from '../i18n/search/engine';

const stations = [
  ['chest-supported-t-bar-row', 'chest-supported-t-bar-row-machine'],
  ['assisted-dip-machine', 'assisted-dip-station'],
  ['standing-calf-raise', 'selectorized-standing-calf-machine'],
  ['roller-reverse-hyperextension', 'roller-reverse-hyper-machine'],
] as const;

it.each(stations)(
  '%s shows the matching physical station %s',
  (exercise, id) => {
    expect(
      exerciseEquipmentCatalog.filter((item) => item.id === id),
    ).toHaveLength(1);
    expect(equipmentSource(exercise)).toBe(catalogArtwork[id]);
    expect(
      searchLocalizedExercises({ equipment: id }, 'en').map((item) => item.id),
    ).toEqual([exercise]);
  },
);

it('preserves actual device distinctions and translated equipment search', () => {
  expect(
    searchLocalizedExercises(
      { equipment: 'strap-reverse-hyper-machine' },
      'en',
    ),
  ).toEqual([]);
  expect(verifiedEquipmentPreview('assisted-pull-up')).toBeUndefined();
  expect(verifiedEquipmentPreview('leg-press-calf-raise')).toBeUndefined();
  for (const locale of Object.keys(localeRegistry) as AppLocale[]) {
    for (const [, id] of stations) {
      const label = catalogLabel(locale, 'equipment', id, '<untranslated>');
      expect(label).not.toBe('<untranslated>');
      expect(searchEquipment(label).map((item) => item.id)).toContain(id);
    }
  }
});

it.each([
  ['pull-up', 'pull-up-bar', ['bodyweight']],
  ['hanging-straight-leg-raise', 'pull-up-bar', ['bodyweight']],
  ['hanging-knee-raise', 'pull-up-bar', ['bodyweight']],
  [
    'cable-biceps-curl',
    'single-adjustable-cable-tower',
    ['cable', 'short-straight-bar'],
  ],
  ['cable-triceps-pushdown', 'open-high-pulley-tower', ['cable', 'rope']],
  ['cable-crunch', 'open-high-pulley-tower', ['cable', 'rope']],
] as const)(
  'uses %s visual reuse %s without changing defaults',
  (exercise, id, defaults) => {
    expect(illustratedExerciseEquipment(exercise)).toEqual(defaults);
    expect(equipmentSource(exercise)).toBe(catalogArtwork[id]);
  },
);

it('does not replace mismatched frames with an arbitrary station or ignore an explicit selection', () => {
  for (const exercise of [
    'cable-straight-arm-pulldown',
    'cable-glute-kickback',
    'standing-cable-hip-abduction',
    'standing-cable-hip-adduction',
    'standing-dual-cable-reverse-fly',
    'donkey-calf-raise-machine',
    'back-extension',
  ]) {
    expect(verifiedEquipmentPreview(exercise)).toBeUndefined();
  }
  expect(PlanArtwork({ exercise: 'pull-up', size: 40 })?.props.id).toBe(
    'pull-up-bar',
  );
  expect(
    PlanArtwork({ exercise: 'pull-up', size: 40, selection: [] })?.props.id,
  ).toBeUndefined();
  expect(
    PlanArtwork({ exercise: 'pull-up', size: 40, selection: ['kettlebell'] })
      ?.props.id,
  ).toBe('kettlebell');
});
