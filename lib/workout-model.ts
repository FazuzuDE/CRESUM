import type { LoadSetup } from './equipment-load';
import type { WorkoutSlot } from './workout-slot';
import type { WorkoutTimeContext } from './workout-time';
import type { DeloadWeek } from './training-programs/deload';
import type { ProgramPhaseSnapshot } from './training-programs/model';
import type { RegionalMuscleRoles } from './exercise-muscle-roles';
import type {
  EquipmentId,
  MovementPatternId,
  MuscleId,
} from './exercise-taxonomy';
import type { GymProfile, GymProfiles } from './gym-profiles';
import type { CardioTimer } from './cardio-timer';

export type ExerciseTarget = {
  repMin: number;
  repMax: number;
  restMin: number;
  restMax: number;
  perSide?: boolean;
  programId: string;
  revision: number;
  sourceRefs: string[];
};
export type AuthoredTarget = {
  kind: 'authored';
  repMin: number;
  repMax: number;
  restMin: number;
  restMax: number;
  perSide?: boolean;
};
export type PlannedTarget = ExerciseTarget | AuthoredTarget;
export type SetType = 'warmup' | 'working';
export type SetTypeRestSeconds = Partial<Record<SetType, number>>;

export const isSetType = (value: unknown): value is SetType =>
  value === 'warmup' || value === 'working';

export type WorkoutSetEntry = {
  loadSetup?: LoadSetup;
  weight: string;
  reps: string;
  otherSideReps?: string;
};

export type SetRepeatSource = 'previous-set' | 'history';
export type SetRepeatUndo = WorkoutSetEntry & {
  source: SetRepeatSource;
  entered?: true;
};

export type DropSetSegment = WorkoutSetEntry & { id: string };

export type WorkoutSetExtensions = {
  dropSegments?: DropSetSegment[];
  performedToFailure?: true;
};

export type WorkoutSet = WorkoutSetEntry &
  WorkoutSetExtensions & {
    id: string;
    completedAt?: number;
    csvLoadOrigin?: import('./csv-load').CsvLoadOrigin;
    plannedRestAfterSeconds?: number;
    observedRestAfterMs?: number;
    entered?: true;
    plannedWeight?: true;
    plannedReps?: true;
    repeatUndo?: SetRepeatUndo;
    type?: SetType;
  };

export type ExerciseGroupSnapshot = {
  id: string;
  familyId: string;
  name: string;
};
export type PlannedSet = {
  dropSegments?: DropSetSegment[];
  type?: SetType;
  otherSideReps?: string;
  id: string;
  weight?: string;
  reps?: string;
};

export type WorkoutExercise = {
  loadDefault?: LoadSetup;
  plannedSlot?: WorkoutSlot;
  cardio?: CardioTimer;
  exerciseGroup?: ExerciseGroupSnapshot;
  id: string;
  libraryId: string;
  alternativeTo?: string;
  originalPrescription?: {
    target?: PlannedTarget;
    plannedRestSeconds?: number;
    plannedWarmupRestSeconds?: number;
    restOverrideSeconds?: number;
    sets: Pick<PlannedSet, 'weight' | 'reps' | 'otherSideReps'>[];
  };
  name: string;
  muscle: string;
  target?: PlannedTarget;
  plannedRestSeconds?: number;
  plannedWarmupRestSeconds?: number;
  restOverrideSeconds?: number;
  sets: WorkoutSet[];
};

export type ProgramSlotContext = {
  assignmentId: string;
  weekIndex: number;
  slotIndex: number;
  date: string;
  phase?: ProgramPhaseSnapshot;
};
export type WorkoutSuperset = {
  exerciseIds: string[];
  memberRestSeconds: number;
  roundRestSeconds: number;
};

export const isSessionEffort = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= 1 &&
  value <= 10;

export type WorkoutSession = {
  pendingSlots?: WorkoutSlot[];
  slotInventory?: EquipmentId[];
  coverId?: string;
  gym?: GymProfile;
  deload?: DeloadWeek;
  programSlot?: ProgramSlotContext;
  id: string;
  templateId: string;
  name: string;
  startedAt: number;
  startTimeContext?: WorkoutTimeContext;
  finishedAt?: number;
  finishTimeContext?: WorkoutTimeContext;
  effort?: number;
  currentExerciseIndex: number;
  restDurationSeconds: number;
  baseRestSeconds?: number;
  restOverrideSeconds?: number;
  restEndsAt?: number;
  restTrackingSetId?: string;
  setTypeRestSeconds?: SetTypeRestSeconds;
  supersets?: WorkoutSuperset[];
  exercises: WorkoutExercise[];
};

export type PlanOrigin = { publicationId: string; version: number };
export type WorkoutTemplate = {
  /** Catalog ids here, instance ids on a running session. */
  supersets?: WorkoutSuperset[];
  // Missing on legacy templates (follow the next gym). null explicitly opts out.
  gymId?: string | null;
  coverStyle?: 'photo' | 'poster' | 'compact';
  slots?: WorkoutSlot[];
  coverId?: string;
  origin?: PlanOrigin;
  id: string;
  name: string;
  exerciseIds: string[];
  plannedExercises?: PlannedExercise[];
};

export type PlannedExercise = {
  warmupRestSeconds?: number;
  exerciseGroup?: ExerciseGroupSnapshot;
  plannedSets?: PlannedSet[];
  exerciseId: string;
  sets: number;
  weight?: string;
  target?: PlannedTarget;
  restSeconds?: number;
};

export type LibraryExercise = {
  id: string;
  name: string;
  primaryMuscles: readonly MuscleId[];
  secondaryMuscles: readonly MuscleId[];
  regionalMuscles?: RegionalMuscleRoles;
  equipment: readonly EquipmentId[];
  movementPattern: MovementPatternId;
  imageKey: string;
  perSide?: boolean;
  measurement?: 'repetitions' | 'duration' | 'distance';
};

export type WorkoutState = {
  csvImportBatch?: {
    id: string;
    workoutIds: string[];
    localHashes?: string[];
  };
  csvUndoneWorkouts?: { id: string; hash: string; importVerified?: true }[];
  gyms?: GymProfiles;
  deloadWeeks?: DeloadWeek[];
  schemaVersion: 1 | 2;
  programInstallations?: string[];
  programExerciseOrders?: import('./training-programs/exercise-order').ProgramExerciseOrder[];
  exerciseRestSeconds?: Record<string, number>;
  activeWorkout: WorkoutSession | null;
  history: WorkoutSession[];
  templates: WorkoutTemplate[];
};

export const isSetComplete = (set: WorkoutSet): boolean =>
  typeof set.completedAt === 'number';
