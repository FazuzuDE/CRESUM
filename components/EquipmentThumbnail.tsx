import { Image, View, type ImageSourcePropType } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { brandWordmarkPath } from './BrandWordmark';

type WordmarkPlacement = {
  matrix: readonly [number, number, number, number, number, number];
  stroke: string;
  strokeWidth: number;
};

// Only unbranded bitmaps need a vector overlay. The approved gray crossover
// and combination station already include their exact reviewed wordmarks.
const wordmarks: Readonly<Record<string, WordmarkPlacement>> = {
  'compact-dual-adjustable-cable-station': {
    matrix: [0, -0.65, 0.65, 0, 248.2, 325.15],
    stroke: '#e4e6e8',
    strokeWidth: 3.7,
  },
  'lying-leg-curl-machine': {
    matrix: [0.52, 0, 0, 0.52, 253.68, 92.76],
    stroke: '#d5d9dc',
    strokeWidth: 3.7,
  },
  'plate-loaded-high-row-machine': {
    matrix: [0, -0.42, 0.42, 0, 201.96, 373.22],
    stroke: '#d5d9dc',
    strokeWidth: 3.7,
  },
};

export function equipmentWordmark(id: string): WordmarkPlacement | undefined {
  return Object.hasOwn(wordmarks, id) ? wordmarks[id] : undefined;
}

export function EquipmentThumbnail({
  id,
  size,
  source,
}: {
  id: string;
  size: number;
  source: ImageSourcePropType;
}) {
  const logo = equipmentWordmark(id);
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        maxWidth: '100%',
        aspectRatio: 1,
        direction: 'ltr',
      }}
    >
      <Image
        accessible={false}
        source={source}
        resizeMode="contain"
        style={{ width: '100%', height: '100%' }}
      />
      {logo ? (
        <Svg
          accessible={false}
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, start: 0 }}
          width="100%"
          height="100%"
          viewBox="0 0 512 512"
        >
          <Path
            d={brandWordmarkPath}
            transform={[{ matrix: [...logo.matrix] }]}
            fill="none"
            stroke={logo.stroke}
            strokeWidth={logo.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      ) : null}
    </View>
  );
}
