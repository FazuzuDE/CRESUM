import { Text, TextInput } from 'react-native';
import { ProfileSettings } from '../../components/ProfileSettings';
import { WorkoutCsvPreviewPage } from '../../components/WorkoutCsvPreviewPage';
import { AppButton } from '../../components/AppButton';
import { CsvUndoAction } from '../../components/CsvUndoAction';
import { Confirmation } from '../../components/Confirmation';
import { isPressable } from './pressable';
import { pickBackupFile } from '../backup-files';
import { pickWorkoutCsv } from '../workout-csv-file';
import {
  createLocalBackup,
  MAX_BACKUP_CHARACTERS,
  MAX_BACKUP_BYTES,
} from '../local-backup';
import { exportWorkoutHistoryCsv } from '../workout-csv-export';
import { emptyWorkoutState, STATE_KEY } from '../workout-repository';
import { startWorkout, finishWorkout } from '../workout-engine';
import { defaultTemplates, exerciseLibrary } from '../workout-catalog';
const { act, create } = jest.requireActual('react-test-renderer');
jest.mock('../backup-files', () => ({ pickBackupFile: jest.fn() }));
jest.mock('../workout-csv-file', () => ({ pickWorkoutCsv: jest.fn() }));
jest.mock('expo-crypto', () => ({
  ...jest.requireActual('expo-crypto'),
  digestStringAsync: async (_algorithm: string, value: string) =>
    jest
      .requireActual('node:crypto')
      .createHash('sha256')
      .update(value)
      .digest('hex'),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: jest.requireActual('react-native').View,
}));
jest.mock('expo-blur', () => ({
  BlurView: jest.requireActual('react-native').View,
}));
const text = (view: any) =>
  view.root
    .findAllByType(Text)
    .map((n: any) => n.props.children)
    .flat()
    .join(' ');
const button = (view: any, title: string) =>
  view.root.findAllByType(AppButton).find((n: any) => n.props.title === title);
const make = () => {
  const w = startWorkout(defaultTemplates[0], exerciseLibrary, 100);
  w.id = 'a';
  w.exercises[0].sets[0] = {
    ...w.exercises[0].sets[0],
    weight: '50',
    completedAt: 110,
  };
  return finishWorkout(w, 120);
};
const backToProfile = (view: any) =>
  button(view, 'Back to Profile') ??
  view.root.findAll(
    (node: any) =>
      isPressable(node) && node.props.accessibilityLabel === 'Back to Profile',
  )[0];

it('opens the compact Profile entry, applies schedule controls and returns to Profile', async () => {
  const onPolicy = jest.fn(async () => {});
  let view: any;
  const backup = {
    disabled: false,
    hasActiveWorkout: false,
    onExport: jest.fn(),
    onRestore: jest.fn(),
    policy: {
      version: 1 as const,
      enabled: false,
      frequency: 'workout' as const,
    },
    settingsLoaded: true,
    automaticSupported: true,
    onPolicy,
  };
  act(() => {
    view = create(
      <ProfileSettings
        templates={[...defaultTemplates]}
        busy={false}
        createTemplate={jest.fn()}
        updateTemplate={jest.fn()}
        deleteTemplate={jest.fn()}
        backup={backup}
      />,
    );
  });
  expect(button(view, 'Backup & restore')).toBeDefined();
  expect(button(view, 'Export backup')).toBeUndefined();
  act(() => button(view, 'Backup & restore').props.onPress());
  expect(text(view)).toContain('Automatic backups');
  expect(button(view, 'Import history')).toBeDefined();
  const radio = view.root
    .findAll(isPressable)
    .find((n: any) => n.props.accessibilityLabel === 'Backup frequency Weekly');
  await act(async () => radio.props.onPress());
  expect(onPolicy).toHaveBeenCalledWith({
    ...backup.policy,
    frequency: 'weekly',
  });
  act(() => backToProfile(view).props.onPress());
  expect(button(view, 'Backup & restore')).toBeDefined();
  act(() => view.unmount());
});
it('previews new/existing history counts and imports only after the explicit action', async () => {
  const a = make(),
    data = { ...emptyWorkoutState(), history: [a, { ...a, id: 'b' }] };
  const raw = await createLocalBackup(
    {
      getItem: async (k) => (k === STATE_KEY ? JSON.stringify(data) : null),
      setItem: async () => {},
      removeItem: async () => {},
    },
    1000,
  );
  jest.mocked(pickBackupFile).mockResolvedValue(raw);
  const onImport = jest.fn();
  let view: any;
  act(() => {
    view = create(
      <ProfileSettings
        templates={[...defaultTemplates]}
        history={[a]}
        busy={false}
        createTemplate={jest.fn()}
        updateTemplate={jest.fn()}
        deleteTemplate={jest.fn()}
        backup={{
          disabled: false,
          hasActiveWorkout: false,
          onExport: jest.fn(),
          onRestore: jest.fn(),
          onImport,
        }}
      />,
    );
  });
  act(() => button(view, 'Backup & restore').props.onPress());
  await act(async () => button(view, 'Import history').props.onPress());
  expect(text(view)).toContain('File checked');
  expect(text(view)).toContain('Your current history stays.');
  expect(onImport).not.toHaveBeenCalled();
  act(() => button(view, 'Import 1 workout').props.onPress());
  expect(onImport).toHaveBeenCalledTimes(1);
  act(() => view.unmount());
});

