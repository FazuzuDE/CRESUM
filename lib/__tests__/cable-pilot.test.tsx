import { Image } from 'react-native';
import { TechniqueArtwork } from '@/components/TechniqueArtwork';
import { ExerciseArtworkWordmark } from '@/components/ExerciseArtworkWordmark';
import { findExercise } from '@/lib/exercise-library';
import { defaultExerciseEquipment } from '@/lib/exercise-equipment-catalog';
import { equipmentPolicyFor } from '@/lib/exercise-equipment';
import { resolveExerciseArtwork } from '@/lib/exercise-artwork';
import { searchLocalizedExercises } from '@/lib/i18n/catalog';
import { localeRegistry, type AppLocale } from '@/lib/i18n/registry';
import { searchAliases } from '@/lib/i18n/search/aliases';
import { resolvePilotWordmark } from '@/lib/exercise-pilot-wordmark';

const { act, create } = jest.requireActual('react-test-renderer');
const cards = [
  ['cable-rope-pull-through', 'rope', 1],
  ['standing-cable-wood-chop-high-to-low', 'single-handle', 1],
  ['standing-dual-cable-reverse-fly', 'single-handle', 2],
] as const;

it.each(cards)(
  'wires %s equipment, all locales and every image',
  (id, handle, count) => {
    expect(findExercise(id)).not.toBeUndefined();
    expect(defaultExerciseEquipment(id)).toEqual(['cable', handle]);
    expect(equipmentPolicyFor(id)?.choices[0]).toMatchObject({
      id: handle,
      quantity: count,
    });
    for (const model of ['male', 'female'] as const)
      for (const phase of ['start', 'finish'] as const) {
        expect(resolveExerciseArtwork(id, phase, model)).toBeTruthy();
        expect(resolvePilotWordmark(id, model, phase)?.sourceSha256).toMatch(
          /^[a-f0-9]{64}$/,
        );
      }
    for (const locale of Object.keys(localeRegistry) as AppLocale[])
      for (const query of searchAliases[locale].exercise[id])
        expect(searchLocalizedExercises({ query }, locale)[0]?.id).toBe(id);
  },
);

it('keeps the wordmark on the visible phase while the next image loads', () => {
  const id = 'standing-dual-cable-reverse-fly';
  let tree: ReturnType<typeof create>;
  act(() => {
    tree = create(<TechniqueArtwork imageKey={id} phase="START" />);
  });
  const phase = () => tree.root.findByType(ExerciseArtworkWordmark).props.phase;
  expect(phase()).toBe('start');
  act(() => tree.root.findAllByType(Image)[0].props.onLoad());
  act(() => tree.update(<TechniqueArtwork imageKey={id} phase="FINISH" />));
  expect(phase()).toBe('start');
  act(() => tree.root.findAllByType(Image)[1].props.onLoad());
  expect(phase()).toBe('finish');
  act(() => tree.update(<TechniqueArtwork imageKey={id} phase="START" />));
  expect(phase()).toBe('start');
  act(() => tree.unmount());
});
