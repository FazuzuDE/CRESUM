import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { LocalizedText as Text } from './LayoutDirection';
import { AppButton } from './AppButton';
import { createThemedStyles } from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';
import { formatNumber } from '@/lib/i18n/format';
import { radius, spacing, typography } from '@/lib/theme';

export type SessionEffortControls = {
  disabled: boolean;
  update: (workoutId: string, effort: number | undefined) => Promise<boolean>;
};

const scores = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function SessionEffortEditor({
  effort,
  disabled,
  initiallyOpen = false,
  save,
}: {
  effort?: number;
  disabled: boolean;
  initiallyOpen?: boolean;
  save: (effort: number | undefined) => Promise<boolean>;
}) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const [open, setOpen] = useState(initiallyOpen);
  const [draft, setDraft] = useState(effort);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const lock = disabled || saving;
  const commit = async (value: number | undefined) => {
    if (lock) return;
    setSaving(true);
    setError(false);
    try {
      if (await save(value)) setOpen(false);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };
  const title = t('effort.title');
  return (
    <View style={s.section}>
      <Text accessibilityRole="header" style={s.title}>
        {title}
        {effort === undefined ? null : (
          <>
            {' '}
            · {formatNumber(locale, effort)}/{formatNumber(locale, 10)}
          </>
        )}
      </Text>
      {open ? (
        <>
          <Text style={s.caption}>
            {t('effort.scale', { low: 1, high: 10 })}
          </Text>
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={title}
            style={s.scores}
          >
            {scores.map((score) => {
              const selected = score === draft;
              return (
                <Pressable
                  key={score}
                  accessibilityRole="radio"
                  accessibilityLabel={formatNumber(locale, score)}
                  accessibilityState={{ checked: selected, disabled: lock }}
                  disabled={lock}
                  onPress={() => {
                    setDraft(score);
                    setError(false);
                  }}
                  style={({ pressed }) => [
                    s.score,
                    selected && s.selected,
                    pressed && s.pressed,
                  ]}
                >
                  <Text style={s.number}>{formatNumber(locale, score)}</Text>
                </Pressable>
              );
            })}
          </View>
          {error ? (
            <Text accessibilityRole="alert" style={s.caption}>
              {t('error.workoutOperation')}
            </Text>
          ) : null}
          {draft !== undefined && draft !== effort ? (
            <AppButton
              title={t('profile.savePersonalization')}
              disabled={lock}
              onPress={() => void commit(draft)}
            />
          ) : null}
          {effort !== undefined ? (
            <AppButton
              presentation="text"
              destructive
              title={t('effort.clear')}
              disabled={lock}
              onPress={() => void commit(undefined)}
            />
          ) : null}
          {!initiallyOpen ? (
            <AppButton
              secondary
              title={t('common.cancel')}
              disabled={lock}
              onPress={() => setOpen(false)}
            />
          ) : null}
        </>
      ) : (
        <AppButton
          presentation="text"
          title={t('effort.edit')}
          disabled={lock}
          onPress={() => {
            setDraft(effort);
            setError(false);
            setOpen(true);
          }}
        />
      )}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  section: { gap: spacing.sm },
  title: { ...typography.headline, color: colors.textPrimary },
  caption: { ...typography.subheadline, color: colors.textSecondary },
  scores: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xxs },
  score: {
    flexBasis: '18%',
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxs,
    borderWidth: 1,
    borderColor: colors.separator,
    borderRadius: radius.md,
  },
  selected: {
    backgroundColor: colors.primaryTint,
    borderColor: colors.primary,
    borderWidth: 2,
  },
  pressed: { opacity: 0.65 },
  number: { ...typography.body, color: colors.textPrimary },
}));
