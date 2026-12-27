import { presentAppError } from '../i18n/errors';
import { createTranslator } from '../i18n/engine';
import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { exportWorkoutHistoryCsv } from '../workout-csv-export';
import {
  csvImportReview,
  finalizeCsvHistory,
  prepareWorkoutCsvPreview,
} from '../workout-csv-import';
import {
  emptyWorkoutState,
  STATE_KEY,
  WorkoutRepository,
} from '../workout-repository';
import { WorkoutStore } from '../workout-store';
import type { WorkoutSession } from '../workout-model';
import {
  PERSONAL_NOTES_KEY,
  PersonalNotesRepository,
  readPersonalNotes,
} from '../personal-notes';
import {
  createLocalBackup,
  parseLocalBackup,
  restoreLocalBackup,
  MAX_BACKUP_CHARACTERS,
  MAX_BACKUP_BYTES,
  RESTORE_JOURNAL_KEY,
} from '../local-backup';
import {
  AutomaticBackupRepository,
  type ArchiveSlot,
} from '../automatic-backup';

jest.mock('expo-crypto', () => ({
  ...jest.requireActual('expo-crypto'),
  randomUUID: () => jest.requireActual('node:crypto').randomUUID(),
  digestStringAsync: async (_algorithm: string, value: string) =>
    jest
      .requireActual('node:crypto')
      .createHash('sha256')
      .update(value)
      .digest('hex'),
}));

const minute = 60_000;
const start = Date.UTC(2012, 0, 1, 9);
const labels = [
  'Тренировка, "верх"',
  'Krafttraining',
  '训练',
  'Entrenamiento',
  'تمارين',
];
const exerciseLabels = [
  'Barbell Bench Press',
  'Жим штанги',
  'Bankdrücken',
  '卧推',
  'Press de banca',
];
function fixture(index: number, size: number, heavy: boolean): WorkoutSession {
  const startedAt =
    start + Math.floor((index * 4500 * 24 * 60) / (size - 1)) * minute;
  const workout: WorkoutSession = {
    id: `load-${index}`,
    templateId: 'csv-workload',
    name: `${labels[index % labels.length]} ${index}`,
    startedAt,
    finishedAt: startedAt + 45 * minute,
    startTimeContext: { utcOffsetMinutes: 120 },
    finishTimeContext: { utcOffsetMinutes: 120 },
    currentExerciseIndex: 0,
    restDurationSeconds: 60,
    exercises: [
      {
        id: `exercise-${index}`,
        libraryId: 'barbell-bench-press',
        name: exerciseLabels[index % exerciseLabels.length],
        muscle: 'Chest',
        sets: [
          {
            id: `set-${index}`,
            type: 'working',
            weight: String(20 + (index % 20)),
            reps: '8',
            completedAt: startedAt + 5 * minute,
          },
          {
            id: `set-${index}-2`,
            type: 'working',
            weight: '35',
            reps: '6',
            completedAt: startedAt + 10 * minute,
          },
        ],
      },
      {
        id: `squat-${index}`,
        libraryId: 'barbell-back-squat',
        name: 'Barbell Back Squat',
        muscle: 'Legs',
        sets: [
          {
            id: `squat-set-${index}-1`,
            type: 'working',
            weight: '55',
            reps: '8',
            completedAt: startedAt + 20 * minute,
          },
          {
            id: `squat-set-${index}-2`,
            type: 'working',
            weight: '60',
            reps: '8',
            completedAt: startedAt + 25 * minute,
          },
        ],
      },
    ],
  };
  if (!heavy) {
    workout.exercises = workout.exercises.slice(0, 1);
    workout.exercises[0].sets = workout.exercises[0].sets.slice(0, 1);
  }
  return workout;
}
const digest = (data: unknown) =>
  createHash('sha256').update(JSON.stringify(data)).digest('hex');
