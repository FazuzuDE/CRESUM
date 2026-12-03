import { HStack, Image, Link, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  fixedSize,
  font,
  lineLimit,
  monospacedDigit,
  padding,
  privacySensitive,
} from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity } from 'expo-widgets';
import { AppState } from 'react-native';
import type { WorkoutDisplayContent } from './rest-display';
import { openWorkoutDisplayUrl } from './workout-display-links';

const activity = createLiveActivity<WorkoutDisplayContent>(
  'CresumRest',
  ({ startedAt, title, exercise, set, rest }, { isStale }) => {
    'widget';
    if (!Number.isFinite(startedAt)) return { banner: null };
    const now = Date.now();
    const currentRest =
      !isStale && rest && rest.deadline > now ? rest : undefined;
    const activeTitle = currentRest?.title ?? title;
    const activeExercise = currentRest?.nextExercise ?? exercise;
    const timer = (size: number) => {
      const modifiers = [
        font({ size, weight: 'semibold' }),
        monospacedDigit(),
        fixedSize(),
      ];
      return currentRest ? (
        <Text
          timerInterval={{
            lower: new Date(now),
            upper: new Date(currentRest.deadline),
          }}
          countsDown
          modifiers={modifiers}
        />
      ) : (
        <Text
          date={new Date(Math.min(startedAt, now))}
          dateStyle="timer"
          modifiers={modifiers}
        />
      );
    };
    const detail = (line: string) => (
      <Text
        modifiers={[
          font({ textStyle: 'caption' }),
          lineLimit(1),
          privacySensitive(),
        ]}
      >
        {line}
      </Text>
    );
    const details = (
      <VStack alignment="leading" spacing={4}>
        {activeExercise ? detail(activeExercise) : null}
        {set ? detail(set) : null}
      </VStack>
    );
    const actions = currentRest ? (
      <HStack spacing={16}>
        <Link
          destination={currentRest.extendUrl}
          label={currentRest.extendLabel}
        />
        <Link destination={currentRest.skipUrl} label={currentRest.skipLabel} />
      </HStack>
    ) : null;
    const icon = <Image systemName={currentRest ? 'timer' : 'dumbbell'} />;
    return {
      banner: (
        <VStack
          alignment="leading"
          spacing={8}
          modifiers={[padding({ all: 16 })]}
        >
          <HStack spacing={8}>
            {icon}
            <Text modifiers={[font({ textStyle: 'headline' }), lineLimit(1)]}>
              {activeTitle}
            </Text>
            <Spacer />
            {timer(26)}
          </HStack>
          {details}
          {actions}
        </VStack>
      ),
      compactLeading: icon,
      compactTrailing: timer(14),
      minimal: icon,
      expandedLeading: <Text modifiers={[lineLimit(1)]}>{activeTitle}</Text>,
      expandedTrailing: timer(20),
      expandedBottom: (
        <VStack alignment="leading" spacing={8}>
          {details}
          {actions}
        </VStack>
      ),
    };
  },
);

let bound: { activityId: string; sessionId: string } | undefined;

export async function renderLiveActivity(
  content: WorkoutDisplayContent | null,
) {
  const instances = activity.getInstances();
  if (!content) {
    bound = undefined;
    await Promise.allSettled(
      instances.map((instance) => instance.end('immediate')),
    );
    return;
  }
  const current =
    bound?.sessionId === content.sessionId
      ? instances.find((instance) => instance.getId() === bound?.activityId)
      : undefined;
  const deadline = content.rest ? new Date(content.rest.deadline) : undefined;
  if (current) {
    await Promise.all([
      current.update(content, deadline),
      Promise.allSettled(
        instances
          .filter((instance) => instance !== current)
          .map((instance) => instance.end('immediate')),
      ),
    ]);
  } else if (AppState.currentState === 'active') {
    // The URL is immutable. Rebind restored or legacy activities to this app process.
    await Promise.allSettled(
      instances.map((instance) => instance.end('immediate')),
    );
    const created = activity.start(content, openWorkoutDisplayUrl, deadline);
    bound = { activityId: created.getId(), sessionId: content.sessionId };
  }
}
