import { useState } from 'react';
import type { WorkoutSession } from '@/lib/workout-model';
import { formatEntryNumber } from '@/lib/i18n/format';
import { spacing } from '@/lib/theme';
import { AppButton } from './AppButton';
import { ContentScrollView } from './ContentScrollView';
import { GlassDialog } from './GlassDialog';
import { useLocalization } from './LocalizationProvider';
import { parseOptionalRest, RestSecondsInput } from './RestSecondsInput';

export function SetTypeRestControls({
  session,
  busy,
  update,
}: {
  session: WorkoutSession;
  busy: boolean;
  update: (transform: (session: WorkoutSession) => WorkoutSession) => void;
}) {
  const { t, locale } = useLocalization();
  const fields = [
    { type: 'warmup', label: t('workout.warmupRest') },
    { type: 'working', label: t('workout.workingRest') },
  ] as const;
  const [draft, setDraft] = useState<{ warmup: string; working: string }>();
  const warmup = parseOptionalRest(draft?.warmup ?? '');
  const working = parseOptionalRest(draft?.working ?? '');
  const close = () => {
    if (!busy) setDraft(undefined);
  };

  return (
    <>
      <AppButton
        title={t('workout.restBySetType')}
        secondary
        disabled={busy}
        onPress={() => {
          const display = (value?: number) =>
            value === undefined ? '' : formatEntryNumber(locale, String(value));
          setDraft({
            warmup: display(session.setTypeRestSeconds?.warmup),
            working: display(session.setTypeRestSeconds?.working),
          });
        }}
      />
      {draft ? (
        <GlassDialog onClose={close} avoidKeyboard>
          <ContentScrollView
            style={{ flexGrow: 0, flexShrink: 1 }}
            contentContainerStyle={{ gap: spacing.sm }}
            keyboardShouldPersistTaps="handled"
          >
            {fields.map(({ type, label }) => (
              <RestSecondsInput
                key={type}
                label={label}
                value={draft[type]}
                onChange={(value) => setDraft({ ...draft, [type]: value })}
                disabled={busy}
              />
            ))}
            <AppButton
              title={t('common.done')}
              disabled={busy || warmup === null || working === null}
              onPress={() => {
                if (busy || warmup === null || working === null) return;
                update((current) => {
                  if (
                    current.id !== session.id ||
                    current.finishedAt !== undefined
                  )
                    return current;
                  const next = { ...current };
                  if (warmup === undefined && working === undefined)
                    delete next.setTypeRestSeconds;
                  else
                    next.setTypeRestSeconds = {
                      ...(warmup === undefined ? {} : { warmup }),
                      ...(working === undefined ? {} : { working }),
                    };
                  return next;
                });
                close();
              }}
            />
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