// Exercise all required sizes in the usual suite without duplicating mounted
// History/calendar/Progress. The heavy case covers a known safe refusal.
const cases = [
  { size: 1000, heavy: false },
  { size: 5000, heavy: false },
  { size: 10000, heavy: false },
  { size: 10000, heavy: true },
];
it.each(cases)(
  'preserves CSV, notes and duplicates for $size workouts (multiple sets: $heavy)',
  async ({ size, heavy }) => {
    const source = Array.from({ length: size }, (_, i) =>
      fixture(i, size, heavy),
    );
    const first = source[0];
    const notes = {
      version: 1,
      exercise: Object.fromEntries(
        Array.from({ length: 200 }, (_, i) => [
          `exercise-note-${i}`,
          {
            text: `**${labels[i % labels.length]}** ${'x'.repeat(700)}\n[Guide](https://example.com/)`,
            formatted: true,
          },
        ]),
      ),
      program: { 'csv-workload': { text: 'Original program note' } },
    };
    const values = new Map<string, string>([
      [STATE_KEY, JSON.stringify({ ...emptyWorkoutState(), history: [first] })],
      [PERSONAL_NOTES_KEY, JSON.stringify(notes)],
    ]);
    const storage = {
      getItem: async (key: string) => values.get(key) ?? null,
      setItem: async (key: string, value: string) => {
        values.set(key, value);
      },
      removeItem: async (key: string) => {
        values.delete(key);
      },
    };
    const measures: Record<string, number> = {};
    const measure = async <T>(
      label: string,
      operation: () => T | Promise<T>,
    ) => {
      const before = performance.now();
      const result = await operation();
      measures[label] = Math.round(performance.now() - before);
      return result;
    };
    const store = new WorkoutStore(new WorkoutRepository(storage));
    await store.load();
    const before = values.get(STATE_KEY);
    const csv = await measure('export', () => exportWorkoutHistoryCsv(source));
    const preview = await measure('preview', () =>
      prepareWorkoutCsvPreview(csv, store.getSnapshot().data.history),
    );
    expect(preview.workouts).toHaveLength(size);
    const review = await measure('review', () =>
      csvImportReview(preview, store.getSnapshot().data.history, new Map()),
    );
    expect(review.duplicates).toBe(1);
    expect(review.entries).toHaveLength(size - 1);
    expect(review.skippedRows).toBe(0);
    expect(values.get(STATE_KEY)).toBe(before);
    const entries = await measure('finalize', () =>
      finalizeCsvHistory(review.entries),
    );
    expect(entries).toHaveLength(size - 1);
    expect(values.get(STATE_KEY)).toBe(before);
    expect(
      await measure('confirm', () => store.appendCsvHistory(entries)),
    ).toEqual({ added: size - 1, duplicates: 0 });
    const reopened = new WorkoutStore(new WorkoutRepository(storage));
    await measure('reopen', () => reopened.load());
    const saved = reopened.getSnapshot().data.history;
    expect(saved).toHaveLength(size);
    const expected = new Map(source.map((w) => [w.startedAt, w]));
    for (const entry of saved) {
      const original = expected.get(entry.startedAt)!;
      expect(entry.name).toBe(original.name);
      expect(entry.finishedAt).toBe(original.finishedAt);
      expect(entry.startTimeContext).toEqual(original.startTimeContext);
      expect(entry.finishTimeContext).toEqual(original.finishTimeContext);
      expect(entry.exercises).toHaveLength(original.exercises.length);
      for (const [j, e] of entry.exercises.entries()) {
        const oe = original.exercises[j];
        expect(e.name).toBe(oe.name);
        expect(e.libraryId).toBe(oe.libraryId);
        expect(e.sets).toHaveLength(oe.sets.length);
        for (const [k, set] of e.sets.entries())
          expect(set).toMatchObject({
            type: oe.sets[k].type,
            weight: oe.sets[k].weight,
            reps: oe.sets[k].reps,
            completedAt: oe.sets[k].completedAt,
          });
      }
      expected.delete(entry.startedAt);
    }
    expect(expected.size).toBe(0);
    expect(saved.find((w) => w.id === first.id)?.name).toBe(first.name);
    const savedDigest = digest(saved);
    const again = await measure('duplicatePreview', () =>
      prepareWorkoutCsvPreview(csv, saved),
    );
    const duplicateReview = await measure('duplicateReview', () =>
      csvImportReview(again, saved, new Map()),
    );
    expect(duplicateReview.duplicates).toBe(size);
    expect(duplicateReview.entries).toHaveLength(0);
    expect(await reopened.appendCsvHistory(entries)).toEqual({
      added: 0,
      duplicates: size - 1,
    });
    expect(digest(reopened.getSnapshot().data.history)).toBe(savedDigest);
    const personal = new PersonalNotesRepository(storage);
    const edit = {
      text: 'Сохранить **заметку** — 中文 العربية',
      formatted: true as const,
    };
    await measure('noteEdit', () =>
      personal.save('exercise', 'exercise-note-0', edit),
    );
    expect(await personal.load('exercise', 'exercise-note-0')).toEqual(edit);
    expect(await personal.load('program', 'csv-workload')).toEqual({
      text: 'Original program note',
    });
    expect(
      Object.keys(readPersonalNotes(values.get(PERSONAL_NOTES_KEY)!).exercise),
    ).toHaveLength(200);
    expect(digest(reopened.getSnapshot().data.history)).toBe(savedDigest);
    const storedBeforeBackup = values.get(STATE_KEY);
    const notesBeforeBackup = values.get(PERSONAL_NOTES_KEY);
    let backupBytes: number | undefined;
    if (heavy) {
      // The existing 10-million UTF-16 code-unit guard is distinct from the
      // 20 MiB file limit. Do not silently relax it or claim this is a roundtrip.
      const state = reopened.getSnapshot().data;
      const tooLarge = JSON.stringify({
        format: 'cresum-local-backup',
        version: 6,
        createdAt: 1000,
        data: {
          workouts: {
            ...state,
            csvImportBatch: undefined,
            csvUndoneWorkouts: undefined,
          },
          onboarding: null,
          program: null,
          bodyWeight: null,
          hiddenBuiltIns: null,
          notes: { version: 1, ...readPersonalNotes(notesBeforeBackup!) },
          plateChains: null,
          favorites: null,
        },
      });
      expect(tooLarge.length).toBeGreaterThan(MAX_BACKUP_CHARACTERS);
      expect(Buffer.byteLength(tooLarge)).toBeLessThan(MAX_BACKUP_BYTES);
      await expect(
        measure('backupRefused', () => createLocalBackup(storage, 1000)),
      ).rejects.toMatchObject({ code: 'backup_processing_limit' });
      const copies = new Map<ArchiveSlot, string>();
      const write = jest.fn(async (slot: ArchiveSlot, value: string) => {
        copies.set(slot, value);
      });
      const archive = new AutomaticBackupRepository({
        read: async (slot) => copies.get(slot) ?? null,
        write,
      });
      const prior = await createLocalBackup(
        {
          getItem: async (key) =>
            key === STATE_KEY
              ? JSON.stringify({ ...emptyWorkoutState(), history: [first] })
              : null,
          setItem: async () => {},
          removeItem: async () => {},
        },
        1000,
      );
      await archive.save(prior);
      const old = copies.get('a');
      write.mockClear();
      await expect(archive.save(tooLarge)).rejects.toMatchObject({
        code: 'backup_processing_limit',
      });
      expect(write).not.toHaveBeenCalled();
      expect(copies.get('a')).toBe(old);
      expect((await archive.load())?.backup.text).toBe(prior);
      const observed = await createLocalBackup(storage, 1000).catch(
        (error) => error,
      );
      expect(
        presentAppError(createTranslator('en'), observed, 'error.backupOpen'),
      ).toBe('This backup is too large to process safely.');
      backupBytes = Buffer.byteLength(tooLarge);
    } else {
      const backup = await measure('backup', () => createLocalBackup(storage));
      backupBytes = Buffer.byteLength(backup);
      const parsed = await measure('backupParse', () =>
        parseLocalBackup(backup),
      );
      expect(parsed.summary.workouts).toBe(size);
      expect(digest(JSON.parse(parsed.values[STATE_KEY]!).history)).toBe(
        savedDigest,
      );
      expect(
        readPersonalNotes(parsed.values[PERSONAL_NOTES_KEY]!).exercise[
          'exercise-note-0'
        ],
      ).toEqual(edit);
      const restored = new Map<string, string>();
      const target = {
        getItem: async (key: string) => restored.get(key) ?? null,
        setItem: async (key: string, value: string) => {
          restored.set(key, value);
        },
        removeItem: async (key: string) => {
          restored.delete(key);
        },
      };
      await measure('restore', () => restoreLocalBackup(target, parsed));
      const recovered = new WorkoutStore(new WorkoutRepository(target));
      await measure('restoreReopen', () => recovered.load());
      expect(digest(recovered.getSnapshot().data.history)).toBe(savedDigest);
      expect(restored.has(RESTORE_JOURNAL_KEY)).toBe(false);
      expect(digest(readPersonalNotes(restored.get(PERSONAL_NOTES_KEY)!))).toBe(
        digest(readPersonalNotes(notesBeforeBackup!)),
      );
      expect(
        await new PersonalNotesRepository(target).load(
          'exercise',
          'exercise-note-0',
        ),
      ).toEqual(edit);
      expect(
        await new PersonalNotesRepository(target).load(
          'program',
          'csv-workload',
        ),
      ).toEqual({ text: 'Original program note' });
    }
    expect(values.get(STATE_KEY)).toBe(storedBeforeBackup);
    expect(values.get(PERSONAL_NOTES_KEY)).toBe(notesBeforeBackup);
    if (process.env.CRESUM_PORTABILITY_LOAD_REPORT === '1')
      console.info(
        JSON.stringify({
          size,
          heavy,
          csvBytes: Buffer.byteLength(csv),
          backupBytes,
          peakRssKiB: process.resourceUsage().maxRSS,
          wallMs: measures,
        }),
      );
  },
  120_000,
);
