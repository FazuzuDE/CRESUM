import { useState, useRef } from 'react';
import {
  View,
  Pressable,
  Keyboard,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import {
  LocalizedText as Text,
  LocalizedTextInput as Input,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { GymAvatar } from './GymAvatar';
import { useLocalization } from './LocalizationProvider';
import { AppPicker } from './AppPicker';
import { AppButton } from './AppButton';
import { GlassDialog } from './GlassDialog';
import { KeyboardGlyph } from './KeyboardGlyph';
import { createThemedStyles, useAppColors } from './AppThemeProvider';
import { spacing, radius, typography } from '@/lib/theme';
import {
  gymNameLimit,
  gymSettingLimit,
  gymNameTaken,
  type GymChange,
} from '@/lib/gym-profiles';
import type { GymProfileControls } from './GymProfilePage';

export function GymPicker({
  controls,
  compact,
  disabled = false,
}: {
  controls: GymProfileControls;
  compact?: boolean;
  disabled?: boolean;
}) {
  const { t } = useLocalization(),
    s = useStyles(),
    c = useAppColors();
  const { height } = useWindowDimensions();
  const profiles = controls.value?.profiles ?? [];
  const gym = profiles.find((g) => g.id === controls.value?.selectedId);
  const [mode, setMode] = useState<'choose' | 'new'>();
  const [id, choose] = useState<string>();
  const [name, setName] = useState(''),
    [note, setNote] = useState('');
  const [moving, move] = useState(false),
    [saving, busy] = useState(false),
    [failed, fail] = useState(false);
  const writing = useRef(false);
  const blocked = disabled || controls.disabled || saving;
  const none = t('gym.any'),
    label = t('gym.single');
  const duplicate = gymNameTaken(profiles, name, undefined, note);
  const index =
    id === undefined ? 0 : profiles.findIndex((g) => g.id === id) + 1;
  const missing = id !== undefined && !index;
  function dismiss() {
    if (writing.current) return;
    Keyboard.dismiss();
    fail(false);
    move(false);
    if (mode === 'new') setMode('choose');
    else setMode(undefined);
  }
  async function commit(change: GymChange) {
    if (writing.current || blocked || moving) return;
    writing.current = true;
    busy(true);
    fail(false);
    try {
      if (await controls.change(change)) {
        Keyboard.dismiss();
        setMode(undefined);
      } else fail(true);
    } catch {
      fail(true);
    } finally {
      writing.current = false;
      busy(false);
    }
  }
  return (
    <>
      <Pressable
        style={[s.row, compact && { maxWidth: '100%', borderBottomWidth: 0 }]}
        disabled={blocked}
        accessibilityRole="button"
        accessibilityLabel={[label, gym?.name ?? none, gym?.note]
          .filter(Boolean)
          .join(' · ')}
        onPress={() => {
          choose(gym?.id);
          fail(false);
          move(false);
          setMode('choose');
        }}
      >
        {!compact ? <Text style={s.label}>{label}</Text> : null}
        {compact ? <GymAvatar size={40} gym={gym ?? { name: '' }} /> : null}
        <View style={compact ? { flexShrink: 1, minWidth: 0 } : s.value}>
          <Text numberOfLines={1} style={s.name}>
            {gym?.name ?? none}
          </Text>
          {gym?.note ? (
            <Text numberOfLines={1} style={s.note}>
              {gym.note}
            </Text>
          ) : null}
        </View>
        <Icon name="chevron-forward" size={18} color={c.primary} />
      </Pressable>
      {mode ? (
        <GlassDialog onClose={dismiss} avoidKeyboard transparency={10}>
          <Text accessibilityRole="header" style={s.title}>
            {mode === 'new' ? t('gym.new') : label}
          </Text>
          {mode === 'choose' ? (
            <>
              <AppButton
                title={'+ ' + t('gym.new')}
                secondary
                disabled={blocked || moving}
                onPress={() => {
                  setName('');
                  setNote('');
                  fail(false);
                  setMode('new');
                }}
              />
              <View
                style={{
                  height: Math.min(height * 0.39, 320),
                  flexShrink: 1,
                  minHeight: 64,
                }}
                {...(blocked ? { pointerEvents: 'none' as const } : {})}
              >
                <AppPicker
                  flexible
                  cyclic
                  audible
                  labels={[label]}
                  columns={[[none, ...profiles.map((g) => g.name)]]}
                  subtitles={['', ...profiles.map((g) => g.note ?? '')]}
                  selected={[index]}
                  onChange={(_, row) => {
                    choose(profiles[row - 1]?.id);
                    fail(false);
                  }}
                  onInteractionChange={move}
                />
              </View>
            </>
          ) : (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={{ flexShrink: 1 }}
            >
              <Text style={s.note}>{t('gym.name')}</Text>
              <Input
                accessibilityLabel={t('gym.name')}
                style={s.field}
                editable={!blocked}
                autoFocus
                maxLength={gymNameLimit}
                value={name}
                onChangeText={setName}
              />
              <Text style={s.note}>{t('gym.note')}</Text>
              <Input
                accessibilityLabel={t('gym.note')}
                style={[
                  s.field,
                  { minHeight: 78, maxHeight: 120, textAlignVertical: 'top' },
                ]}
                editable={!blocked}
                multiline
                maxLength={gymSettingLimit}
                value={note}
                onChangeText={setNote}
              />
              {duplicate ? (
                <Text accessibilityRole="alert" style={s.error}>
                  {t('library.alreadyAddedName', { name: name.trim() })}
                </Text>
              ) : null}
            </ScrollView>
          )}
          {failed || (mode === 'choose' && missing) ? (
            <Text accessibilityRole="alert" style={s.error}>
              {t('error.workoutOperation')}
            </Text>
          ) : null}
          <View style={s.actions}>
            <AppButton
              presentation="text"
              secondary
              title={t('common.cancel')}
              disabled={saving}
              onPress={dismiss}
            />
            {mode === 'new' ? (
              <>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('library.hideKeyboard')}
                  style={s.keyboard}
                  onPress={() => Keyboard.dismiss()}
                >
                  <KeyboardGlyph hide color={c.textPrimary} />
                </Pressable>
                <View style={{ flex: 1 }}>
                  <AppButton
                    title={t('stack.save')}
                    disabled={blocked || duplicate || !name.trim()}
                    onPress={() =>
                      void commit({
                        create: name,
                        ...(note.trim() ? { note } : {}),
                      })
                    }
                  />
                </View>
              </>
            ) : (
              <AppButton
                presentation="text"
                title={t('common.done')}
                disabled={blocked || moving || missing}
                onPress={() =>
                  id === gym?.id ? dismiss() : void commit({ select: id })
                }
              />
            )}
          </View>
        </GlassDialog>
      ) : null}
    </>
  );
}
const useStyles = createThemedStyles((c) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 52,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: c.separator,
  },
  label: { ...typography.body, color: c.textPrimary, flexShrink: 1 },
  value: { flex: 1, alignItems: 'flex-end', minWidth: 0 },
  name: { ...typography.headline, color: c.primary, maxWidth: '100%' },
  note: { ...typography.caption, color: c.textSecondary, maxWidth: '100%' },
  title: { ...typography.title2, color: c.textPrimary },
  field: {
    ...typography.body,
    color: c.textPrimary,
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.md,
    padding: spacing.sm,
    minHeight: 48,
    marginVertical: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  keyboard: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: { ...typography.footnote, color: c.danger },
}));
