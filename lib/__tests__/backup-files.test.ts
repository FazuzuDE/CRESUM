import { pickBackupFile, shareBackupFile } from '../backup-files';
import * as Sharing from 'expo-sharing';
import * as Picker from 'expo-document-picker';
let mockFileBytes = new Uint8Array();
const mockWrite = jest.fn(async (text: string) => {
    mockFileBytes = Uint8Array.from(Buffer.from(text, 'utf8'));
  }),
  mockDelete = jest.fn(),
  mockText = jest.fn(async () => '{"backup":true}'),
  mockBytes = jest.fn(async () => mockFileBytes);
jest.mock('expo-file-system', () => ({
  Paths: { cache: 'cache' },
  File: class {
    uri = 'file:///cache/backup.json';
    size = 12;
    exists = true;
    create() {}
    write = mockWrite;
    delete = mockDelete;
    text = mockText;
    bytes = mockBytes;
  },
}));
jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => {}),
}));
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: jest.fn(async () => ({ canceled: true })),
}));
beforeEach(() => {
  jest.clearAllMocks();
  mockFileBytes = new Uint8Array();
});
it('writes JSON and opens the native share sheet, cleaning only the exported cache file', async () => {
  await shareBackupFile('{"backup":true}');
  expect(mockWrite).toHaveBeenCalledWith('{"backup":true}');
  expect(Sharing.shareAsync).toHaveBeenCalledWith(
    'file:///cache/backup.json',
    expect.objectContaining({ mimeType: 'application/json' }),
  );
  expect(mockDelete).toHaveBeenCalledTimes(1);
});
it('does not claim success when native sharing fails', async () => {
  jest
    .mocked(Sharing.shareAsync)
    .mockRejectedValueOnce(Error('sharing failed'));
  await expect(shareBackupFile('{}')).rejects.toThrow('sharing failed');
  expect(mockDelete).toHaveBeenCalled();
});
it('passes the app-provided localized title to the OS without changing backup bytes', async () => {
  await shareBackupFile('{"backup":true}', 'Сохранить резервную копию CRESUM');
  expect(Sharing.shareAsync).toHaveBeenCalledWith(
    'file:///cache/backup.json',
    expect.objectContaining({
      dialogTitle: 'Сохранить резервную копию CRESUM',
    }),
  );
  expect(mockWrite).toHaveBeenCalledWith('{"backup":true}');
});
it('shares workout history as CSV through the native file share sheet', async () => {
  const csv = '\uFEFFworkout_id,weight_kg\r\n"workout-1",30\r\n';
  await shareBackupFile(csv, 'Export workout history as CSV', 'csv');
  expect(mockWrite).toHaveBeenCalledWith(csv);
  expect(Sharing.shareAsync).toHaveBeenCalledWith(
    expect.any(String),
    expect.objectContaining({
      mimeType: 'text/csv',
      UTI: 'public.comma-separated-values-text',
      dialogTitle: 'Export workout history as CSV',
    }),
  );
  expect(mockDelete).toHaveBeenCalledTimes(1);
});
it('returns picker cancellation silently and rejects oversized files before reading', async () => {
  expect(await pickBackupFile()).toBeNull();
  jest.mocked(Picker.getDocumentAsync).mockResolvedValueOnce({
    canceled: false,
    assets: [
      {
        uri: 'file:///large.json',
        name: 'large.json',
        lastModified: 0,
        size: 30 * 1024 * 1024,
      },
    ],
  });
  await expect(pickBackupFile()).rejects.toThrow('20 MiB');
  expect(mockText).not.toHaveBeenCalled();
});
it('copies a selected native file to cache before reading its text', async () => {
  jest.mocked(Picker.getDocumentAsync).mockResolvedValueOnce({
    canceled: false,
    assets: [
      {
        uri: 'file:///valid.json',
        name: 'valid.json',
        lastModified: 0,
        size: 12,
      },
    ],
  });
  let name = '';
  expect(
    await pickBackupFile((selected) => {
      name = selected;
    }),
  ).toBe('{"backup":true}');
  expect(name).toBe('valid.json');
  expect(Picker.getDocumentAsync).toHaveBeenCalledWith(
    expect.objectContaining({ copyToCacheDirectory: true, multiple: false }),
  );
});

it.each([
  ['truncated JSON', '{"workouts": ['],
  ['changed but same-length JSON', '{"backup":null}'],
])(
  'does not open the native chooser for %s after a reported successful write',
  async (_label, actual) => {
    mockBytes.mockResolvedValueOnce(
      Uint8Array.from(Buffer.from(actual, 'utf8')),
    );
    await expect(shareBackupFile('{"backup":true}')).rejects.toThrow(
      'verified',
    );
    expect(Sharing.shareAsync).not.toHaveBeenCalled();
    expect(mockDelete).toHaveBeenCalledTimes(1);
  },
);
it('does not share when the generated cache file cannot be reopened', async () => {
  mockBytes.mockRejectedValueOnce(Error('read interrupted'));
  await expect(shareBackupFile('{"backup":true}')).rejects.toThrow(
    'read interrupted',
  );
  expect(Sharing.shareAsync).not.toHaveBeenCalled();
  expect(mockDelete).toHaveBeenCalledTimes(1);
});
it('verifies exact UTF-8 bytes before sharing CSV, including the BOM and non-ASCII characters', async () => {
  const csv = '\uFEFFworkout_id,note\r\n"workout-1","Сила 💪"\r\n';
  await shareBackupFile(csv, 'Export', 'csv');
  expect(mockBytes).toHaveBeenCalledTimes(1);
  expect(mockBytes.mock.invocationCallOrder[0]).toBeLessThan(
    jest.mocked(Sharing.shareAsync).mock.invocationCallOrder[0],
  );
  jest.clearAllMocks();
  mockBytes.mockResolvedValueOnce(
    Uint8Array.from(Buffer.from(csv.slice(1), 'utf8')),
  );
  await expect(shareBackupFile(csv, 'Export', 'csv')).rejects.toThrow(
    'verified',
  );
  expect(Sharing.shareAsync).not.toHaveBeenCalled();
  expect(mockDelete).toHaveBeenCalledTimes(1);
});
