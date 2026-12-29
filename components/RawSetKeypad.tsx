import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import { radius, spacing, typography } from '@/lib/theme';
import type { SetValues } from '@/lib/set-entry';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { entryCard, EntryCaption } from './RawEntryCard';
import { useRawFace } from './RawPerformance';
import { EntryKeypad } from './EntryKeypad';
import { LocalizedText as Text } from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';

export function RawSetKeypad({
  planCards = false,
  draft,
  fields,
  labels,
  change,
  busy,
}: {
  planCards?: boolean;
  draft: SetValues;
  fields: Exclude<keyof SetValues, 'loadSetup'>[];
  labels: string[];
  change: (key: Exclude<keyof SetValues, 'loadSetup'>, value: string) => void;
  busy: boolean;
}) {
  const colors = useAppColors(),
    face = useRawFace(planCards);
  const s = useStyles(),
    { locale } = useLocalization();
  const [field, select] =
    useState<Exclude<keyof SetValues, 'loadSetup'>>('weight');
  const [replace, setReplace] = useState(true);
  const decimal = field === 'weight';
  const digit = (key: string) => {
    const current = draft[field] ?? '';
    const prefix = replace ? '' : current;
    const next =
      key === 'erase'
        ? current.slice(0, -1)
        : key === '.'
          ? (prefix || '0') + '.'
          : (prefix + key).replace(/^0(?=\d)/, '');
    if (!(decimal ? /^\d{0,6}(\.\d{0,2})?$/ : /^\d{0,6}$/).test(next)) return;
    setReplace(false);
    change(field, next);
  };
  return (
    <ScrollView contentContainerStyle={[s.body, planCards && s.planBody]}>
      <View style={[s.row, planCards && entryCard.row]}>
        {fields.map((key, i) => {
          const raw = draft[key] ?? '';
          const display = raw.endsWith('.')
            ? formatEntryNumber(locale, raw.slice(0, -1)) +
              (formatNumber(locale, 1.1).match(/[.,٫]/)?.[0] ?? '.')
            : formatEntryNumber(locale, raw);
          return (
            <Pressable
              key={key}
              style={
                planCards
                  ? [
                      entryCard.surface,
                      field === key && [
                        entryCard.active,
                        { borderColor: colors.primary },
                      ],
                    ]
                  : [s.field, field === key && s.active]
              }
              accessibilityRole="button"
              accessibilityState={{ selected: field === key }}
              accessibilityLabel={labels[i]}
              accessibilityValue={{ text: display || '—' }}
              disabled={busy}
              onPress={() => {
                select(key);
                setReplace(true);
              }}
            >
              {planCards ? (
                <EntryCaption
                  weight={key === 'weight'}
                  active={field === key}
                />
              ) : null}
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  s.number,
                  planCards && [entryCard.number, face],
                  planCards && field === key && { color: colors.primary },
                ]}
              >
                {display || '—'}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <EntryKeypad decimal={decimal} digit={digit} disabled={busy} />
    </ScrollView>
  );
}
const useStyles = createThemedStyles((c) => ({
  body: { gap: spacing.sm },
  planBody: { gap: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.xs },
  field: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.separator,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  active: { borderColor: c.primary, backgroundColor: c.primaryTint },
  number: {
    ...typography.title2,
    textAlign: 'center',
    color: c.textPrimary,
    fontVariant: ['tabular-nums'],
  },
}));
