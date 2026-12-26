import { strToU8, unzipSync } from 'fflate';

// A valid format or matching file size alone does not establish integrity.
export function verifyArchiveBytes(
  expected: Uint8Array,
  actual: Uint8Array,
): void {
  if (
    actual.byteLength !== expected.byteLength ||
    !expected.every((byte, index) => byte === actual[index])
  )
    throw Error(
      'The generated export could not be verified. No share was opened.',
    );
}

// Preserve byte-order marks, Unicode and CSV line endings exactly.
export function verifyBackupExport(text: string, actual: Uint8Array): void {
  verifyArchiveBytes(strToU8(text), actual);
}

export function verifyFeedbackArchive(
  expected: Uint8Array,
  actual: Uint8Array,
  intended: Record<string, Uint8Array>,
): void {
  // Only unzip the bytes generated locally from the bounded attachment set.
  verifyArchiveBytes(expected, actual);
  const reopened = unzipSync(actual);
  const entries = Object.entries(intended);
  if (
    Object.keys(reopened).length !== entries.length ||
    entries.some(([name]) => !Object.hasOwn(reopened, name))
  )
    throw Error(
      'The generated export inventory could not be verified. No share was opened.',
    );
  for (const [name, data] of entries) verifyArchiveBytes(data, reopened[name]);
}
