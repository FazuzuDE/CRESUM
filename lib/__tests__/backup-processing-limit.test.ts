import { AppError } from '../app-error';
import { parseLocalBackup, MAX_BACKUP_CHARACTERS } from '../local-backup';
import { presentAppError } from '../i18n/errors';
import { createTranslator } from '../i18n/engine';
import { catalogs } from '../i18n/messages';
import type { AppLocale } from '../i18n/registry';

test('safe processing ceiling has a distinct code from malformed input', async () => {
  await expect(
    parseLocalBackup(' '.repeat(MAX_BACKUP_CHARACTERS + 1)),
  ).rejects.toMatchObject({ code: 'backup_processing_limit' });
  await expect(
    parseLocalBackup(' '.repeat(MAX_BACKUP_CHARACTERS)),
  ).rejects.toMatchObject({ code: 'backup_invalid' });
  await expect(parseLocalBackup('{')).rejects.toMatchObject({
    code: 'backup_invalid',
  });
});

test('each registered translation distinguishes processing and file-size limits', () => {
  const processing = new AppError(
    'backup_processing_limit',
    'INTERNAL DIAGNOSTIC',
  );
  const bytes = new AppError('backup_too_large', 'INTERNAL DIAGNOSTIC');
  const invalid = new AppError('backup_invalid', 'INTERNAL DIAGNOSTIC');
  for (const locale of Object.keys(catalogs) as AppLocale[]) {
    const t = createTranslator(locale);
    const message = presentAppError(t, processing, 'error.backupOpen');
    expect(message).toBe(catalogs[locale]['error.backupProcessingLimit']);
    expect(message).not.toBe(presentAppError(t, bytes, 'error.backupOpen'));
    expect(message).not.toBe(presentAppError(t, invalid, 'error.backupOpen'));
    expect(message).not.toContain('INTERNAL DIAGNOSTIC');
    expect(message).not.toMatch(/20\s*(MiB|МиБ)/i);
  }
});