it('offers a separate CSV export while a workout is active', () => {
  const onCsvExport = jest.fn();
  const onExport = jest.fn();
  let view: any;
  const render = (history: ReturnType<typeof make>[]) => (
    <ProfileSettings
      templates={[...defaultTemplates]}
      history={history}
      busy={false}
      createTemplate={jest.fn()}
      updateTemplate={jest.fn()}
      deleteTemplate={jest.fn()}
      backup={{
        disabled: false,
        hasActiveWorkout: true,
        onExport,
        onRestore: jest.fn(),
        onCsvExport,
      }}
    />
  );
  act(() => {
    view = create(render([]));
  });
  act(() => button(view, 'Backup & restore').props.onPress());
  expect(button(view, 'Export workout history as CSV').props.disabled).toBe(
    true,
  );
  act(() => view.update(render([make()])));
  expect(button(view, 'Export workout history as CSV').props.disabled).toBe(
    false,
  );
  act(() => button(view, 'Export workout history as CSV').props.onPress());
  expect(onCsvExport).toHaveBeenCalledTimes(1);
  expect(onExport).not.toHaveBeenCalled();
  act(() => view.unmount());
});

it('opens CSV preview from Profile during an active workout without invoking history writers', async () => {
  const onImport = jest.fn();
  const onRestore = jest.fn();
  jest
    .mocked(pickWorkoutCsv)
    .mockResolvedValueOnce({
      name: 'strong.csv',
      text: [
        'Date,Workout Name,Exercise Name,Set Order,Weight,Reps',
        '2026-07-15 09:52:00,Upper,Row,1,25,8',
        '2026-07-15 09:52:00,Upper,Row,1,25,8',
        '2026-07-15 09:52:00,Upper,Row,2,invalid,8',
      ].join('\n'),
    })
    .mockResolvedValueOnce({ name: 'unrelated.csv', text: 'not,a,workout' });
  let view: any;
  await act(async () => {
    view = create(
      <ProfileSettings
        templates={[...defaultTemplates]}
        busy={false}
        createTemplate={jest.fn()}
        updateTemplate={jest.fn()}
        deleteTemplate={jest.fn()}
        backup={{
          disabled: false,
          hasActiveWorkout: true,
          onExport: jest.fn(),
          onRestore,
          onImport,
        }}
      />,
    );
  });
  act(() => button(view, 'Backup & restore').props.onPress());
  act(() => button(view, 'CSV preview').props.onPress());
  await act(async () => button(view, 'Choose CSV').props.onPress());
  expect(text(view)).toContain('strong.csv');
  expect(text(view)).toContain('Possible duplicate');
  expect(text(view)).toContain('Preview only. Your history stays unchanged.');
  act(() => button(view, 'Upper').props.onPress());
  expect(text(view)).toContain('25 unit unknown');
  const back = (label: string) =>
    view.root
      .findAll(isPressable)
      .find((node: any) => node.props.accessibilityLabel === label);
  act(() => back('CSV preview').props.onPress());
  act(() => button(view, 'Rows to review').props.onPress());
  expect(text(view)).toContain('Repeated set on row 3');
  expect(text(view)).toContain('Invalid row 4');
  await act(async () => button(view, 'Choose another file').props.onPress());
  expect(text(view)).toContain(
    'Choose a workout CSV exported from CRESUM, Hevy or Strong.',
  );
  expect(onImport).not.toHaveBeenCalled();
  expect(onRestore).not.toHaveBeenCalled();
  act(() => view.unmount());
});

