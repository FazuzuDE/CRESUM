import { unzipSync, strFromU8, strToU8, zipSync } from 'fflate';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import { verifyFeedbackArchive } from '../archive-integrity';
import {
  shareFeedbackWithAttachments,
  validateFeedbackAttachments,
} from '../feedback-attachments';

let mockArchive: Uint8Array = new Uint8Array();
const mockWriteArchive = jest.fn((data: Uint8Array) => {
  mockArchive = data;
});
const mockReadArchive = jest.fn(async () => mockArchive);
const mockDeleteDirectory = jest.fn();
beforeEach(() => {
  jest.clearAllMocks();
  mockArchive = new Uint8Array();
});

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
    delete = mockDeleteDirectory;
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
      if (this.uri.endsWith('/CRESUM-feedback.zip'))
        return mockArchive.byteLength;
      return this.uri.endsWith('/large.mp4') ? 20_000_001 : 3;
    }
    async bytes() {
      return this.uri.endsWith('/CRESUM-feedback.zip')
        ? mockReadArchive()
        : Uint8Array.of(1, 2, 3);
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

const duplicateAttachments = [
  { uri: 'file:///one.jpg', fileName: 'same.jpg', type: 'image' as const },
  { uri: 'file:///two.jpg', fileName: 'same.jpg', type: 'image' as const },
];
it('reopens the ZIP and preserves both numbered entries even when attachment names match', async () => {
  await shareFeedbackWithAttachments('Draft', duplicateAttachments);
  expect(mockReadArchive).toHaveBeenCalledTimes(1);
  expect(mockReadArchive.mock.invocationCallOrder[0]).toBeLessThan(
    jest.mocked(shareAsync).mock.invocationCallOrder[0],
  );
  expect(Object.keys(unzipSync(mockArchive))).toEqual([
    'message.txt',
    '1-same.jpg',
    '2-same.jpg',
  ]);
  expect(mockDeleteDirectory).not.toHaveBeenCalled();
});
it('does not open a chooser for an incomplete generated archive', async () => {
  mockReadArchive.mockResolvedValueOnce(
    zipSync({ 'message.txt': strToU8('Draft') }, { level: 0 }),
  );
  await expect(
    shareFeedbackWithAttachments('Draft', duplicateAttachments),
  ).rejects.toThrow('verified');
  expect(shareAsync).not.toHaveBeenCalled();
  expect(mockDeleteDirectory).toHaveBeenCalledTimes(1);
});
it('does not open a chooser for a truncated generated archive', async () => {
  mockReadArchive.mockImplementationOnce(async () => mockArchive.slice(0, -4));
  await expect(
    shareFeedbackWithAttachments('Draft', duplicateAttachments),
  ).rejects.toThrow('verified');
  expect(shareAsync).not.toHaveBeenCalled();
  expect(mockDeleteDirectory).toHaveBeenCalledTimes(1);
});
it('does not open a chooser for same-length corrupted archive bytes', async () => {
  mockReadArchive.mockImplementationOnce(async () => {
    const corrupted = mockArchive.slice();
    corrupted[0] ^= 0xff;
    return corrupted;
  });
  await expect(
    shareFeedbackWithAttachments('Draft', duplicateAttachments),
  ).rejects.toThrow('verified');
  expect(shareAsync).not.toHaveBeenCalled();
  expect(mockDeleteDirectory).toHaveBeenCalledTimes(1);
});
it('does not open a chooser if the archive cannot be reopened', async () => {
  mockReadArchive.mockRejectedValueOnce(Error('read interrupted'));
  await expect(
    shareFeedbackWithAttachments('Draft', duplicateAttachments),
  ).rejects.toThrow('read interrupted');
  expect(shareAsync).not.toHaveBeenCalled();
  expect(mockDeleteDirectory).toHaveBeenCalledTimes(1);
});

it('checks the intended inventory and contents even when the generated and reopened ZIP bytes agree', () => {
  const content = { 'message.txt': strToU8('Draft') };
  const archive = zipSync(content, { level: 0 });
  expect(() =>
    verifyFeedbackArchive(archive, archive, {
      ...content,
      '1-photo.jpg': Uint8Array.of(1, 2, 3),
    }),
  ).toThrow('inventory');
  expect(() =>
    verifyFeedbackArchive(archive, archive, {
      'message.txt': strToU8('Other'),
    }),
  ).toThrow('verified');
});
it('verifies a near-limit synthetic attachment archive without changing its bytes', () => {
  const data = new Uint8Array(19_000_000);
  data.set([1, 2, 3]);
  data.set([4, 5, 6], data.length - 3);
  const intended = { 'message.txt': strToU8('Draft'), '1-video.mp4': data };
  const archive = zipSync(intended, { level: 0 });
  expect(() =>
    verifyFeedbackArchive(archive, archive.slice(), intended),
  ).not.toThrow();
});
