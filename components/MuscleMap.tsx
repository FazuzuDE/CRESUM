import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import { LocalizedText as Text } from '@/components/LayoutDirection';
import { useId, useState } from 'react';
import { useLocalization } from './LocalizationProvider';
import { Image as AtlasImage, StyleSheet, View } from 'react-native';
import Svg, {
  Defs,
  Image,
  Mask,
  ClipPath,
  Path,
  G,
  Rect,
} from 'react-native-svg';
import type { RegionalMuscleRoles } from '@/lib/exercise-muscle-roles';
import type { MuscleId } from '@/lib/exercise-taxonomy';
import {
  anatomicalAtlas,
  anatomicalGroups,
  anatomicalRegions,
  regionalAnatomicalPatches,
} from '@/lib/anatomical-muscle-map';
import { spacing, typography, muscleMapPresentation } from '@/lib/theme';

const views = ['front', 'back'] as const;
const [sourceWidth, sourceHeight] = anatomicalAtlas.canvas;
const [left, top, frontWidth, atlasHeight] =
  anatomicalAtlas.views.front.viewBox;
const atlasWidth = frontWidth + anatomicalAtlas.views.back.viewBox[2];
const atlasAspect = atlasWidth / atlasHeight;
type Bounds = readonly [
  left: number,
  top: number,
  width: number,
  height: number,
];
const atlasBounds: Bounds = [left, top, atlasWidth, atlasHeight];
// Paired viewports in the unchanged atlas coordinates.
const hipBounds: Record<(typeof views)[number], Bounds> = {
  front: [207, 375, 320, 380],
  back: [778, 375, 320, 380],
};
const shoulderBounds: Record<(typeof views)[number], Bounds> = {
  front: [122, 0, 492, 425],
  back: [693, 0, 492, 425],
};
const percent = (ratio: number): `${number}%` => `${ratio * 100}%`;
const regions = anatomicalRegions.filter((region) => region.groupId !== null);

const regionsById = new Map(
  anatomicalRegions.map((region) => [region.id, region]),
);

const source = require('../assets/muscle-map/male-anatomy-v1/source.png');

type MuscleMapData = {
  muscles: readonly { id: MuscleId; primary: number; secondary: number }[];
  regional?: RegionalMuscleRoles;
  selected?: MuscleId;
  onSelect?: (id: MuscleId) => void;
};

export function MuscleMap({
  height = muscleMapPresentation.height,
  fullWidth = false,
  focusHips = false,
  focusShoulders = false,
  ...data
}: MuscleMapData & {
  height?: number;
  fullWidth?: boolean;
  focusHips?: boolean;
  focusShoulders?: boolean;
}) {
  const s = useStyles();
  const { t } = useLocalization();
  const pairedBounds = focusHips
    ? hipBounds
    : focusShoulders
      ? shoulderBounds
      : undefined;
  const aspect = pairedBounds
    ? (pairedBounds.front[2] * 2) / pairedBounds.front[3]
    : atlasAspect;
  return (
    <View style={[s.atlas, !fullWidth && { maxWidth: height * aspect }]}>
      {pairedBounds ? (
        <View
          style={s.paired}
          testID={focusHips ? 'muscle-hip-detail' : 'muscle-shoulder-detail'}
        >
          {views.map((view) => (
            <MuscleMapCanvas
              key={view}
              {...data}
              bounds={pairedBounds[view]}
              visibleViews={[view]}
              paired
            />
          ))}
        </View>
      ) : (
        <MuscleMapCanvas {...data} bounds={atlasBounds} visibleViews={views} />
      )}
      <View testID="muscle-view-labels" style={s.row}>
        {views.map((view) => (
          <Text key={view} style={s.label}>
            {t(view === 'front' ? 'muscle.front' : 'muscle.back')}
          </Text>
        ))}
      </View>
    </View>
  );
}

