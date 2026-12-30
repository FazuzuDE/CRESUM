import { Fragment, useState, useMemo, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, Image, PanResponder } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  changePart,
  configureLoad,
  formatLoad,
  loadPart,
  validBar,
  type EquipmentDefaults,
  type LoadEntry,
  type LoadSetup,
  type PairDisplay,
  type DumbbellMode,
} from '@/lib/equipment-load';
import type { WeightStep } from '@/lib/plate-chain';
import { displayWeight } from '@/lib/weight-units';
import {
  useAppColors,
  createThemedStyles,
  useAppTheme,
} from './AppThemeProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import { useLocalization } from './LocalizationProvider';
import {
  LocalizedText as Text,
  LocalizedModal,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { ActiveWeightPicker } from './ActiveWeightPicker';
import { ContentScrollView } from './ContentScrollView';
import { useRawFace } from './RawPerformance';
import { useReducedMotionPreference } from './useReducedMotionPreference';
import { LiquidSwitch } from './LiquidFeedback';
import { SegmentedControl } from './SegmentedControl';
import { AppButton } from './AppButton';
import type { useGymHistory } from './GymSettings';

export type EquipmentSettings = Pick<
  ReturnType<typeof useGymHistory>,
  'equipment' | 'saving' | 'saveEquipment' | 'failed'
>;
type Bar = Extract<LoadSetup, { kind: 'bar' }>;
type Select = (v: LoadSetup, all: boolean, right?: boolean) => void;
const modes = ['single', 'pair', 'split'] as const;
const formats = ['each', 'pair', 'total'] as const;
function useLabels() {
  const { t, locale } = useLocalization(),
    { label, entry } = useWeightUnits();
  const kg = (v: string) => entry(v) + ' ' + label;
  const mode = {
    single: t('load.single'),
    pair: t('load.pair'),
    split: t('load.split'),
  };
  const display = {
    each: t('load.each'),
    pair: t('load.paired'),
    total: t('plates.total'),
  };
  return { t, mode, display, kg, entry, label, locale };
}
export function Sheet({
  title,
  close,
  children,
  footer,
  full = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  footer?: ReactNode;
  full?: boolean;
}) {
  const s = styles(),
    c = useAppColors(),
    face = useRawFace(useAppTheme().palette === 'raw'),
    { t } = useLocalization(),
    reduced = useReducedMotionPreference();
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          !full && g.dy > 8 && g.dy > Math.abs(g.dx),
        onPanResponderRelease: (_, g) => {
          if (g.dy > 55 || g.vy > 1) close();
        },
      }),
    [close, full],
  );
  return (
    <LocalizedModal
      transparent
      statusBarTranslucent
      animationType={reduced ? 'none' : 'slide'}
      onRequestClose={close}
    >
      <View style={s.overlay}>
        <Pressable
          accessible={false}
          style={StyleSheet.absoluteFill}
          onPress={close}
        />
        <SafeAreaView
          style={[s.sheet, full && s.full]}
          edges={
            full
              ? ['top', 'left', 'right', 'bottom']
              : ['bottom', 'left', 'right']
          }
        >
          <View {...pan.panHandlers}>
            {!full && <View style={s.handle} />}
            <View style={s.row}>
              {full && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('filter.back')}
                  onPress={close}
                  style={s.hit}
                >
                  <Icon name="chevron-back" size={23} color={c.textPrimary} />
                </Pressable>
              )}
              <Text style={[s.title, face, full && { fontSize: 28 }]}>
                {title}
              </Text>
              {!full && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('progress.close')}
                  onPress={close}
                  style={s.hit}
                >
                  <Icon name="close" size={23} color={c.textPrimary} />
                </Pressable>
              )}
            </View>
          </View>
          <ContentScrollView
            keyboardShouldPersistTaps="handled"
            style={{ flexGrow: full ? 1 : 0 }}
            contentContainerStyle={s.contents}
          >
            {children}
          </ContentScrollView>
          {footer}
        </SafeAreaView>
      </View>
    </LocalizedModal>
  );
}
function Choice({
  title,
  selected,
  example,
  onPress,
  id,
}: {
  title: string;
  selected: boolean;
  example: ReactNode;
  onPress: () => void;
  id: string;
}) {
  const s = styles(),
    c = useAppColors(),
    face = useRawFace(useAppTheme().palette === 'raw');
  return (
    <Pressable
      testID={id}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[s.row, s.choice, selected && s.chosen]}
    >
      <Icon
        name={selected ? 'radio-button-on' : 'radio-button-off'}
        size={22}
        color={selected ? c.primary : c.textSecondary}
      />
      <Text style={s.name}>{title}</Text>
      {typeof example === 'string' ? (
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[s.example, face, selected && { color: c.primary }]}
        >
          {example}
        </Text>
      ) : (
        example
      )}
    </Pressable>
  );
}
export function BarPreview({
  value,
  expanded = false,
}: {
  value: LoadEntry;
  expanded?: boolean;
}) {
  const s = styles(),
    { kg } = useLabels(),
    b = value.loadSetup;
  if (b?.kind !== 'bar' || !value.weight) return null;
  const side = loadPart(value, false, true);
  if (!side) return null;
  const name = kg(side),
    bar = kg(b.bar);
  return (
    <View style={expanded ? s.preview : undefined} testID="load-bar-preview">
      <View style={s.diagram}>
        <View style={s.shaft} />
        {([false, true] as const).map((right) => (
          <Fragment key={String(right)}>
            {right && (
              <Text adjustsFontSizeToFit numberOfLines={1} style={s.middle}>
                {bar}
              </Text>
            )}
            <View
              key={String(right)}
              style={[s.side, right && { flexDirection: 'row-reverse' }]}
            >
              <Text
                adjustsFontSizeToFit
                numberOfLines={1}
                style={[s.detail, { textAlign: 'center', flex: 1, top: 15 }]}
              >
                {name}
              </Text>
              {Number(side) > 0 && (
                <>
                  <View style={s.disc} />
                  <View style={[s.disc, { height: 36 }]} />
                </>
              )}
              <View style={s.collar} />
            </View>
          </Fragment>
        ))}
      </View>
      {expanded && (
        <Text style={s.equation}>
          {bar} + 2 × {name} = {kg(value.weight)}
        </Text>
      )}
    </View>
  );
}
function BarOptions({
  bar,
  onChange,
  onCustom,
  source,
}: {
  bar: Bar;
  onChange: (b: Bar) => void;
  onCustom: () => void;
  source: LoadEntry;
}) {
  const s = styles(),
    { kg, t } = useLabels();
  const preview = configureLoad(source, bar);
  return (
    <>
      <View style={s.grid}>
        {['5', '7.5', '10', '15', '20', '25'].map((v) => {
          const selected = Number(bar.bar) === Number(v);
          return (
            <Pressable
              testID={'load-bar-' + v}
              key={v}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={[s.preset, selected && s.chosen]}
              onPress={() => onChange({ ...bar, bar: v })}
            >
              <Text style={[s.presetName, selected && s.accent]}>{kg(v)}</Text>
            </Pressable>
          );
        })}
      </View>
      <Setting
        title={t('load.custom')}
        value={kg(bar.bar)}
        onPress={onCustom}
      />
      <SegmentedControl
        value={bar.perSide ? 'plates' : 'total'}
        options={[
          { value: 'total', label: t('plates.total') },
          { value: 'plates', label: t('plates.perSide') },
        ]}
        onChange={(v) => onChange({ ...bar, perSide: v === 'plates' })}
      />
      <Text style={s.detail}>
        {bar.perSide ? t('plates.perSide') : t('plates.total')} ·{' '}
        {t('volume.noChange')}
      </Text>
      {preview ? (
        <BarPreview value={preview} expanded />
      ) : (
        <Text accessibilityRole="alert" style={s.detail}>
          {t('plates.belowBar')}
        </Text>
      )}
    </>
  );
}
function ModeOptions({
  mode,
  setMode,
  example,
}: {
  mode: DumbbellMode;
  setMode: (m: DumbbellMode) => void;
  example: LoadEntry;
}) {
  const { mode: labels, label, entry } = useLabels(),
    c = useAppColors();
  return (
    <>
      {modes.map((k) => {
        const setup: LoadSetup =
          k === 'single'
            ? { kind: k }
            : k === 'split'
              ? { kind: k, left: '0' }
              : { kind: k, display: 'pair' };
        const result = configureLoad(example, setup);
        return (
          <Choice
            id={'load-mode-' + k}
            key={k}
            title={labels[k]}
            selected={mode === k}
            example={
              k === 'split' && example.loadSetup?.kind !== 'split' ? (
                <Icon name="unlink-outline" size={22} color={c.textSecondary} />
              ) : result?.weight ? (
                formatLoad(result, entry) + ' ' + label
              ) : (
                ''
              )
            }
            onPress={() => setMode(k)}
          />
        );
      })}
    </>
  );
}
function DisplayOptions({
  value,
  onChange,
  expanded = false,
}: {
  value: PairDisplay;
  onChange: (v: PairDisplay) => void;
  expanded?: boolean;
}) {
  const { display, t, entry, label } = useLabels(),
    s = styles();
  return (
    <>
      <Text style={s.caption}>{t('load.format')}</Text>
      {expanded ? (
        formats.map((k) => (
          <Choice
            id={'load-format-' + k}
            key={k}
            title={display[k]}
            selected={value === k}
            example={
              formatLoad(
                { weight: '48', loadSetup: { kind: 'pair', display: k } },
                entry,
              ) +
              ' ' +
              label
            }
            onPress={() => onChange(k)}
          />
        ))
      ) : (
        <SegmentedControl
          value={value}
          onChange={onChange}
          options={formats.map((k) => ({ label: display[k], value: k }))}
        />
      )}
    </>
  );
}
function Exact({
  value,
  step,
  title,
  onSave,
  busy,
  preview,
}: {
  value: string;
  step: WeightStep;
  title: string;
  onSave: (kg: string) => void;
  busy: boolean;
  preview?: (kg: string) => ReactNode;
}) {
  const { unit } = useWeightUnits();
  return (
    <ActiveWeightPicker
      initial={{
        display: displayWeight(value || '0', unit),
        kilograms: value || '0',
      }}
      step={step}
      busy={busy}
      onCommit={(v) => onSave(v.kilograms)}
      preview={preview}
      heading={title}
    />
  );
}
export type LoadPanel = 'choose' | 'link' | 'left' | 'right';
export function EquipmentSheet({
  kind,
  value,
  base,
  step,
  close,
  busy,
  apply,
  write,
  error,
}: {
  kind: LoadPanel;
  value: LoadEntry;
  base: LoadSetup;
  step: WeightStep;
  close: () => void;
  busy: boolean;
  apply: Select;
  write: (entry: LoadEntry) => void;
  error?: string;
}) {
  const { t, kg, entry, label } = useLabels(),
    s = styles();
  const [mode, setMode] = useState<DumbbellMode>(
    base.kind === 'bar' ? 'single' : base.kind,
  );
  const [display, setDisplay] = useState<PairDisplay>(
    base.kind === 'pair' ? base.display : 'pair',
  );
  const [linkSelection, setLinkSelection] = useState(false);
  const [all, setAll] = useState(false),
    [custom, setCustom] = useState(false);
  const [bar, setBar] = useState<Bar | undefined>(
    base.kind === 'bar' ? base : undefined,
  );
  const source =
    bar &&
    !value.loadSetup &&
    Number(value.weight) >= Number(base.kind === 'bar' ? base.bar : 0)
      ? { ...value, loadSetup: base }
      : value;
  const [invalid, setInvalid] = useState(false);
  if (custom && bar)
    return (
      <Sheet title={t('load.custom')} close={() => setCustom(false)}>
        <Exact
          title={t('load.bar')}
          value={bar.bar}
          step={0.5}
          busy={busy}
          onSave={(v) => {
            if (!validBar(v)) return setInvalid(true);
            setBar({ ...bar, bar: v });
            setCustom(false);
            setInvalid(false);
          }}
          preview={(v) => {
            const sample = configureLoad(source, { ...bar, bar: v });
            return sample?.weight ? (
              <BarPreview value={sample} expanded />
            ) : null;
          }}
        />
        {invalid && (
          <Text accessibilityRole="alert" style={s.detail}>
            {t('plates.invalid')}
          </Text>
        )}
      </Sheet>
    );
  if (kind === 'link' || linkSelection)
    return (
      <Sheet
        title={t('load.link')}
        close={close}
        footer={
          <AppButton title={t('common.cancel')} secondary onPress={close} />
        }
      >
        {([false, true] as const).map((right) => {
          const w = loadPart(value, right),
            pair: LoadSetup = { kind: 'pair', display };
          return (
            <Choice
              id={right ? 'load-link-right' : 'load-link-left'}
              key={String(right)}
              selected={false}
              title={t(right ? 'entry.phRight' : 'entry.phLeft')}
              example={
                w
                  ? entry(w) +
                    ' + ' +
                    kg(w) +
                    ' · ' +
                    kg(configureLoad(value, pair, right)!.weight)
                  : '—'
              }
              onPress={() => apply(pair, all, right)}
            />
          );
        })}
      </Sheet>
    );
  if (kind === 'left' || kind === 'right') {
    const right = kind === 'right',
      title =
        base.kind === 'split'
          ? t(right ? 'entry.phRight' : 'entry.phLeft')
          : bar
            ? t(bar.perSide ? 'plates.perSide' : 'plates.total')
            : t(base.kind === 'pair' ? 'load.each' : 'exerciseAction.weight');
    return (
      <Sheet title={title} close={close}>
        <Exact
          title={title}
          value={
            loadPart(value, right) || (bar && !bar.perSide ? bar.bar : '0')
          }
          step={step}
          busy={busy}
          onSave={(w) => {
            const next = changePart(value, w, right);
            if (next) write(next);
            else setInvalid(true);
          }}
          preview={(w) => {
            const sample = changePart(value, w, right);
            return sample ? (
              <Text style={s.equation}>
                {formatLoad(sample, entry)} {label}
                {base.kind === 'pair' || base.kind === 'split'
                  ? ' · ' + t('plates.total') + ' ' + kg(sample.weight)
                  : ''}
              </Text>
            ) : null;
          }}
        />
        {invalid && (
          <Text accessibilityRole="alert" style={s.detail}>
            {t('plates.belowBar')}
          </Text>
        )}
      </Sheet>
    );
  }
  const next: LoadSetup =
    bar ??
    (mode === 'pair'
      ? { kind: mode, display }
      : mode === 'single'
        ? { kind: mode }
        : { kind: mode, left: '0' });
  return (
    <Sheet
      title={bar ? t('plates.bar') : t('catalog.equipment.dumbbell')}
      close={close}
      footer={
        <AppButton
          title={t('entry.apply')}
          disabled={busy || !configureLoad(source, next)}
          onPress={() => {
            if (
              next.kind === 'pair' &&
              value.loadSetup?.kind === 'split' &&
              Number(loadPart(value)) !== Number(loadPart(value, true))
            )
              setLinkSelection(true);
            else apply(next, all);
          }}
        />
      }
    >
      {bar ? (
        <BarOptions
          bar={bar}
          source={source}
          onCustom={() => setCustom(true)}
          onChange={setBar}
        />
      ) : (
        <>
          <ModeOptions mode={mode} setMode={setMode} example={value} />
          {mode === 'pair' && (
            <DisplayOptions value={display} onChange={setDisplay} />
          )}
        </>
      )}
      <Text style={s.caption}>{t('entry.apply')}</Text>
      <SegmentedControl
        value={all ? 'exercise' : 'set'}
        onChange={(v) => setAll(v === 'exercise')}
        options={[
          { value: 'set', label: t('load.set') },
          { value: 'exercise', label: t('raw.exercise') },
        ]}
      />
      {error && (
        <Text accessibilityRole="alert" style={s.detail}>
          {error}
        </Text>
      )}
    </Sheet>
  );
}
function Setting({
  title,
  value,
  onPress,
}: {
  title: string;
  value: string;
  onPress: () => void;
}) {
  const s = styles(),
    c = useAppColors();
  return (
    <Pressable
      accessibilityRole="button"
      style={[s.row, s.setting]}
      onPress={onPress}
    >
      <Text style={s.name}>{title}</Text>
      <Text style={[s.value, s.accent]}>{value}</Text>
      <Icon name="chevron-forward" size={18} color={c.primary} />
    </Pressable>
  );
}
export function EquipmentProfile({
  settings,
}: {
  settings: EquipmentSettings;
}) {
  const { t, display, mode, kg, label, entry } = useLabels(),
    s = styles(),
    c = useAppColors(),
    face = useRawFace(useAppTheme().palette === 'raw');
  const [draft, setDraft] = useState<EquipmentDefaults>(),
    [page, setPage] = useState<'main' | 'dumbbells' | 'bar' | 'custom'>('main'),
    [invalid, setInvalid] = useState(false);
  const close = () => {
    if (settings.saving) return;
    if (page === 'custom') setPage('bar');
    else if (page !== 'main') setPage('main');
    else setDraft(undefined);
    setInvalid(false);
  };
  if (!draft)
    return (
      <Pressable
        testID="equipment-profile"
        accessibilityRole="button"
        style={[s.row, s.setting]}
        disabled={settings.saving}
        onPress={() => setDraft(settings.equipment)}
      >
        <Icon name="barbell-outline" size={22} color={c.primary} />
        <Text style={s.name}>{t('load.title')}</Text>
        <Icon name="chevron-forward" color={c.primary} size={19} />
      </Pressable>
    );
  const edit = (change: Partial<EquipmentDefaults>) =>
    setDraft({ ...draft, ...change });
  const bar: Bar = { kind: 'bar', bar: draft.bar, perSide: draft.perSide };
  const dumbbells = require('../assets/equipment/dumbbells.webp'),
    barbell = require('../assets/equipment/barbell.webp');
  const example: LoadEntry =
    draft.mode === 'pair'
      ? { weight: '48', loadSetup: { kind: 'pair', display: draft.display } }
      : draft.mode === 'split'
        ? { weight: '46', loadSetup: { kind: 'split', left: '24' } }
        : { weight: '24', loadSetup: { kind: 'single' } };
  const group = (title: string, asset: number) => (
    <View style={s.row}>
      <Text style={[s.title, face]}>{title}</Text>
      <Image source={asset} resizeMode="contain" style={s.art} />
    </View>
  );
  return (
    <Sheet
      full
      title={
        page === 'main'
          ? t('load.title')
          : page === 'dumbbells'
            ? t('catalog.equipment.dumbbell')
            : page === 'custom'
              ? t('load.custom')
              : t('plates.bar')
      }
      close={close}
      footer={
        page !== 'custom' ? (
          <AppButton
            disabled={settings.saving}
            title={t(page === 'main' ? 'equipment.save' : 'common.done')}
            onPress={async () => {
              if (page !== 'main') return close();
              if (await settings.saveEquipment(draft)) setDraft(undefined);
            }}
          />
        ) : null
      }
    >
      {page === 'main' ? (
        <>
          {group(t('catalog.equipment.dumbbell'), dumbbells)}
          <View style={s.group}>
            <Setting
              title={t('catalog.equipment.dumbbell')}
              value={mode[draft.mode]}
              onPress={() => setPage('dumbbells')}
            />
            <Setting
              title={t('load.format')}
              value={display[draft.display]}
              onPress={() => setPage('dumbbells')}
            />
          </View>
          {group(t('catalog.equipment.barbell'), barbell)}
          <View style={s.group}>
            <Setting
              title={t('load.bar')}
              value={kg(draft.bar)}
              onPress={() => setPage('bar')}
            />
            <Setting
              title={t('exerciseAction.weight')}
              value={t(draft.perSide ? 'plates.perSide' : 'plates.total')}
              onPress={() => setPage('bar')}
            />
          </View>
          <View style={[s.row, { marginTop: 16 }]}>
            <Text style={s.name}>{t('load.remember')}</Text>
            <LiquidSwitch
              accessibilityLabel={t('load.remember')}
              trackColor={{ true: c.primary }}
              value={draft.remember}
              onValueChange={(remember) => edit({ remember })}
            />
          </View>
          <Text style={s.detail}>
            {t('stats.completed')} · {t('volume.noChange')}
          </Text>
          {settings.failed && (
            <Text accessibilityRole="alert" style={s.detail}>
              {t('equipment.saveError')}
            </Text>
          )}
        </>
      ) : page === 'dumbbells' ? (
        <>
          <View style={[s.row, s.setting]}>
            <Image
              source={dumbbells}
              style={{ width: 84, height: 84 }}
              resizeMode="contain"
            />
            <View style={{ flex: 1 }}>
              <Text style={[s.example, face]}>
                {formatLoad(example, entry)} {label} × 8
              </Text>
              <Text style={s.detail}>
                {t('plates.total')} · {kg(example.weight)}
              </Text>
            </View>
          </View>
          <ModeOptions
            mode={draft.mode}
            setMode={(mode) => edit({ mode })}
            example={{ weight: '46', loadSetup: { kind: 'split', left: '24' } }}
          />
          <DisplayOptions
            expanded
            value={draft.display}
            onChange={(display) => edit({ display })}
          />
        </>
      ) : page === 'bar' ? (
        <BarOptions
          bar={bar}
          onChange={(v) => edit({ bar: v.bar, perSide: v.perSide })}
          source={{
            weight: String(Math.max(80, Number(draft.bar))),
            loadSetup: { kind: 'bar', bar: '20', perSide: false },
          }}
          onCustom={() => setPage('custom')}
        />
      ) : (
        <>
          <Exact
            title={t('load.bar')}
            value={draft.bar}
            step={0.5}
            busy={settings.saving}
            onSave={(v) => {
              if (!validBar(v)) return setInvalid(true);
              edit({ bar: v });
              close();
            }}
          />
          {invalid && (
            <Text style={s.detail} accessibilityRole="alert">
              {t('plates.invalid')}
            </Text>
          )}
        </>
      )}
    </Sheet>
  );
}
const styles = createThemedStyles((c) => ({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: c.dialogScrim,
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    width: '100%',
    maxWidth: 540,
    maxHeight: '93%',
    padding: 16,
    gap: 8,
  },
  full: {
    height: '100%',
    maxHeight: '100%',
    borderRadius: 0,
    backgroundColor: c.background,
  },
  handle: {
    alignSelf: 'center',
    width: 46,
    height: 4,
    borderRadius: 4,
    backgroundColor: c.textSecondary,
    marginBottom: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 44 },
  hit: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contents: { gap: 9, paddingVertical: 8 },
  title: {
    fontSize: 24,
    lineHeight: 34,
    color: c.textPrimary,
    fontWeight: '700',
    flex: 1,
  },
  name: { fontSize: 15, color: c.textPrimary, fontWeight: '600', flex: 1 },
  value: {
    flexShrink: 1,
    maxWidth: '56%',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },
  detail: { color: c.textSecondary, fontSize: 14 },
  accent: { color: c.primary },
  caption: {
    fontSize: 16,
    fontWeight: '600',
    color: c.textPrimary,
    marginTop: 10,
  },
  choice: {
    minHeight: 60,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: c.separator,
    backgroundColor: c.surfaceSubtle,
  },
  chosen: { backgroundColor: c.primaryTint, borderColor: c.primary },
  example: {
    fontWeight: '700',
    fontSize: 20,
    color: c.textPrimary,
    flexShrink: 1,
  },
  group: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.separator,
    borderRadius: 14,
    paddingHorizontal: 12,
  },
  art: { height: 57, width: 68 },
  setting: {
    minHeight: 56,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: c.separator,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  preset: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.surfaceSubtle,
    borderWidth: 1,
    borderColor: c.separator,
    borderRadius: 11,
    minHeight: 54,
  },
  presetName: { fontSize: 18, fontWeight: '700', color: c.textPrimary },
  preview: { borderRadius: 14, backgroundColor: c.background, padding: 10 },
  equation: {
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 15,
    color: c.textPrimary,
    paddingVertical: 5,
  },
  diagram: {
    height: 57,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shaft: {
    height: 6,
    backgroundColor: c.textSecondary,
    borderRadius: 2,
    position: 'absolute',
    top: 24,
    left: '6%',
    right: '6%',
  },
  side: { flexDirection: 'row', alignItems: 'center', gap: 2, flex: 1 },
  disc: {
    width: 10,
    height: 27,
    backgroundColor: c.surfaceSubtle,
    borderColor: c.textSecondary,
    borderWidth: 1,
    borderRadius: 3,
  },
  collar: { height: 17, width: 4, backgroundColor: c.primary, borderRadius: 2 },
  middle: {
    width: '26%',
    textAlign: 'center',
    fontWeight: '700',
    color: c.textPrimary,
    alignSelf: 'flex-start',
    fontSize: 14,
  },
}));
