import { randomUUID } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import type { ImagePickerAsset } from 'expo-image-picker';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import { strToU8, zipSync } from 'fflate';
import { verifyFeedbackArchive } from './archive-integrity';

export const feedbackAttachmentCountLimit = 5;
const byteLimit = 20_000_000;
const exportLifetime = 24 * 60 * 60 * 1000;

type FeedbackAttachment = Pick<ImagePickerAsset, 'uri' | 'fileName' | 'type'>;

export function feedbackAttachmentName(asset: FeedbackAttachment) {
  const name =
    asset.fileName || asset.uri.split(/[/?#]/).filter(Boolean).at(-1);
  return name || (asset.type === 'video' ? 'video' : 'photo');
}

function attachmentFiles(attachments: readonly FeedbackAttachment[]) {
  const files = attachments.map(({ uri }) => new File(uri));
  const sizes = files.map((file) => file.size);
  if (
    files.length > feedbackAttachmentCountLimit ||
    sizes.some((size) => !size) ||
    sizes.reduce((total, size) => total + size, 0) > byteLimit
  ) {
    throw new Error('Invalid feedback attachments');
  }
  return files;
}

export function validateFeedbackAttachments(
  attachments: readonly FeedbackAttachment[],
) {
  attachmentFiles(attachments);
}

export async function shareFeedbackWithAttachments(
  message: string,
  attachments: readonly FeedbackAttachment[],
) {
  if (!(await isAvailableAsync())) throw new Error('Sharing unavailable');

  const files = attachmentFiles(attachments);
  const items: Record<string, Uint8Array> = { 'message.txt': strToU8(message) };
  let total = 0;
  for (const [index, file] of files.entries()) {
    const data = await file.bytes();
    total += data.length;
    if (!data.length || total > byteLimit)
      throw new Error('Invalid feedback media');
    const name = feedbackAttachmentName(attachments[index]).replace(
      /[^\p{L}\p{M}\p{N}._ -]/gu,
      '_',
    );
    // The numbered prefix keeps duplicate names distinct and prevents path traversal.
    items[`${index + 1}-${name.slice(-120)}`] = data;
  }

  const cache = new Directory(Paths.cache, 'feedback-exports');
  cache.create({ idempotent: true });
  const now = Date.now();
  // Receiving apps can read the ZIP after the chooser returns. Leave it in cache.
  try {
    for (const entry of cache.list()) {
      if (!(entry instanceof Directory)) continue;
      const timestamp = Number(entry.name.split('-')[0]);
      if (timestamp > 0 && now - timestamp >= exportLifetime) entry.delete();
    }
  } catch {
    // Cleanup must not prevent a new share.
  }

  const exportDirectory = new Directory(cache, `${now}-${randomUUID()}`);
  exportDirectory.create();
  try {
    const archive = new File(exportDirectory, 'CRESUM-feedback.zip');
    const encoded = zipSync(items, { level: 0 });
    await archive.write(encoded);
    if (archive.size !== encoded.byteLength)
      throw Error(
        'The generated export could not be verified. No share was opened.',
      );
    verifyFeedbackArchive(encoded, await archive.bytes(), items);
    await shareAsync(archive.uri, {
      mimeType: 'application/zip',
      UTI: 'public.zip-archive',
    });
  } catch (error) {
    try {
      exportDirectory.delete();
    } catch {
      // The next export can remove this cache entry.
    }
    throw error;
  }
}
