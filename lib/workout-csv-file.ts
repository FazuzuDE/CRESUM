import { getDocumentAsync } from 'expo-document-picker';
import { Platform } from 'react-native';
import { MAX_WORKOUT_CSV_BYTES, WorkoutCsvError } from './workout-csv-preview';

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
      if (!asset.file) throw new WorkoutCsvError('read');
      if (asset.file.size > MAX_WORKOUT_CSV_BYTES)
        throw new WorkoutCsvError('tooLarge');
      return { name: asset.name, text: await asset.file.text() };
    } finally {
      if (asset.uri.startsWith('blob:')) URL.revokeObjectURL(asset.uri);
    }
  }
  const { File, Paths } = await import('expo-file-system');
  const file = new File(asset.uri);
  const pickerCache = Paths.cache.uri.replace(/\/$/, '') + '/DocumentPicker/';
  try {
    if (!file.exists) throw new WorkoutCsvError('read');
    if (
      (asset.size ?? 0) > MAX_WORKOUT_CSV_BYTES ||
      file.size > MAX_WORKOUT_CSV_BYTES
    )
      throw new WorkoutCsvError('tooLarge');
    return { name: asset.name, text: await file.text() };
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
