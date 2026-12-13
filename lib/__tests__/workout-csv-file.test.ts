import { getDocumentAsync } from 'expo-document-picker';
import { Platform } from 'react-native';
import { pickWorkoutCsv } from '../workout-csv-file';
import { MAX_WORKOUT_CSV_BYTES } from '../workout-csv-preview';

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
    jest.mocked(getDocumentAsync).mockResolvedValue({
      canceled: false,
      assets: [
        {
          name: 'workouts.csv',
          uri: 'blob:csv-test',
          lastModified: 0,
          file: { size, text } as unknown as File,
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
