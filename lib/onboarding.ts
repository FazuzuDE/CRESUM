import type { WeightPreference } from './weight-units';
import type { WorkoutState } from './workout-model';
import type { AssetModel } from './exercise-variant-model';
import { isBuiltInTemplate } from './workout-templates';

export type OnboardingStep =
  | 'welcome'
  | 'character'
  | 'start_path'
  | 'goal'
  | 'experience'
  | 'environment'
  | 'profile'
  | 'complete'
  | 'schedule'
  | 'self_setup';
export type TrainingGoal =
  | 'universal'
  | 'build_muscle'
  | 'get_stronger'
  | 'lose_weight'
  | 'general_fitness';
export type TrainingExperience = 'beginner' | 'some' | 'experienced';
export type TrainingEnvironment = 'gym' | 'home' | 'both';
export type OnboardingAnswers = {
  artworkModel?: AssetModel;
  displayName?: string;
  dateOfBirth?: string;
  goal?: TrainingGoal;
  experience?: TrainingExperience;
  scheduleWeekdays?: number[];
  environment?: TrainingEnvironment;
  age?: string;
  heightCm?: string;
  bodyWeightKg?: string;
  weightPreference?: WeightPreference;
};
export type OnboardingState = {
  version: 1;
  status: 'in_progress' | 'completed';
  step: OnboardingStep;
  answers: OnboardingAnswers;
};

export const initialOnboardingState: OnboardingState = {
  version: 1,
  status: 'in_progress',
  step: 'welcome',
  answers: {},
};

export const hasMeaningfulWorkoutData = (state: WorkoutState): boolean =>
  state.activeWorkout !== null ||
  state.history.length > 0 ||
  state.templates.some((template) => !isBuiltInTemplate(template.id));

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const oneOf = <T extends string>(
  value: unknown,
  options: readonly T[],
): value is T => options.includes(value as T);

export const isTrainingGoal = (value: unknown): value is TrainingGoal =>
  oneOf(value, [
    'universal',
    'build_muscle',
    'get_stronger',
    'lose_weight',
    'general_fitness',
  ]);

export function parseOnboardingState(value: unknown): OnboardingState {
  const invalid = () =>
    new Error('Saved onboarding is unavailable. Your workouts are safe.');
  if (!isObject(value) || value.version !== 1 || !isObject(value.answers))
    throw invalid();
  if (!oneOf(value.status, ['in_progress', 'completed'])) throw invalid();
  if (
    !oneOf(value.step, [
      'welcome',
      'character',
      'start_path',
      'goal',
      'experience',
      'environment',
      'profile',
      'complete',
      'schedule',
      'self_setup',
    ])
  )
    throw invalid();
  const answers = value.answers;
  if (
    (answers.weightPreference !== undefined &&
      !oneOf(answers.weightPreference, ['region', 'kg', 'lb'])) ||
    (answers.artworkModel !== undefined &&
      !oneOf(answers.artworkModel, ['male', 'female'])) ||
    (answers.goal !== undefined && !isTrainingGoal(answers.goal)) ||
    (answers.experience !== undefined &&
      !oneOf(answers.experience, ['beginner', 'some', 'experienced'])) ||
    (answers.environment !== undefined &&
      !oneOf(answers.environment, ['gym', 'home', 'both'])) ||
    (answers.scheduleWeekdays !== undefined &&
      (!Array.isArray(answers.scheduleWeekdays) ||
        answers.scheduleWeekdays.length > 3 ||
        new Set(answers.scheduleWeekdays).size !==
          answers.scheduleWeekdays.length ||
        answers.scheduleWeekdays.some(
          (day) => !Number.isInteger(day) || day < 0 || day > 6,
        ))) ||
    ['age', 'dateOfBirth', 'heightCm', 'bodyWeightKg'].some(
      (field) =>
        answers[field] !== undefined &&
        (typeof answers[field] !== 'string' ||
          (answers[field] as string).length > 32),
    ) ||
    (answers.displayName !== undefined &&
      (typeof answers.displayName !== 'string' ||
        answers.displayName.length > 80))
  )
    throw invalid();
  return {
    version: 1,
    status: value.status,
    step: value.step,
    answers: {
      ...(answers.weightPreference === undefined
        ? {}
        : { weightPreference: answers.weightPreference }),
      ...(answers.artworkModel === undefined
        ? {}
        : { artworkModel: answers.artworkModel }),
      ...(answers.displayName === undefined
        ? {}
        : { displayName: (answers.displayName as string).trim() }),
      ...(answers.dateOfBirth === undefined
        ? {}
        : { dateOfBirth: answers.dateOfBirth as string }),
      ...(answers.goal === undefined ? {} : { goal: answers.goal }),
      ...(answers.experience === undefined
        ? {}
        : { experience: answers.experience }),
      ...(answers.scheduleWeekdays === undefined
        ? {}
        : { scheduleWeekdays: [...(answers.scheduleWeekdays as number[])] }),
      ...(answers.environment === undefined
        ? {}
        : { environment: answers.environment }),
      ...(answers.age === undefined ? {} : { age: answers.age as string }),
      ...(answers.heightCm === undefined
        ? {}
        : { heightCm: answers.heightCm as string }),
      ...(answers.bodyWeightKg === undefined
        ? {}
        : { bodyWeightKg: answers.bodyWeightKg as string }),
    },
  };
}
