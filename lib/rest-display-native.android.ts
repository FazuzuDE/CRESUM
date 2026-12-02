import { requireOptionalNativeModule } from 'expo';
import type { RestDisplayContent } from './rest-display';

const restDisplay = requireOptionalNativeModule<{
  show(
    deadline: number,
    title: string,
    nextExercise: string | null,
  ): Promise<void>;
  hide(): Promise<void>;
}>('CresumRestDisplay');

export async function renderRestDisplay(content: RestDisplayContent | null) {
  if (content) {
    await restDisplay?.show(
      content.deadline,
      content.title,
      content.nextExercise ?? null,
    );
  } else {
    await restDisplay?.hide();
  }
}