it('requires a match, unit selection and explicit confirmation before committing CSV history', async () => {
  const onCsvImport = jest.fn(async () => ({ added: 1, duplicates: 0 }));
  jest.mocked(pickWorkoutCsv).mockResolvedValueOnce({
    name: 'strong.csv',
    text: [
      'Date,Workout Name,Exercise Name,Set Order,Weight,Reps',
      '2026-07-15 09:52:00,Upper,Custom row,1,25,8',
    ].join('\n'),
  });
  let view: any;
  await act(async () => {
    view = create(
      <ProfileSettings
        templates={[...defaultTemplates]}
        busy={false}
        createTemplate={jest.fn()}
        updateTemplate={jest.fn()}
        deleteTemplate={jest.fn()}
        backup={{
          disabled: false,
          hasActiveWorkout: false,
          onExport: jest.fn(),
          onRestore: jest.fn(),
          onCsvImport,
        }}
      />,
    );
  });
  act(() => button(view, 'Backup & restore').props.onPress());
  act(() => button(view, 'CSV preview').props.onPress());
  await act(async () => button(view, 'Choose CSV').props.onPress());
  act(() => button(view, 'Match exercises').props.onPress());
  expect(button(view, 'Import 0 workouts').props.disabled).toBe(true);
  act(() => button(view, 'Custom row').props.onPress());
  act(() =>
    view.root
      .findAllByType(TextInput)
      .find((node: any) => typeof node.props.onChangeText === 'function')
      .props.onChangeText('seated cable row'),
  );
  act(() => button(view, 'Seated Cable Row').props.onPress());
  expect(button(view, 'Import 0 workouts').props.disabled).toBe(true);
  act(() => button(view, 'lb').props.onPress());
  act(() => button(view, 'Import 1 workout').props.onPress());
  expect(onCsvImport).not.toHaveBeenCalled();
  const confirmation = () =>
    view.root
      .findAllByType(Confirmation)
      .find((node: any) => node.props.visible);
  act(() => confirmation().props.onCancel());
  expect(onCsvImport).not.toHaveBeenCalled();
  act(() => button(view, 'Import 1 workout').props.onPress());
  await act(async () => confirmation().props.onConfirm());
  expect(onCsvImport).toHaveBeenCalledTimes(1);
  expect(onCsvImport).toHaveBeenCalledWith([
    expect.objectContaining({
      workout: expect.objectContaining({
        exercises: [
          expect.objectContaining({
            libraryId: 'seated-cable-row',
            sets: [
              expect.objectContaining({ weight: '11.33980925', reps: '8' }),
            ],
          }),
        ],
      }),
    }),
  ]);
  expect(text(view)).toContain('1 workout imported');
  act(() => view.unmount());
});

it('offers the stored CSV undo from Profile and removes nothing until confirmation', async () => {
  const onUndo = jest.fn(async () => 2);
  let view: any;
  await act(async () => {
    view = create(
      <ProfileSettings
        templates={[...defaultTemplates]}
        busy={false}
        createTemplate={jest.fn()}
        updateTemplate={jest.fn()}
        deleteTemplate={jest.fn()}
        backup={{
          disabled: false,
          hasActiveWorkout: true,
          onExport: jest.fn(),
          onRestore: jest.fn(),
          csvUndo: {
            batch: { id: 'stored-batch', count: 3 },
            onPrepare: async () => ['first', 'second'],
            onUndo,
          },
        }}
      />,
    );
  });
  act(() => button(view, 'Backup & restore').props.onPress());
  act(() => button(view, 'CSV preview').props.onPress());
  const open = () =>
    act(async () => button(view, 'Undo last CSV import').props.onPress());
  const confirmation = () =>
    view.root
      .findAllByType(Confirmation)
      .find((node: any) => node.props.visible);
  await open();
  expect(confirmation().props.message).toContain('only unchanged workouts');
  expect(confirmation().props.message).toContain('(2 workouts)');
  act(() => confirmation().props.onCancel());
  expect(onUndo).not.toHaveBeenCalled();
  await open();
  await act(async () => confirmation().props.onConfirm());
  expect(onUndo).toHaveBeenCalledWith('stored-batch', ['first', 'second']);
  expect(text(view)).toContain('Workouts removed: 2');
  act(() => view.unmount());
});

