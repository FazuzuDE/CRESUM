import { getDocumentAsync } from 'expo-document-picker';
import { Platform } from 'react-native';
import { pickWorkoutCsv } from '../workout-csv-file';
import { cresumCsvColumns, cresumCsvRestColumn } from '../cresum-csv-format';
import {
  MAX_CRESUM_CSV_BYTES,
  MAX_WORKOUT_CSV_BYTES,
} from '../workout-csv-preview';

jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));

afterEach(() => {
  jest.restoreAllMocks();
  jest.mocked(getDocumentAsync).mockReset();
});

it('returns no preview when the user cancels the file picker', async () => {
  jest
    .mocked(getDocumentAsync)
    .mockResolvedValue({ canceled: true, assets: null });
  await expect(pickWorkoutCsv()).resolves.toBeNull();
});

test.each([10, MAX_WORKOUT_CSV_BYTES + 1])(
  'checks browser file size before reading and releases its picker URI (%s bytes)',
  async (size) => {
    jest.replaceProperty(Platform, 'OS', 'web');
    const revoke = jest
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => {});
    const text = jest.fn(async () => 'contents');
    const slice = jest.fn(() => ({ text: async () => 'title,exercise' }));
    jest.mocked(getDocumentAsync).mockResolvedValue({
      canceled: false,
      assets: [
        {
          name: 'workouts.csv',
          uri: 'blob:csv-test',
          lastModified: 0,
          file: { size, text, slice } as unknown as File,
        },
      ],
    });
    if (size > MAX_WORKOUT_CSV_BYTES) {
      await expect(pickWorkoutCsv()).rejects.toMatchObject({
        code: 'tooLarge',
      });
      expect(text).not.toHaveBeenCalled();
    } else {
      await expect(pickWorkoutCsv()).resolves.toEqual({
        name: 'workouts.csv',
        text: 'contents',
      });
      expect(text).toHaveBeenCalledTimes(1);
    }
    expect(revoke).toHaveBeenCalledWith('blob:csv-test');
  },
);

test.each([MAX_WORKOUT_CSV_BYTES + 1, MAX_CRESUM_CSV_BYTES + 1])(
  'checks the CRESUM header before reading a large browser file (%s bytes)',
  async (size) => {
    jest.replaceProperty(Platform, 'OS', 'web');
    jest.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const contents =
      '\uFEFF' + [...cresumCsvColumns, cresumCsvRestColumn].join(',') + '\r\n';
    const text = jest.fn(async () => contents);
    const slice = jest.fn(() => ({ text: async () => contents }));
    jest.mocked(getDocumentAsync).mockResolvedValue({
      canceled: false,
      assets: [
        {
          name: 'workouts.csv',
          uri: 'blob:csv-test',
          lastModified: 0,
          file: { size, text, slice } as unknown as File,
        },
      ],
    });
    if (size > MAX_CRESUM_CSV_BYTES) {
      await expect(pickWorkoutCsv()).rejects.toMatchObject({
        code: 'tooLarge',
      });
      expect(slice).not.toHaveBeenCalled();
      expect(text).not.toHaveBeenCalled();
    } else {
      await expect(pickWorkoutCsv()).resolves.toEqual({
        name: 'workouts.csv',
        text: contents,
      });
      expect(slice).toHaveBeenCalledWith(0, 1024);
      expect(text).toHaveBeenCalledTimes(1);
    }
  },
);

it('checks the UTF-8 header of a large native CRESUM file and closes its handle', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  const bytes = Uint8Array.from([
    0xef,
    0xbb,
    0xbf,
    ...Array.from(cresumCsvColumns.join(',') + '\r\n', (char) =>
      char.charCodeAt(0),
    ),
  ]);
  const close = jest.fn();
  const readBytes = jest.fn(async () => bytes);
  const text = jest.fn(async () => 'contents');
  const remove = jest.fn();
  jest.doMock('expo-file-system', () => ({
    File: jest.fn(() => ({
      uri: 'file:///cache/DocumentPicker/workouts.csv',
      exists: true,
      size: MAX_WORKOUT_CSV_BYTES + 1,
      open: () => ({ readBytes, close }),
      text,
      delete: remove,
    })),
    Paths: { cache: { uri: 'file:///cache/' } },
  }));
  try {
    jest.mocked(getDocumentAsync).mockResolvedValue({
      canceled: false,
      assets: [
        {
          name: 'workouts.csv',
          uri: 'file:///cache/DocumentPicker/workouts.csv',
          lastModified: 0,
        },
      ],
    });
    await expect(pickWorkoutCsv()).resolves.toEqual({
      name: 'workouts.csv',
      text: 'contents',
    });
    expect(readBytes).toHaveBeenCalledWith(1024);
    expect(close).toHaveBeenCalledTimes(1);
    expect(text).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledTimes(1);
  } finally {
    jest.dontMock('expo-file-system');
  }
});
