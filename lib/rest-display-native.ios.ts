import { requireOptionalNativeModule } from 'expo';
import type { RestDisplayContent } from './rest-display';

export async function renderRestDisplay(content: RestDisplayContent | null) {
  if (!requireOptionalNativeModule('ExpoWidgets')) return;
  const { renderLiveActivity } = await import('./rest-live-activity');
  await renderLiveActivity(content);
}