it('explains why a legacy CSV batch cannot be verified without offering deletion', () => {
  let view: any;
  const onUndo = jest.fn();
  const onPrepare = jest.fn();
  act(() => {
    view = create(
      <CsvUndoAction
        disabled={false}
        undo={{
          batch: { id: 'legacy', count: 2, legacy: true },
          onPrepare,
          onUndo,
        }}
      />,
    );
  });
  expect(text(view)).toContain(
    'This import has no workouts whose original contents can be verified.',
  );
  expect(button(view, 'Undo last CSV import')).toBeUndefined();
  expect(onPrepare).not.toHaveBeenCalled();
  expect(onUndo).not.toHaveBeenCalled();
  act(() => view.unmount());
});

it('invalidates an old CSV preview after a failed replacement but not cancellation', async () => {
  const csv = (name: string, workout: string) => ({
    name,
    text: [
      'Date,Workout Name,Exercise Name,Set Order,Weight,Reps',
      '2026-07-15 09:52:00,' + workout + ',Custom row,1,25,8',
    ].join('\n'),
  });
  const pick = jest.mocked(pickWorkoutCsv);
  pick
    .mockResolvedValueOnce(csv('first.csv', 'First workout'))
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ name: 'invalid.csv', text: 'not,a,workout' })
    .mockResolvedValueOnce(csv('second.csv', 'Second workout'))
    .mockRejectedValueOnce(new Error('read failed'))
    .mockResolvedValueOnce(csv('third.csv', 'Third workout'));
  const onCsvImport = jest.fn(async () => ({ added: 1, duplicates: 0 }));
  let view: any;
  await act(async () => {
    view = create(
      <ProfileSettings
        templates={[...defaultTemplates]}
        busy={false}
        createTemplate={jest.fn()}
        updateTemplate={jest.fn()}
        deleteTemplate={jest.fn()}
        backup={{
          disabled: false,
          hasActiveWorkout: false,
          onExport: jest.fn(),
          onRestore: jest.fn(),
          onCsvImport,
        }}
      />,
    );
  });
  try {
    act(() => button(view, 'Backup & restore').props.onPress());
    act(() => button(view, 'CSV preview').props.onPress());
    await act(async () => button(view, 'Choose CSV').props.onPress());
    expect(text(view)).toContain('first.csv');
    await act(async () => button(view, 'Choose another file').props.onPress());
    expect(text(view)).toContain('first.csv');
    expect(button(view, 'Match exercises')).toBeDefined();
    await act(async () => button(view, 'Choose another file').props.onPress());
    expect(text(view)).toContain(
      'Choose a workout CSV exported from CRESUM, Hevy or Strong.',
    );
    expect(text(view)).not.toContain('first.csv');
    expect(button(view, 'Match exercises')).toBeUndefined();
    expect(onCsvImport).not.toHaveBeenCalled();
    await act(async () => button(view, 'Choose CSV').props.onPress());
    expect(text(view)).toContain('second.csv');
    expect(button(view, 'Second workout')).toBeDefined();
    expect(button(view, 'First workout')).toBeUndefined();
    await act(async () => button(view, 'Choose another file').props.onPress());
    expect(text(view)).not.toContain('second.csv');
    expect(button(view, 'Match exercises')).toBeUndefined();
    await act(async () => button(view, 'Choose CSV').props.onPress());
    expect(text(view)).toContain('third.csv');
    expect(button(view, 'Second workout')).toBeUndefined();
    expect(onCsvImport).not.toHaveBeenCalled();
  } finally {
    act(() => view.unmount());
  }
});

