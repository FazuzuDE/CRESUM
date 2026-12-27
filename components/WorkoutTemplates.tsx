import { CoverThumbnail } from './WorkoutCover';
import {
  createThemedStyles,
  useAppColors,
} from '@/components/AppThemeProvider';
import {
  LocalizedText as Text,
  useLayoutDirection,
  DirectionalIcon as Ionicons,
} from '@/components/LayoutDirection';
import { useBackSwipeGesture } from './BackSwipe';
import { ScreenModal } from './ScreenModal';
import { AppScrollView } from './AppScrollView';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Swipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import { AppButton } from './AppButton';
import { Confirmation } from './Confirmation';
import { GlassCard } from './GlassCard';
import { TemplateEditor } from './TemplateEditor';
import { successHaptic } from './Workout';
import { templateDetails } from '@/lib/home-dashboard';
import type { WorkoutTemplate, WorkoutSession } from '@/lib/workout-model';
import type { TemplateMutationResult } from '@/lib/workout-store';
import type { TemplateDraft } from '@/lib/workout-templates';
import { isBuiltInTemplate } from '@/lib/workout-templates';
import { radius, spacing, typography } from '@/lib/theme';
import { useLocalization } from './LocalizationProvider';
import { catalogLabel } from '@/lib/i18n/catalog';

type EditorState =
  { mode: 'create' } | { mode: 'edit'; templateId: string } | null;

const quickActionSize = 44;
const quickActionGap = spacing.xs;
const quickActionInset = spacing.xs;
const quickActionsWidth =
  quickActionSize * 2 + quickActionGap + quickActionInset * 2;

type WorkoutTemplatesProps = {
  history?: readonly WorkoutSession[];
  templates: WorkoutTemplate[];
  busy: boolean;
  onCreate: (draft: TemplateDraft) => Promise<TemplateMutationResult>;
  onUpdate: (
    templateId: string,
    draft: TemplateDraft,
  ) => Promise<TemplateMutationResult>;
  onDelete: (templateId: string) => Promise<TemplateMutationResult>;
  onStart?: (template: WorkoutTemplate) => void;
  onDuplicate?: (templateId: string) => Promise<TemplateMutationResult>;
  onHide?: (templateId: string) => Promise<boolean>;
  hasActiveWorkout?: boolean;
  showHeading?: boolean;
  onEditorChange?: (editing: boolean) => void;
};