function MuscleMapCanvas({
  muscles,
  regional,
  selected,
  onSelect,
  bounds,
  visibleViews,
  paired,
}: MuscleMapData & {
  bounds: Bounds;
  visibleViews: readonly (typeof views)[number][];
  paired?: boolean;
}) {
  const colors = useAppColors();
  const s = useStyles();
  const [x, y, width, height] = bounds;
  const instance = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [ready, setReady] = useState(false);
  const highlights = [
    { fill: 'transparent', opacity: 1 },
    {
      fill: colors.muscleSecondary,
      opacity: muscleMapPresentation.secondaryOpacity,
    },
    {
      fill: colors.musclePrimary,
      opacity: muscleMapPresentation.primaryOpacity,
    },
    {
      fill: colors.musclePrimaryShade,
      opacity: muscleMapPresentation.selectedOpacity,
    },
  ] as const;
  const role = (id: MuscleId) => {
    const value = muscles.find((m) => m.id === id);
    if (
      selected === id &&
      (id !== 'glutes' || !regional || value?.primary || value?.secondary)
    )
      return 3;
    return value?.primary ? 2 : value?.secondary ? 1 : 0;
  };
  const upperRole = role('upper-back'),
    trapsRole = role('traps');
  const projectionWins = upperRole > 0 && upperRole >= trapsRole;
  const cutout =
    upperRole && trapsRole
      ? {
          occluded: projectionWins ? 'traps' : 'upper-back',
          occluder: projectionWins ? 'upper-back' : 'traps',
        }
      : undefined;
  // Keep the visible winning projection above even neutral selectable traps.
  const groups = paired
    ? anatomicalGroups.filter(({ id }) => role(id) > 0)
    : projectionWins
      ? [
          ...anatomicalGroups.filter((g) => g.id !== 'upper-back'),
          ...anatomicalGroups.filter((g) => g.id === 'upper-back'),
        ]
      : anatomicalGroups;
  const regionalHighlights = [
    ...(regional?.secondary.map((id) => ({ id, level: 1 as const })) ?? []),
    ...(regional?.primary.map((id) => ({ id, level: 2 as const })) ?? []),
  ]
    .flatMap(({ id, level }) =>
      regionalAnatomicalPatches[id].map((patchId) => {
        const patch = regionsById.get(patchId)!;
        const parent = patch.groupId;
        return {
          patch,
          parent,
          level: parent && selected === parent ? (3 as const) : level,
        };
      }),
    )
    .filter(({ parent, level }) => !parent || level > role(parent));
  const overridden = new Set(regionalHighlights.map(({ patch }) => patch.id));
  const prefix = `anatomy${instance}`;
  const regionalClips =
    paired && groups.length === 0
      ? new Set(
          regionalHighlights
            .filter(({ patch }) =>
              visibleViews.some((view) => view === patch.view),
            )
            .map(({ patch }) => patch.clipId),
        )
      : undefined;
  // The native Image reports readiness for both fresh and cached artwork.
  return (
    <View
      style={[
        s.canvas,
        paired ? s.panel : s.fullCanvas,
        { aspectRatio: width / height },
      ]}
      pointerEvents={ready ? 'auto' : 'none'}
    >
      <AtlasImage
        source={source}
        accessible={false}
        fadeDuration={0}
        resizeMode="stretch"
        onLoad={() => setReady(true)}
        style={[
          s.source,
          {
            left: percent(-x / width),
            top: percent(-y / height),
            width: percent(sourceWidth / width),
            height: percent(sourceHeight / height),
          },
          !ready && s.loading,
        ]}
      />
      <Svg
        width="100%"
        height="100%"
        viewBox={bounds.join(' ')}
        preserveAspectRatio="none"
        accessible={false}
        opacity={ready ? 1 : 0}
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          {cutout ? (
            <Mask
              id={`${prefix}role-occlusion`}
              testID="anatomical-role-occlusion-back"
              maskUnits="userSpaceOnUse"
              maskContentUnits="userSpaceOnUse"
              maskType="luminance"
              x={0}
              y={0}
              width={sourceWidth}
              height={sourceHeight}
            >
              <Rect
                x={0}
                y={0}
                width={sourceWidth}
                height={sourceHeight}
                fill="white"
              />
              {regions
                .filter(
                  (r) => r.view === 'back' && r.groupId === cutout.occluder,
                )
                .map((r) => (
                  <Path
                    key={r.id}
                    d={r.path}
                    transform={r.transform || undefined}
                    fill="black"
                  />
                ))}
            </Mask>
          ) : null}
          {anatomicalAtlas.clips
            .filter((clip) => !regionalClips || regionalClips.has(clip.id))
            .map((clip) => (
              <Mask
                key={clip.id}
                id={`${prefix}${clip.id}`}
                maskUnits="userSpaceOnUse"
                maskContentUnits="userSpaceOnUse"
                maskType="luminance"
                x={0}
                y={0}
                width={sourceWidth}
                height={sourceHeight}
              >
                <Image
                  href={clip.image}
                  x={0}
                  y={0}
                  width={sourceWidth}
                  height={sourceHeight}
                />
              </Mask>
            ))}
          {regions
            .filter((r) => !regionalClips && r.partitionPath)
            .map((r) => (
              <ClipPath key={r.id} id={`${prefix}${r.id}`}>
                <Path d={r.partitionPath!} />
              </ClipPath>
            ))}
        </Defs>
        {visibleViews.map((view) => (
          <G key={view}>
            {groups.map((group) => {
              const parts = regions.filter(
                (r) =>
                  r.view === view &&
                  r.groupId === group.id &&
                  !overridden.has(r.id),
              );
              if (!parts.length) return null;
              const highlight = highlights[role(group.id)];
              return (
                <G
                  key={group.id}
                  testID={`anatomical-group-${view}-${group.id}`}
                  opacity={highlight.opacity}
                  mask={
                    view === 'back' && cutout?.occluded === group.id
                      ? `url(#${prefix}role-occlusion)`
                      : undefined
                  }
                >
                  {parts.map((r) => (
                    <G
                      key={r.id}
                      mask={r.clipId ? `url(#${prefix}${r.clipId})` : undefined}
                    >
                      <Path
                        testID={`anatomical-region-${r.id}`}
                        d={r.path}
                        transform={r.transform || undefined}
                        clipPath={
                          r.partitionPath ? `url(#${prefix}${r.id})` : undefined
                        }
                        fill={highlight.fill}
                        onPress={
                          onSelect ? () => onSelect(group.id) : undefined
                        }
                      />
                    </G>
                  ))}
                </G>
              );
            })}
            {regionalHighlights
              .filter(({ patch }) => patch.view === view)
              .map(({ patch, parent, level }) => (
                <Path
                  key={patch.id}
                  testID={`anatomical-region-${patch.id}`}
                  d={patch.path}
                  transform={patch.transform || undefined}
                  mask={
                    patch.clipId ? `url(#${prefix}${patch.clipId})` : undefined
                  }
                  fill={highlights[level].fill}
                  opacity={highlights[level].opacity}
                  stroke={
                    patch.representation ===
                    'schematic-projection-beneath-trapezius'
                      ? highlights[level].fill
                      : undefined
                  }
                  strokeWidth={
                    patch.representation ===
                    'schematic-projection-beneath-trapezius'
                      ? 2
                      : undefined
                  }
                  strokeDasharray={
                    patch.representation ===
                    'schematic-projection-beneath-trapezius'
                      ? [4, 3]
                      : undefined
                  }
                  onPress={
                    parent && onSelect ? () => onSelect(parent) : undefined
                  }
                />
              ))}
          </G>
        ))}
      </Svg>
    </View>
  );
}
const useStyles = createThemedStyles((colors) => ({
  atlas: { alignSelf: 'center', width: '100%' },
  canvas: {
    direction: 'ltr',
    overflow: 'hidden',
  },
  paired: { direction: 'ltr', flexDirection: 'row', gap: spacing.xxs },
  panel: { flex: 1 },
  fullCanvas: { width: '100%' },
  source: { position: 'absolute' },
  loading: { opacity: 0 },
  row: { direction: 'ltr', flexDirection: 'row', paddingTop: spacing.xxs },
  label: {
    flex: 1,
    ...typography.footnote,
    color: colors.textSecondary,
    textAlign: 'center',
  },
}));