it('invalidates an old JSON import preview when replacement validation fails', async () => {
  const a = make();
  const raw = await createLocalBackup(
    {
      getItem: async (k) =>
        k === STATE_KEY
          ? JSON.stringify({ ...emptyWorkoutState(), history: [a] })
          : null,
      setItem: async () => {},
      removeItem: async () => {},
    },
    1000,
  );
  const pick = jest.mocked(pickBackupFile);
  pick
    .mockResolvedValueOnce(raw)
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce('{invalid')
    .mockResolvedValueOnce(raw)
    .mockRejectedValueOnce(new Error('read failed'))
    .mockResolvedValueOnce(raw);
  const onImport = jest.fn(),
    onRestore = jest.fn();
  let view: any;
  act(() => {
    view = create(
      <ProfileSettings
        templates={[...defaultTemplates]}
        busy={false}
        createTemplate={jest.fn()}
        updateTemplate={jest.fn()}
        deleteTemplate={jest.fn()}
        backup={{
          disabled: false,
          hasActiveWorkout: false,
          onExport: jest.fn(),
          onRestore,
          onImport,
        }}
      />,
    );
  });
  try {
    act(() => button(view, 'Backup & restore').props.onPress());
    await act(async () => button(view, 'Import history').props.onPress());
    expect(button(view, 'Import 1 workout')).toBeDefined();
    await act(async () => button(view, 'Choose another file').props.onPress());
    expect(button(view, 'Import 1 workout')).toBeDefined();
    await act(async () => button(view, 'Choose another file').props.onPress());
    expect(text(view)).toContain('not a valid CRESUM backup');
    expect(button(view, 'Import 1 workout')).toBeUndefined();
    expect(onImport).not.toHaveBeenCalled();
    expect(onRestore).not.toHaveBeenCalled();
    await act(async () => button(view, 'Import history').props.onPress());
    expect(button(view, 'Import 1 workout')).toBeDefined();
    await act(async () => button(view, 'Choose another file').props.onPress());
    expect(button(view, 'Import 1 workout')).toBeUndefined();
    expect(onImport).not.toHaveBeenCalled();
    await act(async () => button(view, 'Import history').props.onPress());
    expect(button(view, 'Import 1 workout')).toBeDefined();
    act(() => button(view, 'Import 1 workout').props.onPress());
    expect(onImport).toHaveBeenCalledTimes(1);
    expect(onRestore).not.toHaveBeenCalled();
  } finally {
    act(() => view.unmount());
  }
});

it('shows the specific processing-limit error for a valid large backup and clears stale import actions', async () => {
  const a = make();
  const raw = await createLocalBackup(
    {
      getItem: async (k) =>
        k === STATE_KEY
          ? JSON.stringify({ ...emptyWorkoutState(), history: [a] })
          : null,
      setItem: async () => {},
      removeItem: async () => {},
    },
    1000,
  );
  // Whitespace keeps the same valid JSON document while exceeding only the
  // processing ceiling, not the independent file byte limit.
  const oversized = raw + ' '.repeat(MAX_BACKUP_CHARACTERS - raw.length + 1);
  expect(oversized.length).toBe(MAX_BACKUP_CHARACTERS + 1);
  expect(Buffer.byteLength(oversized)).toBeLessThan(MAX_BACKUP_BYTES);
  const pick = jest.mocked(pickBackupFile);
  pick
    .mockResolvedValueOnce(raw)
    .mockResolvedValueOnce(oversized)
    .mockResolvedValueOnce('{invalid')
    .mockResolvedValueOnce(raw);
  const onImport = jest.fn(),
    onRestore = jest.fn();
  let view: any;
  act(() => {
    view = create(
      <ProfileSettings
        templates={[...defaultTemplates]}
        busy={false}
        createTemplate={jest.fn()}
        updateTemplate={jest.fn()}
        deleteTemplate={jest.fn()}
        backup={{
          disabled: false,
          hasActiveWorkout: false,
          onExport: jest.fn(),
          onRestore,
          onImport,
        }}
      />,
    );
  });
  try {
    act(() => button(view, 'Backup & restore').props.onPress());
    await act(async () => button(view, 'Import history').props.onPress());
    expect(button(view, 'Import 1 workout')).toBeDefined();
    await act(async () => button(view, 'Choose another file').props.onPress());
    expect(text(view)).toContain('This backup is too large to process safely.');
    expect(text(view)).not.toContain('not a valid CRESUM backup');
    expect(button(view, 'Import 1 workout')).toBeUndefined();
    expect(onImport).not.toHaveBeenCalled();
    expect(onRestore).not.toHaveBeenCalled();
    await act(async () => button(view, 'Import history').props.onPress());
    expect(text(view)).toContain('not a valid CRESUM backup');
    expect(text(view)).not.toContain('too large to process safely');
    await act(async () => button(view, 'Import history').props.onPress());
    expect(button(view, 'Import 1 workout')).toBeDefined();
    expect(onImport).not.toHaveBeenCalled();
    act(() => button(view, 'Import 1 workout').props.onPress());
    expect(onImport).toHaveBeenCalledTimes(1);
    expect(onRestore).not.toHaveBeenCalled();
  } finally {
    act(() => view.unmount());
  }
});

