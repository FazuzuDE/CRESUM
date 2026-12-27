import { Pressable, View } from 'react-native';
import type { WorkoutCsvPreview } from '@/lib/workout-csv-preview';
import { formatNumber } from '@/lib/i18n/format';
import { radius, spacing, typography } from '@/lib/theme';
import { AppButton } from './AppButton';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import {
  DirectionalIcon as Icon,
  LocalizedText as Text,
  useLayoutDirection,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';

export type CsvTransferSource = 'auto' | WorkoutCsvPreview['source'];
const choices = ['auto', 'Hevy', 'Strong', 'CRESUM'] as const;

export function CsvTransferSourceChooser({
  source,
  onSource,
  onChoose,
  loading,
  error,
}: {
  source: CsvTransferSource;
  onSource: (source: CsvTransferSource) => void;
  onChoose: () => void;
  loading: boolean;
  error?: string;
}) {
  const { t, locale } = useLocalization();
  const direction = useLayoutDirection();
  const c = useAppColors();
  const s = useStyles();
  const sourceName = (item: CsvTransferSource) =>
    item === 'auto' ? t('csv.transferAuto') : item;
  const path =
    source === 'Hevy'
      ? t('csv.transferHevyPath')
      : source === 'Strong'
        ? t('csv.transferStrongPath')
        : [t('nav.profile'), t('backup.title'), t('csv.export')].join(' → ');
  return (
    <View style={[s.section, { direction }]}>
      <View style={s.progress}>
        <Text style={s.step}>
          {t('csv.transferStep', {
            step: formatNumber(locale, 1),
            total: formatNumber(locale, 3),
          })}
        </Text>
        <View style={s.track} accessible={false}>
          <View style={[s.segment, s.current]} />
          <View style={s.segment} />
          <View style={s.segment} />
        </View>
      </View>
      <Text style={s.caption}>{t('csv.transferPrompt')}</Text>
      <View style={s.group} accessibilityRole="radiogroup">
        {choices.map((item, index) => {
          const checked = item === source;
          return (
            <Pressable
              key={item}
              accessibilityRole="radio"
              accessibilityLabel={sourceName(item)}
              accessibilityState={{ checked, disabled: loading }}
              disabled={loading}
              onPress={() => onSource(item)}
              style={[s.row, index > 0 && s.separator, checked && s.selected]}
            >
              <View style={s.symbol}>
                {item === 'auto' ? (
                  <Icon
                    name="swap-horizontal-outline"
                    size={20}
                    color={checked ? c.accentText : c.textPrimary}
                  />
                ) : (
                  <Text style={[s.symbolText, checked && s.accent]}>
                    {item[0]}
                  </Text>
                )}
              </View>
              <View style={s.rowCopy}>
                <Text style={[s.label, checked && s.accent]}>
                  {sourceName(item)}
                </Text>
                <Text style={s.detail}>
                  {item === 'auto'
                    ? t('csv.transferAutoHint')
                    : ['CSV', t('csv.transferWorkoutHistory')].join(' · ')}
                </Text>
              </View>
              <View
                style={[s.radio, checked && s.radioChecked]}
                accessible={false}
              >
                {checked ? <View style={s.radioDot} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
      <AppButton
        title={loading ? t('backup.checkingFile') : t('csv.transferChoose')}
        accessibilityLabel={t('csv.choose')}
        onPress={onChoose}
        disabled={loading}
      />
      {error ? (
        <Text accessibilityRole="alert" style={s.error}>
          {error}
        </Text>
      ) : null}
      {source !== 'auto' ? (
        <View style={s.help}>
          <Text style={s.label}>{t('csv.transferHelp', { source })}</Text>
          <View style={s.instruction}>
            <Text style={s.number}>{formatNumber(locale, 1)}.</Text>
            <Text style={s.instructionText}>{path}</Text>
          </View>
          <View style={s.instruction}>
            <Text style={s.number}>{formatNumber(locale, 2)}.</Text>
            <Text style={s.instructionText}>{t('csv.transferSave')}</Text>
          </View>
        </View>
      ) : null}
      <Text style={s.detail}>
        {t('csv.identityBeforeConfirm')} {t('csv.transferBackupHint')}
      </Text>
    </View>
  );
}
const useStyles = createThemedStyles((c) => ({
  section: { gap: spacing.sm },
  progress: { gap: spacing.xxs },
  step: {
    ...typography.caption,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: c.accentText,
  },
  track: { flexDirection: 'row', gap: spacing.xxs },
  segment: {
    height: 4,
    flex: 1,
    borderRadius: 2,
    backgroundColor: c.separator,
  },
  current: { backgroundColor: c.primary },
  caption: { ...typography.footnote, color: c.textSecondary },
  group: {
    borderRadius: radius.lg,
    backgroundColor: c.surface,
    overflow: 'hidden',
  },
  row: {
    minHeight: 57,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  separator: { borderTopWidth: 1, borderTopColor: c.separator },
  selected: { backgroundColor: c.primaryTint },
  symbol: { width: 26, alignItems: 'center' },
  symbolText: { ...typography.body, fontWeight: '700', color: c.textPrimary },
  radio: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.textTertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 1,
  },
  radioChecked: { borderColor: c.accentText },
  radioDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: c.accentText,
  },
  rowCopy: { flex: 1, minWidth: 0, gap: spacing.xxs },
  label: { ...typography.subheadline, fontWeight: '700', color: c.textPrimary },
  accent: { color: c.accentText },
  detail: { ...typography.caption, color: c.textSecondary },
  help: {
    borderRadius: radius.lg,
    backgroundColor: c.surface,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  instruction: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xxs,
  },
  number: { ...typography.footnote, fontWeight: '700', color: c.accentText },
  instructionText: {
    ...typography.footnote,
    color: c.textSecondary,
    flex: 1,
    minWidth: 0,
  },
  error: { ...typography.body, color: c.dangerText },
}));
