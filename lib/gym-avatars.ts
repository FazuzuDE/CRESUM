import { isPhotoId } from './workout-cover';

// Local text badges, with no external requests or vendor artwork.
export const gymChains = [
  'FitX',
  'McFIT',
  'Fitness First',
  'clever fit',
  'JOHN REED',
  'EASYFITNESS',
  'Kieser',
  'all inclusive Fitness',
  'fit+',
  'Bodystreet',
  'Mrs.Sporty',
  'INJOY',
  'Fit/One',
  'Fitseveneleven',
  'Gold’s Gym',
  'Körperformen',
  'ELBGYM',
  'Holmes Place',
  'Just Fit',
  'EMS-Lounge',
  'EVO Fitness',
  'Sportpark',
  'FitnessLOFT',
];
export function validGymAvatar(value: unknown) {
  return (
    value === undefined ||
    isPhotoId(value) ||
    (typeof value === 'string' && gymChains.includes(value))
  );
}
