import { useContext, useRef, useState, type ComponentProps } from 'react';
import { View, Pressable, Switch, Keyboard } from 'react-native';
import type { WorkoutTemplate } from '@/lib/workout-model';
import type { WorkoutStore } from '@/lib/workout-store';
import {
  createTemplateDraft,
  isBuiltInTemplate,
} from '@/lib/workout-templates';
import { spacing, typography, radius } from '@/lib/theme';
import {
  LocalizedText as Text,
  LocalizedTextInput as Input,
  DirectionalIcon as Icon,
} from './LayoutDirection';
import { useLocalization } from './LocalizationProvider';
import { useRawFace } from './RawPerformance';
import { useAppColors, createThemedStyles } from './AppThemeProvider';
import { ExerciseGyms } from './ExerciseGym';
import { GymAvatar } from './GymAvatar';
import type { useGymHistory } from './GymSettings';
import { GlassDialog } from './GlassDialog';
import { ContentScrollView } from './ContentScrollView';
import { AppButton } from './AppButton';
import { CoverPicker, WorkoutCover, storePhoto } from './WorkoutCover';
import type { GymTemplates } from './GymHome';

type MessageKey =
  | 'error.editorName'
  | 'error.editorMissing'
  | 'error.editorSave'
  | 'templates.deleteError'
  | 'templates.duplicateError'
  | 'templates.hideError'
  | 'error.hiddenWorkouts';

export type SavedManagement = {
  hidden: readonly WorkoutTemplate[];
  visibilityBusy: boolean;
  visibility: (id: string, hidden: boolean) => Promise<boolean>;
  remove: WorkoutStore['deleteTemplate'];
  settings: Pick<
    ReturnType<typeof useGymHistory>,
    'mode' | 'plans' | 'saving' | 'save'
  >;
  assigned: (id: string) => boolean;
};
export type SavedSelection = { item?: WorkoutTemplate };
type Step =
  'menu' | 'duplicate' | 'cover' | 'gym' | 'progression' | 'delete' | 'hidden';
type Props = {
  management: SavedManagement;
  actions: GymTemplates;
  busy: boolean;
  selection: SavedSelection;
  templates: readonly WorkoutTemplate[];
  name: (item: WorkoutTemplate) => string;
  summary: (item: WorkoutTemplate) => string;
  edit: (item: WorkoutTemplate) => void;
  close: () => void;
};
function copyName(base: string, templates: readonly WorkoutTemplate[]) {
  const names = new Set(templates.map((x) => x.name));
  let candidate = base,
    index = 2;
  while (names.has(candidate)) candidate = base + ' ' + index++;
  return candidate;
}

