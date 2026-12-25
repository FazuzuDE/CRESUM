import { useCallback, useMemo, type ComponentRef } from 'react';
import { useEffect, useReducer, useRef, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import {
  LocalizedText as Text,
  LocalizedTextInput,
  LocalizedModal as Modal,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { useRawFace } from './RawPerformance';
import { useWeightUnits } from './WeightUnitsProvider';
import { useLocalization } from './LocalizationProvider';
import { SegmentedControl } from './SegmentedControl';
import { AppButton } from './AppButton';
import { spacing, radius, typography } from '@/lib/theme';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import {
  createChain,
  displayLevel,
  proposal,
  readPlateBook,
  writePlateBook,
  type PlateBook,
  type PlateAction,
  updateChain,
  validChain,
  templateKey,
  maxLevel,
  type ChainMode,
} from '@/lib/plate-chain';

import {
  baseMarks,
  buildRanges,
  correctPlate,
  plateExceptions,
  effectiveMarks,
  nextRange,
  restoreTemplate,
  maxPlates,
  type PlateRange,
  type PlateTemplate,
} from '@/lib/plate-ranges';
import { WorkoutListRow } from './WorkoutListRow';
import { adjustEntry } from '@/lib/set-entry';
import { displayWeight } from '@/lib/weight-units';
import { PlanArtwork } from './MetricWidget';
import { PlateStack } from './PlateStack';

const sheetMotion = { reduced: 'fade', normal: 'slide' } as const;

function tick() {
  void Haptics.selectionAsync?.().catch(() => {});
}

function Scale({
  amount,
  onSet,
  minimum = 0,
}: {
  minimum?: number;
  amount: number;
  onSet: (value: number) => void;
}) {
  const s = useStyles(),
    { t, locale } = useLocalization();
  const start = useRef(0),
    last = useRef(0);
  const move = (dx: number) => {
    const n = Math.min(
      maxLevel,
      Math.max(minimum, start.current - Math.round(dx / 8) * 5),
    );
    if (n !== last.current) {
      last.current = n;
      onSet(n);
      tick();
    }
  };
  const origin = useRef(0);
  return (
    <View
      style={s.ruler}
      onStartShouldSetResponder={() => true}
      onResponderGrant={(e) => {
        origin.current = e.nativeEvent.pageX;
        start.current = amount;
        last.current = amount;
      }}
      onResponderMove={(e) => move(e.nativeEvent.pageX - origin.current)}
      onResponderRelease={(e) => move(e.nativeEvent.pageX - origin.current)}
      onResponderTerminationRequest={() => false}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={t('stack.ruler')}
      accessibilityValue={{
        min: minimum / 100,
        max: maxLevel / 100,
        now: amount / 100,
      }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) =>
        onSet(
          Math.max(
            minimum,
            amount + (e.nativeEvent.actionName === 'increment' ? 5 : -5),
          ),
        )
      }
    >
      {Array.from({ length: 61 }, (_, i) => {
        const v = Math.floor(amount / 5) * 5 + (i - 30) * 5;
        if (v < 0 || v > maxLevel) return null;
        return (
          <View
            key={v}
            style={[
              s.tick,
              {
                height: v % 100 === 0 ? 36 : v % 10 === 0 ? 22 : 14,
                transform: [{ translateX: ((v - amount) * 8) / 5 }],
              },
            ]}
          >
            {v % 100 === 0 ? (
              <Text style={s.marker}>{formatNumber(locale, v / 100)}</Text>
            ) : null}
          </View>
        );
      })}
      <View style={s.needle} />
    </View>
  );
}

function AmountControl({
  amount,
  caption,
  set,
  digit,
  presets,
  relative = false,
  base = 0,
  nudge = 5,
  minimum = 0,
}: {
  amount: string;
  caption: string;
  set: (value: number) => void;
  digit: (key: string) => void;
  presets: number[];
  relative?: boolean;
  base?: number;
  nudge?: number;
  minimum?: number;
}) {
  const [pad, setPad] = useState(false);
  const { locale, t } = useLocalization(),
    { label } = useWeightUnits(),
    s = useStyles(),
    face = useRawFace(true);
  const n = Math.round(Number(amount) * 100);
  const fmt = useCallback(
    (v: number) => formatEntryNumber(locale, displayLevel(v)),
    [locale],
  );

  const adjust = (sign: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(
        sign > 0 ? 'entry.increaseWeight' : 'entry.decreaseWeight',
      )}
      style={[s.round, (sign < 0 ? n <= minimum : n >= maxLevel) && s.dim]}
      disabled={sign < 0 ? n <= minimum : n >= maxLevel}
      onPress={() => {
        tick();
        set(Math.max(minimum, n + sign * nudge));
      }}
    >
      <Text style={s.symbol} numberOfLines={1} adjustsFontSizeToFit>
        {sign > 0 ? '+' : '−'}
        {nudge === 500 ? fmt(nudge) : ''}
      </Text>
    </Pressable>
  );
  return (
    <>
      <View style={s.bar}>
        <Text style={[s.body, s.flex]}>{caption}</Text>
        <Pressable
          accessibilityRole="button"
          style={s.link}
          onPress={() => {
            setPad(!pad);
            set(n);
          }}
        >
          <Text style={s.accent}>
            {pad ? t('stack.ruler') : t('entry.keypad')}
          </Text>
        </Pressable>
      </View>
      <View style={s.controls}>
        <View style={s.bar}>
          {adjust(-1)}
          <Text adjustsFontSizeToFit numberOfLines={1} style={[s.large, face]}>
            {pad
              ? amount.endsWith('.')
                ? fmt(n) +
                  (formatNumber(locale, 1.1).match(/[.,٫]/)?.[0] ?? '.')
                : amount
                  ? formatEntryNumber(locale, amount)
                  : '—'
              : formatNumber(locale, n / 100, {
                  minimumFractionDigits: 2,
                })}{' '}
            <Text style={s.accent}>{label}</Text>
          </Text>
          {adjust(1)}
        </View>
        {pad ? (
          <View style={s.pad}>
            {[
              '1',
              '2',
              '3',
              '4',
              '5',
              '6',
              '7',
              '8',
              '9',
              '.',
              '0',
              'erase',
            ].map((k) => (
              <Pressable
                key={k}
                accessibilityRole="button"
                accessibilityLabel={
                  k === 'erase'
                    ? t('stack.undo')
                    : k === '.'
                      ? (formatNumber(locale, 1.1).match(/[.,٫]/)?.[0] ?? '.')
                      : formatNumber(locale, Number(k))
                }
                style={s.digit}
                onPress={() => {
                  tick();
                  digit(k);
                }}
              >
                <Text style={s.number}>
                  {k === 'erase'
                    ? '⌫'
                    : k === '.'
                      ? (formatNumber(locale, 1.1).match(/[.,٫]/)?.[0] ?? '.')
                      : formatNumber(locale, Number(k))}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <>
            <Scale amount={n} minimum={minimum} onSet={set} />
            <Text style={s.legend}>
              {fmt(5)}　·　{fmt(10)}　·　{fmt(100)} {label}
            </Text>
            <View style={s.bar}>
              {presets.map((x) => (
                <Pressable
                  accessibilityRole="button"
                  key={x}
                  accessibilityLabel={
                    minimum
                      ? t('entry.stepWeight', { step: fmt(x) })
                      : undefined
                  }
                  accessibilityState={{ selected: !relative && n === x }}
                  style={[
                    s.key,
                    s.flex,
                    !relative && n === x && s.activePreset,
                  ]}
                  disabled={base + x > maxLevel}
                  onPress={() => {
                    tick();
                    set(base + x);
                  }}
                >
                  <Text style={s.number} numberOfLines={1} adjustsFontSizeToFit>
                    {relative && x > 0 ? '+' : ''}
                    {fmt(x)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </View>
    </>
  );
}
function ChainEditor({
  initial,
  mode,
  apply,
}: {
  initial: readonly number[];
  mode: ChainMode;
  apply: (v: readonly number[]) => void;
}) {
  const [draft, send] = useReducer(
    updateChain,
    createChain(mode, initial, initial[0] ?? 900),
  );
  const { locale, t } = useLocalization(),
    { label } = useWeightUnits(),
    s = useStyles();
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const { levels, amount } = draft;
  const { value, previous, valid } = proposal(draft);
  const fmt = useCallback(
    (v: number) => formatEntryNumber(locale, displayLevel(v)),
    [locale],
  );
  const inc = previous !== undefined && mode === 'deltas';
  const addLabel = inc ? t('stack.addIncrement') : t('stack.add');
  const chain = useMemo(
    () =>
      levels.map((x, i) => (
        <View key={x} style={[s.tile, i === levels.length - 1 && s.active]}>
          {mode === 'deltas' && i > 0 ? (
            <Text style={[s.small, i === levels.length - 1 && s.ink]}>
              +{fmt(x - levels[i - 1])}
            </Text>
          ) : null}
          <Text style={[s.number, i === levels.length - 1 && s.ink]}>
            {fmt(x)}
          </Text>
        </View>
      )),
    [levels, mode, s, fmt],
  );
  return (
    <>
      <AmountControl
        caption={
          formatNumber(locale, levels.length + 1) +
          ' · ' +
          (inc ? t('stack.deltas') : t('raw.weight'))
        }
        amount={amount}
        set={(v) => send({ type: 'set', amount: v })}
        digit={(key) => send({ type: 'digit', key })}
        relative={previous !== undefined}
        base={inc ? 0 : (previous ?? 0)}
        presets={
          previous === undefined
            ? [100, 250, 500, 900, 1000]
            : [50, 100, 250, 400, 500]
        }
      />
      <View style={s.formula}>
        <Text
          accessibilityLiveRegion="polite"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={valid ? s.accent : s.error}
        >
          {valid
            ? (previous === undefined
                ? ''
                : fmt(previous) + ' + ' + fmt(value - previous) + ' = ') +
              fmt(value) +
              ' ' +
              label
            : amount.endsWith('.') || !amount
              ? '…'
              : value > maxLevel
                ? '≤ ' + fmt(maxLevel) + ' ' + label
                : levels.length >= 999
                  ? '≤ 999'
                  : '> ' + fmt(inc ? 0 : (previous ?? 0)) + ' ' + label}
        </Text>
      </View>
      <View style={s.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('stack.undo')}
          disabled={!levels.length && !draft.backup}
          style={[s.key, s.flex, !levels.length && !draft.backup && s.dim]}
          onPress={() => {
            tick();
            send({ type: 'undo' });
          }}
        >
          <Text style={s.number} adjustsFontSizeToFit numberOfLines={2}>
            ↶ {t('stack.undo')}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={addLabel}
          disabled={!valid}
          style={[s.key, s.add, !valid && s.dim]}
          onPress={() => {
            tick();
            send({ type: 'add' });
          }}
        >
          <Text style={s.accent} adjustsFontSizeToFit numberOfLines={2}>
            ＋ {addLabel}
          </Text>
        </Pressable>
      </View>
      <View style={s.bar}>
        <Text style={[s.body, s.flex]}>
          {t('stack.sequence')} · {levels.length}
        </Text>
        <Pressable
          style={s.link}
          accessibilityRole="button"
          disabled={!levels.length}
          onPress={() => send({ type: 'clear' })}
        >
          <Text style={s.small}>{t('stack.clear')}</Text>
        </Pressable>
      </View>
      <ScrollView
        nestedScrollEnabled
        ref={list}
        style={s.chain}
        contentContainerStyle={s.tiles}
        onContentSizeChange={() =>
          list.current?.scrollToEnd({ animated: false })
        }
      >
        {levels.length ? (
          chain
        ) : (
          <Text style={s.small}>{t('stack.marks')} · ≥ 2</Text>
        )}
      </ScrollView>
      <AppButton
        title={t('stack.save')}
        prominent
        disabled={!validChain(levels)}
        onPress={() => apply(levels)}
      />
    </>
  );
}

type Panel =
  | { type: 'list' }
  | { type: 'range'; index: number }
  | { type: 'extra' }
  | { type: 'plate'; index: number };

function RangeEditor({
  ranges,
  index,
  extra,
  apply,
}: {
  ranges: readonly PlateRange[];
  index: number;
  extra: number;
  apply: (ranges: PlateRange[]) => void;
}) {
  const { t, locale } = useLocalization(),
    { label } = useWeightUnits(),
    s = useStyles(),
    face = useRawFace(true);
  const adding = index === ranges.length;
  const [removing, confirm] = useState(false);

  const previous = ranges[index - 1],
    following = ranges[index + 1];
  const [fields, setFields] = useState(() => {
    const r = ranges[index] ?? nextRange(previous);
    return [r.low, r.high, ...r.steps].map((x) => createChain('marks', [], x));
  });
  const [selected, select] = useState(0);
  const value = fields[selected];
  const edit = (event: Parameters<typeof updateChain>[1]) =>
    setFields((old) =>
      old.map((v, i) => (i === selected ? updateChain(v, event) : v)),
    );
  const [low, high, ...steps] = fields.map((v) =>
    Math.round(Number(v.amount) * 100),
  );
  const next = ranges.slice();
  const original = ranges[index];
  if (
    !original ||
    low !== original.low ||
    high !== original.high ||
    steps.length !== original.steps.length ||
    steps.some((n, i) => n !== original.steps[i])
  )
    next[index] = { low, high, steps };
  const fmt = (n: number) => formatEntryNumber(locale, displayLevel(n));
  const first = (previous?.high ?? -1) + 1,
    last = Math.min(maxLevel - extra, (following?.low ?? maxLevel + 1) - 1);
  const number = (n: number) => formatNumber(locale, n);
  const caption = (i: number) =>
    i === 0
      ? t('stack.low')
      : i === 1
        ? t('stack.high')
        : t('stack.step') + ' ' + number(i - 1);
  const invalid = fields.findIndex((v) => !v.amount || v.amount.endsWith('.'));
  const error =
    invalid >= 0
      ? caption(invalid) + ' …'
      : low < first
        ? t('stack.low') + ' ≥ ' + fmt(first)
        : high <= low
          ? t('stack.high') + ' > ' + fmt(low)
          : high > last
            ? t('stack.high') + ' ≤ ' + fmt(last)
            : steps.includes(0)
              ? caption(steps.indexOf(0) + 2) + ' > 0'
              : !buildRanges(next)
                ? t('stack.marks') + ' ≤ ' + number(maxPlates)
                : null;
  const preview = error ? [] : buildRanges([next[index]])!;
  const field = (i: number) => (
    <Pressable
      key={i}
      style={[s.field, i === selected && s.focus]}
      accessibilityRole="button"
      accessibilityLabel={caption(i)}
      accessibilityValue={{ text: formatEntryNumber(locale, fields[i].amount) }}
      accessibilityState={{ selected: i === selected }}
      onPress={() => select(i)}
    >
      <Text numberOfLines={1} adjustsFontSizeToFit style={s.small}>
        {caption(i)}
      </Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[s.fieldValue, face, i === selected && s.accent]}
      >
        {fields[i].amount ? formatEntryNumber(locale, fields[i].amount) : '—'}
      </Text>
    </Pressable>
  );
  return (
    <>
      <View style={s.bar}>
        <Text style={s.body}>
          {t('stack.stage')} {number(index + 1)} · {label}
        </Text>
        {previous ? (
          <Text style={s.small}>
            {fmt(previous.low)} – {fmt(previous.high)} →
          </Text>
        ) : null}
      </View>
      <View style={s.bar}>
        {field(0)}
        {field(1)}
      </View>
      <View style={s.fields}>
        {steps.map((_, i) => field(i + 2))}
        <Pressable
          style={[s.key, s.plus]}
          accessibilityRole="button"
          disabled={steps.length >= maxPlates - 1}
          accessibilityLabel={t('library.add') + ' · ' + t('stack.step')}
          onPress={() => {
            setFields([
              ...fields,
              createChain('marks', [], steps.at(-1) || 500),
            ]);
            select(fields.length);
          }}
        >
          <Text style={s.accent}>＋</Text>
        </Pressable>
      </View>
      <AmountControl
        caption={caption(selected)}
        amount={value.amount}
        set={(amount) => edit({ type: 'set', amount })}
        digit={(key) => edit({ type: 'digit', key })}
        nudge={selected < 2 ? 500 : 5}
        presets={
          selected < 2 ? [100, 500, 1000, 2500, 5000] : [50, 100, 250, 400, 500]
        }
        relative={selected < 2}
        base={selected < 2 ? Math.round(Number(value.amount) * 100) : 0}
      />
      <View style={s.formula}>
        <Text
          style={error ? s.error : s.accent}
          numberOfLines={1}
          adjustsFontSizeToFit
          accessibilityLiveRegion="polite"
        >
          {error ??
            preview.slice(0, 4).map(fmt).join(' → ') +
              (preview.length > 4 ? ' … ' + fmt(high) : '') +
              ' ' +
              label}
        </Text>
      </View>
      {selected >= 2 && steps.length > 1 ? (
        <AppButton
          secondary
          title={t('templates.delete') + ' · ' + caption(selected)}
          onPress={() => {
            setFields(fields.filter((_, i) => i !== selected));
            select(Math.min(selected, fields.length - 2));
          }}
        />
      ) : null}
      {!adding && ranges.length > 1 ? (
        removing ? (
          <View style={s.bar}>
            <View style={s.flex}>
              <AppButton
                title={t('common.cancel')}
                secondary
                onPress={() => confirm(false)}
              />
            </View>
            <View style={s.flex}>
              <AppButton
                destructive
                title={t('templates.delete')}
                onPress={() => apply(ranges.filter((_, i) => i !== index))}
              />
            </View>
          </View>
        ) : (
          <AppButton
            destructive
            secondary
            title={
              t('templates.delete') +
              ' · ' +
              t('stack.stage') +
              ' ' +
              number(index + 1)
            }
            onPress={() => confirm(true)}
          />
        )
      ) : null}
      <AppButton
        prominent
        title={adding ? t('stack.addRange') : t('stack.save')}
        disabled={!!error}
        onPress={() => {
          if (!error) apply(next);
        }}
      />
    </>
  );
}

function SingleEditor({
  caption,
  initial,
  low,
  high,
  quick,
  apply,
}: {
  caption: string;
  initial: number;
  low: number;
  high: number;
  quick: boolean;
  apply: (v: number) => void;
}) {
  const { t, locale } = useLocalization(),
    s = useStyles(),
    { label } = useWeightUnits();
  const [value, edit] = useReducer(
    updateChain,
    createChain('marks', [], initial),
  );
  const n = Math.round(Number(value.amount) * 100);
  const ok =
    !!value.amount && !value.amount.endsWith('.') && n >= low && n <= high;
  return (
    <>
      <AmountControl
        caption={caption}
        amount={value.amount}
        set={(amount) => edit({ type: 'set', amount })}
        digit={(key) => edit({ type: 'digit', key })}
        nudge={quick ? 500 : 5}
        presets={quick ? [0, 50, 100, 250, 500] : [50, 100, 250, 400, 500]}
        relative={!quick}
        base={quick ? 0 : low - 1}
      />
      <View style={s.formula}>
        <Text style={ok ? s.small : s.error}>
          {formatNumber(locale, low / 100)} – {formatNumber(locale, high / 100)}{' '}
          {label}
        </Text>
      </View>
      <AppButton
        title={t('stack.save')}
        prominent
        disabled={!ok}
        onPress={() => {
          if (ok) apply(n);
        }}
      />
    </>
  );
}
function StepGuide() {
  const { t, locale } = useLocalization(),
    { label } = useWeightUnits(),
    s = useStyles();
  const num = (n: number) => formatNumber(locale, n);
  const example = (values: number[]) =>
    values.map(num).join(' → ') + ' ' + label;
  return (
    <>
      <Text style={s.body}>
        {t('stack.even')} ·{' '}
        {t('entry.stepWeight', { step: formatNumber(locale, 5) })}
      </Text>
      <View style={s.example}>
        <Text style={s.accent}>{example([27, 32, 37])}</Text>
      </View>
      <Text style={s.small}>{t('stack.wheelHint')}</Text>
      <Text style={s.body}>
        {t('stack.uneven')} · {t('stack.steps')}
      </Text>
      <View style={s.example}>
        <Text style={s.body}>
          {t('stack.step')} {num(1)}　+{num(5)}　·　{t('stack.step')} {num(2)}
          　+{num(4)}　⊕
        </Text>
        <Text style={s.accent}>{example([9, 14, 18, 23, 27])}</Text>
      </View>
      <Text style={s.body}>{t('stack.addRange')}</Text>
      <View style={s.example}>
        <Text style={s.body}>
          {t('stack.stage')} {num(1)}　{num(9)}–{num(50)}　·　{t('stack.stage')}{' '}
          {num(2)}　{num(55)}–{num(120)}
        </Text>
        <Text style={s.accent}>{example([45, 50, 55, 60, 64])}</Text>
      </View>
      <Text style={s.body}>
        {t('stack.manual')} · {t('stack.deltas')}
      </Text>
      <View style={s.example}>
        <Text style={s.body}>
          {t('stack.marks')}　{num(9)}　+{num(5)}　+{num(4)}　+{num(5)}
        </Text>
        <Text style={s.accent}>{example([9, 14, 18, 23])}</Text>
      </View>
      <Text style={s.body}>
        {t('stack.extra')} · +{formatNumber(locale, 2.3)} {label}
      </Text>
      <View style={s.example}>
        <Text style={s.accent}>{example([11.3, 16.3, 20.3, 25.3])}</Text>
      </View>
    </>
  );
}
export function PlateChainSheet({
  initial,
  exerciseId,
  name,
  onApply,
  pickWeight = false,
  fixed,
  onClose,
}: {
  initial?: readonly number[];
  exerciseId: string;
  name: string;
  onApply: (v: readonly number[], weight?: string) => void;
  pickWeight?: boolean;
  fixed?: { step: number; weight: string; apply: (value: number) => void };
  onClose: () => void;
}) {
  const { t, locale } = useLocalization(),
    { unit, label } = useWeightUnits(),
    s = useStyles(),
    colors = useAppColors(),
    face = useRawFace(true);
  const [mode, setMode] = useState<ChainMode>('marks');
  const [uniform, showUniform] = useState(!!fixed && !initial);
  const [guide, showGuide] = useState(false);
  const [increment, dispatchStep] = useReducer(
    updateChain,
    fixed?.step ?? 1,
    (step) => createChain('marks', [], Math.round(step * 100)),
  );
  const single = proposal(increment);
  const validIncrement = single.valid && single.value > 0;
  const startWeight = displayWeight(fixed?.weight || '0', unit).replace(
    ',',
    '.',
  );
  const following = adjustEntry(startWeight, 1, single.value / 100, 0);
  const preview = [
    startWeight,
    following,
    adjustEntry(following, 1, single.value / 100, 0),
  ]
    .map((value) => formatEntryNumber(locale, value))
    .join(' → ');
  const [panel, setPanel] = useState<Panel | null>(null);
  const [template, setTemplate] = useState<PlateTemplate>();
  const [manual, setManual] = useState<readonly number[]>();
  const [ranges, setRanges] = useState<readonly PlateRange[]>([nextRange()]);
  const [retry, reload] = useState(0);
  const [error, setError] = useState(false),
    [saving, setSaving] = useState(false);
  const key = templateKey(exerciseId, unit);
  const { height } = useWindowDimensions();
  const marks = useMemo(
    () => (template && baseMarks(template)) || [],
    [template],
  );
  const levels = useMemo(
    () => template && effectiveMarks(template),
    [template],
  );
  const exceptions = useMemo(
    () =>
      template?.kind === 'steps' ? plateExceptions(template.ranges) : undefined,
    [template],
  );
  const extra = template?.extra ?? 0;
  const steps = template?.kind === 'steps';
  const [book, setBook] = useState<PlateBook>();
  const [page, setPage] = useState<'list' | 'edit' | 'pick'>('edit');
  const [held, setHeld] = useState(false);
  const [menu, setMenu] = useState<number>();
  const [index, setIndex] = useState<number>();
  const [nickname, setNickname] = useState('');
  const selectedIndex = useMemo(() => {
    if (!book || !initial) return book?.selected;
    const matches = ({ recipe }: PlateBook['items'][number]) =>
      restoreTemplate(recipe, initial) === recipe;
    const selected = book.items[book.selected];
    return selected && matches(selected)
      ? book.selected
      : book.items.findIndex(matches);
  }, [book, initial]);
  const open = useCallback(
    (
      data: PlateBook,
      position?: number,
      preview = false,
      active?: readonly number[],
    ) => {
      const item = position === undefined ? undefined : data.items[position];
      const recipe = restoreTemplate(item?.recipe, active);
      setTemplate(recipe);
      setError(false);
      setIndex(position);
      setMenu(undefined);
      setNickname(item?.name ?? '');
      setRanges(recipe.kind === 'steps' ? recipe.ranges : [nextRange()]);
      setManual(
        recipe.kind === 'manual' && recipe.marks.length
          ? recipe.marks
          : undefined,
      );
      setMode('marks');
      setPage(preview ? 'pick' : 'edit');
    },
    [],
  );
  useEffect(() => {
    let active = true;
    readPlateBook(AsyncStorage, key)
      .then((data) => {
        if (!active) return;
        setBook(data);
        if (data.items.length) setPage('list');
        else open(data, undefined, false, initial);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [key, initial, retry, open]);
  const commit = async (
    action: PlateAction,
    after?: (data: PlateBook) => void,
  ) => {
    if (!book || saving) return;
    setSaving(true);
    setError(false);
    setMenu(undefined);
    try {
      const data = await writePlateBook(AsyncStorage, key, action, book);
      setBook(data);
      after?.(data);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };
  const save = () => {
    if (!template || !levels) return;
    void commit(
      { type: 'save', index, item: { name: nickname, recipe: template } },
      (data) => {
        if (pickWeight) open(data, data.selected, true);
        else onApply(levels);
      },
    );
  };
  const choose = (plate?: number) => {
    if (index === undefined || !levels) return;
    void commit({ type: 'select', index }, () =>
      plate === undefined
        ? onApply(levels)
        : onApply(levels, displayLevel(levels[plate])),
    );
  };
  const close = () => {
    if (saving || held) return;
    if (guide) showGuide(false);
    else if (uniform) onClose();
    else if (panel) setPanel(null);
    else if (page !== 'list' && book?.items.length) {
      setPage('list');
      setError(false);
    } else onClose();
  };
  const changeManual = (values: readonly number[]) => {
    setManual(values);
    setTemplate({ kind: 'manual', marks: values, extra });
    setPanel(null);
  };
  const changeRanges = (values: PlateRange[]) => {
    setRanges(values);
    setTemplate({ kind: 'steps', ranges: values, extra });
    setPanel(null);
  };
  const reduceMotion = useReducedMotion();
  const dragOffset = useSharedValue(0);
  const dragStart = useSharedValue(0);
  const dragging = useSharedValue(false);
  const returnsInside =
    guide ||
    (!uniform && (!!panel || (page !== 'list' && !!book?.items.length)));
  useEffect(() => {
    if (saving || held) {
      dragging.set(false);
      cancelAnimation(dragOffset);
      dragOffset.set(0);
    }
  }, [saving, held, dragging, dragOffset]);
  const dragStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: dragOffset.get() }],
  }));
  const pan = usePanGesture({
    enabled: !saving && !held,
    maxPointers: 1,
    activeOffsetY: 8,
    failOffsetY: -8,
    failOffsetX: [-12, 12],
    onActivate: () => {
      'worklet';
      if (saving || held) return;
      cancelAnimation(dragOffset);
      dragStart.set(dragOffset.get());
      dragging.set(true);
    },
    onUpdate: ({ translationY }) => {
      'worklet';
      if (dragging.get() && !reduceMotion) {
        dragOffset.set(Math.max(0, dragStart.get() + translationY));
      }
    },
    onTouchesDown: ({ numberOfTouches }) => {
      'worklet';
      if (numberOfTouches <= 1 || !dragging.get()) return;
      dragging.set(false);
      dragOffset.set(
        reduceMotion ? 0 : withSpring(0, { duration: 300, dampingRatio: 0.8 }),
      );
    },
    onDeactivate: ({ canceled, translationX, translationY, velocityY }) => {
      'worklet';
      if (!dragging.get()) return;
      dragging.set(false);
      const commit =
        !canceled &&
        translationY > Math.abs(translationX) &&
        (translationY > 65 || (translationY > 24 && velocityY > 800));
      if (!commit || returnsInside) {
        dragOffset.set(
          reduceMotion
            ? 0
            : withSpring(0, {
                duration: 300,
                dampingRatio: 0.8,
                velocity: velocityY,
                overshootClamping: true,
              }),
        );
      }
      // A root dismissal uses the native Modal slide from the dragged position.
      // An inner dismissal returns to the previous panel without closing.
      if (commit) scheduleOnRN(close);
    },
    onFinalize: () => {
      'worklet';
      if (!dragging.get()) return;
      dragging.set(false);
      dragOffset.set(
        reduceMotion ? 0 : withSpring(0, { duration: 300, dampingRatio: 0.8 }),
      );
    },
  });
  const overview =
    !!fixed &&
    !panel &&
    (uniform || page === 'list' || (page === 'edit' && !book?.items.length));
  const title = t(mode === 'marks' ? 'stack.marks' : 'stack.deltas');
  const fmt = (x: number) => formatEntryNumber(locale, displayLevel(x));
  return (
    <Modal
      visible
      transparent
      animationType={reduceMotion ? sheetMotion.reduced : sheetMotion.normal}
      onRequestClose={close}
      swipeBack={{ onPress: close, disabled: saving || held }}
    >
      <SafeAreaView style={s.scrim}>
        <Pressable accessible={false} style={s.flex} onPress={close} />
        <Animated.View
          testID="plate-chain-sheet"
          style={[s.sheet, { maxHeight: height * 0.93 }, dragStyle]}
        >
          <GestureDetector gesture={pan}>
            <View collapsable={false}>
              <View style={s.handle} />
              <View style={s.bar}>
                <Icon name="layers-outline" size={25} color={colors.primary} />
                <Text style={[s.heading, face]} accessibilityRole="header">
                  {guide || overview
                    ? t('stack.weightStep')
                    : page === 'list'
                      ? t('stack.templates')
                      : page === 'pick'
                        ? t(pickWeight ? 'stack.pick' : 'stack.templates')
                        : panel?.type === 'list'
                          ? title
                          : panel?.type === 'range'
                            ? panel.index === ranges.length
                              ? t('stack.addRange')
                              : t('stack.stage') +
                                ' ' +
                                formatNumber(locale, panel.index + 1)
                            : panel?.type === 'extra'
                              ? t('stack.extra')
                              : panel?.type === 'plate'
                                ? t('stack.marks')
                                : t('stack.uneven')}
                </Text>
                {!guide && !panel ? (
                  <Pressable
                    style={s.link}
                    disabled={saving}
                    onPress={() => showGuide(true)}
                    accessibilityRole="button"
                    accessibilityLabel={
                      t('stack.weightStep') + ' · ' + t('exerciseMuscles.more')
                    }
                  >
                    <Icon
                      name="information-circle-outline"
                      size={24}
                      color={colors.primary}
                    />
                  </Pressable>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('library.close')}
                  style={s.link}
                  onPress={close}
                >
                  <Icon name="close" size={24} color={colors.textPrimary} />
                </Pressable>
              </View>
            </View>
          </GestureDetector>
          <ScrollView
            key={guide ? 'guide' : uniform ? 'uniform' : (panel?.type ?? page)}
            scrollEnabled={!held}
            automaticallyAdjustKeyboardInsets
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={s.content}
          >
            {guide || overview ? (
              <View style={s.bar}>
                <PlanArtwork exercise={exerciseId} size={56} />
                <Text style={[s.heading, face]}>{name}</Text>
              </View>
            ) : null}
            {overview && !guide ? (
              <SegmentedControl
                value={uniform ? 'even' : 'uneven'}
                options={[
                  { value: 'even', label: t('stack.even') },
                  { value: 'uneven', label: t('stack.uneven') },
                ]}
                disabled={saving}
                onChange={(choice) => showUniform(choice === 'even')}
              />
            ) : null}
            {guide ? (
              <StepGuide />
            ) : uniform ? (
              <>
                <AmountControl
                  caption={t('stack.even')}
                  amount={increment.amount}
                  minimum={1}
                  set={(amount) =>
                    dispatchStep({ type: 'set', amount: Math.max(1, amount) })
                  }
                  digit={(key) => dispatchStep({ type: 'digit', key })}
                  presets={
                    unit === 'kg'
                      ? [50, 100, 125, 250, 500, 1000]
                      : [100, 250, 500, 1000]
                  }
                />
                <View style={s.formula}>
                  <Text
                    style={validIncrement ? s.accent : s.error}
                    accessibilityLiveRegion="polite"
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {validIncrement
                      ? preview + ' ' + label
                      : t('stack.step') +
                        ' ' +
                        fmt(1) +
                        ' – ' +
                        fmt(maxLevel) +
                        ' ' +
                        label}
                  </Text>
                </View>
                <Text style={s.small}>{t('stack.wheelHint')}</Text>
              </>
            ) : page === 'list' && book ? (
              <>
                {!overview ? (
                  <Text style={s.small}>
                    {name} · {label}
                  </Text>
                ) : null}
                <AppButton
                  secondary
                  title={t('library.add')}
                  disabled={saving}
                  onPress={() =>
                    open(
                      book,
                      undefined,
                      false,
                      selectedIndex === -1 ? initial : undefined,
                    )
                  }
                />
                {book.items.map((item, i) => {
                  const base = baseMarks(item.recipe)!;
                  const span =
                    fmt(base[0]) +
                    ' – ' +
                    fmt(base[base.length - 1]) +
                    ' ' +
                    label;
                  const chain =
                    item.recipe.kind === 'steps'
                      ? item.recipe.ranges
                          .map((r) => r.steps.map(fmt).join(' / '))
                          .join(' · ')
                      : base
                          .slice(1, 9)
                          .map((v, n) => fmt(v - base[n]))
                          .join(' / ');
                  const current = selectedIndex === i;
                  const caption = [
                    span,
                    item.recipe.extra
                      ? '+' + fmt(item.recipe.extra) + ' ' + label
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' · ');
                  return (
                    <WorkoutListRow
                      key={i}
                      index={i}
                      disabled={saving}
                      label={
                        (item.name ? item.name + ' · ' : '') +
                        caption +
                        ' · ' +
                        t('stack.step') +
                        ' ' +
                        chain +
                        ' ' +
                        label
                      }
                      selected={current}
                      menu={menu === i}
                      setMenu={(v) => setMenu(v ? i : undefined)}
                      onLift={setHeld}
                      canMove={(to) =>
                        to !== i && to >= 0 && to < book.items.length
                      }
                      onMove={(to) =>
                        void commit({ type: 'move', index: i, to })
                      }
                      onDelete={() => void commit({ type: 'remove', index: i })}
                      onPress={() => open(book, i, true)}
                    >
                      <Icon
                        name={current ? 'checkmark-circle' : 'layers-outline'}
                        size={22}
                        color={current ? colors.primary : colors.textSecondary}
                      />
                      <View style={s.details}>
                        {item.name ? (
                          <Text style={s.body} numberOfLines={1}>
                            {item.name}
                          </Text>
                        ) : null}
                        <Text
                          adjustsFontSizeToFit
                          style={[s.body, current && s.selected]}
                          numberOfLines={1}
                        >
                          {caption}
                        </Text>
                        <Text style={s.small} numberOfLines={1}>
                          {t('stack.step')} · {chain} {label}
                        </Text>
                      </View>
                      <Icon
                        name="chevron-forward"
                        size={18}
                        color={colors.textSecondary}
                      />
                    </WorkoutListRow>
                  );
                })}
              </>
            ) : page === 'pick' && template && levels ? (
              <>
                <View style={s.bar}>
                  <Text style={[s.body, s.flex]}>
                    {nickname || name} · {label}
                  </Text>
                  <AppButton
                    secondary
                    title={t('templates.edit')}
                    disabled={saving}
                    onPress={() => setPage('edit')}
                  />
                </View>
                {extra ? (
                  <Text style={s.small}>
                    {t('stack.extra')} +{fmt(extra)} {label}
                  </Text>
                ) : null}
                <PlateStack
                  exceptions={exceptions}
                  marks={marks}
                  extra={extra}
                  disabled={saving}
                  edit={(i) => choose(pickWeight ? i : undefined)}
                />
                {!pickWeight ? (
                  <AppButton
                    title={t('library.select')}
                    disabled={saving}
                    onPress={() => choose()}
                  />
                ) : null}
              </>
            ) : panel?.type === 'list' ? (
              <ChainEditor initial={marks} mode={mode} apply={changeManual} />
            ) : panel?.type === 'range' ? (
              <RangeEditor
                ranges={ranges}
                index={panel.index}
                extra={extra}
                apply={changeRanges}
              />
            ) : panel?.type === 'extra' && template ? (
              <SingleEditor
                caption={t('stack.extra') + ' · ' + label}
                initial={extra}
                low={0}
                high={maxLevel - (marks.at(-1) ?? 0)}
                quick
                apply={(v) => {
                  setTemplate({ ...template, extra: v });
                  setPanel(null);
                }}
              />
            ) : panel?.type === 'plate' ? (
              <SingleEditor
                caption={
                  t('stack.manual') +
                  ' · ' +
                  t('stack.marks') +
                  ' ' +
                  formatNumber(locale, panel.index + 1)
                }
                initial={marks[panel.index]}
                low={panel.index ? marks[panel.index - 1] + 1 : 0}
                high={
                  panel.index === marks.length - 1
                    ? maxLevel - extra
                    : marks[panel.index + 1] - 1
                }
                quick={false}
                apply={(v) =>
                  steps
                    ? changeRanges(correctPlate(ranges, panel.index, v))
                    : changeManual(
                        marks.map((x, i) => (i === panel.index ? v : x)),
                      )
                }
              />
            ) : template ? (
              <>
                {!overview ? (
                  <Text style={s.small}>
                    {name} · {label}
                  </Text>
                ) : null}
                <LocalizedTextInput
                  accessibilityLabel={t('stack.name')}
                  placeholder={t('stack.name')}
                  placeholderTextColor={colors.textSecondary}
                  style={[s.body, s.name]}
                  editable={!saving}
                  maxLength={60}
                  value={nickname}
                  onChangeText={setNickname}
                  returnKeyType="done"
                />
                <SegmentedControl
                  value={template.kind}
                  options={[
                    { value: 'steps', label: t('stack.steps') },
                    { value: 'manual', label: t('stack.manual') },
                  ]}
                  disabled={saving}
                  onChange={(kind) => {
                    if (kind === template.kind) return;
                    setTemplate(
                      kind === 'steps'
                        ? { kind, ranges, extra }
                        : { kind, marks: manual ?? marks, extra },
                    );
                  }}
                />
                {steps ? (
                  <>
                    {ranges.map((r, i) => {
                      const stage =
                        t('stack.stage') + ' ' + formatNumber(locale, i + 1);
                      return (
                        <Pressable
                          key={i}
                          style={s.rangeRow}
                          accessibilityRole="button"
                          disabled={saving}
                          onPress={() => setPanel({ type: 'range', index: i })}
                        >
                          <View style={s.flex}>
                            <Text style={s.body}>
                              {stage} · {fmt(r.low)} – {fmt(r.high)} {label}
                            </Text>
                            <Text style={s.stepText} numberOfLines={2}>
                              {r.steps.map((v) => '+' + fmt(v)).join('  →  ')}
                            </Text>
                          </View>
                          <Icon
                            name="pencil"
                            size={20}
                            color={colors.primary}
                          />
                        </Pressable>
                      );
                    })}
                    <AppButton
                      secondary
                      icon="add"
                      title={t('stack.addRange')}
                      disabled={
                        saving ||
                        ranges.at(-1)!.high + extra >= maxLevel - 1 ||
                        marks.length > maxPlates - 2
                      }
                      onPress={() =>
                        setPanel({ type: 'range', index: ranges.length })
                      }
                    />
                  </>
                ) : (
                  <>
                    <SegmentedControl
                      value={mode}
                      options={[
                        { value: 'marks', label: t('stack.marks') },
                        { value: 'deltas', label: t('stack.deltas') },
                      ]}
                      onChange={setMode}
                      disabled={saving}
                    />
                    <Pressable
                      style={s.preview}
                      accessibilityRole="button"
                      accessibilityLabel={t('templates.edit') + ' · ' + title}
                      disabled={saving}
                      onPress={() => setPanel({ type: 'list' })}
                    >
                      <View style={s.bar}>
                        <Text style={[s.accent, s.flex]}>
                          {title} · {formatNumber(locale, marks.length)}
                        </Text>
                        <Icon name="pencil" size={21} color={colors.primary} />
                      </View>
                      <Text
                        style={s.body}
                        numberOfLines={2}
                        ellipsizeMode="middle"
                      >
                        {marks.length
                          ? marks
                              .map((x, i) =>
                                mode === 'deltas' && i
                                  ? '+' + fmt(x - marks[i - 1])
                                  : fmt(x),
                              )
                              .join('  ')
                          : '＋ ' + t('stack.add')}
                      </Text>
                    </Pressable>
                  </>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('stack.extra')}
                  accessibilityValue={{ text: fmt(extra) + ' ' + label }}
                  disabled={saving}
                  style={s.rangeRow}
                  onPress={() => setPanel({ type: 'extra' })}
                >
                  <Text style={[s.body, s.flex]}>{t('stack.extra')}</Text>
                  <Text style={s.accent}>
                    +{fmt(extra)} {label}
                  </Text>
                  <Icon
                    name="chevron-forward"
                    size={18}
                    color={colors.primary}
                  />
                </Pressable>
                {levels ? (
                  <>
                    <Text style={s.small}>
                      {t('stack.sequence')} ·{' '}
                      {formatNumber(locale, marks.length)} · {fmt(levels[0])} –{' '}
                      {fmt(levels[levels.length - 1])} {label}
                    </Text>
                    <PlateStack
                      exceptions={exceptions}
                      marks={marks}
                      extra={extra}
                      edit={(index) => setPanel({ type: 'plate', index })}
                      disabled={saving}
                    />
                  </>
                ) : marks.length ? (
                  <Text style={s.error}>
                    {t('plates.total')} ≤ {fmt(maxLevel)} {label}
                  </Text>
                ) : null}
              </>
            ) : !error ? (
              <Text style={s.body}>{t('common.loading')}</Text>
            ) : null}
            {error && !panel && !guide && !uniform ? (
              <>
                <Text style={s.error}>{t('error.workoutUnsaved')}</Text>
                <AppButton
                  title={t('common.retry')}
                  onPress={() => {
                    setError(false);
                    if (page === 'edit' && template) save();
                    else reload(retry + 1);
                  }}
                />
              </>
            ) : null}
          </ScrollView>
          {guide ? (
            <AppButton title={t('common.done')} onPress={close} />
          ) : uniform && fixed ? (
            <AppButton
              title={t('stack.save')}
              prominent
              disabled={!validIncrement}
              onPress={() => {
                if (validIncrement) fixed.apply(single.value / 100);
              }}
            />
          ) : page === 'edit' && !panel && template ? (
            <AppButton
              title={t('stack.save')}
              prominent
              disabled={saving || !levels}
              onPress={() => void save()}
            />
          ) : null}
        </Animated.View>
      </SafeAreaView>
    </Modal>
  );
}
const useStyles = createThemedStyles((c) => ({
  flex: { flex: 1 },
  scrim: { flex: 1, justifyContent: 'flex-end', backgroundColor: c.scrim },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    flexShrink: 1,
  },
  content: { gap: spacing.xxs, paddingBottom: spacing.xs },
  handle: {
    width: 42,
    height: 5,
    borderRadius: radius.pill,
    alignSelf: 'center',
    backgroundColor: c.textSecondary,
    marginBottom: spacing.xs,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  details: {
    flex: 1,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  name: {
    minHeight: 44,
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
  },
  selected: { color: c.primary },
  heading: { flex: 1, ...typography.title1, color: c.textPrimary },
  body: { ...typography.callout, color: c.textPrimary },
  small: { ...typography.footnote, color: c.textSecondary },
  number: {
    ...typography.subheadline,
    fontWeight: '600',
    color: c.textPrimary,
    textAlign: 'center',
  },
  accent: { ...typography.headline, color: c.primary, textAlign: 'center' },
  key: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.sm,
    minHeight: 44,
    paddingHorizontal: spacing.xxs,
  },
  add: {
    flex: 1.55,
    backgroundColor: c.primaryTint,
    borderColor: c.primary,
    borderWidth: 1,
  },
  activePreset: {
    backgroundColor: c.primaryTint,
    borderColor: c.primary,
    borderWidth: 1,
  },
  dim: { opacity: 0.45 },
  error: { ...typography.subheadline, color: c.dangerText },
  link: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  controls: {
    height: 250,
    borderRadius: radius.md,
    padding: spacing.xs,
    backgroundColor: c.background,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: c.separator,
  },
  large: {
    flex: 1,
    ...typography.statistic,
    color: c.primary,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  round: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: c.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbol: { ...typography.title1, color: c.textPrimary },
  ruler: {
    height: 81,
    overflow: 'hidden',
    alignItems: 'center',
    direction: 'ltr',
  },
  tick: {
    position: 'absolute',
    bottom: spacing.xs,
    width: 2,
    alignItems: 'center',
    backgroundColor: c.textSecondary,
  },
  marker: {
    position: 'absolute',
    bottom: 40,
    width: 76,
    ...typography.headline,
    color: c.textPrimary,
    textAlign: 'center',
  },
  needle: {
    position: 'absolute',
    bottom: spacing.xxs,
    width: 3,
    height: 44,
    backgroundColor: c.primary,
  },
  legend: {
    ...typography.caption,
    color: c.textSecondary,
    textAlign: 'center',
  },
  pad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 2,
  },
  digit: {
    width: '32.5%',
    height: 44,
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  example: {
    backgroundColor: c.primaryTint,
    padding: spacing.sm,
    borderRadius: radius.md,
    gap: spacing.xxs,
    alignItems: 'center',
  },
  formula: {
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    direction: 'ltr',
  },
  chain: {
    height: 124,
    flexGrow: 0,
    backgroundColor: c.background,
    borderRadius: radius.md,
    borderColor: c.separator,
    borderWidth: 1,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    padding: spacing.xs,
    alignItems: 'center',
  },
  tile: {
    backgroundColor: c.surfaceSubtle,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  active: { backgroundColor: c.primary },
  ink: { color: c.background },
  preview: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.wheelSelectionSeparator,
    padding: spacing.sm,
    gap: spacing.xs,
    backgroundColor: c.background,
    marginVertical: spacing.xs,
  },
  field: {
    flexGrow: 1,
    flexBasis: 78,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 62,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.separator,
    backgroundColor: c.background,
    paddingHorizontal: spacing.xs,
  },
  focus: { backgroundColor: c.primaryTint, borderColor: c.primary },
  fieldValue: { ...typography.title2, color: c.textPrimary },
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  plus: {
    width: 48,
    backgroundColor: c.primaryTint,
    borderWidth: 1,
    borderColor: c.primary,
  },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    minHeight: 48,
    borderBottomWidth: 1,
    borderBottomColor: c.separator,
  },
  stepText: { ...typography.headline, color: c.primary },
}));
