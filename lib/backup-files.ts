import { AppError } from './app-error';
/* eslint-disable @typescript-eslint/no-require-imports -- Native APIs are loaded only on file actions; web uses a separate adapter. */
import { MAX_BACKUP_BYTES } from './local-backup';
import { verifyBackupExport } from './archive-integrity';

export async function shareBackupFile(
  text: string,
  dialogTitle = 'Save CRESUM backup',
  format: 'json' | 'csv' = 'json',
): Promise<void> {
  const Sharing = require('expo-sharing') as typeof import('expo-sharing');
  if (!(await Sharing.isAvailableAsync()))
    throw new AppError(
      'backup_share',
      'File sharing is unavailable on this device.',
    );
  const { File, Paths } =
    require('expo-file-system') as typeof import('expo-file-system');
  const file = new File(
    Paths.cache,
    `cresum-${format === 'csv' ? 'history' : 'backup'}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${format}`,
  );
  try {
    file.create();
    await file.write(text);
    if (format === 'json' && file.size > MAX_BACKUP_BYTES)
      throw new AppError(
        'backup_too_large',
        'Backup exceeds the 20 MiB file limit.',
      );
    verifyBackupExport(text, await file.bytes());
    await Sharing.shareAsync(file.uri, {
      mimeType: format === 'csv' ? 'text/csv' : 'application/json',
      UTI:
        format === 'csv' ? 'public.comma-separated-values-text' : 'public.json',
      dialogTitle,
    });
  } finally {
    if (file.exists) file.delete();
  }
}
export async function pickBackupFile(
  onName?: (name: string) => void,
): Promise<string | null> {
  const { getDocumentAsync } =
    require('expo-document-picker') as typeof import('expo-document-picker');
  const result = await getDocumentAsync({
    type: ['application/json', 'text/plain'],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (asset.size !== undefined && asset.size > MAX_BACKUP_BYTES)
    throw new AppError(
      'backup_too_large',
      'Choose a backup smaller than 20 MiB.',
    );
  const { File } =
    require('expo-file-system') as typeof import('expo-file-system');
  const file = new File(asset.uri);
  if (file.size > MAX_BACKUP_BYTES)
    throw new AppError(
      'backup_too_large',
      'Choose a backup smaller than 20 MiB.',
    );
  onName?.(asset.name);
  return file.text();
}
