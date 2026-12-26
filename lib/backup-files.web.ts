import { AppError } from './app-error';
import { getDocumentAsync } from 'expo-document-picker';
import { MAX_BACKUP_BYTES } from './local-backup';
import { verifyBackupExport } from './archive-integrity';
export async function shareBackupFile(
  text: string,
  _dialogTitle?: string,
  format: 'json' | 'csv' = 'json',
): Promise<void> {
  const blob = new Blob([text], {
    type: format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json',
  });
  if (format === 'json' && blob.size > MAX_BACKUP_BYTES)
    throw new AppError(
      'backup_too_large',
      'Backup exceeds the 20 MiB file limit.',
    );
  verifyBackupExport(text, new Uint8Array(await blob.arrayBuffer()));
  const url = URL.createObjectURL(blob),
    link = document.createElement('a');
  link.href = url;
  link.download = `cresum-${format === 'csv' ? 'history' : 'backup'}-${Date.now()}.${format}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function pickBackupFile(
  onName?: (name: string) => void,
): Promise<string | null> {
  const result = await getDocumentAsync({
    type: ['application/json', 'text/plain'],
    multiple: false,
    base64: false,
  });
  if (result.canceled) return null;
  const file = result.assets[0].file;
  if (!file)
    throw new AppError('backup_read', 'The selected file could not be read.');
  if (file.size > MAX_BACKUP_BYTES)
    throw new AppError(
      'backup_too_large',
      'Choose a backup smaller than 20 MiB.',
    );
  onName?.(file.name);
  return file.text();
}
