import { useRawFace } from './RawPerformance';
import { useMemo } from 'react';
import {
  Image,
  Pressable,
  View,
  useWindowDimensions,
  type GestureResponderEvent,
} from 'react-native';
import Svg, { Polyline, Circle, Line, Text as SvgText } from 'react-native-svg';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import { useAppColors, createThemedStyles } from './AppThemeProvider';
import { spacing, radius, typography } from '@/lib/theme';
import {
  illustratedExerciseEquipment,
  verifiedEquipmentPreview,
} from '@/lib/exercise-equipment-catalog';
import { ExerciseArtwork } from './ExerciseArtwork';
import { KettlebellCatalogArtwork } from './KettlebellCatalogArtwork';
import { catalogArtwork } from './equipmentArtwork';
import { EquipmentThumbnail, equipmentWordmark } from './EquipmentThumbnail';
import { findExercise } from '@/lib/exercise-library';
import { formatDate, formatNumber, formatLocaleTag } from '@/lib/i18n/format';
import { catalogLabel } from '@/lib/i18n/catalog';
import type { Translate } from '@/lib/i18n/messages';
import type { AppLocale } from '@/lib/i18n/registry';
import type { WorkoutSession } from '@/lib/workout-model';
import type { WidgetSize } from '@/lib/widget-layout';
import {
  projectMetric,
  projectBilateralReps,
  bilateralRepChart,
  type BilateralReps,
  type Metric,
  type MetricWindow,
  type MetricKind,
} from '@/lib/widget-metrics';

