import { SegmentedControl } from './SegmentedControl';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { LocalizedText as Text } from './LayoutDirection';
import { createThemedStyles } from './AppThemeProvider';
import { useRawFace } from './RawPerformance';
import { useLocalization } from './LocalizationProvider';
import { useWeightUnits } from './WeightUnitsProvider';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import { kilogramsPerPound } from '@/lib/weight-units';
import { spacing, radius, typography } from '@/lib/theme';

const rowHeight = 48;
const viewport = 5 * rowHeight;
export function PlateStack({
  marks,
  extra,
  edit,
  disabled,
  exceptions,
}: {
  marks: readonly number[];
  extra: number;
  edit: (i: number) => void;
  disabled: boolean;
  exceptions?: ReadonlySet<number>;
}) {
  const { t, locale } = useLocalization(),
    { unit, label } = useWeightUnits(),
    s = useStyles(),
    face = useRawFace(true);
  const [offset, setOffset] = useState(0);
  // Window the stack inside the sheet without nesting a same-axis FlatList.
  const [grid, setGrid] = useState(false);
  const columns = grid ? 3 : 1;
  const rows = Math.ceil(marks.length / columns);
  const firstRow = Math.max(0, Math.min(rows - 15, offset - 5));
  const start = firstRow * columns;
  const fmt = (v: number) => formatEntryNumber(locale, String(v / 100));
  return (
    <>
      <SegmentedControl
        value={grid ? 'grid' : 'block'}
        options={[
          { value: 'block', label: t('stack.block') },
          { value: 'grid', label: t('stack.grid') },
        ]}
        onChange={(v) => {
          setGrid(v === 'grid');
          setOffset(0);
        }}
      />
      <View style={s.frame}>
        <View style={s.rail} accessible={false}>
          <View style={s.rod} />
          <Text style={s.brand}>CRESUM</Text>
          <View style={s.rod} />
        </View>
        <ScrollView
          key={columns}
          nestedScrollEnabled
          style={{ height: Math.min(viewport, rows * rowHeight) }}
          scrollEventThrottle={16}
          onScroll={(e) =>
            setOffset(Math.floor(e.nativeEvent.contentOffset.y / rowHeight))
          }
        >
          <View
            style={[
              grid && s.grid,
              {
                paddingTop: firstRow * rowHeight,
                paddingBottom: Math.max(0, rows - firstRow - 15) * rowHeight,
              },
            ]}
          >
            {marks.slice(start, start + 15 * columns).map((mark, j) => {
              const i = start + j;
              const exception = exceptions?.has(i);
              const weight = mark + extra;
              const converted =
                (weight / 100) *
                (unit === 'kg' ? 1 / kilogramsPerPound : kilogramsPerPound);
              const delta = i ? '+' + fmt(mark - marks[i - 1]) : '—';
              return (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  disabled={disabled}
                  accessibilityLabel={
                    t('stack.marks') +
                    ' ' +
                    formatNumber(locale, i + 1) +
                    ' · ' +
                    fmt(weight) +
                    ' ' +
                    label +
                    ' · ' +
                    delta +
                    (exception ? ' · ' + t('stack.exception') : '')
                  }
                  onPress={() => edit(i)}
                  style={({ pressed }) => [
                    s.plate,
                    grid && s.cell,
                    (pressed || exception) && s.press,
                  ]}
                >
                  {grid ? (
                    <>
                      <Text style={s.gridIndex} numberOfLines={1}>
                        {exception ? '! ' : ''}
                        {formatNumber(locale, i + 1)}
                      </Text>
                      <Text
                        style={[s.gridValue, face]}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        {fmt(weight)} {label}
                      </Text>
                    </>
                  ) : (
                    <>
                      <Text
                        style={s.ordinal}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        {formatNumber(locale, i + 1, {
                          minimumIntegerDigits: 2,
                        })}
                      </Text>
                      {exception ? (
                        <Text style={s.flag}>!</Text>
                      ) : (
                        <View style={s.pin} />
                      )}
                      <View style={s.display}>
                        <Text
                          style={s.small}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                        >
                          {formatNumber(locale, converted, {
                            maximumFractionDigits: 1,
                          })}{' '}
                          {unit === 'kg' ? 'lb' : t('progress.kg')}
                        </Text>
                        <Text
                          style={s.main}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                        >
                          <Text style={face}>{fmt(weight)}</Text>{' '}
                          <Text style={s.unit}>{label}</Text>
                        </Text>
                      </View>
                      <Text
                        style={s.delta}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        {delta}
                      </Text>
                    </>
                  )}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>
      {exceptions?.size ? (
        <Text style={s.legend}>!　{t('stack.exception')}</Text>
      ) : null}
    </>
  );
}
const useStyles = createThemedStyles((c) => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: '33.33%',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 0,
    borderColor: c.background,
    borderWidth: 1,
  },
  gridIndex: { ...typography.caption, color: c.textSecondary },
  gridValue: { ...typography.headline, color: c.textPrimary },
  flag: {
    ...typography.headline,
    width: 14,
    color: c.primary,
    textAlign: 'center',
  },
  legend: { ...typography.footnote, color: c.primary },
  frame: {
    backgroundColor: c.background,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
    borderWidth: 1,
    borderColor: c.separator,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  rail: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'flex-end',
    height: 28,
  },
  rod: {
    height: 28,
    width: 10,
    backgroundColor: c.textSecondary,
    borderStartWidth: 3,
    borderStartColor: c.separator,
    borderEndWidth: 2,
    borderEndColor: c.textPrimary,
  },
  brand: {
    ...typography.caption,
    color: c.textSecondary,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: spacing.xxs,
  },
  plate: {
    height: rowHeight,
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.sm,
    borderTopWidth: 1,
    borderTopColor: c.wheelSelectionSeparator,
    borderBottomWidth: 3,
    borderBottomColor: c.background,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    gap: spacing.xs,
  },
  press: {
    backgroundColor: c.primaryTint,
    borderColor: c.primary,
    borderWidth: 1,
  },
  ordinal: {
    ...typography.footnote,
    color: c.textSecondary,
    width: 30,
    textAlign: 'center',
  },
  pin: {
    width: 14,
    height: 14,
    borderRadius: radius.pill,
    backgroundColor: c.background,
    borderWidth: 2,
    borderColor: c.wheelSelectionSeparator,
  },
  display: {
    flex: 1,
    borderRadius: radius.sm,
    height: 34,
    backgroundColor: c.background,
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: spacing.xxs,
  },
  small: {
    flex: 1,
    ...typography.footnote,
    color: c.textSecondary,
    textAlign: 'center',
  },
  main: {
    flex: 1.55,
    ...typography.title2,
    textAlign: 'center',
    color: c.textPrimary,
  },
  unit: { ...typography.footnote },
  delta: {
    width: 54,
    ...typography.subheadline,
    color: c.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
}));
