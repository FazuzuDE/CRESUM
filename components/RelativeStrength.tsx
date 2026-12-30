import { useMemo, useState } from 'react';
import { View, Pressable, useWindowDimensions } from 'react-native';
import Svg, { Line, Circle } from 'react-native-svg';
import type { BodyWeightEntry } from '@/lib/body-weight';
import type { ProgressPeriodId } from '@/lib/progress-periods';
import { formatDate, formatNumber, formatEntryNumber } from '@/lib/i18n/format';
import {
  strengthHistory,
  relativeStrength,
  type StrengthPoint,
} from '@/lib/relative-strength';
import type { WorkoutSession } from '@/lib/workout-model';
import { spacing, radius, typography } from '@/lib/theme';
import {
  LocalizedText as Text,
  DirectionalIcon as Icon,
  useLayoutDirection,
} from './LayoutDirection';
import {
  useAppTheme,
  useAppColors,
  createThemedStyles,
} from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import { useRawFace } from './RawPerformance';
import { AppButton } from './AppButton';
import { RawTrendWeeks } from './RawLoadTrend';
import { Sheet } from './EquipmentControls';

export function RelativeStrength({
  history,
  measurements,
  now,
  period,
  weeks,
  onWeeks,
  identity,
  name,
  onSets,
}: {
  history: readonly WorkoutSession[];
  measurements: readonly BodyWeightEntry[];
  now: number;
  period: ProgressPeriodId;
  weeks: 4 | 8;
  onWeeks: (weeks: 4 | 8) => void;
  identity: string;
  name: string;
  onSets: () => void;
}) {
  const { t, locale } = useLocalization();
  const { recordedWeight } = useWeightUnits();
  const raw = useAppTheme().palette === 'raw';
  const face = useRawFace(raw);
  const c = useAppColors(),
    s = styles();
  const rtl = useLayoutDirection() === 'rtl';
  const { width, fontScale } = useWindowDimensions();
  const [chosen, setChosen] = useState<number>();
  const [combined, setCombined] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [dialog, setDialog] = useState<'count' | 'point'>();
  const close = () => setDialog(undefined);
  const data = useMemo(
    () => strengthHistory(history, identity, now),
    [history, identity, now],
  );
  const count =
    chosen && data.counts.includes(chosen) ? chosen : data.defaultReps;
  const { points, rows, setup, start } = useMemo(
    () =>
      relativeStrength(data, measurements, now, raw ? weeks : period, count),
    [data, measurements, now, raw, weeks, period, count],
  );
  const pair = setup === 'pair';
  const latest = points.at(-1);
  const current = points.find((p) => p.workoutId === selected) ?? latest;
  const value = (p: StrengthPoint) =>
    combined ? p.total : (p.each ?? p.total);
  const delta =
    latest && points.length > 1 ? value(latest) - value(points[0]) : undefined;
  const multiple = (n: number, precision = 2) =>
    formatNumber(locale, Number(n.toPrecision(14)), {
      minimumFractionDigits: 2,
      maximumFractionDigits:
        Math.abs(n) > 0 && Math.abs(n) < 0.01 ? 5 : precision,
    }) + '×';
  const showYear =
    new Date(rows[0]?.finishedAt ?? now).getFullYear() !==
    new Date(now).getFullYear();
  const date = (at: number) =>
    formatDate(locale, at, {
      day: 'numeric',
      month: 'short',
      ...(showYear ? { year: 'numeric' as const } : {}),
    });
  const time = (at: number) =>
    formatDate(locale, at, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  const mass = (kg: number) => {
    const m = recordedWeight(kg);
    return m.weight + ' ' + m.weightUnit;
  };
  const setLabel = (p: StrengthPoint) =>
    (p.each !== undefined
      ? recordedWeight(p.weight / 2).weight + ' + ' + mass(p.weight / 2)
      : mass(p.weight)) +
    ' × ' +
    formatNumber(locale, p.reps);
  const gapLabel = (gap: string) =>
    gap === 'measurement'
      ? t('strength.missing')
      : t('strength.unmatched') +
        ' · ' +
        (gap === 'reps'
          ? t('csv.reps', { reps: count ?? 0 })
          : t('load.title'));
  const gaps = rows.filter((row) => 'gap' in row);
  const latestGap = gaps.at(-1);
  const [plotWidth, setPlotWidth] = useState(0);
  const low = points.reduce((v, p) => Math.min(v, value(p)), Infinity);
  const high = points.reduce((v, p) => Math.max(v, value(p)), -Infinity);
  const from = Math.max(start, rows[0]?.finishedAt ?? start);
  const to = rows.at(-1)?.finishedAt ?? now;
  const x = (at: number) => {
    const pos = from === to ? 0.5 : (at - from) / (to - from);
    return 12 + (rtl ? 1 - pos : pos) * Math.max(0, plotWidth - 24);
  };
  const y = (n: number) =>
    high === low ? 66 : 117 - ((n - low) / (high - low)) * 102;
  const show = (point: StrengthPoint) => {
    setSelected(point.workoutId);
    setDialog('point');
  };
  const summary = (p: StrengthPoint) =>
    [
      time(p.startedAt),
      setLabel(p),
      t('stats.volume'),
      mass(p.weight * p.reps),
      t('body.title'),
      mass(p.measurement.kg),
      multiple(value(p)),
    ].join(' · ');
  const index = current ? points.indexOf(current) : -1;
  const step = (direction: 1 | -1) => {
    const target = points[index + direction];
    return (
      <Pressable
        accessibilityRole="button"
        disabled={!target}
        accessibilityLabel={t(
          direction === 1 ? 'chart.next' : 'chart.previous',
          { item: target ? summary(target) : t('volume.noData') },
        )}
        style={s.hit}
        onPress={() => target && setSelected(target.workoutId)}
      >
        <Icon
          name={direction === 1 ? 'chevron-forward' : 'chevron-back'}
          color={target ? c.accentText : c.separator}
          size={20}
        />
      </Pressable>
    );
  };
  const basis = (total: boolean) => {
    const active = total === (!pair || combined);
    return (
      <Pressable
        accessibilityRole="button"
        style={[s.choice, active && s.selected]}
        accessibilityState={{ selected: active }}
        onPress={() => setCombined(total)}
      >
        <Text style={[s.copy, active && { color: c.accentText }]}>
          {total ? t('plates.total') : t('load.each')}
        </Text>
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          style={[
            s.ratio,
            face,
            { color: active ? c.accentText : c.textSecondary },
          ]}
        >
          {latest ? multiple(total ? latest.total : latest.each!) : '—'}
        </Text>
      </Pressable>
    );
  };
  const detail = (label: string, answer: string) => (
    <View style={s.detail}>
      <Text style={s.copy}>{label}</Text>
      <Text style={s.fact}>{answer}</Text>
    </View>
  );
  return (
    <View style={[s.block, !raw && { marginTop: spacing.sm }]}>
      {raw ? <RawTrendWeeks weeks={weeks} onChange={onWeeks} /> : null}
      {count !== undefined ? (
        <Pressable
          style={data.counts.length < 2 ? undefined : s.row}
          disabled={data.counts.length < 2}
          accessibilityRole="button"
          onPress={() => setDialog('count')}
        >
          <Text style={s.copy}>
            {t('csv.reps', { reps: formatNumber(locale, count) })}
          </Text>
          {data.counts.length > 1 ? (
            <Icon name="chevron-down" size={18} color={c.accentText} />
          ) : null}
        </Pressable>
      ) : null}
      {latest && current ? (
        <>
          <View style={fontScale > 1.3 || width < 340 ? s.block : s.row}>
            {pair ? basis(false) : null}
            {basis(true)}
          </View>
          <View style={s.compact}>
            <Text style={s.fact}>
              {delta === undefined
                ? ''
                : (delta > 0 ? '+' : '') +
                  multiple(delta, 3) +
                  ' · ' +
                  date(points[0].finishedAt)}
            </Text>
            <Text style={s.copy}>
              {date(latest.finishedAt)} ·{' '}
              {pair && !combined ? t('load.each') : t('plates.total')}
            </Text>
          </View>
          <View style={s.row}>
            <View
              style={s.plot}
              onLayout={(e) => setPlotWidth(e.nativeEvent.layout.width)}
            >
              {plotWidth > 24 ? (
                <Svg width={plotWidth} height={132}>
                  {(high === low ? [66] : [15, 66, 117]).map((h) => (
                    <Line
                      key={h}
                      x1={0}
                      x2={plotWidth}
                      y1={h}
                      y2={h}
                      stroke={c.separator}
                      strokeDasharray="4 4"
                    />
                  ))}
                  {rows.map((row, i) => {
                    const previous = rows[i - 1];
                    if (
                      !('point' in row) ||
                      !previous ||
                      !('point' in previous)
                    )
                      return null;
                    return (
                      <Line
                        key={row.workoutId}
                        x1={x(previous.finishedAt)}
                        y1={y(value(previous.point))}
                        x2={x(row.finishedAt)}
                        y2={y(value(row.point))}
                        stroke={c.primary}
                        strokeWidth={2.5}
                      />
                    );
                  })}
                  {points.map((p) => (
                    <Circle
                      key={p.workoutId}
                      cx={x(p.finishedAt)}
                      cy={y(value(p))}
                      r={current === p ? 7 : 4}
                      fill={c.primary}
                      stroke={c.background}
                      strokeWidth={1.5}
                    />
                  ))}
                </Svg>
              ) : null}
              {plotWidth > 24
                ? points.map((p) => (
                    <Pressable
                      key={p.workoutId}
                      style={[
                        s.dot,
                        { left: x(p.finishedAt) - 22, top: y(value(p)) - 22 },
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={summary(p)}
                      accessibilityState={{ selected: current === p }}
                      onPress={() => show(p)}
                    />
                  ))
                : null}
            </View>
            {fontScale <= 1.3 && width >= 340 ? (
              <View
                style={[
                  s.scale,
                  high !== low && {
                    justifyContent: 'space-between',
                    paddingVertical: 6,
                  },
                ]}
              >
                {high === low ? (
                  <Text style={s.copy}>{multiple(high, 3)}</Text>
                ) : (
                  <>
                    <Text style={s.copy}>{multiple(high, 3)}</Text>
                    <Text style={s.copy}>{multiple((low + high) / 2, 3)}</Text>
                    <Text style={s.copy}>{multiple(low, 3)}</Text>
                  </>
                )}
              </View>
            ) : null}
          </View>
          <View style={s.compact}>
            <Text style={s.copy}>{date(from)}</Text>
            {from !== to ? <Text style={s.copy}>{date(to)}</Text> : null}
          </View>
          <View style={s.source}>
            {points.length > 1 ? step(-1) : null}
            <Pressable
              style={s.card}
              accessibilityRole="button"
              accessibilityLabel={summary(current)}
              onPress={() => show(current)}
            >
              <Text style={[s.head, face]}>{setLabel(current)}</Text>
              <Text style={s.copy}>
                {date(current.finishedAt)} · {t('body.title')} ·{' '}
                {mass(current.measurement.kg)}
              </Text>
              <Text style={s.copy}>
                {t('stats.volume')} · {mass(current.weight * current.reps)}
              </Text>
              <Text style={s.accent}>{multiple(value(current))}</Text>
            </Pressable>
            {points.length > 1 ? step(1) : null}
          </View>
          <AppButton
            presentation="text"
            title={t('strength.calculation')}
            onPress={() => show(current)}
          />
        </>
      ) : null}
      {latestGap && 'gap' in latestGap ? (
        <Text style={s.copy}>
          {date(latestGap.finishedAt)} · {gapLabel(latestGap.gap)}
          {gaps.length > 1 ? ' · ' + formatNumber(locale, gaps.length) : ''}
        </Text>
      ) : !latest ? (
        <Text style={s.copy}>{t('strength.unmatched')}</Text>
      ) : null}
      {!latest || latestGap ? (
        <AppButton
          title={t('performance.viewSets')}
          secondary
          onPress={onSets}
        />
      ) : null}
      {dialog === 'count' ? (
        <Sheet title={t('strength.relative')} close={close}>
          {data.counts.map((n) => (
            <AppButton
              key={n}
              title={t('csv.reps', { reps: formatNumber(locale, n) })}
              presentation="choice"
              selected={n === count}
              onPress={() => {
                setChosen(n);
                setSelected(undefined);
                close();
              }}
            />
          ))}
        </Sheet>
      ) : null}
      {dialog === 'point' && current ? (
        <Sheet
          title={date(current.finishedAt) + ' · ' + multiple(value(current))}
          close={close}
          footer={<AppButton title={t('common.done')} onPress={close} />}
        >
          <Text style={s.fact}>{name}</Text>
          <View style={s.card}>
            <Text style={[s.head, face]}>{setLabel(current)}</Text>
            <Text style={s.copy}>
              {t('plates.total')} · {mass(current.weight)} · {t('stats.volume')}{' '}
              · {mass(current.weight * current.reps)}
            </Text>
          </View>
          {detail(t('body.title'), mass(current.measurement.kg))}
          {detail(t('chart.measurement'), time(current.measurement.recordedAt))}
          {detail(current.workoutName, time(current.startedAt))}
          {detail(
            t('workout.setWorking') +
              ' ' +
              formatNumber(locale, current.setIndex + 1),
            time(current.completedAt),
          )}
          {current.barKg !== undefined
            ? detail(t('load.bar'), mass(current.barKg))
            : null}
          {current.origin
            ? detail(
                current.origin.source,
                formatEntryNumber(locale, current.origin.value) +
                  ' ' +
                  current.origin.unit,
              )
            : null}
          {current.each !== undefined
            ? detail(
                t('load.each'),
                mass(current.weight / 2) +
                  ' ÷ ' +
                  mass(current.measurement.kg) +
                  ' = ' +
                  multiple(current.each),
              )
            : null}
          {detail(
            t('plates.total'),
            mass(current.weight) +
              ' ÷ ' +
              mass(current.measurement.kg) +
              ' = ' +
              multiple(current.total),
          )}
        </Sheet>
      ) : null}
    </View>
  );
}
const styles = createThemedStyles((c) => ({
  block: { gap: spacing.sm },
  compact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    minHeight: 44,
  },
  choice: {
    flexGrow: 1,
    flexBasis: 0,
    minHeight: 90,
    padding: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    borderColor: c.background,
    backgroundColor: c.background,
  },
  selected: { borderColor: c.primary, backgroundColor: c.primaryTint },
  ratio: { ...typography.statistic, color: c.textPrimary, lineHeight: 56 },
  accent: { ...typography.headline, color: c.accentText },
  copy: { ...typography.footnote, color: c.textSecondary, flexShrink: 1 },
  fact: { ...typography.headline, color: c.textPrimary, flexShrink: 1 },
  head: { ...typography.title3, color: c.textPrimary, lineHeight: 30 },
  scale: {
    height: 132,
    justifyContent: 'space-around',
    alignItems: 'flex-end',
  },
  plot: { flex: 1, height: 132, position: 'relative' },
  dot: { width: 44, height: 44, position: 'absolute' },
  hit: {
    width: 44,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  source: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    backgroundColor: c.surfaceSubtle,
  },
  card: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    gap: spacing.xxs,
    borderRadius: radius.md,
    padding: spacing.sm,
    backgroundColor: c.surfaceSubtle,
  },
  detail: {
    borderBottomWidth: 1,
    borderColor: c.separator,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
}));
