import { useState } from 'react';
import { workoutExerciseLabel } from '@/lib/i18n/catalog';
import { formatEntryNumber, formatNumber } from '@/lib/i18n/format';
import { spacing } from '@/lib/theme';
import { DEFAULT_REST_SECONDS, validRestSeconds } from '@/lib/planned-exercise';
import type { WorkoutSession, WorkoutSuperset } from '@/lib/workout-model';
import {
  canJoinSuperset,
  updateWorkoutSuperset,
} from '@/lib/workout-supersets';
import { GroupHeader } from './Superset';
import { AppButton } from './AppButton';
import { ContentScrollView } from './ContentScrollView';
import { GlassDialog } from './GlassDialog';
import { useLocalization } from './LocalizationProvider';
import { parseOptionalRest, RestSecondsInput } from './RestSecondsInput';
import { LocalizedText as Text } from './LayoutDirection';
import { useWorkoutStyles } from './workout-styles';

type Draft = {
  firstId?: string;
  selected: string[];
  member: string;
  round: string;
};

export function WorkoutSupersetControls({
  session,
  busy,
  update,
}: {
  session: WorkoutSession;
  busy: boolean;
  update: (transform: (session: WorkoutSession) => WorkoutSession) => void;
}) {
  const { t, locale } = useLocalization();
  const s = useWorkoutStyles();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>();
  const groups = session.supersets ?? [];
  const exercises = session.exercises.filter(canJoinSuperset);
  if (exercises.length < 2) return null;
  const occupied = new Set(
    groups
      .filter(({ exerciseIds }) => exerciseIds[0] !== draft?.firstId)
      .flatMap(({ exerciseIds }) => exerciseIds),
  );
  const choices = exercises.filter(({ id }) => !occupied.has(id));
  const currentId = session.exercises[session.currentExerciseIndex]?.id;
  const currentGroup = groups.find(
    ({ exerciseIds }) => currentId && exerciseIds.includes(currentId),
  );
  const baseRest = session.baseRestSeconds ?? session.restDurationSeconds;
  const defaultRound = validRestSeconds(baseRest)
    ? baseRest
    : DEFAULT_REST_SECONDS;
  const close = () => {
    if (busy) return;
    setOpen(false);
    setDraft(undefined);
  };
  const edit = (group?: WorkoutSuperset) =>
    setDraft({
      firstId: group?.exerciseIds[0],
      selected: group ? [...group.exerciseIds] : [],
      member: formatEntryNumber(locale, String(group?.memberRestSeconds ?? 0)),
      round: formatEntryNumber(
        locale,
        String(group?.roundRestSeconds ?? defaultRound),
      ),
    });
  const save = (replacement?: WorkoutSuperset) => {
    if (!draft || busy) return;
    update((current) =>
      updateWorkoutSuperset(current, session.id, draft.firstId, replacement),
    );
    close();
  };
  const member = parseOptionalRest(draft?.member ?? '');
  const round = parseOptionalRest(draft?.round ?? '');

  return (
    <>
      {currentGroup ? (
        <GroupHeader count={currentGroup.exerciseIds.length} />
      ) : null}
      <AppButton
        title={t('workout.supersets')}
        value={
          currentGroup && currentId
            ? formatNumber(
                locale,
                currentGroup.exerciseIds.indexOf(currentId) + 1,
              ) +
              '/' +
              formatNumber(locale, currentGroup.exerciseIds.length)
            : undefined
        }
        secondary
        disabled={busy}
        onPress={() => setOpen(true)}
      />
      {open ? (
        <GlassDialog onClose={close} avoidKeyboard>
          <ContentScrollView
            style={{ flexGrow: 0, flexShrink: 1 }}
            contentContainerStyle={{ gap: spacing.sm }}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={s.heading} accessibilityRole="header">
              {t('workout.supersets')}
            </Text>
            {draft ? (
              <>
                <GroupHeader count={draft.selected.length} />
                {choices.map((exercise) => {
                  const order = draft.selected.indexOf(exercise.id);
                  return (
                    <AppButton
                      key={exercise.id}
                      title={workoutExerciseLabel(locale, exercise)}
                      value={
                        order < 0 ? undefined : formatNumber(locale, order + 1)
                      }
                      presentation="settings"
                      selected={order >= 0}
                      disabled={busy}
                      onPress={() =>
                        setDraft({
                          ...draft,
                          selected:
                            order < 0
                              ? [...draft.selected, exercise.id]
                              : draft.selected.filter(
                                  (id) => id !== exercise.id,
                                ),
                        })
                      }
                    />
                  );
                })}
                <RestSecondsInput
                  label={t('workout.supersetMemberRest')}
                  value={draft.member}
                  onChange={(member) => setDraft({ ...draft, member })}
                  disabled={busy}
                />
                <RestSecondsInput
                  label={t('workout.supersetRoundRest')}
                  value={draft.round}
                  onChange={(round) => setDraft({ ...draft, round })}
                  disabled={busy}
                />
                <AppButton
                  title={t('common.done')}
                  disabled={
                    busy ||
                    draft.selected.length < 2 ||
                    member === null ||
                    round === null
                  }
                  onPress={() => {
                    if (
                      member !== null &&
                      round !== null &&
                      draft.selected.length >= 2
                    )
                      save({
                        exerciseIds: [...draft.selected],
                        memberRestSeconds: member ?? 0,
                        roundRestSeconds: round ?? defaultRound,
                      });
                  }}
                />
                {draft.firstId ? (
                  <AppButton
                    title={t('workout.supersetRemove')}
                    secondary
                    disabled={busy}
                    onPress={() => save()}
                  />
                ) : null}
              </>
            ) : (
              <>
                {groups.map((group) => (
                  <AppButton
                    key={group.exerciseIds[0]}
                    title={group.exerciseIds
                      .map((id) => {
                        const exercise = exercises.find(
                          (item) => item.id === id,
                        );
                        return exercise
                          ? workoutExerciseLabel(locale, exercise)
                          : '';
                      })
                      .join(' → ')}
                    presentation="settings"
                    disabled={busy}
                    onPress={() => edit(group)}
                  />
                ))}
                <AppButton
                  title={t('workout.supersetAdd')}
                  disabled={busy || choices.length < 2}
                  onPress={() => edit()}
                />
              </>
            )}
            <AppButton
              title={t('common.cancel')}
              secondary
              disabled={busy}
              onPress={close}
            />
          </ContentScrollView>
        </GlassDialog>
      ) : null}
    </>
  );
}
