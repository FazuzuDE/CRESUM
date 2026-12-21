import { useCallback, useMemo, type ComponentRef } from 'react';
import { useEffect, useReducer, useRef, useState } from 'react';
import {
  PanResponder,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import {
  LocalizedText as Text,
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
  readChain,
  saveChain,
  updateChain,
  validChain,
  templateKey,
  maxLevel,
  type ChainMode,
} from '@/lib/plate-chain';

function tick() {
  void Haptics.selectionAsync?.().catch(() => {});
}

function Scale({
  amount,
  onSet,
}: {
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
      Math.max(0, start.current - Math.round(dx / 8) * 5),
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
      accessibilityValue={{ min: 0, max: maxLevel / 100, now: amount / 100 }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) =>
        onSet(amount + (e.nativeEvent.actionName === 'increment' ? 5 : -5))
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
  const [pad, setPad] = useState(false);
  const { locale, t } = useLocalization(),
    { label } = useWeightUnits(),
    s = useStyles(),
    face = useRawFace(true);
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const { levels, amount } = draft;
  const { value, previous, valid } = proposal(draft);
  const n = Math.round(Number(amount) * 100);
  const fmt = useCallback(
    (v: number) => formatEntryNumber(locale, displayLevel(v)),
    [locale],
  );
  const set = (v: number) => send({ type: 'set', amount: v });
  const inc = previous !== undefined && mode === 'deltas';
  const adjust = (sign: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(
        sign > 0 ? 'entry.increaseWeight' : 'entry.decreaseWeight',
      )}
      style={s.round}
      onPress={() => {
        tick();
        set(n + sign * 5);
      }}
    >
      <Text style={s.symbol}>{sign > 0 ? '+' : '−'}</Text>
    </Pressable>
  );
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
      <View style={s.bar}>
        <Text style={[s.body, s.flex]}>
          {formatNumber(locale, levels.length + 1)} ·{' '}
          {inc ? t('stack.deltas') : t('raw.weight')}
        </Text>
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
                accessibilityLabel={k === 'erase' ? t('stack.undo') : undefined}
                style={s.digit}
                onPress={() => {
                  tick();
                  send({ type: 'digit', key: k });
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
            <Scale amount={n} onSet={set} />
            <Text style={s.legend}>
              {fmt(5)}　·　{fmt(10)}　·　{fmt(100)} {label}
            </Text>
            <View style={s.bar}>
              {(previous === undefined
                ? [100, 250, 500, 900, 1000]
                : [50, 100, 250, 400, 500]
              ).map((x) => (
                <Pressable
                  accessibilityRole="button"
                  key={x}
                  style={[s.key, s.flex]}
                  disabled={(previous ?? 0) + x > maxLevel}
                  onPress={() => {
                    tick();
                    set(inc ? x : (previous ?? 0) + x);
                  }}
                >
                  <Text style={s.number} numberOfLines={1} adjustsFontSizeToFit>
                    {previous === undefined ? '' : '+'}
                    {fmt(x)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </View>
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
          accessibilityLabel={t('stack.add')}
          disabled={!valid}
          style={[s.key, s.add, !valid && s.dim]}
          onPress={() => {
            tick();
            send({ type: 'add' });
          }}
        >
          <Text style={s.accent} adjustsFontSizeToFit numberOfLines={2}>
            ＋ {t('stack.add')}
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

export function PlateChainSheet({
  initial,
  exerciseId,
  name,
  onApply,
  onClose,
}: {
  initial?: readonly number[];
  exerciseId: string;
  name: string;
  onApply: (v: readonly number[]) => void;
  onClose: () => void;
}) {
  const { t, locale } = useLocalization(),
    { unit, label } = useWeightUnits(),
    s = useStyles(),
    colors = useAppColors(),
    face = useRawFace(true);
  const [mode, setMode] = useState<ChainMode>('marks');
  const [editing, setEditing] = useState(false);
  const [levels, setLevels] = useState(initial);
  const [retry, reload] = useState(0);
  const [error, setError] = useState(false),
    [saving, setSaving] = useState(false);
  const key = templateKey(exerciseId, unit);
  const { height } = useWindowDimensions();
  useEffect(() => {
    if (initial) return;
    let active = true;
    readChain(AsyncStorage, key)
      .then((data) => {
        if (active) setLevels(data);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [key, initial, retry]);
  const save = async () => {
    if (!levels || saving || !validChain(levels)) return;
    setSaving(true);
    setError(false);
    try {
      await saveChain(AsyncStorage, key, levels);
      onApply(levels);
    } catch {
      setError(true);
      setSaving(false);
    }
  };
  const close = () => {
    if (!saving) {
      if (editing) setEditing(false);
      else onClose();
    }
  };
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > 8 && g.dy > Math.abs(g.dx),
    onPanResponderRelease: (_, g) => {
      if (g.dy > 65 || (g.dy > 24 && g.vy > 0.8)) close();
    },
  });
  const title = t(mode === 'marks' ? 'stack.marks' : 'stack.deltas');
  const fmt = (x: number) => formatEntryNumber(locale, displayLevel(x));
  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={close}
      swipeBack={{ onPress: close }}
    >
      <SafeAreaView style={s.scrim}>
        <Pressable accessible={false} style={s.flex} onPress={close} />
        <View style={[s.sheet, { maxHeight: height * 0.93 }]}>
          <View {...pan.panHandlers}>
            <View style={s.handle} />
            <View style={s.bar}>
              <Icon name="layers-outline" size={25} color={colors.primary} />
              <Text style={[s.heading, face]} accessibilityRole="header">
                {editing ? title : t('stack.uneven')}
              </Text>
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
          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={s.content}
          >
            {editing && levels ? (
              <ChainEditor
                initial={levels}
                mode={mode}
                apply={(next) => {
                  setLevels(next);
                  setEditing(false);
                }}
              />
            ) : (
              <>
                <Text style={s.small}>
                  {name} · {label}
                </Text>
                <SegmentedControl
                  value={mode}
                  options={[
                    { value: 'marks', label: t('stack.marks') },
                    { value: 'deltas', label: t('stack.deltas') },
                  ]}
                  onChange={setMode}
                  disabled={saving}
                />
                {levels ? (
                  <>
                    <Pressable
                      style={s.preview}
                      accessibilityRole="button"
                      accessibilityLabel={title}
                      disabled={saving}
                      onPress={() => setEditing(true)}
                    >
                      <View style={s.bar}>
                        <Text style={[s.accent, s.flex]}>
                          {title} · {levels.length}
                        </Text>
                        <Icon name="pencil" size={21} color={colors.primary} />
                      </View>
                      <Text
                        style={s.body}
                        numberOfLines={2}
                        ellipsizeMode="middle"
                      >
                        {levels.length
                          ? levels
                              .map((x, i) =>
                                mode === 'deltas' && i
                                  ? '+' + fmt(x - levels[i - 1])
                                  : fmt(x),
                              )
                              .join('   ')
                          : '＋ ' + t('stack.add')}
                      </Text>
                    </Pressable>
                    {levels.length ? (
                      <ScrollView nestedScrollEnabled style={s.stack}>
                        {levels.map((x, i) => (
                          <View key={x} style={s.plate}>
                            <Text style={s.small}>{i + 1}</Text>
                            <Text style={s.accent}>○</Text>
                            <Text style={[s.plateValue, face]}>
                              {fmt(x)} {label}
                            </Text>
                            <Text style={s.small}>
                              {i ? '+' + fmt(x - levels[i - 1]) : '—'}
                            </Text>
                          </View>
                        ))}
                      </ScrollView>
                    ) : null}
                    <AppButton
                      title={t('stack.save')}
                      prominent
                      disabled={saving || !validChain(levels)}
                      onPress={() => void save()}
                    />
                  </>
                ) : !error ? (
                  <Text style={s.body}>{t('common.loading')}</Text>
                ) : null}
                {error ? (
                  <>
                    <Text style={s.error}>{t('error.workoutUnsaved')}</Text>
                    <AppButton
                      title={t('common.retry')}
                      onPress={() => {
                        setError(false);
                        if (levels) void save();
                        else reload(retry + 1);
                      }}
                    />
                  </>
                ) : null}
              </>
            )}
          </ScrollView>
        </View>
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
  stack: {
    maxHeight: 224,
    backgroundColor: c.background,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
    marginBottom: spacing.xs,
  },
  plate: {
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.sm,
    marginVertical: 2,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    borderTopWidth: 1,
    borderColor: c.wheelSelectionSeparator,
  },
  plateValue: {
    ...typography.title2,
    flex: 1,
    textAlign: 'center',
    color: c.textPrimary,
  },
}));
