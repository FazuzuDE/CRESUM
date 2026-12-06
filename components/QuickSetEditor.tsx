import { useState } from 'react';
import { Keyboard, ScrollView, View } from 'react-native';
import { createThemedStyles } from './AppThemeProvider';
import { AppButton } from './AppButton';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { formatEntryNumber } from '@/lib/i18n/format';
import {
  parseQuickSets,
  quickSetValues,
  type QuickSetChange,
} from '@/lib/quick-set-entry';
import { radius, spacing, typography } from '@/lib/theme';

export function QuickSetEditor({
  exercise,
  targets,
  busy,
  onApply,
  close,
}: {
  exercise: { libraryId: string; name: string };
  targets: readonly { id: string; index: number }[];
  busy: boolean;
  onApply: (changes: QuickSetChange[]) => void;
  close: () => void;
}) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const [line, setLine] = useState('');
  const [draft, setDraft] = useState<ReturnType<typeof parseQuickSets>>();
  const [error, setError] = useState(false);
  const kg = t('progress.kg');
  const label = draft?.unit === 'lb' ? draft.unit : kg;
  const values = draft?.sets.map((set) =>
    quickSetValues(set, draft.unit, exercise.libraryId),
  );
  const ready = Boolean(
    values?.length && values.length <= targets.length && values.every(Boolean),
  );
  const showError = error || Boolean(draft && !ready);
  return (
    <ScrollView
      contentContainerStyle={s.body}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={s.title} accessibilityRole="header">
        {t('quick.title')}
      </Text>
      <Text>{exercise.name}</Text>
      {draft ? (
        draft.sets.map((set, index) => {
          const heading = t('entry.title', { index: targets[index].index });
          const weightLabel = t('entry.weightHeading') + ' · ' + label;
          const edit = (field: 'weight' | 'reps', value: string) =>
            setDraft(
              (current) =>
                current && {
                  ...current,
                  sets: current.sets.map((item, position) =>
                    position === index ? { ...item, [field]: value } : item,
                  ),
                },
            );
          return (
            <View key={targets[index].id} style={s.row}>
              <Text style={s.title}>{heading}</Text>
              <Text>{weightLabel}</Text>
              <TextInput
                style={s.input}
                accessibilityLabel={heading + ' · ' + weightLabel}
                inputMode="decimal"
                editable={!busy}
                value={set.weight}
                onChangeText={(text) => edit('weight', text)}
              />
              <Text>{t('entry.repsHeading')}</Text>
              <TextInput
                style={s.input}
                accessibilityLabel={heading + ' · ' + t('entry.repsHeading')}
                inputMode="numeric"
                editable={!busy}
                value={set.reps}
                onChangeText={(text) => edit('reps', text)}
              />
            </View>
          );
        })
      ) : (
        <>
          <Text>
            {t('quick.hint', {
              example: [
                formatEntryNumber(locale, '60'),
                kg,
                formatEntryNumber(locale, '10'),
                formatEntryNumber(locale, '8'),
              ].join(' '),
            })}
          </Text>
          <TextInput
            style={s.input}
            accessibilityLabel={t('quick.title')}
            value={line}
            onChangeText={(text) => {
              setLine(text);
              setError(false);
            }}
            editable={!busy}
            maxLength={500}
            autoCorrect={false}
          />
        </>
      )}
      {showError ? (
        <Text style={s.error} accessibilityRole="alert">
          {t('quick.error')}
        </Text>
      ) : null}
      {draft ? (
        <>
          <AppButton
            title={t('entry.apply')}
            disabled={busy || !ready}
            onPress={() => {
              if (!values || !ready) return;
              Keyboard.dismiss();
              onApply(
                values.map((value, index) => ({
                  id: targets[index].id,
                  values: value!,
                })),
              );
            }}
          />
          <AppButton
            title={t('editor.back')}
            secondary
            disabled={busy}
            onPress={() => setDraft(undefined)}
          />
        </>
      ) : (
        <AppButton
          title={t('editor.next')}
          disabled={busy || !line.trim()}
          onPress={() => {
            const parsed = parseQuickSets(
              line,
              exercise,
              locale,
              kg,
              targets.length,
            );
            if (!parsed) {
              setError(true);
              return;
            }
            Keyboard.dismiss();
            setError(false);
            setDraft({
              ...parsed,
              sets: parsed.sets.map(({ weight, reps }) => ({
                weight: formatEntryNumber(locale, weight),
                reps: formatEntryNumber(locale, reps),
              })),
            });
          }}
        />
      )}
      <AppButton
        title={t('common.cancel')}
        secondary
        disabled={busy}
        onPress={close}
      />
    </ScrollView>
  );
}

const useStyles = createThemedStyles((colors) => ({
  body: { padding: spacing.lg, gap: spacing.sm },
  row: { gap: spacing.xs },
  title: { ...typography.headline, color: colors.textPrimary },
  input: {
    ...typography.body,
    minHeight: 44,
    padding: spacing.sm,
    backgroundColor: colors.background,
    color: colors.textPrimary,
    borderRadius: radius.md,
  },
  error: { color: colors.danger },
}));