export function SavedWorkoutSheet({
  management,
  actions,
  busy,
  selection,
  templates,
  name,
  summary,
  edit,
  close,
}: Props) {
  const { t } = useLocalization(),
    c = useAppColors(),
    s = useStyles(),
    face = useRawFace(true);
  const gyms = useContext(ExerciseGyms)?.value;
  const { item } = selection;
  const { settings, hidden, visibilityBusy } = management;
  const [step, setStep] = useState<Step>(item ? 'menu' : 'hidden');
  const [saving, setSaving] = useState(false),
    lock = useRef(false);
  const [error, setError] = useState<MessageKey>();
  const [title, rename] = useState('');
  const [gymId, chooseGym] = useState(item?.gymId);
  const [coverId, chooseCover] = useState(item?.coverId);
  const [preview, setPreview] = useState<string>();
  const enabled = !!item && settings.plans.includes(item.id);
  const [suggest, toggle] = useState(enabled);
  const blocked = busy || saving || visibilityBusy || settings.saving;
  const display = item ? name(item) : '';
  const original = item && isBuiltInTemplate(item.id);
  const activeGym = gyms?.profiles.find((g) => g.id === gyms.selectedId);
  const binding =
    item?.gymId === undefined
      ? activeGym
      : gyms?.profiles.find((g) => g.id === item?.gymId);
  const defaultName = () =>
    copyName(display + ' · ' + t('saved.copy'), templates);
  function go(next: Step) {
    Keyboard.dismiss();
    setError(undefined);
    setStep(next);
    if (next === 'cover') {
      chooseCover(item?.coverId);
      setPreview(undefined);
    }
    if (next === 'gym') chooseGym(item?.gymId);
    if (next === 'progression') toggle(enabled);
    if (next === 'duplicate') rename(defaultName());
  }
  async function run(
    job: () => Promise<boolean>,
    failure: MessageKey = 'error.editorSave',
  ) {
    if (blocked || lock.current) return;
    lock.current = true;
    setSaving(true);
    setError(undefined);
    try {
      if (await job()) close();
      else setError(failure);
    } catch {
      setError(failure);
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }
  function save() {
    if (!item || original || management.assigned(item.id)) return;
    const source = templates.find((x) => x.id === item.id);
    if (!source) {
      setError('error.editorMissing');
      return;
    }
    if (step === 'delete')
      return run(
        async () => (await management.remove(item.id)).ok,
        'templates.deleteError',
      );
    if (step === 'progression') {
      const ids = settings.plans.filter((id) => id !== item.id);
      return run(
        async () =>
          !!settings.mode &&
          !source.origin &&
          settings.save(settings.mode, suggest ? [...ids, item.id] : ids),
      );
    }
    const draft = createTemplateDraft(source);
    if (step === 'duplicate') {
      if (!title.trim()) {
        setError('error.editorName');
        return;
      }
      return run(
        async () =>
          (await actions.createTemplate({ ...draft, name: title.trim() })).ok,
        'templates.duplicateError',
      );
    }
    if (step === 'gym')
      return run(
        async () =>
          (await actions.updateTemplate(item.id, { ...draft, gymId })).ok,
      );
    if (step === 'cover')
      return run(async () => {
        const photo = preview ? storePhoto(preview) : undefined;
        let saved = false;
        try {
          saved = (
            await actions.updateTemplate(item.id, {
              ...draft,
              coverId: photo?.name ?? coverId,
            })
          ).ok;
          return saved;
        } finally {
          if (!saved && photo) photo.delete();
        }
      });
  }
  const headings: Record<Step, string> = {
    menu: display,
    duplicate: t('templates.duplicate'),
    cover: t('raw.cover'),
    gym: t('gym.single'),
    progression: t('gym.progression'),
    delete: t('templates.deleteTitle'),
    hidden: t('profile.hidden'),
  };
  function action(
    icon: ComponentProps<typeof Icon>['name'],
    label: string,
    press: (() => void) | 'hide',
    detail?: string,
    warning = false,
  ) {
    const color = warning ? c.dangerText : c.textPrimary;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={blocked}
        onPress={
          press === 'hide'
            ? () =>
                item &&
                run(
                  () => management.visibility(item.id, true),
                  'templates.hideError',
                )
            : press
        }
        style={({ pressed }) => [
          s.row,
          pressed && { backgroundColor: c.primaryTint },
        ]}
      >
        <Icon name={icon} size={22} color={color} />
        <Text style={[s.label, { color }]}>{label}</Text>
        {detail ? (
          <Text numberOfLines={2} style={[s.caption, { maxWidth: '35%' }]}>
            {detail}
          </Text>
        ) : null}
        {warning ? null : (
          <Icon name="chevron-forward" size={16} color={c.textSecondary} />
        )}
      </Pressable>
    );
  }
  const thumb = (x: WorkoutTemplate) => (
    <WorkoutCover coverId={x.coverId} style={s.thumb} />
  );
  function choice(id: string | null | undefined, label: string, note?: string) {
    const profile = gyms?.profiles.find((g) => g.id === id);
    const selected = gymId === id;
    return (
      <Pressable
        key={
          id === undefined ? 'active' : id === null ? 'any' : 'profile:' + id
        }
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        accessibilityLabel={[label, note].filter(Boolean).join(' · ')}
        onPress={() => chooseGym(id)}
        disabled={blocked}
        style={s.row}
      >
        {profile ? (
          <GymAvatar gym={profile} size={38} />
        ) : (
          <View style={s.badge}>
            <Icon
              name={id === null ? 'globe-outline' : 'barbell-outline'}
              color={c.accentText}
              size={21}
            />
          </View>
        )}
        <View style={s.grow}>
          <Text style={s.body}>{label}</Text>
          {note ? <Text style={s.caption}>{note}</Text> : null}
        </View>
        <Icon
          name={selected ? 'checkmark-circle' : 'ellipse-outline'}
          color={selected ? c.accentText : c.textSecondary}
          size={24}
        />
      </Pressable>
    );
  }
  const dismiss = () => {
    if (!blocked && !lock.current) close();
  };
  const banner = (x: WorkoutTemplate) => (
    <View style={{ gap: spacing.xs }}>
      <WorkoutCover
        coverId={step === 'cover' ? coverId : x.coverId}
        preview={step === 'cover' ? preview : undefined}
        style={s.cover}
      />
      <Text style={s.caption}>{summary(x)}</Text>
    </View>
  );
  return (
    <GlassDialog
      bottom
      edgeSheet
      avoidKeyboard
      transparency={1}
      onClose={dismiss}
    >
      <View style={s.handle} />
      <View style={s.header}>
        {step === 'menu' && item ? thumb(item) : null}
        <View style={s.grow}>
          <Text numberOfLines={2} style={s.caption}>
            {step === 'menu'
              ? original
                ? t('templates.builtIn')
                : t('workout.savedTemplates')
              : display || t('raw.gym')}
          </Text>
          <Text
            accessibilityRole="header"
            numberOfLines={3}
            style={[s.heading, face]}
          >
            {headings[step]}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('templates.close')}
          disabled={blocked}
          style={s.close}
          onPress={dismiss}
        >
          <Icon name="close" size={24} color={c.textPrimary} />
        </Pressable>
      </View>
      <ContentScrollView
        key={step}
        keyboardShouldPersistTaps="handled"
        style={{ flexShrink: 1, flexGrow: 0 }}
        contentContainerStyle={{ gap: step === 'menu' ? 0 : spacing.xs }}
      >
        {step === 'menu' && item ? (
          original ? (
            <>
              {action('copy-outline', t('templates.customize'), () =>
                edit({ ...item, name: defaultName() }),
              )}
              {action(
                'eye-off-outline',
                t('templates.hide'),
                'hide',
                undefined,
                true,
              )}
              <Text style={s.caption}>
                {t('raw.gym')} → {t('profile.hidden')} → {t('profile.restore')}
              </Text>
            </>
          ) : (
            <>
              {action('create-outline', t('templates.edit'), () => edit(item))}
              {action('copy-outline', t('templates.duplicate'), () =>
                go('duplicate'),
              )}
              {action('image-outline', t('raw.cover'), () => go('cover'))}
              {action(
                'location-outline',
                t('gym.single'),
                () => go('gym'),
                binding?.name ?? t('gym.any'),
              )}
              {!item.origin && !management.assigned(item.id)
                ? action(
                    'trending-up-outline',
                    t('gym.progression'),
                    () => go('progression'),
                    enabled ? '✓' : '—',
                  )
                : null}
              {action(
                'trash-outline',
                t('templates.deleteConfirm'),
                () => go('delete'),
                undefined,
                true,
              )}
            </>
          )
        ) : null}
        {step === 'duplicate' && item ? (
          <>
            {banner(item)}
            <Text style={s.caption}>{t('editor.name')}</Text>
            <Input
              style={s.input}
              accessibilityLabel={t('editor.name')}
              editable={!blocked}
              value={title}
              onChangeText={(value) => {
                rename(value);
                setError(undefined);
              }}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />
            <Text style={s.caption}>
              {t('gym.single')} · {binding?.name ?? t('gym.any')}
            </Text>
          </>
        ) : null}
        {step === 'cover' && item ? (
          <>
            {banner(item)}
            <CoverPicker
              inline
              disabled={blocked}
              value={coverId}
              preview={preview}
              onChange={(id, photo) => {
                chooseCover(id);
                setPreview(photo);
              }}
            />
          </>
        ) : null}
        {step === 'gym' ? (
          <>
            {choice(
              undefined,
              t('saved.activeGym'),
              activeGym?.name ?? t('gym.any'),
            )}
            {choice(null, t('gym.any'))}
            {gyms?.profiles.map((g) => choice(g.id, g.name, g.note))}
          </>
        ) : null}
        {step === 'progression' ? (
          <>
            <View style={s.row}>
              <Text style={s.label}>{t('saved.suggest')}</Text>
              <Switch
                accessibilityLabel={t('gym.progression')}
                disabled={blocked || !settings.mode}
                value={suggest}
                onValueChange={toggle}
                thumbColor={suggest ? c.surface : undefined}
                trackColor={{ true: c.primary }}
              />
            </View>
            <Text style={s.caption}>
              {t('gym.previous')} · {t('entry.phReps')} ·{' '}
              {t('stack.weightStep')}
            </Text>
            <Text style={s.caption}>
              {t('gym.single')} · {binding?.name ?? t('gym.any')}
            </Text>
          </>
        ) : null}
        {step === 'hidden' ? (
          <>
            {hidden.length ? (
              <Text style={s.caption}>{t('profile.restoreHint')}</Text>
            ) : (
              <Text style={s.body}>{t('profile.hidden')} · 0</Text>
            )}
            {hidden.map((x) => (
              <View key={x.id} style={s.row}>
                {thumb(x)}
                <View style={s.grow}>
                  <Text style={[s.name, face]}>{name(x)}</Text>
                  <Text style={s.caption}>{summary(x)}</Text>
                </View>
                <Pressable
                  style={s.restore}
                  disabled={blocked}
                  accessibilityRole="button"
                  accessibilityLabel={t('profile.restoreLabel', {
                    name: name(x),
                  })}
                  onPress={() =>
                    run(
                      () => management.visibility(x.id, false),
                      'error.hiddenWorkouts',
                    )
                  }
                >
                  <Text style={s.link}>{t('profile.restore')}</Text>
                </Pressable>
              </View>
            ))}
          </>
        ) : null}
        {step === 'delete' && item ? (
          <>
            <View style={s.header}>
              {thumb(item)}
              <View style={s.grow}>
                <Text style={[s.name, face]}>{display}</Text>
                <Text style={s.caption}>{summary(item)}</Text>
              </View>
            </View>
            <Text style={s.body}>
              {t('templates.deleteMessage', { name: display })}
            </Text>
          </>
        ) : null}
      </ContentScrollView>
      {error ? (
        <Text accessibilityRole="alert" style={s.error}>
          {t(error)}
        </Text>
      ) : null}
      {step === 'hidden' ? (
        <AppButton
          disabled={blocked}
          title={t('common.done')}
          onPress={dismiss}
        />
      ) : step !== 'menu' ? (
        <View style={s.footer}>
          <View style={s.grow}>
            <AppButton
              title={t('common.cancel')}
              disabled={blocked}
              secondary
              onPress={() => go('menu')}
            />
          </View>
          <View style={s.grow}>
            <AppButton
              title={
                saving
                  ? t('editor.saving')
                  : step === 'duplicate'
                    ? t('templates.duplicate')
                    : step === 'delete'
                      ? t('templates.delete')
                      : t('stack.save')
              }
              destructive={step === 'delete'}
              disabled={blocked || (step === 'progression' && !settings.mode)}
              onPress={save}
            />
          </View>
        </View>
      ) : null}
    </GlassDialog>
  );
}

