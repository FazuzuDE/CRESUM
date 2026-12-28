import {
  KeyboardModalHost,
  KeyboardFocusLayer,
} from './KeyboardControlsContext';
import { useLiquidPolicy } from './LiquidPolicy';
import { useAppColors } from './AppThemeProvider';
import { forwardRef, useContext, useState } from 'react';
import {
  Modal as NativeModal,
  Text as NativeText,
  TextInput as NativeTextInput,
  StyleSheet,
  type ModalProps,
  type TextProps,
  type TextInputProps,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  BackSwipeBoundary,
  useBackSwipeAction,
  type BackSwipeAction,
} from './BackSwipe';
import { useLayoutDirection } from './LayoutDirectionContext';
import { Ionicons as NativeIonicons } from '@expo/vector-icons';
import type { ComponentProps, ComponentRef } from 'react';
import { textDirectionStyle, logicalIcon } from '@/lib/i18n/direction';
import { normalizeInputDigits } from '@/lib/i18n/format';

export {
  LayoutDirectionContext,
  useLayoutDirection,
} from './LayoutDirectionContext';
export const LocalizedText = forwardRef<
  ComponentRef<typeof NativeText>,
  TextProps
>(function LocalizedText(props, ref) {
  const direction = useLayoutDirection();
  return (
    <NativeText
      {...props}
      ref={ref}
      style={[
        props.style,
        textDirectionStyle(
          direction,
          StyleSheet.flatten(props.style)?.textAlign,
        ),
      ]}
    />
  );
});
export const LocalizedTextInput = forwardRef<
  ComponentRef<typeof NativeTextInput>,
  TextInputProps
>(function LocalizedTextInput(props, ref) {
  const direction = useLayoutDirection();
  const [focused, focus] = useState(false);
  const colors = useAppColors();
  const focusLayer = useContext(KeyboardFocusLayer);
  const numeric =
    ['numeric', 'decimal-pad', 'number-pad', 'phone-pad'].includes(
      props.keyboardType ?? '',
    ) ||
    props.inputMode === 'numeric' ||
    props.inputMode === 'decimal';
  const latin =
    numeric ||
    ['email-address', 'url'].includes(props.keyboardType ?? '') ||
    props.autoComplete === 'email';
  return (
    <NativeTextInput
      cursorColor={colors.primary}
      {...props}
      onBlur={(event) => {
        focus(false);
        props.onBlur?.(event);
      }}
      ref={ref}
      onFocus={(event) => {
        focus(true);
        focusLayer?.();
        props.onFocus?.(event);
      }}
      onChangeText={
        props.onChangeText
          ? (value) =>
              props.onChangeText!(numeric ? normalizeInputDigits(value) : value)
          : undefined
      }
      style={[
        props.style,
        textDirectionStyle(
          direction,
          StyleSheet.flatten(props.style)?.textAlign,
        ),
        latin && { writingDirection: 'ltr' },
        focused && StyleSheet.flatten(props.style)?.borderWidth
          ? { borderColor: colors.primary }
          : null,
      ]}
    />
  );
});
export type LocalizedModalProps = ModalProps & { swipeBack?: BackSwipeAction };

function ModalBackAction({ action }: { action: BackSwipeAction }) {
  useBackSwipeAction(action, 'fallback');
  return null;
}

export function LocalizedModal({
  children,
  swipeBack,
  ...props
}: LocalizedModalProps) {
  const direction = useLayoutDirection();
  const { still } = useLiquidPolicy();
  const renderKeyboardHost = useContext(KeyboardModalHost);
  return (
    <NativeModal
      {...props}
      animationType={still ? 'none' : props.animationType}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <BackSwipeBoundary
          isolate
          active={props.visible !== false}
          style={{ flex: 1, direction }}
        >
          {swipeBack ? <ModalBackAction action={swipeBack} /> : null}
          {renderKeyboardHost
            ? renderKeyboardHost({ active: props.visible !== false, children })
            : children}
        </BackSwipeBoundary>
      </GestureHandlerRootView>
    </NativeModal>
  );
}
export function DirectionalIcon(props: ComponentProps<typeof NativeIonicons>) {
  const direction = useLayoutDirection();
  return (
    <NativeIonicons
      {...props}
      name={logicalIcon(props.name, direction)}
      aria-hidden={
        props['aria-hidden'] ?? (props.accessible === false ? true : undefined)
      }
    />
  );
}
