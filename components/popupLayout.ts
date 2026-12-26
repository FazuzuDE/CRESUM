import { useWindowDimensions } from 'react-native';
import { spacing } from '@/lib/theme';

// Interpolate only whitespace between the narrow and reference phones.
// Layout units are independent of pixel density and text scaling.
export function popupInset(width: number, regular: number = spacing.md) {
  const ratio = Math.max(0, Math.min(1, (width - 320) / (398 - 320)));
  return Math.round(spacing.sm + (regular - spacing.sm) * ratio);
}

export function stackPopupControls(width: number, fontScale: number) {
  return width < 320 || fontScale > 1.2;
}

export function useSheetInset() {
  return popupInset(useWindowDimensions().width);
}

export function useDialogInsets() {
  const { width, height } = useWindowDimensions();
  return {
    paddingHorizontal: popupInset(width, spacing.lg),
    paddingVertical: height < 700 ? spacing.sm : spacing.lg,
    panel: popupInset(width),
  };
}

export function useDialogWheelStyle() {
  const { height } = useWindowDimensions();
  return {
    height: Math.min(220, Math.round(height * 0.32)),
    minHeight: 44,
    flexShrink: 1,
  };
}
