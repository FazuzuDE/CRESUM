import Svg, { Path } from 'react-native-svg';
import { View, type DimensionValue } from 'react-native';
import { BrandWordmark, brandWordmarkPath } from './BrandWordmark';
import {
  resolvePilotWordmark,
  type PilotPhase,
} from '@/lib/exercise-pilot-wordmark';
import type { AssetModel } from '@/lib/exercise-variant-model';

const artworkPlacements: Readonly<
  Record<string, { centerX: number; centerY: number; width: number }>
> = {
  'treadmill-walking': { centerX: 43.8, centerY: 91.15, width: 15 },
  'upright-stationary-bike': { centerX: 60, centerY: 82.7, width: 15 },
};

const aspect = 182 / 24;
const percent = (value: number): DimensionValue => `${value}%`;

const facePullOverlayMatrices: Record<
  AssetModel,
  [number, number, number, number, number, number]
> = {
  male: [0.51, 0.082, -0.038, 0.64, 134, 751],
  female: [0.5, 0.082, -0.035, 0.64, 129, 779],
};
const facePullOverlay = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  direction: 'ltr',
} as const;

export function ExerciseArtworkWordmark({
  imageKey,
  model = 'male',
  phase = 'start',
}: {
  imageKey: string;
  model?: AssetModel;
  phase?: PilotPhase;
}) {
  const pilot = resolvePilotWordmark(imageKey, model, phase);
  if (pilot)
    return (
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={facePullOverlay}
      >
        <Svg width="100%" height="100%" viewBox="0 0 1 1">
          <Path
            d={brandWordmarkPath}
            transform={`matrix(${pilot.matrixNormalized.join(' ')})`}
            fill="none"
            stroke={
              imageKey === 'machine-lateral-raise' ||
              imageKey === 'lateral-raise-machine' ||
              imageKey === 'chin-up' ||
              imageKey === 'pull-up-bar' ||
              imageKey === 'treadmill-running' ||
              imageKey === 'treadmill-machine' ||
              imageKey === 'vertical-leg-press' ||
              imageKey === 'vertical-leg-press-machine' ||
              imageKey === 'standing-leg-curl' ||
              imageKey === 'standing-leg-curl-machine' ||
              imageKey === 'glute-ham-raise' ||
              imageKey === 'glute-ham-developer' ||
              imageKey === 'seated-abdominal-crunch' ||
              imageKey === 'abdominal-crunch-machine' ||
              imageKey === 'rotary-torso' ||
              imageKey === 'rotary-torso-machine' ||
              imageKey === 'machine-seated-back-extension' ||
              imageKey === 'seated-back-extension-machine' ||
              imageKey === 'stair-climbing' ||
              imageKey === 'stair-climber' ||
              imageKey === 'selectorized-preacher-curl' ||
              imageKey === 'selectorized-preacher-machine' ||
              imageKey === 'standing-ski-erg' ||
              imageKey === 'ski-erg-machine'
                ? '#d5d9dc'
                : imageKey === 'incline-barbell-bench-press'
                  ? '#313941'
                  : '#253239'
            }
            strokeWidth={imageKey === 'incline-barbell-bench-press' ? 3.4 : 3.7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    );
  if (imageKey === 'cable-rope-face-pull')
    return (
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={facePullOverlay}
      >
        <Svg width="100%" height="100%" viewBox="0 0 887 887">
          <Path
            d={brandWordmarkPath}
            transform={`matrix(${facePullOverlayMatrices[model].join(' ')})`}
            fill="none"
            stroke="#202831"
            strokeWidth={3.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    );

  const hackSquat = imageKey === 'machine-hack-squat';
  if (imageKey === 'machine-hip-abduction' || hackSquat)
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
            d={
              hackSquat
                ? 'M333.194 757.870 L323.460 756.982 L322.760 756.973 L322.149 757.082 L321.625 757.310 L321.189 757.655 L320.841 758.119 L320.581 758.700 L320.408 759.400 L320.323 760.218 L320.073 765.481 L320.080 766.307 L320.185 767.034 L320.388 767.660 L320.689 768.186 L321.088 768.611 L321.586 768.936 L322.182 769.160 L322.877 769.284 L332.610 770.250 M342.467 771.228 L343.051 758.770 L353.805 759.751 L354.709 759.883 L355.489 760.102 L356.144 760.408 L356.674 760.801 L357.078 761.282 L357.356 761.850 L357.509 762.505 L357.535 763.248 L357.440 763.979 L357.228 764.600 L356.900 765.111 L356.455 765.513 L355.893 765.805 L355.215 765.987 L354.422 766.059 L353.513 766.022 L342.759 764.998 M351.196 765.801 L357.874 772.756 M381.343 762.264 L366.276 760.889 L365.692 773.532 L380.759 775.027 M365.984 767.209 L378.653 768.416 M405.719 764.489 L393.440 763.368 L392.676 763.349 L392.010 763.439 L391.441 763.639 L390.970 763.948 L390.595 764.367 L390.317 764.895 L390.135 765.533 L390.050 766.280 L390.067 767.036 L390.189 767.702 L390.417 768.277 L390.750 768.762 L391.190 769.156 L391.736 769.460 L392.389 769.674 L393.148 769.796 L402.134 770.652 L402.903 770.776 L403.564 770.991 L404.119 771.298 L404.566 771.697 L404.906 772.186 L405.139 772.768 L405.264 773.441 L405.281 774.205 L405.195 774.959 L405.011 775.602 L404.728 776.133 L404.347 776.553 L403.868 776.862 L403.290 777.059 L402.615 777.144 L401.842 777.118 L389.612 775.905 M414.842 765.322 L414.425 774.627 L414.438 775.504 L414.561 776.276 L414.793 776.941 L415.134 777.501 L415.586 777.955 L416.147 778.303 L416.819 778.545 L417.601 778.681 L426.864 779.600 L427.661 779.621 L428.358 779.513 L428.954 779.277 L429.450 778.913 L429.845 778.421 L430.139 777.801 L430.333 777.053 L430.425 776.178 L430.842 766.782 M439.664 780.870 L440.248 767.640 L449.385 777.061 L459.382 769.387 L458.799 782.768'
                : 'M204.997 114.834 L197.934 115.500 L197.421 115.581 L196.975 115.721 L196.598 115.919 L196.289 116.176 L196.047 116.492 L195.874 116.867 L195.770 117.301 L195.733 117.794 L195.720 120.923 L195.753 121.409 L195.854 121.822 L196.024 122.163 L196.263 122.433 L196.570 122.629 L196.946 122.754 L197.390 122.807 L197.903 122.788 L204.964 122.075 M211.933 121.372 L211.969 114.177 L219.378 113.479 L219.993 113.449 L220.526 113.482 L220.975 113.579 L221.343 113.740 L221.627 113.963 L221.830 114.250 L221.951 114.601 L221.989 115.015 L221.946 115.436 L221.822 115.810 L221.616 116.136 L221.328 116.415 L220.959 116.646 L220.508 116.829 L219.974 116.964 L219.359 117.052 L211.951 117.775 M217.780 117.206 L222.483 120.307 M237.460 111.775 L227.721 112.693 L227.680 119.783 L237.416 118.800 M227.700 116.238 L235.913 115.437 M252.479 110.360 L245.024 111.062 L244.554 111.134 L244.146 111.254 L243.800 111.423 L243.517 111.641 L243.295 111.907 L243.137 112.222 L243.040 112.586 L243.006 112.999 L243.035 113.405 L243.127 113.751 L243.281 114.036 L243.500 114.260 L243.781 114.424 L244.124 114.527 L244.531 114.569 L245.000 114.550 L250.477 114.016 L250.941 113.998 L251.342 114.040 L251.681 114.142 L251.958 114.304 L252.172 114.526 L252.324 114.809 L252.414 115.151 L252.442 115.554 L252.409 115.963 L252.314 116.323 L252.157 116.636 L251.940 116.901 L251.660 117.119 L251.320 117.288 L250.917 117.410 L250.453 117.484 L242.972 118.239 M257.878 109.851 L257.842 114.772 L257.870 115.230 L257.958 115.621 L258.108 115.944 L258.320 116.199 L258.592 116.386 L258.926 116.506 L259.321 116.558 L259.777 116.543 L265.099 116.006 L265.550 115.930 L265.941 115.799 L266.273 115.613 L266.544 115.373 L266.756 115.077 L266.909 114.727 L267.002 114.322 L267.035 113.862 L267.073 108.984 M272.267 115.282 L272.322 108.490 L277.481 112.345 L282.659 107.516 L282.601 114.239'
            }
            fill="none"
            stroke={hackSquat ? '#202831' : '#29343A'}
            strokeWidth={hackSquat ? 2.72 : 1.72}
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
