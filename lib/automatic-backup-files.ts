/* eslint-disable @typescript-eslint/no-require-imports -- Native file APIs load only when archive operations are used. */
import { MAX_BACKUP_BYTES } from './local-backup';
import { strToU8 } from 'fflate';
import type { File, FileMode } from 'expo-file-system';
import type { ArchiveFiles } from './automatic-backup';
// Keep additional verification memory bounded even for the larger internal
// archive envelope. UTF-16 chunk boundaries must not split a surrogate pair.
const VERIFY_CHARS = 64 * 1024;
async function verifyTextBytes(file: File, text: string, mode: FileMode) {
  const invalid = () =>
    Error('The automatic backup file could not be verified.');
  const handle = file.open(mode);
  try {
    let start = 0;
    while (start < text.length) {
      let end = Math.min(start + VERIFY_CHARS, text.length);
      const last = text.charCodeAt(end - 1);
      const next = text.charCodeAt(end);
      if (last >= 0xd800 && last <= 0xdbff && next >= 0xdc00 && next <= 0xdfff)
        end--;
      const expected = strToU8(text.slice(start, end));
      let offset = 0;
      while (offset < expected.byteLength) {
        const actual = await handle.readBytes(expected.byteLength - offset);
        if (
          !actual.byteLength ||
          actual.byteLength > expected.byteLength - offset ||
          !actual.every((byte, index) => byte === expected[offset + index])
        )
          throw invalid();
        offset += actual.byteLength;
      }
      start = end;
    }
    if ((await handle.readBytes(1)).byteLength) throw invalid();
  } finally {
    handle.close();
  }
}

export const supportsAutomaticBackups = true;
export const automaticBackupFiles: ArchiveFiles = {
  async read(slot) {
    const { File, Paths, FileMode } =
      require('expo-file-system') as typeof import('expo-file-system');
    const file = new File(Paths.document, `cresum-backup-${slot}.json`);
    if (!file.exists) return null;
    if (file.size > MAX_BACKUP_BYTES * 2)
      throw Error('Local backup is too large to read safely.');
    const text = await file.text();
    // Text decoding may mask malformed bytes as the replacement character.
    // Do not qualify an unreadable prior slot as a verified copy.
    await verifyTextBytes(file, text, FileMode.ReadOnly);
    return text;
  },
  async write(slot, text) {
    const { File, Paths, FileMode } =
      require('expo-file-system') as typeof import('expo-file-system');
    const file = new File(Paths.document, `cresum-backup-${slot}.json`);
    try {
      if (file.exists) file.delete();
      file.create();
      await file.write(text);
      if (file.size > MAX_BACKUP_BYTES * 2)
        throw Error('Local backup exceeds the size limit.');
      await verifyTextBytes(file, text, FileMode.ReadOnly);
    } catch (error) {
      if (file.exists) file.delete();
      throw error;
    }
  },
};