function minuteUnit(locale: AppLocale) {
  try {
    return (
      new Intl.NumberFormat(formatLocaleTag(locale), {
        style: 'unit',
        unit: 'minute',
        unitDisplay: 'short',
      })
        .formatToParts(1)
        .find((p) => p.type === 'unit')?.value ?? 'min'
    );
  } catch {
    return 'min';
  }
}
export function metricKind(t: Translate, k: MetricKind) {
  switch (k) {
    case 'weight':
      return t('stats.topWeight');
    case 'estimate':
      return t('progress.estimated');
    case 'reps':
      return t('workout.tableReps');
    case 'cardio':
      return t('activity.cardio');
    case 'duration':
      return t('activity.duration', { time: '' }).trim();
    case 'volume':
      return t('home.totalVolume');
    case 'sets':
      return t('stats.completed');
    case 'workouts':
      return t('stats.workouts');
  }
}
export function metricTitle(t: Translate, locale: AppLocale, spec: Metric) {
  const ex = spec.exercise && findExercise(spec.exercise);
  return ex
    ? catalogLabel(locale, 'exercise', ex.id, ex.name)
    : metricKind(t, spec.kind);
}
// Display compact names on featured cards. Search and accessibility keep the full library label.
export function featuredTitle(
  t: Translate,
  exercise: string | undefined,
  fallback: string,
) {
  switch (exercise) {
    case 'barbell-bench-press':
      return t('widget.bench');
    case 'lat-pulldown':
      return t('widget.pulldown');
    case 'treadmill-running':
      return t('widget.treadmill');
    default:
      return fallback;
  }
}
export function windowTitle(t: Translate, p: MetricWindow) {
  if (p === '8W') return t('progress.eightWeeks');
  return p === '4W' ? t('muscle.four') : t(`progress.period.${p}`);
}
// Prefer station images to individual pieces of equipment.
const accessories = new Set([
  'ankle-strap',
  'barbell',
  'bench',
  'dumbbell',
  'ez-bar',
  'glute-ham-developer',
  'resistance-band',
  'short-straight-bar',
  'single-handle',
  'standing-leg-curl-machine',
  'step-platform',
  'rope',
  'vertical-leg-press-machine',
]);
function equipmentArt(id: string, selection?: readonly string[]) {
  const preview =
    selection === undefined ? verifiedEquipmentPreview(id) : undefined;
  const keys = selection ?? illustratedExerciseEquipment(id);
  for (const key of preview ? [preview, ...keys] : keys) {
    const source = accessories.has(key) ? undefined : catalogArtwork[key];
    if (source) return { id: key, source };
  }
  // Older equipment packs had opaque backgrounds. The catalogue now
  // ships transparent replacements. Keep the same fallback as the plan.
  const key = keys.find((k) => catalogArtwork[k]);
  const source = key && catalogArtwork[key];
  return key && source ? { id: key, source } : undefined;
}
export function equipmentSource(id: string) {
  return equipmentArt(id)?.source;
}
// Assemble the same two offline catalogue layers for a flat bench press
// in the plan, widget picker, dashboard and editing states.
function BenchPress({ size }: { size: number }) {
  return (
    <View
      testID="bench-press-equipment"
      style={{ width: size, height: size, direction: 'ltr' }}
    >
      <View
        style={{
          position: 'absolute',
          left: size * 0.49,
          top: size * 0.2,
          height: size * 0.42,
          width: size * 0.033,
          backgroundColor: '#989897',
        }}
      />
      <Image
        accessible={false}
        resizeMode="contain"
        source={catalogArtwork.bench}
        style={{
          width: size * 0.81,
          height: size * 0.81,
          position: 'absolute',
          top: size * 0.24,
          left: 0,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: size * 0.79,
          top: size * 0.24,
          height: size * 0.5,
          width: size * 0.035,
          backgroundColor: '#bbbcb9',
        }}
      />
      <Image
        accessible={false}
        resizeMode="contain"
        source={catalogArtwork.barbell}
        style={{
          width: size * 0.7,
          height: size * 0.7,
          position: 'absolute',
          top: -size * 0.14,
          left: size * 0.3,
          transform: [{ scaleX: -1 }],
        }}
      />
    </View>
  );
}
export function PlanArtwork({
  selection,
  exercise,
  size,
}: {
  selection?: string[];
  exercise: string;
  size: number;
}) {
  const keys = selection ?? illustratedExerciseEquipment(exercise);
  if (
    exercise === 'barbell-bench-press' &&
    keys.includes('barbell') &&
    keys.includes('bench')
  )
    return <BenchPress size={size} />;
  const machine = equipmentArt(exercise, selection);
  if (machine) return <EquipmentThumbnail {...machine} size={size} />;
  if (keys.includes('kettlebell'))
    return <KettlebellCatalogArtwork size={size} />;
  const imageKey = findExercise(exercise)?.imageKey;
  return imageKey ? <ExerciseArtwork size={size} imageKey={imageKey} /> : null;
}
export function MetricArt({ spec, size }: { spec: Metric; size: number }) {
  const c = useAppColors();
  if (spec.exercise === 'barbell-bench-press')
    return <BenchPress size={size} />;
  const item = spec.exercise ? equipmentArt(spec.exercise) : undefined;
  if (item && equipmentWordmark(item.id)) {
    return <EquipmentThumbnail id={item.id} source={item.source} size={size} />;
  }
  const src =
    item?.source ??
    (!spec.exercise && spec.kind === 'volume'
      ? require('../assets/widget-volume.webp')
      : undefined);
  return src ? (
    <Image
      accessible={false}
      source={src}
      style={{ width: size, height: size, maxWidth: '100%' }}
      resizeMode="contain"
    />
  ) : (
    <Icon
      name={
        spec.kind === 'duration'
          ? 'time-outline'
          : spec.kind === 'workouts'
            ? 'calendar-outline'
            : 'barbell-outline'
      }
      color={c.primary}
      size={Math.min(size, spacing.xxl)}
    />
  );
}
export type MetricData = { history: readonly WorkoutSession[]; now: number };
export function MetricWidget({
  data,
  spec,
  size = 'medium',
  rawHome = false,
  pairedRaw = false,
  edit,
  detailVisible,
  frame,
  expanded = false,
  onToggle,
}: {
  data: MetricData;
  spec: Metric;
  size?: WidgetSize;
  detailVisible?: boolean;
  rawHome?: boolean | 'menu' | 'progress';
  pairedRaw?: boolean;
  frame?: { width: number; height: number };
  expanded?: boolean;
  onToggle?: () => void;
  edit?: (event: GestureResponderEvent) => void;
}) {
  const { t, locale } = useLocalization();
  const { mass } = useWeightUnits();
  const c = useAppColors(),
    s = styles();

  const face = useRawFace(!!rawHome || pairedRaw);
  const { fontScale } = useWindowDimensions();
  const { history, now } = data;
  const { points, value, delta, ratio } = useMemo(
    () => projectMetric(history, spec, now),
    [history, spec, now],
  );
  const bilateral = useMemo(
    () => projectBilateralReps(history, spec, now),
    [history, spec, now],
  );
  if (bilateral)
    return (
      <BilateralRepsWidget
        spec={spec}
        result={bilateral}
        size={size}
        frame={frame}
        face={face}
        expanded={expanded}
        detailVisible={detailVisible}
        onToggle={onToggle}
        edit={edit}
      />
    );
  const title = metricTitle(t, locale, spec),
    period = windowTitle(t, spec.period);
  const kind = metricKind(t, spec.kind);
  const name = title === kind ? title : title + ' · ' + kind;
  const time = spec.kind === 'cardio' || spec.kind === 'duration';
  const count =
    spec.kind === 'workouts' || spec.kind === 'sets' || spec.kind === 'reps';
  function measure(n: number) {
    if (!time && !count) return mass(n);
    return {
      value: formatNumber(locale, n, { maximumFractionDigits: 2 }),
      weightUnit: time ? minuteUnit(locale) : '',
    };
  }
  const current = value === undefined ? undefined : measure(value);
  const amount = delta === undefined ? undefined : measure(Math.abs(delta));
  const sign = delta === undefined || delta === 0 ? '' : delta < 0 ? '−' : '+';
  const change = amount
    ? sign + amount.value + (amount.weightUnit ? ' ' + amount.weightUnit : '')
    : '—';
  const percent =
    ratio !== undefined && Number.isFinite(ratio)
      ? sign +
        formatNumber(locale, Math.abs(ratio), {
          style: 'percent',
          maximumFractionDigits: 1,
        })
      : undefined;
  const color =
    delta === undefined || delta === 0
      ? c.textSecondary
      : delta < 0
        ? c.danger
        : c.accentText;
  const icon = size === 'icon' && !expanded;
  const column = size === 'column' && !expanded;
  const strip = size === 'strip' && !expanded;
  const small = size === 'small' && !expanded;
  const fixed = frame && !expanded;
  const side = frame?.width ?? 100;
  const spark =
    rawHome &&
    fixed &&
    !spec.exercise &&
    points.length > 1 &&
    (small || size === 'medium');
  const chart = size === 'large' || expanded;
  const dates = (n: number) =>
    formatDate(locale, n, { day: 'numeric', month: 'short' });
  const min = points.reduce((v, p) => Math.min(v, p.value), Infinity),
    max = points.reduce((v, p) => Math.max(v, p.value), -Infinity);
  const last = points.length - 1;
  const coords =
    chart || spark
      ? points.map((p, i) => [
          4 + (i * 292) / Math.max(1, last),
          max === min ? 50 : 94 - (88 * (p.value - min)) / (max - min),
        ])
      : [];
  const desc = [
    name,
    current?.value ?? t('volume.noData'),
    current?.weightUnit,
    change,
    percent,
    period,
  ]
    .filter(Boolean)
    .join(' · ');
  const raw = rawHome && fixed && (small || size === 'medium');
  const progress = rawHome === 'progress';
  const menu = rawHome === 'menu' && small;
  const scale = frame ? Math.min(frame.height / 178, 1.22) : 1;
  const trend = (
    <Text
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.55}
      maxFontSizeMultiplier={1}
      style={[
        icon ? s.tiny : s.delta,
        raw && [
          face,
          {
            fontSize: (menu ? 12 : small ? 15 : 19) * scale,
            lineHeight: (small ? 20 : 26) * scale,
          },
        ],
        { color },
      ]}
    >
      {change}
      {percent ? (menu ? ' │' : ' │ ') + percent : ''}
    </Text>
  );
  const artSize =
    raw && frame
      ? progress && !small
        ? Math.min(frame.height, frame.width * 0.49)
        : frame.height * (small ? (menu ? 0.76 : 0.43) : 1)
      : frame
        ? Math.max(
            18,
            Math.min(
              frame.width - 8,
              icon
                ? frame.height - 41
                : strip
                  ? frame.height - 16
                  : small
                    ? frame.height - 100
                    : frame.height * (chart ? 0.45 : 0.76),
            ),
          )
        : 112;
  const art = (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        width: artSize,
        height: artSize,
      }}
    >
      <MetricArt spec={spec} size={artSize} />
    </View>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={desc}
      accessibilityState={{ expanded: detailVisible ?? expanded }}
      onLongPress={edit}
      disabled={!onToggle}
      onPress={onToggle}
      style={({ pressed }) => [
        s.card,
        progress && { backgroundColor: c.background },
        icon && s.icon,
        fixed && {
          height: frame.height,
          width: frame.width,
          overflow: 'hidden',
          padding: icon ? 3 : spacing.xs,
          justifyContent: 'center',
        },
        pressed && { opacity: 0.8 },
      ]}
    >
      {raw && frame ? (
        <View
          style={{ flex: 1, justifyContent: small ? 'flex-end' : 'center' }}
        >
          <View
            style={{
              position: 'absolute',
              top:
                progress && !small
                  ? (frame.height - artSize) / 2 - spacing.xs
                  : -spacing.xs,
              end: small ? 0 : -spacing.xs,
              start: small ? 0 : undefined,
              alignItems: 'center',
            }}
          >
            {spark ? (
              <View
                style={{
                  width: frame.width * (small ? 0.76 : 0.4),
                  height: frame.height * (small ? 0.23 : 0.5),
                  marginTop: frame.height * (small ? 0.08 : 0.25),
                  marginEnd: small ? 0 : spacing.md,
                }}
              >
                <Svg
                  width="100%"
                  height="100%"
                  viewBox="-4 -4 308 108"
                  preserveAspectRatio="none"
                >
                  <Polyline
                    points={coords.map((p) => p.join(',')).join(' ')}
                    fill="none"
                    stroke={c.primary}
                    strokeWidth={5}
                  />
                  {coords.map(([x, y], i) =>
                    i === 0 || i === last || coords.length <= 12 ? (
                      <Circle key={i} cx={x} cy={y} r={8} fill={c.primary} />
                    ) : null,
                  )}
                </Svg>
              </View>
            ) : (
              art
            )}
          </View>
          <View
            style={{
              flexDirection: menu ? 'row' : 'column',
              alignItems: menu ? 'center' : 'stretch',
              width: small ? '100%' : '52%',
              paddingStart: small ? spacing.xxs : spacing.xs,
            }}
          >
            {!menu ? (
              <Text
                adjustsFontSizeToFit
                numberOfLines={1}
                maxFontSizeMultiplier={1}
                style={[
                  s.name,
                  face,
                  {
                    fontSize: (small ? 18 : progress ? 27 : 21) * scale,
                    lineHeight: (small ? 25 : progress ? 37 : 33) * scale,
                  },
                ]}
              >
                {progress ? featuredTitle(t, spec.exercise, title) : title}
              </Text>
            ) : null}
            <Text
              adjustsFontSizeToFit
              numberOfLines={1}
              maxFontSizeMultiplier={1}
              style={[
                s.value,
                face,
                {
                  fontSize: (small ? 32 : 52) * scale,
                  lineHeight: (small ? 39 : 67) * scale,
                },
                menu && { maxWidth: '44%' },
              ]}
            >
              {current?.value ?? '—'}
              {current?.weightUnit ? (
                <Text
                  style={{
                    fontSize: (small ? 14 : progress ? 30 : 22) * scale,
                    color: c.textPrimary,
                  }}
                >
                  {' ' + current.weightUnit}
                </Text>
              ) : null}
            </Text>
            <View
              style={[
                menu && {
                  flex: 1,
                  borderStartWidth: 1,
                  borderColor: c.separator,
                  paddingStart: spacing.xxs,
                  marginStart: spacing.xxs,
                },
                small && !menu && { paddingEnd: spacing.md },
              ]}
            >
              {trend}
              <Text
                adjustsFontSizeToFit
                numberOfLines={1}
                maxFontSizeMultiplier={1}
                style={[
                  s.sub,
                  {
                    fontSize: (small ? 13 : 17) * scale,
                    lineHeight: (small ? 17 : 24) * scale,
                  },
                ]}
              >
                {period}
              </Text>
            </View>
          </View>
        </View>
      ) : fixed && !icon ? (
        <>
          <View
            style={{
              flexDirection: small || column ? 'column' : 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: spacing.xxs,
            }}
          >
            <View
              style={{
                flexShrink: 1,
                alignSelf: 'stretch',
                justifyContent: 'center',
              }}
            >
              <Text
                numberOfLines={column ? 3 : 1}
                maxFontSizeMultiplier={1.1}
                style={s.name}
                adjustsFontSizeToFit
              >
                {title}
              </Text>
              {!small && !strip && title !== kind ? (
                <Text numberOfLines={column ? 2 : 1} style={s.sub}>
                  {kind}
                </Text>
              ) : null}
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                maxFontSizeMultiplier={1.1}
                style={[s.value, (strip || small || column) && s.number]}
              >
                {current
                  ? [current.value, current.weightUnit].join(' ').trim()
                  : '—'}
              </Text>
              {!strip ? (
                <>
                  {trend}
                  <Text numberOfLines={1} adjustsFontSizeToFit style={s.sub}>
                    {period}
                  </Text>
                </>
              ) : null}
            </View>
            {strip ? (
              <View style={{ flexShrink: 1 }}>
                {trend}
                <Text numberOfLines={1} style={s.sub}>
                  {period}
                </Text>
              </View>
            ) : null}
            {art}
          </View>
          {chart && points.length > 0 ? (
            <>
              <Svg
                width="100%"
                height={side * 0.35}
                viewBox="0 0 300 100"
                preserveAspectRatio="none"
              >
                <Polyline
                  points={coords.map((p) => p.join(',')).join(' ')}
                  fill="none"
                  stroke={c.primary}
                  strokeWidth={2.5}
                />
                <Circle
                  cx={coords[last][0]}
                  cy={coords[last][1]}
                  r={3}
                  fill={c.primary}
                />
              </Svg>
              <View style={s.axis}>
                <Text style={s.sub}>{dates(points[0].time)}</Text>
                <Text style={s.sub}>{dates(points[last].time)}</Text>
              </View>
            </>
          ) : null}
        </>
      ) : icon ? (
        <>
          {art}
          <View style={s.bottom}>
            <View style={s.left}>
              <Text
                adjustsFontSizeToFit
                numberOfLines={1}
                minimumFontScale={0.65}
                maxFontSizeMultiplier={1}
                style={s.number}
              >
                {current?.value ?? '—'}
              </Text>
              {current?.weightUnit ? (
                <Text
                  maxFontSizeMultiplier={1}
                  numberOfLines={1}
                  style={s.tiny}
                >
                  {current.weightUnit}
                </Text>
              ) : null}
            </View>
            <View style={s.right}>
              {trend}
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                maxFontSizeMultiplier={1}
                style={[s.tiny, { color: c.textSecondary }]}
              >
                {period}
              </Text>
            </View>
          </View>
        </>
      ) : (
        <>
          <View
            style={[
              s.body,
              (small || fontScale > 1.3) && { flexDirection: 'column' },
            ]}
          >
            <View style={s.copy}>
              <Text style={s.name}>{title}</Text>
              {title !== kind ? <Text style={s.sub}>{kind}</Text> : null}
              <Text style={s.value}>
                {current
                  ? [current.value, current.weightUnit].join(' ').trim()
                  : t('volume.noData')}
              </Text>
              {trend}
              <Text style={s.sub}>{period}</Text>
            </View>
            {art}
          </View>
          {chart && points.length > 0 ? (
            <>
              <Svg
                width="100%"
                height={spacing.xxxl * 3}
                viewBox="0 0 300 100"
                preserveAspectRatio="none"
              >
                <Polyline
                  points={coords.map((p) => p.join(',')).join(' ')}
                  fill="none"
                  stroke={c.primary}
                  strokeWidth={2.5}
                />
                {coords.map(([x, y], i) =>
                  i === 0 || i === last || coords.length <= 16 ? (
                    <Circle key={i} cx={x} cy={y} r={3} fill={c.primary} />
                  ) : null,
                )}
              </Svg>
              <View style={s.axis}>
                <Text style={s.sub}>{dates(points[0].time)}</Text>
                <Text style={s.sub}>{dates(points[last].time)}</Text>
              </View>
              {!spec.exercise ? (
                <Text style={s.sub}>{t('progress.vsPrevious')}</Text>
              ) : null}
            </>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

function BilateralRepsWidget({
  spec,
  result,
  size,
  frame,
  face,
  expanded,
  detailVisible,
  onToggle,
  edit,
}: {
  spec: Metric;
  result: BilateralReps;
  size: WidgetSize;
  frame?: { width: number; height: number };
  face: ReturnType<typeof useRawFace>;
  expanded: boolean;
  detailVisible?: boolean;
  onToggle?: () => void;
  edit?: (event: GestureResponderEvent) => void;
}) {
  const { t, locale } = useLocalization();
  const c = useAppColors();
  const s = bilateralStyles();
  const fixed = !!frame && !expanded;
  const icon = fixed && size === 'icon';
  const column = fixed && size === 'column';
  const strip = fixed && size === 'strip';
  const small = fixed && size === 'small';
  const miniature = icon || strip;
  const title = metricTitle(t, locale, spec);
  const period = windowTitle(t, spec.period);
  const header = t('stats.sidePeaks');
  const date = (time: number) =>
    formatDate(locale, time, { day: 'numeric', month: 'short' });
  const number = (value: number) =>
    formatNumber(locale, value, { maximumFractionDigits: 0 });
  const pairedTime = result.left.points.at(-1)!.time;
  const stale =
    result.latestUnpaired !== undefined && result.latestUnpaired > pairedTime;
  const asOf = t('wrapped.asOf', { date: date(pairedTime) });
  const warning = t('stats.unpairedReps');
  const sides = [
    { key: 'left', label: t('entry.phLeft'), series: result.left },
    { key: 'right', label: t('entry.phRight'), series: result.right },
  ] as const;
  const trend = (series: BilateralReps['left']) => {
    const { delta, ratio } = series;
    if (delta === undefined) return '—';
    const sign = delta < 0 ? '−' : delta > 0 ? '+' : '';
    const amount = sign + number(Math.abs(delta));
    const rate =
      ratio === undefined || !Number.isFinite(ratio)
        ? undefined
        : sign +
          formatNumber(locale, Math.abs(ratio), {
            style: 'percent',
            maximumFractionDigits: 1,
          });
    return rate === undefined ? amount : amount + ' · ' + rate;
  };
  const labels = sides.map(({ label, series }) =>
    [label, number(series.value!), trend(series)].join(' · '),
  );
  const desc = [
    title,
    header,
    ...labels,
    period,
    asOf,
    result.latestUnpaired !== undefined ? warning : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
  const showArt =
    !!frame && fixed && !miniature && !small && !column && frame.width >= 250;
  const artSize =
    frame && showArt ? Math.min(frame.height * 0.7, frame.width * 0.31) : 0;
  const showTrend = !miniature;
  const chart = expanded ? bilateralRepChart(result.sessions) : undefined;
  const context = stale ? asOf : period;
  const chartTitle = t('chart.title', { measure: t('entry.phReps') });
  const anchors = { first: 'start', last: 'end', middle: 'middle' } as const;
  return (
    <Pressable
      testID="bilateral-reps"
      accessibilityRole="button"
      accessibilityLabel={desc}
      accessibilityState={{ expanded: detailVisible ?? expanded }}
      onLongPress={edit}
      onPress={onToggle}
      disabled={!onToggle}
      style={({ pressed }) => [
        s.card,
        fixed &&
          frame && {
            width: frame.width,
            height: frame.height,
            overflow: 'hidden',
            padding: icon || column ? spacing.xxs : spacing.xs,
          },
        miniature && { gap: 2 },
        pressed && { opacity: 0.8 },
      ]}
    >
      {!icon ? (
        <Text
          numberOfLines={fixed ? (column ? 3 : 1) : undefined}
          adjustsFontSizeToFit={fixed}
          maxFontSizeMultiplier={fixed ? 1.1 : undefined}
          style={[s.title, face, strip && s.compactTitle]}
        >
          {title}
        </Text>
      ) : null}
      {!miniature ? (
        <Text
          numberOfLines={fixed ? (column ? 3 : 2) : undefined}
          adjustsFontSizeToFit={fixed}
          maxFontSizeMultiplier={fixed ? 1.1 : undefined}
          style={s.sub}
        >
          {header}
        </Text>
      ) : null}
      <View
        style={[
          s.content,
          fixed && { flex: 1 },
          column && { flexDirection: 'column' },
        ]}
      >
        <View
          style={[
            s.sides,
            column && { flexDirection: 'column', justifyContent: 'center' },
          ]}
        >
          {sides.map(({ key, label, series }, index) => (
            <View
              key={key}
              testID={'bilateral-reps-' + key}
              style={[
                s.side,
                icon && s.iconSide,
                index === 1 && (column ? s.dividerTop : s.dividerStart),
              ]}
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit={fixed}
                maxFontSizeMultiplier={fixed ? 1.1 : undefined}
                style={[s.sub, miniature && s.tiny]}
              >
                {label}
              </Text>
              <Text
                testID={'bilateral-reps-value-' + key}
                numberOfLines={1}
                adjustsFontSizeToFit={fixed}
                maxFontSizeMultiplier={fixed ? 1.1 : undefined}
                style={[
                  s.value,
                  face,
                  miniature
                    ? s.miniValue
                    : small || column
                      ? s.smallValue
                      : undefined,
                ]}
              >
                {number(series.value!)}
              </Text>
              {showTrend ? (
                <Text
                  testID={'bilateral-reps-trend-' + key}
                  numberOfLines={fixed ? 2 : undefined}
                  adjustsFontSizeToFit={fixed}
                  maxFontSizeMultiplier={fixed ? 1.1 : undefined}
                  style={[
                    s.trend,
                    {
                      color:
                        series.delta === undefined || series.delta === 0
                          ? c.textSecondary
                          : series.delta < 0
                            ? c.dangerText
                            : c.accentText,
                    },
                  ]}
                >
                  {trend(series)}
                </Text>
              ) : null}
            </View>
          ))}
        </View>
        {showArt ? <MetricArt spec={spec} size={artSize} /> : null}
      </View>
      <Text
        numberOfLines={fixed ? (icon || column ? 2 : 1) : undefined}
        adjustsFontSizeToFit={fixed}
        maxFontSizeMultiplier={fixed ? 1.1 : undefined}
        style={[s.sub, miniature && s.tiny]}
      >
        {context}
      </Text>
      {chart ? (
        <View style={s.details} testID="bilateral-reps-chart">
          <Text style={[s.title, face]}>{chartTitle}</Text>
          <Text style={s.sub}>{header}</Text>
          <View style={s.legend}>
            {sides.map(({ key, label }) => (
              <View key={key} style={s.legendItem}>
                <Svg width={25} height={14} viewBox="0 0 25 14">
                  <Line
                    x1={1}
                    y1={7}
                    x2={24}
                    y2={7}
                    stroke={key === 'left' ? c.textPrimary : c.primary}
                    strokeWidth={2}
                    strokeDasharray={key === 'right' ? '4 3' : undefined}
                  />
                  <Circle
                    cx={12}
                    cy={7}
                    r={3}
                    stroke={key === 'left' ? c.textPrimary : c.primary}
                    strokeWidth={1.5}
                    fill={key === 'left' ? c.surface : c.primary}
                  />
                </Svg>
                <Text style={s.sub}>{label}</Text>
              </View>
            ))}
          </View>
          <View style={{ direction: 'ltr' }}>
            <Svg width="100%" height={170} viewBox="0 0 320 134">
              {chart.ticks.map(({ value, y }) => (
                <ViewForChartTick
                  key={value}
                  value={number(value)}
                  y={y}
                  separator={c.separator}
                  ink={c.textSecondary}
                />
              ))}
              {chart.labels.map(({ index, x, time }) => (
                <SvgText
                  key={index}
                  x={x}
                  y={122}
                  fontSize={9}
                  fill={c.textSecondary}
                  textAnchor={
                    index === 0
                      ? anchors.first
                      : index === result.sessions.length - 1
                        ? anchors.last
                        : anchors.middle
                  }
                >
                  {date(time)}
                </SvgText>
              ))}
              {sides.map(({ key }) =>
                chart[key].map((path, index) => (
                  <Polyline
                    key={key + index}
                    testID={'bilateral-line-' + key}
                    points={path.map(({ x, y }) => x + ',' + y).join(' ')}
                    fill="none"
                    stroke={key === 'left' ? c.textPrimary : c.primary}
                    strokeWidth={2}
                    strokeDasharray={key === 'right' ? '5 4' : undefined}
                  />
                )),
              )}
              {sides.map(({ key }) =>
                chart[key]
                  .flat()
                  .map(({ index, x, y }) => (
                    <Circle
                      key={key + index}
                      testID={'bilateral-point-' + key}
                      cx={x}
                      cy={y}
                      r={key === 'left' ? 4 : 2.7}
                      stroke={key === 'left' ? c.textPrimary : c.primary}
                      strokeWidth={1.4}
                      fill={key === 'left' ? c.surface : c.primary}
                    />
                  )),
              )}
            </Svg>
          </View>
          {result.latestUnpaired !== undefined ? (
            <Text style={s.sub}>
              {date(result.latestUnpaired)} · {warning}
            </Text>
          ) : null}
          {stale ? <Text style={s.sub}>{asOf}</Text> : null}
        </View>
      ) : null}
    </Pressable>
  );
}

function ViewForChartTick({
  value,
  y,
  separator,
  ink,
}: {
  value: string;
  y: number;
  separator: string;
  ink: string;
}) {
  return (
    <>
      <Line x1={36} x2={306} y1={y} y2={y} stroke={separator} />
      <SvgText x={30} y={y + 3} fontSize={10} textAnchor="end" fill={ink}>
        {value}
      </SvgText>
    </>
  );
}

const bilateralStyles = createThemedStyles((c) => ({
  card: {
    backgroundColor: c.surface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    gap: spacing.xxs,
    flexGrow: 1,
  },
  title: { ...typography.headline, color: c.textPrimary },
  compactTitle: { fontSize: 12, lineHeight: 16 },
  sub: { ...typography.caption, color: c.textSecondary },
  tiny: { fontSize: 10, lineHeight: 13 },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xxs,
  },
  sides: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    gap: spacing.xxs,
  },
  side: { flex: 1, minWidth: 0, justifyContent: 'center' },
  iconSide: { alignItems: 'center' },
  dividerStart: {
    borderStartWidth: 1,
    borderColor: c.separator,
    paddingStart: spacing.xxs,
  },
  dividerTop: {
    borderTopWidth: 1,
    borderColor: c.separator,
    paddingTop: spacing.xxs,
  },
  value: {
    ...typography.title2,
    color: c.textPrimary,
    fontSize: 36,
    lineHeight: 44,
  },
  smallValue: { fontSize: 25, lineHeight: 32 },
  miniValue: { fontSize: 18, lineHeight: 24 },
  trend: { ...typography.footnote, fontWeight: '600' },
  details: { gap: spacing.xs, paddingTop: spacing.md },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
}));

const styles = createThemedStyles((c) => ({
  card: {
    backgroundColor: c.surface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    flexGrow: 1,
    gap: spacing.xs,
  },
  icon: {
    alignItems: 'center',
    padding: spacing.xxs,
    gap: 0,
    justifyContent: 'space-between',
  },
  bottom: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  left: { flex: 4, alignItems: 'center', paddingEnd: 2 },
  right: {
    flex: 6,
    alignItems: 'center',
    borderStartWidth: 1,
    borderColor: c.separator,
    paddingStart: 2,
  },
  number: { ...typography.headline, color: c.textPrimary },
  tiny: {
    ...typography.caption,
    fontSize: 10,
    lineHeight: 13,
    color: c.textPrimary,
    textAlign: 'center',
  },
  delta: { ...typography.footnote, fontWeight: '600' },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    justifyContent: 'space-between',
  },
  copy: { flexShrink: 1, gap: spacing.xxs, width: '100%' },
  name: { ...typography.headline, color: c.textPrimary },
  value: { ...typography.title2, color: c.textPrimary },
  sub: { ...typography.caption, color: c.textSecondary },
  axis: { flexDirection: 'row', justifyContent: 'space-between' },
}));