export function WorkoutTemplates({
  history,
  templates,
  busy,
  onCreate,
  onUpdate,
  onDelete,
  onStart,
  onDuplicate,
  onHide,
  hasActiveWorkout = false,
  showHeading = true,
  onEditorChange,
}: WorkoutTemplatesProps) {
  const s = useStyles();
  const { t, locale } = useLocalization();
  const displayName = (template: WorkoutTemplate) =>
    isBuiltInTemplate(template.id)
      ? catalogLabel(locale, 'template', template.id, template.name)
      : template.name;
  const [editor, setEditor] = useState<EditorState>(null);
  const [menuTemplateId, setMenuTemplateId] = useState<string>();
  const [menuError, setMenuError] = useState('');
  const backGesture = useBackSwipeGesture();
  const rtl = useLayoutDirection() === 'rtl';
  const [openSwipeId, setOpenSwipeId] = useState<string>();
  const swipeableRefs = useRef(new Map<string, SwipeableMethods>());
  const openSwipeRef = useRef<string | undefined>(undefined);
  const gestureRowRef = useRef<string | undefined>(undefined);
  const [deleteTargetId, setDeleteTargetId] = useState<string>();
  const [deleteError, setDeleteError] = useState('');
  const editTemplate =
    editor?.mode === 'edit'
      ? templates.find((template) => template.id === editor.templateId)
      : undefined;
  const deleteTarget = templates.find(
    (template) => template.id === deleteTargetId,
  );
  const menuTemplate = templates.find(
    (template) => template.id === menuTemplateId,
  );
  const listActionsDisabled = busy || Boolean(editor);
  useEffect(() => {
    onEditorChange?.(Boolean(editor));
  }, [editor, onEditorChange]);

  useEffect(() => {
    const openId = openSwipeRef.current;
    if (openId && !templates.some((template) => template.id === openId)) {
      openSwipeRef.current = undefined;
      setOpenSwipeId(undefined);
      if (gestureRowRef.current === openId) gestureRowRef.current = undefined;
    }
  }, [templates]);

  const closeOpenSwipe = () => {
    if (openSwipeRef.current)
      swipeableRefs.current.get(openSwipeRef.current)?.close();
  };

  const openMenu = (templateId: string) => {
    if (listActionsDisabled) return;
    closeOpenSwipe();
    setMenuError('');
    setMenuTemplateId(templateId);
  };
  const duplicate = async (templateId: string) => {
    if (!onDuplicate) return;
    const result = await onDuplicate(templateId);
    if (result.ok) {
      setMenuTemplateId(undefined);
      closeOpenSwipe();
      setMenuError('');
      successHaptic();
    } else setMenuError('duplicate');
  };
  const hide = async (templateId: string) => {
    if (!onHide) return;
    if (await onHide(templateId)) {
      setMenuTemplateId(undefined);
      closeOpenSwipe();
      setMenuError('');
      successHaptic();
    } else setMenuError('hide');
  };

  const save = async (draft: TemplateDraft) => {
    let result: TemplateMutationResult;
    if (editor?.mode === 'edit') {
      result = editTemplate
        ? await onUpdate(editTemplate.id, draft)
        : {
            ok: false,
            error: 'Template is no longer available.',
            code: 'template_missing',
          };
    } else {
      result = await onCreate(draft);
    }
    if (result.ok) {
      setEditor(null);
      successHaptic();
    }
    return result;
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const result = await onDelete(deleteTarget.id);
    if (result.ok) {
      setDeleteTargetId(undefined);
      setDeleteError('');
      successHaptic();
    } else {
      setDeleteError('delete');
    }
  };

  return (
    <>
      <Confirmation
        visible={Boolean(deleteTarget)}
        title={t('templates.deleteTitle')}
        message={
          deleteTarget
            ? t('templates.deleteMessage', { name: displayName(deleteTarget) })
            : ''
        }
        destructive
        confirmLabel={t('templates.deleteConfirm')}
        cancelLabel={t('templates.keep')}
        busy={busy}
        error={deleteError ? t('templates.deleteError') : ''}
        onConfirm={() => {
          void confirmDelete();
        }}
        onCancel={() => {
          if (busy) return;
          setDeleteTargetId(undefined);
          setDeleteError('');
        }}
      />

      <ScreenModal
        visible={Boolean(menuTemplate)}
        presentationStyle="pageSheet"
        onRequestClose={() => setMenuTemplateId(undefined)}
      >
        <SafeAreaView edges={['left', 'right']} style={s.menuRoot}>
          <AppScrollView contentContainerStyle={s.menuContent}>
            <Text style={s.menuTitle} accessibilityRole="header">
              {menuTemplate ? displayName(menuTemplate) : ''}
            </Text>
            {menuError ? (
              <Text accessibilityRole="alert" style={s.menuError}>
                {t(
                  menuError === 'hide'
                    ? 'templates.hideError'
                    : 'templates.duplicateError',
                )}
              </Text>
            ) : null}
            {menuTemplate ? (
              <>
                <AppButton
                  title={t(
                    hasActiveWorkout ? 'templates.resume' : 'templates.start',
                  )}
                  disabled={busy}
                  onPress={() => {
                    setMenuTemplateId(undefined);
                    onStart?.(menuTemplate);
                  }}
                />
                {isBuiltInTemplate(menuTemplate.id) ? (
                  <>
                    <AppButton
                      title={t('templates.customize')}
                      secondary
                      disabled={busy || !onDuplicate}
                      onPress={() => void duplicate(menuTemplate.id)}
                    />
                    <AppButton
                      title={t('templates.hide')}
                      secondary
                      disabled={busy || !onHide}
                      onPress={() => void hide(menuTemplate.id)}
                    />
                  </>
                ) : (
                  <>
                    <AppButton
                      title={t('templates.edit')}
                      secondary
                      disabled={busy}
                      onPress={() => {
                        setMenuTemplateId(undefined);
                        setEditor({
                          mode: 'edit',
                          templateId: menuTemplate.id,
                        });
                      }}
                    />
                    <AppButton
                      title={t('templates.duplicate')}
                      secondary
                      disabled={busy || !onDuplicate}
                      onPress={() => void duplicate(menuTemplate.id)}
                    />
                    <AppButton
                      title={t('templates.delete')}
                      opensConfirmation
                      destructive
                      disabled={busy}
                      onPress={() => {
                        setMenuTemplateId(undefined);
                        setDeleteError('');
                        setDeleteTargetId(menuTemplate.id);
                      }}
                    />
                  </>
                )}
              </>
            ) : null}
            <AppButton
              title={t('templates.close')}
              swipeBack
              secondary
              onPress={() => setMenuTemplateId(undefined)}
            />
          </AppScrollView>
        </SafeAreaView>
      </ScreenModal>

      {editor ? (
        <TemplateEditor
          history={history}
          key={
            editor.mode === 'edit'
              ? `edit-${editor.templateId}`
              : 'create-template'
          }
          mode={editor.mode}
          template={editTemplate}
          busy={busy}
          onSave={save}
          onCancel={() => setEditor(null)}
        />
      ) : null}

      <GlassCard style={s.card}>
        {showHeading ? (
          <Text style={s.title} accessibilityRole="header">
            {t('templates.heading')}
          </Text>
        ) : null}
        {templates.length ? (
          templates.map((template, index) => {
            const builtIn = isBuiltInTemplate(template.id);
            const details = templateDetails(template);
            const name = displayName(template);
            const unavailable =
              template.exerciseIds.length - details.availableCount;
            return (
              <Swipeable
                key={`${template.id}-${index}`}
                testID={`template-swipe-${template.id}`}
                ref={(methods) => {
                  if (methods) swipeableRefs.current.set(template.id, methods);
                  else swipeableRefs.current.delete(template.id);
                }}
                containerStyle={s.swipeContainer}
                childrenContainerStyle={s.movingRow}
                enabled={!listActionsDisabled}
                block={
                  rtl || openSwipeId === template.id ? backGesture : undefined
                }
                simultaneousWith={
                  !rtl && openSwipeId !== template.id ? backGesture : undefined
                }
                friction={1}
                rightThreshold={52}
                overshootLeft={false}
                overshootFriction={8}
                onSwipeableOpenStartDrag={() => {
                  gestureRowRef.current = template.id;
                }}
                onSwipeableCloseStartDrag={() => {
                  gestureRowRef.current = template.id;
                }}
                onSwipeableWillOpen={() => {
                  if (openSwipeRef.current !== template.id) closeOpenSwipe();
                  openSwipeRef.current = template.id;
                  setOpenSwipeId(template.id);
                }}
                onSwipeableClose={() => {
                  if (openSwipeRef.current === template.id) {
                    openSwipeRef.current = undefined;
                    setOpenSwipeId(undefined);
                  }
                  if (gestureRowRef.current === template.id)
                    gestureRowRef.current = undefined;
                }}
                renderRightActions={() => (
                  <>
                    <View
                      testID={`quick-background-${template.id}`}
                      pointerEvents="none"
                      accessible={false}
                      style={s.quickActionBackground}
                    />
                    <View
                      testID={`quick-actions-${template.id}`}
                      style={s.quickActions}
                      accessibilityElementsHidden={openSwipeId !== template.id}
                      importantForAccessibility={
                        openSwipeId === template.id
                          ? 'auto'
                          : 'no-hide-descendants'
                      }
                    >
                      {builtIn ? (
                        <>
                          <TemplateAction
                            label={t('templates.duplicateNamed', { name })}
                            icon="copy-outline"
                            disabled={listActionsDisabled || !onDuplicate}
                            onPress={() => void duplicate(template.id)}
                          />
                          <TemplateAction
                            label={t('templates.hideNamed', { name })}
                            icon="eye-off-outline"
                            disabled={listActionsDisabled || !onHide}
                            onPress={() => void hide(template.id)}
                          />
                        </>
                      ) : (
                        <>
                          <TemplateAction
                            label={t('templates.editNamed', { name })}
                            icon="create-outline"
                            disabled={listActionsDisabled}
                            onPress={() => {
                              closeOpenSwipe();
                              setEditor({
                                mode: 'edit',
                                templateId: template.id,
                              });
                            }}
                          />
                          <TemplateAction
                            label={t('templates.deleteNamed', { name })}
                            icon="trash-outline"
                            danger
                            disabled={listActionsDisabled}
                            onPress={() => {
                              closeOpenSwipe();
                              setDeleteError('');
                              setDeleteTargetId(template.id);
                            }}
                          />
                        </>
                      )}
                    </View>
                  </>
                )}
              >
                <View style={s.row}>
                  {template.coverId ? (
                    <CoverThumbnail coverId={template.coverId} />
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t(
                      hasActiveWorkout
                        ? 'templates.resumeNamed'
                        : 'templates.startNamed',
                      { name },
                    )}
                    accessibilityHint={t('templates.hint')}
                    disabled={listActionsDisabled || !onStart}
                    onTouchStart={() => {
                      if (gestureRowRef.current === template.id)
                        gestureRowRef.current = undefined;
                    }}
                    onPress={() => {
                      if (gestureRowRef.current === template.id) return;
                      if (openSwipeRef.current) {
                        closeOpenSwipe();
                        return;
                      }
                      onStart?.(template);
                    }}
                    onLongPress={() => openMenu(template.id)}
                    style={s.copy}
                  >
                    <Text style={s.name}>{name}</Text>
                    <Text style={s.metadata}>
                      {unavailable
                        ? t('home.availability', {
                            available:
                              details.stationCount ?? details.availableCount,
                            unavailable,
                          })
                        : t('editor.exercises', {
                            count:
                              details.stationCount ?? details.availableCount,
                          })}{' '}
                      · {t('home.planned', { count: details.plannedSetCount })}
                      {builtIn ? ` · ${t('templates.builtIn')}` : ''}
                    </Text>
                  </Pressable>
                  <TemplateAction
                    label={t('templates.more', { name })}
                    icon="ellipsis-horizontal"
                    disabled={listActionsDisabled}
                    onPress={() => openMenu(template.id)}
                  />
                </View>
              </Swipeable>
            );
          })
        ) : (
          <Text style={s.metadata}>{t('templates.empty')}</Text>
        )}
        {!editor ? (
          <AppButton
            title={t('templates.create')}
            disabled={busy}
            onPress={() => setEditor({ mode: 'create' })}
          />
        ) : null}
      </GlassCard>
    </>
  );
}

function TemplateAction({
  label,
  icon,
  danger = false,
  disabled,
  onPress,
}: {
  label: string;
  icon:
    | 'create-outline'
    | 'trash-outline'
    | 'copy-outline'
    | 'eye-off-outline'
    | 'ellipsis-horizontal';
  danger?: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const colors = useAppColors();
  const s = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.action,
        icon === 'ellipsis-horizontal' && s.moreAction,
        (pressed || disabled) && s.dimmed,
      ]}
    >
      <Ionicons
        name={icon}
        size={20}
        color={
          danger
            ? colors.danger
            : icon === 'ellipsis-horizontal'
              ? colors.textSecondary
              : colors.primary
        }
      />
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) => ({
  card: { gap: spacing.sm, borderRadius: radius.xxl },
  title: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 4,
    color: colors.textPrimary,
  },
  swipeContainer: {
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  movingRow: {
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingRight: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.separator,
  },
  copy: { flex: 1, minWidth: 0, paddingVertical: spacing.xs },
  name: { ...typography.headline, color: colors.textPrimary },
  metadata: { ...typography.footnote, color: colors.textSecondary },
  quickActionBackground: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.background,
    borderRadius: radius.md,
  },
  quickActions: {
    width: quickActionsWidth,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: quickActionGap,
    paddingHorizontal: quickActionInset,
  },
  action: {
    width: quickActionSize,
    height: quickActionSize,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreAction: { backgroundColor: 'transparent' },
  dimmed: { opacity: 0.5 },
  menuRoot: { flex: 1, backgroundColor: colors.background },
  menuContent: { padding: spacing.md, gap: spacing.sm },
  menuTitle: { ...typography.title2, color: colors.textPrimary },
  menuError: { ...typography.body, color: colors.danger },
}));