it('reports actual imported counts and the skipped rows from the confirmed CSV attempt', async () => {
  const onCsvImport = jest.fn(async () => ({ added: 0, duplicates: 1 }));
  jest.mocked(pickWorkoutCsv).mockResolvedValueOnce({
    name: 'strong.csv',
    text: [
      'Date,Workout Name,Exercise Name,Set Order,Weight,Reps',
      '2026-07-15 09:52:00,Upper,Bench Press (Barbell),1,25,8',
      '2026-07-15 09:52:00,Upper,Bench Press (Barbell),2,invalid,8',
    ].join('\n'),
  });
  let view: any;
  await act(async () => {
    view = create(
      <ProfileSettings
        templates={[...defaultTemplates]}
        busy={false}
        createTemplate={jest.fn()}
        updateTemplate={jest.fn()}
        deleteTemplate={jest.fn()}
        backup={{
          disabled: false,
          hasActiveWorkout: false,
          onExport: jest.fn(),
          onRestore: jest.fn(),
          onCsvImport,
        }}
      />,
    );
  });
  try {
    act(() => button(view, 'Backup & restore').props.onPress());
    act(() => button(view, 'CSV preview').props.onPress());
    await act(async () => button(view, 'Choose CSV').props.onPress());
    act(() => button(view, 'Match exercises').props.onPress());
    act(() => button(view, 'kg').props.onPress());
    expect(button(view, 'Import 1 workout').props.disabled).toBe(true);
    act(() => button(view, 'Barbell').props.onPress());
    act(() => button(view, 'Plates only').props.onPress());
    const enterBar = (value: string) =>
      act(() =>
        view.root
          .findAllByType(TextInput)
          .find((node: any) => node.props.keyboardType === 'decimal-pad')
          .props.onChangeText(value),
      );
    enterBar('0');
    expect(button(view, 'Continue').props.disabled).toBe(true);
    enterBar('15,5');
    expect(button(view, 'Continue').props.disabled).toBe(false);
    act(() => button(view, 'Continue').props.onPress());
    expect(button(view, 'Import 1 workout').props.disabled).toBe(false);
    act(() => button(view, 'Import 1 workout').props.onPress());
    const confirmation = view.root
      .findAllByType(Confirmation)
      .find((node: any) => node.props.visible);
    expect(confirmation.props.message).toContain('Rows skipped · 1');
    expect(onCsvImport).not.toHaveBeenCalled();
    await act(async () => confirmation.props.onConfirm());
    expect(onCsvImport).toHaveBeenCalledWith([
      expect.objectContaining({
        workout: expect.objectContaining({
          exercises: [
            expect.objectContaining({
              sets: [expect.objectContaining({ weight: '40.5' })],
            }),
          ],
        }),
      }),
    ]);
    expect(onCsvImport).toHaveBeenCalledTimes(1);
    const report = view.root
      .findAll((node: any) => node.props.accessibilityLiveRegion === 'polite')
      .find((node: any) =>
        node
          .findAllByType(Text)
          .some((n: any) =>
            String(n.props.children).includes('0 workouts imported'),
          ),
      );
    expect(report).toBeDefined();
    const lines = report
      .findAllByType(Text)
      .map((n: any) => [n.props.children].flat().join(''))
      .join(' ');
    expect(lines).toContain('0 workouts imported');
    expect(lines).toMatch(/Possible duplicates\s*·\s*1/);
    expect(lines).toMatch(/Rows skipped\s*·\s*1/);
    onCsvImport.mockRejectedValueOnce(new Error('interrupted'));
    act(() => button(view, 'Import 1 workout').props.onPress());
    const next = view.root
      .findAllByType(Confirmation)
      .find((node: any) => node.props.visible);
    await act(async () => next.props.onConfirm());
    expect(text(view)).not.toContain('0 workouts imported');
  } finally {
    act(() => view.unmount());
  }
});

