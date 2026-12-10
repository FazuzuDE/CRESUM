import { PersonalNotesRepository } from './personal-notes';
import workoutStorage from './workout-storage';

export const personalNotesRepository = new PersonalNotesRepository(
  workoutStorage,
);