const useStyles = createThemedStyles((c) => ({
  grow: { flex: 1, minWidth: 0, gap: spacing.xxs },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  heading: { ...typography.title2, color: c.textPrimary },
  name: { ...typography.title3, color: c.textPrimary },
  body: { ...typography.body, color: c.textPrimary },
  label: { ...typography.body, color: c.textPrimary, flex: 1 },
  link: { ...typography.subheadline, color: c.accentText, fontWeight: '600' },
  caption: { ...typography.footnote, color: c.textSecondary },
  error: { ...typography.footnote, color: c.dangerText },
  thumb: { width: 50, height: 56, borderRadius: radius.sm },
  cover: { width: '100%', height: 124, borderRadius: radius.md },
  input: {
    ...typography.body,
    color: c.textPrimary,
    backgroundColor: c.surfaceSubtle,
    borderRadius: radius.md,
    minHeight: 52,
    padding: spacing.sm,
  },
  row: {
    minHeight: 58,
    borderTopWidth: 1,
    borderTopColor: c.separator,
    paddingVertical: spacing.xs,
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  close: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.surfaceSubtle,
  },
  badge: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: c.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restore: { minHeight: 44, maxWidth: '36%', justifyContent: 'center' },
  footer: { flexDirection: 'row', gap: spacing.xs },
  handle: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: c.textSecondary,
  },
}));