it('reports review duplicates plus distinct duplicates found on actual commit', async () => {
  const a = make(),
    b = { ...a, id: 'b' };
  const onCsvImport = jest.fn(async () => ({ added: 0, duplicates: 1 }));
  jest.mocked(pickWorkoutCsv).mockResolvedValueOnce({
    name: 'cresum.csv',
    text: exportWorkoutHistoryCsv([a, b]),
  });
  let view: any;
  await act(async () => {
    view = create(
      <ProfileSettings
        templates={[...defaultTemplates]}
        history={[a]}
        busy={false}
        createTemplate={jest.fn()}
        updateTemplate={jest.fn()}
        deleteTemplate={jest.fn()}
        backup={{
          disabled: false,
          hasActiveWorkout: false,
          onExport: jest.fn(),
          onRestore: jest.fn(),
          onCsvImport,
        }}
      />,
    );
  });
  try {
    act(() => button(view, 'Backup & restore').props.onPress());
    act(() => button(view, 'CSV preview').props.onPress());
    await act(async () => button(view, 'Choose CSV').props.onPress());
    act(() => button(view, 'Import history').props.onPress());
    act(() => button(view, 'Import 1 workout').props.onPress());
    const confirmation = view.root
      .findAllByType(Confirmation)
      .find((node: any) => node.props.visible);
    expect(confirmation.props.message).toContain('Possible duplicates · 1');
    await act(async () => confirmation.props.onConfirm());
    const report = view.root
      .findAll((node: any) => node.props.accessibilityLiveRegion === 'polite')
      .find((node: any) =>
        node
          .findAllByType(Text)
          .some((n: any) =>
            String(n.props.children).includes('0 workouts imported'),
          ),
      );
    expect(report).toBeDefined();
    const lines = report
      .findAllByType(Text)
      .map((n: any) => [n.props.children].flat().join(''))
      .join(' ');
    expect(lines).toMatch(/Possible duplicates\s*·\s*2/);
    expect(lines).toMatch(/Rows skipped\s*·\s*0/);
    expect(onCsvImport).toHaveBeenCalledTimes(1);
  } finally {
    act(() => view.unmount());
  }
});

it('guides CSV source selection, keeps actual detection authoritative, and blocks mismatched mapping until explicit acceptance', async () => {
  const pick = jest.mocked(pickWorkoutCsv);
  const strong = {
    name: 'strong.csv',
    text: 'Date,Workout Name,Exercise Name,Set Order,Weight,Reps\n2026-07-15 09:52:00,Upper,Row,1,25,8',
  };
  pick
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce(strong)
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ name: 'invalid.csv', text: 'not,a,workout' })
    .mockResolvedValueOnce(strong);
  const onImport = jest.fn(async () => ({ added: 1, duplicates: 0 }));
  let view: any;
  await act(async () => {
    view = create(
      <WorkoutCsvPreviewPage
        history={[]}
        onImport={onImport}
        onClose={() => {}}
      />,
    );
  });
  const radio = (label: string) =>
    view.root
      .findAll(isPressable)
      .find(
        (x: any) =>
          x.props.accessibilityRole === 'radio' &&
          x.props.accessibilityLabel === label,
      );
  try {
    expect(radio('Auto-detect').props.accessibilityState.checked).toBe(true);
    expect(text(view)).toContain('Transfer workouts');
    act(() => radio('Hevy').props.onPress());
    expect(radio('Hevy').props.accessibilityState.checked).toBe(true);
    expect(text(view)).toContain('Profile → Settings → Export & Import Data');
    await act(async () => button(view, 'Choose CSV').props.onPress());
    expect(radio('Hevy').props.accessibilityState.checked).toBe(true);
    expect(button(view, 'Match exercises')).toBeUndefined();
    await act(async () => button(view, 'Choose CSV').props.onPress());
    expect(text(view)).toContain('strong.csv');
    expect(text(view)).toContain('Selected Hevy; detected Strong');
    expect(button(view, 'Match exercises')).toBeUndefined();
    await act(async () => button(view, 'Choose another file').props.onPress());
    expect(text(view)).toContain('strong.csv');
    expect(button(view, 'Use Strong')).toBeDefined();
    expect(onImport).not.toHaveBeenCalled();
    act(() => button(view, 'Use Strong').props.onPress());
    expect(button(view, 'Match exercises')).toBeDefined();
    expect(button(view, 'Use Strong')).toBeUndefined();
    expect(onImport).not.toHaveBeenCalled();
    await act(async () => button(view, 'Choose another file').props.onPress());
    expect(text(view)).not.toContain('strong.csv');
    expect(button(view, 'Match exercises')).toBeUndefined();
    expect(radio('Strong').props.accessibilityState.checked).toBe(true);
    await act(async () => button(view, 'Choose CSV').props.onPress());
    expect(button(view, 'Match exercises')).toBeDefined();
    expect(button(view, 'Use Strong')).toBeUndefined();
    expect(onImport).not.toHaveBeenCalled();
  } finally {
    act(() => view.unmount());
  }
});

