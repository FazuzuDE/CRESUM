import Svg, { Path } from 'react-native-svg';
import { View, type DimensionValue } from 'react-native';
import { BrandWordmark } from './BrandWordmark';

const artworkPlacements: Readonly<
  Record<string, { centerX: number; centerY: number; width: number }>
> = {
  'treadmill-walking': { centerX: 43.8, centerY: 91.15, width: 15 },
  'upright-stationary-bike': { centerX: 60, centerY: 82.7, width: 15 },
};

const aspect = 182 / 24;
const percent = (value: number): DimensionValue => `${value}%`;

export function ExerciseArtworkWordmark({ imageKey }: { imageKey: string }) {
  if (imageKey === 'machine-hip-abduction')
    return (
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          direction: 'ltr',
        }}
      >
        <Svg width="100%" height="100%" viewBox="0 0 887 887">
          <Path
            d="M204.997 114.834 L197.934 115.500 L197.421 115.581 L196.975 115.721 L196.598 115.919 L196.289 116.176 L196.047 116.492 L195.874 116.867 L195.770 117.301 L195.733 117.794 L195.720 120.923 L195.753 121.409 L195.854 121.822 L196.024 122.163 L196.263 122.433 L196.570 122.629 L196.946 122.754 L197.390 122.807 L197.903 122.788 L204.964 122.075 M211.933 121.372 L211.969 114.177 L219.378 113.479 L219.993 113.449 L220.526 113.482 L220.975 113.579 L221.343 113.740 L221.627 113.963 L221.830 114.250 L221.951 114.601 L221.989 115.015 L221.946 115.436 L221.822 115.810 L221.616 116.136 L221.328 116.415 L220.959 116.646 L220.508 116.829 L219.974 116.964 L219.359 117.052 L211.951 117.775 M217.780 117.206 L222.483 120.307 M237.460 111.775 L227.721 112.693 L227.680 119.783 L237.416 118.800 M227.700 116.238 L235.913 115.437 M252.479 110.360 L245.024 111.062 L244.554 111.134 L244.146 111.254 L243.800 111.423 L243.517 111.641 L243.295 111.907 L243.137 112.222 L243.040 112.586 L243.006 112.999 L243.035 113.405 L243.127 113.751 L243.281 114.036 L243.500 114.260 L243.781 114.424 L244.124 114.527 L244.531 114.569 L245.000 114.550 L250.477 114.016 L250.941 113.998 L251.342 114.040 L251.681 114.142 L251.958 114.304 L252.172 114.526 L252.324 114.809 L252.414 115.151 L252.442 115.554 L252.409 115.963 L252.314 116.323 L252.157 116.636 L251.940 116.901 L251.660 117.119 L251.320 117.288 L250.917 117.410 L250.453 117.484 L242.972 118.239 M257.878 109.851 L257.842 114.772 L257.870 115.230 L257.958 115.621 L258.108 115.944 L258.320 116.199 L258.592 116.386 L258.926 116.506 L259.321 116.558 L259.777 116.543 L265.099 116.006 L265.550 115.930 L265.941 115.799 L266.273 115.613 L266.544 115.373 L266.756 115.077 L266.909 114.727 L267.002 114.322 L267.035 113.862 L267.073 108.984 M272.267 115.282 L272.322 108.490 L277.481 112.345 L282.659 107.516 L282.601 114.239"
            fill="none"
            stroke="#29343A"
            strokeWidth={1.72}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    );
  const placement = artworkPlacements[imageKey];
  if (!placement) return null;
  const { centerX, centerY, width } = placement;
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        position: 'absolute',
        left: percent(centerX - width / 2),
        top: percent(centerY - width / aspect / 2),
        width: percent(width),
        aspectRatio: aspect,
      }}
    >
      <BrandWordmark width="100%" height="100%" color="#D5D9DC" />
    </View>
  );
}
