import Svg, { Path } from 'react-native-svg';

// One decorative keyboard for system and inline input. The button owns the label.
export function KeyboardGlyph({
  hide,
  color,
  size = 24,
}: {
  hide: boolean;
  color: string;
  size?: number;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessible={false}
      aria-hidden
    >
      <Path
        d={
          hide
            ? 'M3 8v9a2 2 0 0 0 2 2h13M7 6h12a2 2 0 0 1 2 2v8M7 11h.01m3 0h.01m4 0h.01m3 0h.01M8 15h7M3 3l18 18'
            : 'M5 6h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM7 11h.01m3 0h.01m4 0h.01m3 0h.01M8 15h7'
        }
        fill="none"
        stroke={color}
        strokeWidth={(1.75 * 24) / size}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
