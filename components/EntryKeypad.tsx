import { Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { formatNumber } from '@/lib/i18n/format';
import { radius, typography } from '@/lib/theme';
import { createThemedStyles } from './AppThemeProvider';
import { LocalizedText as Text } from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { useWheelClick } from './useWheelClick';

export function EntryKeypad({
  digit,
  decimal = true,
  disabled = false,
}: {
  digit: (key: string) => void;
  decimal?: boolean;
  disabled?: boolean;
}) {
  const s = useStyles(),
    { t, locale } = useLocalization();
  const click = useWheelClick(!disabled);
  const separator = formatNumber(locale, 1.1).match(/[.,٫]/)?.[0] ?? '.';
  return (
    <View style={s.pad}>
      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'erase'].map(
        (k) => {
          if (!decimal && k === '.') return <View key={k} style={s.empty} />;
          const label =
            k === 'erase'
              ? t('stack.undo')
              : k === '.'
                ? separator
                : formatNumber(locale, Number(k));
          return (
            <Pressable
              key={k}
              accessibilityRole="button"
              disabled={disabled}
              accessibilityLabel={label}
              style={s.digit}
              onPress={() => {
                digit(k);
                click();
                void Haptics.selectionAsync?.().catch(() => {});
              }}
            >
              <Text style={s.number}>{k === 'erase' ? '⌫' : label}</Text>
            </Pressable>
          );
        },
      )}
    </View>
  );
}
const useStyles = createThemedStyles((c) => ({
  empty: { width: '32.5%' },
  number: {
    ...typography.subheadline,
    fontWeight: '600',
    color: c.textPrimary,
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
}));