it('rejects stale source or mismatch actions across a pending or replaced CSV selection', async () => {
  const strong = (name: string) => ({
    name,
    text: 'Date,Workout Name,Exercise Name,Set Order,Weight,Reps\n2026-07-15 09:52:00,Upper,Row,1,25,8',
  });
  let resolve!: (value: ReturnType<typeof strong>) => void;
  const pending = new Promise<ReturnType<typeof strong>>((r) => (resolve = r));
  const pick = jest.mocked(pickWorkoutCsv);
  pick
    .mockReturnValueOnce(pending)
    .mockResolvedValueOnce(strong('replacement.csv'));
  const onImport = jest.fn(async () => ({ added: 1, duplicates: 0 }));
  let view: any;
  await act(async () => {
    view = create(
      <WorkoutCsvPreviewPage
        history={[]}
        onImport={onImport}
        onClose={() => {}}
      />,
    );
  });
  const radio = (label: string) =>
    view.root
      .findAll(isPressable)
      .find(
        (x: any) =>
          x.props.accessibilityRole === 'radio' &&
          x.props.accessibilityLabel === label,
      );
  try {
    act(() => radio('Hevy').props.onPress());
    const staleSource = radio('Strong').props.onPress;
    let choosing: Promise<void>;
    act(() => {
      choosing = button(view, 'Choose CSV').props.onPress();
    });
    expect(radio('Strong').props.accessibilityState.disabled).toBe(true);
    act(() => staleSource());
    await act(async () => {
      resolve(strong('first.csv'));
      await choosing!;
    });
    expect(text(view)).toContain('Selected Hevy; detected Strong');
    const staleUse = button(view, 'Use Strong').props.onPress;
    await act(async () => button(view, 'Choose another file').props.onPress());
    expect(text(view)).toContain('replacement.csv');
    act(() => staleUse());
    expect(button(view, 'Match exercises')).toBeUndefined();
    expect(button(view, 'Use Strong')).toBeDefined();
    act(() => button(view, 'Use Strong').props.onPress());
    expect(button(view, 'Match exercises')).toBeDefined();
    expect(onImport).not.toHaveBeenCalled();
  } finally {
    act(() => view.unmount());
  }
});

it.each([
  {
    source: 'Hevy',
    csv: () =>
      [
        'title,start_time,end_time,description,exercise_title,superset_id,exercise_notes,set_index,set_type,weight_kg,reps,distance_km,duration_seconds,rpe',
        'Upper,2026-07-15T09:52:00Z,2026-07-15T10:30:00Z,,Bench Press,,,0,normal,52.5,8,,,',
      ].join('\n'),
    next: 'Match exercises',
  },
  {
    source: 'Strong',
    csv: () =>
      'Date,Workout Name,Exercise Name,Set Order,Weight,Reps\n2026-07-15 09:52:00,Upper,Row,1,25,8',
    next: 'Match exercises',
  },
  {
    source: 'CRESUM',
    csv: () => exportWorkoutHistoryCsv([make()]),
    next: 'Import history',
  },
])(
  'accepts a matching real-format $source CSV without extra acknowledgement',
  async ({ source, csv, next }) => {
    jest.mocked(pickWorkoutCsv).mockResolvedValueOnce({
      name: 'workouts.csv',
      text: csv(),
    });
    const onImport = jest.fn(async () => ({ added: 1, duplicates: 0 }));
    let view: any;
    await act(async () => {
      view = create(
        <WorkoutCsvPreviewPage
          history={[]}
          onImport={onImport}
          onClose={() => {}}
        />,
      );
    });
    try {
      const sourceRadio = view.root
        .findAll(isPressable)
        .find(
          (x: any) =>
            x.props.accessibilityRole === 'radio' &&
            x.props.accessibilityLabel === source,
        );
      act(() => sourceRadio.props.onPress());
      await act(async () => button(view, 'Choose CSV').props.onPress());
      expect(text(view)).toContain('workouts.csv');
      expect(button(view, next)).toBeDefined();
      expect(button(view, `Use ${source}`)).toBeUndefined();
      expect(onImport).not.toHaveBeenCalled();
    } finally {
      act(() => view.unmount());
    }
  },
);
