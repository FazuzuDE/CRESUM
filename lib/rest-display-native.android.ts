import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';
import type { WorkoutDisplayContent } from './rest-display';
import { openWorkoutDisplayUrl } from './workout-display-links';

const restDisplay = requireOptionalNativeModule<{
  show(
    deadline: number,
    title: string,
    nextExercise: string | null,
  ): Promise<void>;
  showWorkout?(content: {
    startedAt: number;
    deadline: number | null;
    title: string;
    channelTitle: string;
    details: string | null;
    openUrl: string;
    extendLabel: string | null;
    extendUrl: string | null;
    skipLabel: string | null;
    skipUrl: string | null;
  }): Promise<void>;
  hide(): Promise<void>;
}>('CresumRestDisplay');

export const supportsRestDisplay = () =>
  Number(Platform.Version) >= 26 && !!restDisplay;

export async function renderRestDisplay(content: WorkoutDisplayContent | null) {
  const rest = content?.rest;
  if (content && restDisplay?.showWorkout) {
    const details = [rest?.nextExercise ?? content.exercise, content.set]
      .filter(Boolean)
      .join('\n');
    await restDisplay.showWorkout({
      startedAt: content.startedAt,
      deadline: rest?.deadline ?? null,
      title: rest?.title ?? content.title,
      channelTitle: content.title,
      details: details || null,
      openUrl: openWorkoutDisplayUrl,
      extendLabel: rest?.extendLabel ?? null,
      extendUrl: rest?.extendUrl ?? null,
      skipLabel: rest?.skipLabel ?? null,
      skipUrl: rest?.skipUrl ?? null,
    });
  } else if (rest) {
    await restDisplay?.show(
      rest.deadline,
      rest.title,
      rest.nextExercise ?? null,
    );
  } else {
    await restDisplay?.hide();
  }
}
