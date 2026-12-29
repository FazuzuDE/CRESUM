import { catalogLabel } from './catalog';
import type { Translate } from './messages';
import type { AppLocale } from './registry';
import type { WorkoutSlot } from '../workout-slot';
import { muscleLabel } from '../exercise-taxonomy';
export const slotMovements = {
  'vertical-push': 'slot.vertical',
  'horizontal-push': 'related.horizontal',
  'horizontal-pull': 'slot.row',
  'vertical-pull': 'slot.pull',
  squat: 'slot.squat',
  hinge: 'slot.hinge',
  lunge: 'slot.lunge',
  isolation: 'slot.isolation',
  carry: 'slot.carry',
  core: 'slot.core',
} as const;
export function slotLabel(
  intent: WorkoutSlot['intent'],
  locale: AppLocale,
  t: Translate,
) {
  return intent.movement
    ? t(slotMovements[intent.movement])
    : catalogLabel(locale, 'muscle', intent.muscle, muscleLabel(intent.muscle));
}
