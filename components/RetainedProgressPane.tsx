import type { ReactNode } from 'react';
import { GestureDetector, type PanGesture } from 'react-native-gesture-handler';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

/** Keep the scroll view and its loaded artwork alive while another pane is shown. */
export function RetainedProgressPane({
  active,
  behind = false,
  gesture,
  children,
}: {
  active: boolean;
  behind?: boolean;
  gesture?: PanGesture;
  children: ReactNode;
}) {
  const pane = (
    <View
      collapsable={gesture ? false : undefined}
      style={[
        styles.pane,
        !active && styles.inactive,
        !active && !behind && styles.hidden,
      ]}
      pointerEvents={active ? 'auto' : 'none'}
      accessibilityElementsHidden={!active}
      aria-hidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
    >
      {children}
    </View>
  );
  return gesture ? (
    <GestureDetector gesture={gesture}>{pane}</GestureDetector>
  ) : (
    pane
  );
}

const styles = StyleSheet.create({
  pane: { flex: 1 },
  inactive: StyleSheet.absoluteFill,
  hidden: {
    opacity: 0,
    ...Platform.select({
      web: { visibility: 'hidden' } as ViewStyle & { visibility: 'hidden' },
    }),
  },
});
