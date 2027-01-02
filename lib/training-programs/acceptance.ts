import { programEligibilityError } from './eligibility';
import type { OnboardingState } from '../onboarding';
import type { WorkoutStore } from '../workout-store';
import { exerciseLibrary } from '../exercise-library';
import type { LibraryExercise } from '../workout-model';
import {
  isAssignmentWorkout,
  makeAssignment,
  type ProgramAssignment,
} from './assignment';
import { ProgramRepository, type ProgramDocument } from './repository';
import type { ProgramPhase } from './model';
import { projectProgramReadiness } from './readiness';
export type AcceptanceResult = {
  status: 'accepted' | 'pending' | 'conflict' | 'blocked' | 'empty';
  assignment?: ProgramAssignment;
  archived?: ProgramAssignment[];
  error?: string;
};
export class ProgramAcceptance {
  private running?: Promise<AcceptanceResult>;
  private epoch = 0;
  constructor(
    private readonly repository: ProgramRepository,
    private readonly store: WorkoutStore,
    private readonly saveOnboarding: (state: OnboardingState) => Promise<void>,
    private readonly library: readonly LibraryExercise[] = exerciseLibrary,
  ) {}
  private run(
    work: (epoch: number) => Promise<AcceptanceResult>,
  ): Promise<AcceptanceResult> {
    const previous = this.running;
    const epoch = this.epoch;
    const result = (previous ?? Promise.resolve())
      .then(() => {
        this.current(epoch);
        return work(epoch);
      })
      .catch((error: Error): AcceptanceResult => ({
        status: 'pending',
        error: error.message,
      }));
    this.running = result;
    void result.finally(() => {
      if (this.running === result) this.running = undefined;
    });
    return result;
  }
  private current(epoch: number) {
    if (epoch !== this.epoch) throw Error('Program operation cancelled.');
  }
  private async saveVerified(document: ProgramDocument, epoch: number) {
    try {
      await this.repository.save(document);
    } catch (error) {
      this.current(epoch);
      const saved = await this.repository.load();
      if (
        JSON.stringify([saved.assignment, saved.archived, saved.pending]) !==
        JSON.stringify([
          document.assignment,
          document.archived,
          document.pending,
        ])
      )
        throw error;
    }
    this.current(epoch);
  }
  private async finish(
    document: ProgramDocument,
    epoch: number,
  ): Promise<AcceptanceResult> {
    const pending = document.pending;
    if (!pending)
      return document.assignment
        ? {
            status: 'accepted',
            assignment: document.assignment,
            archived: document.archived,
          }
        : { status: 'empty', archived: document.archived };
    this.current(epoch);
    const previous = document.assignment;
    if (
      previous &&
      previous.id !== pending.assignment.id &&
      isAssignmentWorkout(previous, this.store.getSnapshot().data.activeWorkout)
    )
      return { status: 'conflict' };
    const eligibility = programEligibilityError(pending.onboarding.answers);
    if (eligibility) return { status: 'blocked', error: eligibility };
    const readiness = projectProgramReadiness(
      pending.assignment.program,
      this.library,
    );
    if (!readiness.ready)
      return {
        status: 'blocked',
        error: `Required exercises unavailable: ${readiness.blockers.join(', ')}`,
      };
    const installed = await this.store.installProgramTemplates(
      pending.assignment.id,
      pending.assignment.templates,
    );
    if (!installed.ok)
      return {
        status: installed.conflict ? 'conflict' : 'pending',
        error: installed.error,
      };
    this.current(epoch);
    if (!pending.preserveProfile) await this.saveOnboarding(pending.onboarding);
    this.current(epoch);
    const archived =
      previous && previous.id !== pending.assignment.id
        ? [...(document.archived ?? []), previous]
        : document.archived;
    await this.repository.save({
      ...document,
      assignment: pending.assignment,
      ...(archived ? { archived } : {}),
      pending: null,
    });
    this.current(epoch);
    return { status: 'accepted', assignment: pending.assignment, archived };
  }
  accept(
    assignment: ProgramAssignment,
    onboarding: OnboardingState,
    gym?: { expected: ProgramAssignment | null },
  ): Promise<AcceptanceResult> {
    return this.run(async (epoch) => {
      const eligibility = programEligibilityError(onboarding.answers);
      if (eligibility) return { status: 'blocked', error: eligibility };
      try {
        if (
          JSON.stringify(
            makeAssignment(
              assignment.program,
              assignment.id,
              assignment.startDate,
              assignment.reducedFirstSession,
              assignment.scheduleSkipped,
            ),
          ) !== JSON.stringify(assignment)
        )
          throw Error();
      } catch {
        return {
          status: 'blocked',
          error: 'Incomplete program proposal. Review all required movements.',
        };
      }
      const document = await this.repository.load();
      this.current(epoch);
      if (gym) {
        const snapshot = this.store.getSnapshot();
        if (
          !snapshot.ready ||
          snapshot.busy ||
          snapshot.data.activeWorkout ||
          JSON.stringify(document.assignment) !==
            JSON.stringify(gym.expected) ||
          (document.pending && !document.pending.preserveProfile)
        )
          return { status: 'conflict' };
      }
      if (document.pending && document.pending.assignment.id !== assignment.id)
        return {
          status: 'conflict',
          error:
            'A previous proposal is pending. Review or retry it before accepting another.',
        };
      if (document.assignment?.id === assignment.id && !document.pending)
        return this.finish(document, epoch);
      if (
        document.archived?.some(({ id }) => id === assignment.id) ||
        (document.assignment &&
          isAssignmentWorkout(
            document.assignment,
            this.store.getSnapshot().data.activeWorkout,
          ))
      )
        return { status: 'conflict' };
      if (!projectProgramReadiness(assignment.program, this.library).ready)
        return {
          status: 'blocked',
          error:
            'Required exercises are unavailable. Use manual setup or review the full program.',
        };
      const next = document.pending
        ? document
        : {
            ...document,
            pending: {
              assignment,
              onboarding,
              ...(gym ? { preserveProfile: true as const } : {}),
            },
          };
      if (!document.pending) {
        await this.repository.save(next);
        this.current(epoch);
      }
      return this.finish(next, epoch);
    });
  }
  changePhases(expected: ProgramAssignment, phases: ProgramPhase[]) {
    return this.run(async (epoch) => {
      const document = await this.repository.load();
      this.current(epoch);
      const current = document.assignment;
      if (
        !current ||
        document.pending ||
        JSON.stringify(current) !== JSON.stringify(expected)
      )
        return { status: 'conflict' };
      const assignment = makeAssignment(
        { ...current.program, phases },
        current.id,
        current.startDate,
        current.reducedFirstSession,
        current.scheduleSkipped,
      );
      const next = { ...document, assignment };
      await this.saveVerified(next, epoch);
      return { status: 'accepted', assignment };
    });
  }
  changeArchive(assignmentId: string, operation: 'archive' | 'restore') {
    return this.run(async (epoch) => {
      const document = await this.repository.load();
      this.current(epoch);
      const { assignment, archived = [], pending } = document;
      const snapshot = this.store.getSnapshot();
      if (pending || !snapshot.ready || snapshot.busy)
        return { status: 'conflict' };

      const archivedAssignment = archived.find(({ id }) => id === assignmentId);
      let next = document;
      if (operation === 'archive' && !archivedAssignment) {
        if (
          assignment?.id !== assignmentId ||
          isAssignmentWorkout(assignment, snapshot.data.activeWorkout)
        )
          return { status: 'conflict' };
        next = {
          ...document,
          assignment: null,
          archived: [...archived, assignment],
        };
      } else if (operation === 'restore' && assignment?.id !== assignmentId) {
        if (assignment || !archivedAssignment) return { status: 'conflict' };
        next = {
          ...document,
          assignment: archivedAssignment,
          archived: archived.filter(({ id }) => id !== assignmentId),
        };
      }
      if (next !== document) await this.saveVerified(next, epoch);
      return {
        status: 'accepted',
        assignment: next.assignment ?? undefined,
        archived: next.archived,
      };
    });
  }
  recover(): Promise<AcceptanceResult> {
    return this.run(async (epoch) =>
      this.finish(await this.repository.load(), epoch),
    );
  }
  invalidate() {
    ++this.epoch;
  }
  async waitForPendingWrites() {
    await this.running;
  }
}
