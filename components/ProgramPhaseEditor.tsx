import { useRef, useState } from 'react';
import { Alert, Keyboard, View } from 'react-native';
import { AppButton } from './AppButton';
import { createThemedStyles } from './AppThemeProvider';
import {
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { catalogLabel } from '@/lib/i18n/catalog';
import { formatEntryNumber, normalizeInputDigits } from '@/lib/i18n/format';
import { goalMessage, programDayLabel } from '@/lib/i18n/program';
import { spacing, typography, radius } from '@/lib/theme';
import type { ProgramAssignment } from '@/lib/training-programs/assignment';
import type { ProgramPhase } from '@/lib/training-programs/model';
import { validProgramPhases } from '@/lib/training-programs/phases';
import { createWorkoutSnapshotId } from '@/lib/workout-snapshot-id';

type Props = {
  assignment: ProgramAssignment;
  nextWeek: number;
  save: (
    expected: ProgramAssignment,
    phases: ProgramPhase[],
  ) => Promise<boolean>;
};
const fields = {
  sets: 'editor.sets',
  repMin: 'phase.repMin',
  repMax: 'phase.repMax',
} as const;
type Field = keyof typeof fields;
const targetFields = Object.keys(fields) as Field[];
const targetKey = (day: string, exercise: string, field: Field) =>
  JSON.stringify([day, exercise, field]);
const wholeNumber = (raw: string) => {
  const value = normalizeInputDigits(raw).trim();
  return /^\d+$/.test(value) ? Number(value) : NaN;
};

export function ProgramPhaseEditor({ assignment, nextWeek, save }: Props) {
  const { t } = useLocalization();
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <AppButton
        title={t('phase.title')}
        secondary
        presentation="settings"
        icon="layers-outline"
        onPress={() => setOpen(true)}
      />
    );
  return (
    <PhaseList
      assignment={assignment}
      nextWeek={nextWeek}
      save={save}
      close={() => setOpen(false)}
    />
  );
}

function PhaseList({
  assignment,
  nextWeek,
  save,
  close,
}: Props & { close: () => void }) {
  const { t } = useLocalization();
  const styles = useStyles();
  const [draft, setDraft] = useState<{
    expected: ProgramAssignment;
    phase?: ProgramPhase;
  }>();
  const phases = assignment.program.phases ?? [];
  if (draft)
    return (
      <PhaseForm
        assignment={draft.expected}
        phase={draft.phase}
        nextWeek={nextWeek}
        save={save}
        close={() => setDraft(undefined)}
      />
    );
  return (
    <View style={styles.group}>
      <Text style={styles.title} accessibilityRole="header">
        {t('phase.title')}
      </Text>
      {[...phases]
        .sort((a, b) => a.startWeekIndex - b.startWeekIndex)
        .map((phase) => (
          <AppButton
            key={phase.id}
            secondary
            title={t('editor.editNamed', { name: phase.name })}
            onPress={() => setDraft({ expected: assignment, phase })}
          />
        ))}
      <AppButton
        secondary
        title={t('phase.add')}
        onPress={() => setDraft({ expected: assignment })}
      />
      <AppButton secondary title={t('common.done')} onPress={close} />
    </View>
  );
}

