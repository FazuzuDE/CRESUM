import { requireOptionalNativeModule } from 'expo';
import type { WorkoutDisplayContent } from './rest-display';

export const supportsRestDisplay = () =>
  !!requireOptionalNativeModule('ExpoWidgets');

export async function renderRestDisplay(content: WorkoutDisplayContent | null) {
  if (!supportsRestDisplay()) return;
  const { renderLiveActivity } = await import('./rest-live-activity');
  await renderLiveActivity(content);
}
