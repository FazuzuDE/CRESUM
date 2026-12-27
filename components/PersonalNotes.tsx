import { useEffect, useRef, useState } from 'react';
import { Linking, View, Pressable } from 'react-native';
import {
  DirectionalIcon as Icon,
  LocalizedText as Text,
  LocalizedTextInput as TextInput,
} from './LayoutDirection';
import { AppButton } from './AppButton';
import { GlassCard } from './GlassCard';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { useLocalization } from './LocalizationProvider';
import { personalNotesRepository } from '@/lib/personal-notes-storage';
import {
  maxNoteLength,
  noteLines,
  noteLink,
  type NoteScope,
  type PersonalNote,
} from '@/lib/personal-notes';
import { radius, spacing, typography } from '@/lib/theme';

type NoteProps = { scope: NoteScope; id: string };
type Selection = { start: number; end: number };

export function PersonalNotes({ scope, id }: NoteProps) {
  const { t } = useLocalization();
  const [open, setOpen] = useState(false);
  return (
    <GlassCard>
      {open ? (
        <NoteEditor
          key={JSON.stringify([scope, id])}
          scope={scope}
          id={id}
          close={() => setOpen(false)}
        />
      ) : (
        <AppButton
          title={t('notes.title')}
          icon="create-outline"
          presentation="settings"
          onPress={() => setOpen(true)}
        />
      )}
    </GlassCard>
  );
}

