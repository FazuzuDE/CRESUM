import { HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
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
import type { RestDisplayContent } from './rest-display';

const activity = createLiveActivity<RestDisplayContent>(
  'CresumRest',
  ({ deadline, title, nextExercise }) => {
    'widget';
    const countdown = (size: number) => (
      <Text
        timerInterval={{
          lower: new Date(Math.min(Date.now(), deadline)),
          upper: new Date(deadline),
        }}
        countsDown
        modifiers={[
          font({ size, weight: 'semibold' }),
          monospacedDigit(),
          fixedSize(),
        ]}
      />
    );
    const exercise = nextExercise ? (
      <Text
        modifiers={[
          font({ textStyle: 'caption' }),
          lineLimit(1),
          privacySensitive(),
        ]}
      >
        {nextExercise}
      </Text>
    ) : null;
    const icon = <Image systemName="timer" />;
    return {
      banner: (
        <HStack spacing={12} modifiers={[padding({ all: 16 })]}>
          {icon}
          <VStack alignment="leading" spacing={4}>
            <Text modifiers={[font({ textStyle: 'headline' }), lineLimit(1)]}>
              {title}
            </Text>
            {exercise}
          </VStack>
          <Spacer />
          {countdown(26)}
        </HStack>
      ),
      compactLeading: icon,
      compactTrailing: countdown(14),
      minimal: icon,
      expandedLeading: <Text modifiers={[lineLimit(1)]}>{title}</Text>,
      expandedTrailing: countdown(20),
      expandedBottom: exercise,
    };
  },
);

export async function renderLiveActivity(content: RestDisplayContent | null) {
  const instances = activity.getInstances();
  if (!content || content.deadline <= Date.now()) {
    await Promise.all(instances.map((instance) => instance.end('immediate')));
    return;
  }
  const [current, ...duplicates] = instances;
  const deadline = new Date(content.deadline);
  if (current) {
    await Promise.all([
      current.update(content, deadline),
      ...duplicates.map((instance) => instance.end('immediate')),
    ]);
  } else if (AppState.currentState === 'active') {
    activity.start(content, undefined, deadline);
  }
}
