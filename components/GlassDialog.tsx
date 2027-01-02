import { Edge } from '@/components/LiquidFeedback';
import { useLiquidPolicy } from './LiquidPolicy';
import { useDialogInsets } from './popupLayout';
import { LocalizedModal as Modal } from '@/components/LayoutDirection';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassMaterial } from './GlassMaterial';
import { cardShadow, radius, spacing } from '@/lib/theme';
import { useAppColors } from './AppThemeProvider';

export function GlassDialog({
  children,
  onClose,
  visible = true,
  bottom = false,
  edgeSheet = false,
  opaque = false,
  transparency = 26.5,
  avoidKeyboard = false,
}: {
  children: ReactNode;
  onClose: () => void;
  visible?: boolean;
  bottom?: boolean;
  edgeSheet?: boolean;
  opaque?: boolean;
  transparency?: number;
  avoidKeyboard?: boolean;
}) {
  const { still } = useLiquidPolicy();
  const { dialogScrim } = useAppColors();
  const { panel, ...overlay } = useDialogInsets();
  const Overlay = avoidKeyboard ? KeyboardAvoidingView : View;
  return (
    <Modal
      animationType={still ? 'none' : 'fade'}
      transparent
      visible={visible}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <SafeAreaView style={[s.safeArea, { backgroundColor: dialogScrim }]}>
        <Overlay
          testID="glass-dialog-overlay"
          style={[
            s.overlay,
            overlay,
            bottom && { justifyContent: 'flex-end' },
            edgeSheet && { paddingHorizontal: 0, paddingBottom: 0 },
          ]}
          {...(avoidKeyboard
            ? {
                behavior:
                  Platform.OS === 'ios'
                    ? ('padding' as const)
                    : ('height' as const),
              }
            : {})}
        >
          <Pressable
            accessible={false}
            style={StyleSheet.absoluteFill}
            onPress={onClose}
          />
          <View
            testID="glass-dialog-panel"
            style={[
              s.panel,
              edgeSheet && { maxWidth: 480 },
              { paddingHorizontal: panel },
            ]}
            accessibilityViewIsModal
          >
            <GlassMaterial
              borderRadius={radius.xxl}
              transparency={transparency}
              solid={opaque}
            />
            <Edge radius={radius.xxl} rest={opaque} enter />
            {children}
          </View>
        </Overlay>
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panel: {
    ...cardShadow,
    width: '100%',
    maxWidth: 380,
    maxHeight: '100%',
    borderRadius: radius.xxl,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
});
