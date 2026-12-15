import { getDocumentAsync } from 'expo-document-picker';
import { Platform } from 'react-native';
import {
  CSV_HEADER_READ_BYTES,
  MAX_CRESUM_CSV_BYTES,
  MAX_WORKOUT_CSV_BYTES,
  WorkoutCsvError,
  cresumCsvColumnCount,
} from './workout-csv-preview';

async function readCsvText(
  size: number,
  readHeader: () => Promise<string>,
  readText: () => Promise<string>,
) {
  if (
    size > MAX_CRESUM_CSV_BYTES ||
    (size > MAX_WORKOUT_CSV_BYTES && !cresumCsvColumnCount(await readHeader()))
  )
    throw new WorkoutCsvError('tooLarge');
  return readText();
}

export async function pickWorkoutCsv(): Promise<{
  name: string;
  text: string;
} | null> {
  const result = await getDocumentAsync({
    type: [
      'text/csv',
      'text/plain',
      'application/vnd.ms-excel',
      'application/octet-stream',
    ],
    copyToCacheDirectory: true,
    multiple: false,
    base64: false,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset) throw new WorkoutCsvError('read');
  if (Platform.OS === 'web') {
    try {
      const file = asset.file;
      if (!file) throw new WorkoutCsvError('read');
      const text = await readCsvText(
        file.size,
        () => file.slice(0, CSV_HEADER_READ_BYTES).text(),
        () => file.text(),
      );
      return { name: asset.name, text };
    } finally {
      if (asset.uri.startsWith('blob:')) URL.revokeObjectURL(asset.uri);
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- Load the native adapter only on native file actions.
  const { File, Paths } =
    require('expo-file-system') as typeof import('expo-file-system');
  const file = new File(asset.uri);
  const pickerCache = Paths.cache.uri.replace(/\/$/, '') + '/DocumentPicker/';
  try {
    if (!file.exists) throw new WorkoutCsvError('read');
    const text = await readCsvText(
      Math.max(asset.size ?? 0, file.size),
      async () => {
        const handle = file.open();
        try {
          const bytes = await handle.readBytes(CSV_HEADER_READ_BYTES);
          // The schema is ASCII. Only the optional UTF-8 BOM needs decoding.
          const header =
            bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf
              ? bytes.subarray(3)
              : bytes;
          return String.fromCharCode(...header);
        } finally {
          handle.close();
        }
      },
      () => file.text(),
    );
    return { name: asset.name, text };
  } finally {
    if (file.uri.startsWith(pickerCache)) {
      try {
        file.delete();
      } catch {
        // Expo can clear its temporary cache later.
      }
    }
  }
}