function PhaseForm({
  assignment,
  phase,
  nextWeek,
  save,
  close,
}: Props & { phase?: ProgramPhase; close: () => void }) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const { program } = assignment;
  const [name, setName] = useState(phase?.name ?? '');
  const [instructions, setInstructions] = useState(phase?.instructions ?? '');
  const [goal, setGoal] = useState(phase?.goal ?? program.goal);
  const number = (value: number) => formatEntryNumber(locale, String(value));
  const [from, setFrom] = useState(() =>
    number(phase ? phase.startWeekIndex + 1 : nextWeek),
  );
  const [to, setTo] = useState(() =>
    number(phase ? phase.startWeekIndex + phase.weekCount : nextWeek),
  );
  const [dayIndex, selectDay] = useState(0);
  const [inputs, updateInputs] = useState<Record<string, string>>({});
  const [error, setError] = useState<'phase.invalid' | 'phase.saveError'>();
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const day = program.days[dayIndex];
  const remaining = (program.phases ?? []).filter(({ id }) => id !== phase?.id);
  const value = (
    dayKey: string,
    movement: (typeof day.movements)[number],
    field: Field,
  ) =>
    inputs[targetKey(dayKey, movement.exerciseId, field)] ??
    number(
      phase?.targets.find(
        (target) =>
          target.dayKey === dayKey && target.exerciseId === movement.exerciseId,
      )?.[field] ?? movement[field],
    );
  const persist = async (phases: ProgramPhase[]) => {
    if (pending.current) return;
    pending.current = true;
    Keyboard.dismiss();
    setSaving(true);
    setError(undefined);
    try {
      if (await save(assignment, phases)) close();
      else setError('phase.saveError');
    } catch {
      setError('phase.saveError');
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };
  const submit = () => {
    const startWeekIndex = wholeNumber(from) - 1;
    const next: ProgramPhase = {
      id: phase?.id ?? createWorkoutSnapshotId(),
      name: name.trim(),
      goal,
      ...(instructions.trim() ? { instructions: instructions.trim() } : {}),
      startWeekIndex,
      weekCount: wholeNumber(to) - startWeekIndex,
      targets: program.days.flatMap(({ key, movements }) =>
        movements.flatMap((movement) => {
          const [sets, repMin, repMax] = targetFields.map((field) =>
            wholeNumber(value(key, movement, field)),
          );
          if (
            sets === movement.sets &&
            repMin === movement.repMin &&
            repMax === movement.repMax
          )
            return [];
          return [
            {
              dayKey: key,
              exerciseId: movement.exerciseId,
              sets,
              repMin,
              repMax,
            },
          ];
        }),
      ),
    };
    const phases = [...remaining, next];
    if (!validProgramPhases({ ...program, phases })) {
      setError('phase.invalid');
      return;
    }
    void persist(phases);
  };
  const input = (
    label: string,
    text: string,
    onChangeText: (value: string) => void,
    mode?: 'numeric' | 'notes',
  ) => (
    <View style={s.field}>
      <Text>{label}</Text>
      <TextInput
        style={s.input}
        accessibilityLabel={label}
        value={text}
        onChangeText={onChangeText}
        editable={!saving}
        keyboardType={mode === 'numeric' ? 'number-pad' : 'default'}
        multiline={mode === 'notes'}
      />
    </View>
  );
  return (
    <View style={s.group}>
      <Text style={s.title} accessibilityRole="header">
        {t('phase.title')}
      </Text>
      {input(t('phase.name'), name, setName)}
      {input(t('phase.firstWeek'), from, setFrom, 'numeric')}
      {input(t('phase.lastWeek'), to, setTo, 'numeric')}
      <Text style={s.title}>{t('onboarding.goal')}</Text>
      {(Object.keys(goalMessage) as (keyof typeof goalMessage)[]).map(
        (option) => (
          <AppButton
            key={option}
            title={t(goalMessage[option])}
            secondary={option !== goal}
            selected={option === goal}
            disabled={saving}
            onPress={() => setGoal(option)}
          />
        ),
      )}
      {input(t('phase.instructions'), instructions, setInstructions, 'notes')}
      {program.days.map((item, index) => (
        <AppButton
          key={item.key}
          title={programDayLabel(t, item.key, item.name)}
          secondary={index !== dayIndex}
          selected={index === dayIndex}
          disabled={saving}
          onPress={() => selectDay(index)}
        />
      ))}
      {day.movements.map((movement) => (
        <View key={movement.exerciseId} style={s.group}>
          <Text style={s.title}>
            {catalogLabel(
              locale,
              'exercise',
              movement.exerciseId,
              movement.exerciseId,
            )}
          </Text>
          {targetFields.map((field) => (
            <View key={field}>
              {input(
                t(fields[field]),
                value(day.key, movement, field),
                (raw) => {
                  updateInputs((previous) => ({
                    ...previous,
                    [targetKey(day.key, movement.exerciseId, field)]: raw,
                  }));
                },
                'numeric',
              )}
            </View>
          ))}
        </View>
      ))}
      {error ? (
        <Text accessibilityRole="alert" style={s.error}>
          {t(error)}
        </Text>
      ) : null}
      <AppButton
        title={t('profile.savePersonalization')}
        disabled={saving}
        onPress={submit}
      />
      {phase ? (
        <AppButton
          title={t('templates.deleteNamed', { name })}
          secondary
          disabled={saving}
          onPress={() =>
            Alert.alert(t('templates.deleteNamed', { name }), undefined, [
              { text: t('common.cancel'), style: 'cancel' },
              {
                text: t('templates.delete'),
                style: 'destructive',
                onPress: () => void persist(remaining),
              },
            ])
          }
        />
      ) : null}
      <AppButton
        title={t('common.cancel')}
        secondary
        disabled={saving}
        onPress={close}
      />
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  group: { gap: spacing.sm },
  field: { gap: spacing.xxs },
  title: { ...typography.headline, color: colors.textPrimary },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    padding: spacing.sm,
    minHeight: 44,
    borderRadius: radius.md,
  },
  error: { ...typography.footnote, color: colors.danger },
}));