export function NoteEditor({
  scope,
  id,
  close,
  inline,
  onSaved,
}: NoteProps & {
  close: () => void;
  inline?: boolean;
  onSaved?: (hasNote: boolean) => void;
}) {
  const { t } = useLocalization();
  const s = useStyles();
  const colors = useAppColors();
  const [formatting, showFormatting] = useState(false);
  const [saved, setSaved] = useState<PersonalNote>();
  const [draft, setDraft] = useState<PersonalNote>();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const saveInProgress = useRef(false);
  const selection = useRef<Selection>({ start: 0, end: 0 });
  const [nextSelection, setNextSelection] = useState<Selection>();
  const [error, setError] = useState<'operation' | 'link'>();
  const [linkDraft, setLinkDraft] = useState<{
    value: string;
    range: Selection;
  }>();

  useEffect(() => {
    let active = true;
    personalNotesRepository.load(scope, id).then(
      (note) => {
        if (!active) return;
        setSaved(note);
        if (inline && !note) setDraft({ text: '' });
        setStatus('ready');
      },
      () => {
        if (active) setStatus('error');
      },
    );
    return () => {
      active = false;
    };
  }, [scope, id, retry, inline]);

  const edit = () => {
    const value = saved ?? { text: '' };
    selection.current = { start: value.text.length, end: value.text.length };
    setError(undefined);
    setNextSelection(undefined);
    setDraft(value);
  };

  const updateText = (text: string, end: number) => {
    if (text.length > maxNoteLength) return;
    selection.current = { start: end, end };
    setNextSelection(selection.current);
    setDraft({ text, formatted: true });
    setError(undefined);
  };

  const range = () => {
    const size = draft?.text.length ?? 0;
    return {
      start: Math.min(selection.current.start, size),
      end: Math.min(selection.current.end, size),
    };
  };

  const format = (kind: 'bold' | 'italic' | 'list') => {
    if (!draft) return;
    const { start, end } = range();
    const text = draft.text;
    if (kind === 'list') {
      const first = start === 0 ? 0 : text.lastIndexOf('\n', start - 1) + 1;
      const lastBreak = text.indexOf('\n', Math.max(start, end - 1));
      const last = lastBreak < 0 ? text.length : lastBreak;
      const lines = text.slice(first, last).split('\n');
      const list = lines
        .map((line) => (/^[-*] /.test(line) ? line : '- ' + line))
        .join('\n');
      updateText(
        text.slice(0, first) + list + text.slice(last),
        first + list.length,
      );
      return;
    }
    const selected = text.slice(start, end);
    const mark = kind === 'bold' ? '**' : '*';
    const marked = selected
      .split('\n')
      .map((line) => (line ? mark + line + mark : ''))
      .join('\n');
    const inserted = selected ? marked : mark + mark;
    updateText(
      text.slice(0, start) + inserted + text.slice(end),
      start + (selected ? inserted.length : mark.length),
    );
  };

  const insertLink = () => {
    if (!draft || !linkDraft) return;
    const url = noteLink(linkDraft.value.trim());
    if (!url) {
      setError('link');
      return;
    }
    const { start, end } = linkDraft.range;
    const label =
      draft.text
        .slice(start, end)
        .replace(/[\r\n\[\]]/g, ' ')
        .trim() || url.replace(/[\[\]]/g, '');
    const target = url.replace(/\(/g, '%28').replace(/\)/g, '%29');
    const inserted = `[${label}](${target})`;
    const text = draft.text.slice(0, start) + inserted + draft.text.slice(end);
    if (text.length > maxNoteLength) return;
    updateText(text, start + inserted.length);
    setLinkDraft(undefined);
  };

  const save = async () => {
    if (!draft || saveInProgress.current) return;
    saveInProgress.current = true;
    setSaving(true);
    setError(undefined);
    try {
      const note = await personalNotesRepository.save(scope, id, draft);
      setSaved(note);
      onSaved?.(!!note);
      setDraft(undefined);
    } catch {
      setError('operation');
    } finally {
      saveInProgress.current = false;
      setSaving(false);
    }
  };

  const openLink = (url: string) => {
    setError(undefined);
    void Linking.openURL(url).catch(() => setError('link'));
  };

  return (
    <View style={s.panel}>
      <View style={s.top}>
        <Text style={s.title} accessibilityRole="header">
          {t('notes.title')}
        </Text>
        {inline && draft ? (
          <Pressable
            style={s.format}
            accessibilityRole="button"
            disabled={!!linkDraft || saving}
            accessibilityState={{ expanded: formatting }}
            accessibilityLabel={[
              t('notes.bold'),
              t('notes.italic'),
              t('notes.list'),
              t('notes.link'),
            ].join(', ')}
            onPress={() => showFormatting(!formatting)}
          >
            <Icon
              name="text-outline"
              size={21}
              color={formatting ? colors.accentText : colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {status === 'loading' ? (
        <Text style={s.copy}>{t('common.loading')}</Text>
      ) : null}
      {status === 'error' ? (
        <View style={s.panel}>
          <Text style={s.copy} accessibilityRole="alert">
            {t('notes.error')}
          </Text>
          <AppButton
            title={t('common.retry')}
            secondary
            onPress={() => {
              setStatus('loading');
              setRetry((current) => current + 1);
            }}
          />
        </View>
      ) : null}
      {draft ? (
        <>
          <TextInput
            multiline
            accessibilityLabel={t('notes.title')}
            style={[s.input, s.note, inline && s.inlineNote]}
            selectionColor={colors.primary}
            value={draft.text}
            maxLength={maxNoteLength}
            editable={!saving && !linkDraft}
            selection={nextSelection}
            onChangeText={(text) => {
              setNextSelection(undefined);
              setDraft({ ...draft, text });
            }}
            onSelectionChange={({ nativeEvent }) => {
              selection.current = nativeEvent.selection;
              if (
                nextSelection?.start === selection.current.start &&
                nextSelection.end === selection.current.end
              )
                setNextSelection(undefined);
            }}
          />
          {(!inline || formatting) && (
            <View style={s.actions}>
              <AppButton
                title={t('notes.bold')}
                secondary
                onPress={() => format('bold')}
                disabled={saving || Boolean(linkDraft)}
              />
              <AppButton
                title={t('notes.italic')}
                secondary
                onPress={() => format('italic')}
                disabled={saving || Boolean(linkDraft)}
              />
              <AppButton
                title={t('notes.list')}
                secondary
                onPress={() => format('list')}
                disabled={saving || Boolean(linkDraft)}
              />
              <AppButton
                title={t('notes.link')}
                secondary
                onPress={() => {
                  setError(undefined);
                  setLinkDraft({ value: '', range: range() });
                }}
                disabled={saving || Boolean(linkDraft)}
              />
            </View>
          )}
          {linkDraft ? (
            <View style={s.panel}>
              <TextInput
                accessibilityLabel={t('notes.link')}
                style={s.input}
                placeholder="https://"
                placeholderTextColor={colors.textSecondary}
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                value={linkDraft.value}
                maxLength={maxNoteLength}
                onChangeText={(value) => setLinkDraft({ ...linkDraft, value })}
              />
              <View style={s.actions}>
                <AppButton
                  title={t('common.cancel')}
                  secondary
                  onPress={() => {
                    setError(undefined);
                    setLinkDraft(undefined);
                  }}
                />
                <AppButton
                  title={t('common.done')}
                  onPress={insertLink}
                  disabled={!linkDraft.value.trim()}
                />
              </View>
            </View>
          ) : (
            <View
              style={
                saved?.text.trim() && !draft.text.trim()
                  ? { gap: spacing.xs }
                  : s.actions
              }
            >
              <AppButton
                title={t('common.cancel')}
                secondary
                disabled={saving}
                onPress={() => {
                  setError(undefined);
                  setDraft(undefined);
                }}
              />
              <AppButton
                destructive={!!saved?.text.trim() && !draft.text.trim()}
                title={
                  saving
                    ? t('editor.saving')
                    : saved?.text.trim() && !draft.text.trim()
                      ? t('templates.delete')
                      : t('profile.savePersonalization')
                }
                disabled={saving}
                onPress={() => void save()}
              />
            </View>
          )}
        </>
      ) : (
        <>
          {saved
            ? noteLines(saved).map(({ bullet, spans }, index) => (
                <Text key={index} style={s.copy}>
                  {bullet ? '• ' : ''}
                  {spans.length
                    ? spans.map(({ text, emphasis, url }, position) => (
                        <Text
                          key={position}
                          style={
                            url ? s.link : emphasis ? s[emphasis] : undefined
                          }
                          accessibilityRole={url ? 'link' : undefined}
                          onPress={url ? () => openLink(url) : undefined}
                        >
                          {text}
                        </Text>
                      ))
                    : '\u00a0'}
                </Text>
              ))
            : null}
          <View style={s.actions}>
            {status === 'ready' ? (
              <AppButton title={t('templates.edit')} secondary onPress={edit} />
            ) : null}
            <AppButton title={t('common.done')} secondary onPress={close} />
          </View>
        </>
      )}
      {error ? (
        <Text style={s.copy} accessibilityRole="alert">
          {t(
            error === 'operation'
              ? 'notes.error'
              : draft
                ? 'notes.invalidLink'
                : 'notes.openError',
          )}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  panel: { gap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  title: { ...typography.headline, color: colors.textPrimary },
  copy: { ...typography.body, color: colors.textPrimary },
  bold: { fontWeight: '700' },
  italic: { fontStyle: 'italic' },
  link: { color: colors.primary, textDecorationLine: 'underline' },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    borderColor: colors.separator,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.sm,
    minHeight: 44,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  format: {
    width: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineNote: {
    minHeight: 80,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 0,
  },
  note: { minHeight: 120, textAlignVertical: 'top' },
}));
