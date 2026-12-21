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
}: {
  marks: readonly number[];
  extra: number;
  edit: (i: number) => void;
  disabled: boolean;
}) {
  const { t, locale } = useLocalization(),
    { unit, label } = useWeightUnits(),
    s = useStyles(),
    face = useRawFace(true);
  const [offset, setOffset] = useState(0);
  // Window the stack inside the sheet without nesting a same-axis FlatList.
  const start = Math.max(0, Math.min(marks.length - 15, offset - 5));
  const fmt = (v: number) => formatEntryNumber(locale, String(v / 100));
  return (
    <View style={s.frame}>
      <View style={s.rail} accessible={false}>
        <View style={s.rod} />
        <Text style={s.brand}>CRESUM</Text>
        <View style={s.rod} />
      </View>
      <ScrollView
        nestedScrollEnabled
        style={{ height: Math.min(viewport, marks.length * rowHeight) }}
        scrollEventThrottle={16}
        onScroll={(e) =>
          setOffset(Math.floor(e.nativeEvent.contentOffset.y / rowHeight))
        }
      >
        <View
          style={{
            paddingTop: start * rowHeight,
            paddingBottom: Math.max(0, marks.length - start - 15) * rowHeight,
          }}
        >
          {marks.slice(start, start + 15).map((mark, j) => {
            const i = start + j;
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
                  delta
                }
                onPress={() => edit(i)}
                style={({ pressed }) => [s.plate, pressed && s.press]}
              >
                <Text style={s.ordinal} numberOfLines={1} adjustsFontSizeToFit>
                  {formatNumber(locale, i + 1, { minimumIntegerDigits: 2 })}
                </Text>
                <View style={s.pin} />
                <View style={s.display}>
                  <Text style={s.small} numberOfLines={1} adjustsFontSizeToFit>
                    {formatNumber(locale, converted, {
                      maximumFractionDigits: 1,
                    })}{' '}
                    {unit === 'kg' ? 'lb' : t('progress.kg')}
                  </Text>
                  <Text style={s.main} numberOfLines={1} adjustsFontSizeToFit>
                    <Text style={face}>{fmt(weight)}</Text>{' '}
                    <Text style={s.unit}>{label}</Text>
                  </Text>
                </View>
                <Text style={s.delta} numberOfLines={1} adjustsFontSizeToFit>
                  {delta}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
const useStyles = createThemedStyles((c) => ({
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
