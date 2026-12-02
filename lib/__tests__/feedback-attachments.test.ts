import { unzipSync, strFromU8 } from 'fflate';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import {
  shareFeedbackWithAttachments,
  validateFeedbackAttachments,
} from '../feedback-attachments';

const mockWriteArchive = jest.fn();

jest.mock('expo-crypto', () => ({ randomUUID: () => 'export-id' }));
jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));
jest.mock('expo-file-system', () => ({
  Directory: class {
    readonly uri: string;
    constructor(parent: { uri: string }, name: string) {
      this.uri = parent.uri + '/' + name;
    }
    create() {}
    delete() {}
    list() {
      return [];
    }
  },
  File: class {
    readonly uri: string;
    constructor(parent: string | { uri: string }, name?: string) {
      this.uri = typeof parent === 'string' ? parent : parent.uri + '/' + name;
    }
    get size() {
      return this.uri.endsWith('/large.mp4') ? 20_000_001 : 3;
    }
    async bytes() {
      return Uint8Array.of(1, 2, 3);
    }
    write(data: Uint8Array) {
      mockWriteArchive(data);
    }
  },
  Paths: { cache: { uri: 'file:///cache' } },
}));

it('shares a ZIP containing the message and distinct, safe entries for the selected media', async () => {
  const message = 'Проблема на экране тренировки';
  await shareFeedbackWithAttachments(message, [
    { uri: 'file:///first.jpg', fileName: '../first.jpg', type: 'image' },
    { uri: 'file:///second.mp4', fileName: null, type: 'video' },
  ]);

  const entries = unzipSync(mockWriteArchive.mock.calls[0][0]);
  expect(Object.keys(entries)).toEqual([
    'message.txt',
    '1-.._first.jpg',
    '2-second.mp4',
  ]);
  expect(strFromU8(entries['message.txt'])).toBe(message);
  expect(entries['2-second.mp4']).toEqual(Uint8Array.of(1, 2, 3));
  expect(shareAsync).toHaveBeenLastCalledWith(
    expect.stringMatching(
      /^file:\/\/\/cache\/feedback-exports\/.*\/CRESUM-feedback\.zip$/,
    ),
    { mimeType: 'application/zip', UTI: 'public.zip-archive' },
  );
});

it('rejects attachments above the total size limit before preparing an export', () => {
  expect(() =>
    validateFeedbackAttachments([
      { uri: 'file:///large.mp4', fileName: null, type: 'video' },
    ]),
  ).toThrow('Invalid feedback attachments');
});

it('returns a rejected handoff without trying to share if sharing is unavailable', async () => {
  jest.mocked(isAvailableAsync).mockResolvedValueOnce(false);
  await expect(
    shareFeedbackWithAttachments('Draft', [
      { uri: 'file:///first.jpg', fileName: null, type: 'image' },
    ]),
  ).rejects.toThrow('Sharing unavailable');
});
