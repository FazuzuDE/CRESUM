import type { WorkoutDisplayContent } from './rest-display';

export const supportsRestDisplay = () => false;

export async function renderRestDisplay(
  _content: WorkoutDisplayContent | null,
) {
  // Web and other platforms keep the in-app timer.
}
