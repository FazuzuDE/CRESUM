import { AutomaticBackupRepository } from '../automatic-backup';
import { createLocalBackup } from '../local-backup';
import { emptyWorkoutState, STATE_KEY } from '../workout-repository';

const { automaticBackupFiles } = jest.requireActual<
  typeof import('../automatic-backup-files')
>('../automatic-backup-files');

const mockFiles = new Map<string, Uint8Array>();
const mockClose = jest.fn();
let mockCorruptWrite = false;
let mockReadFailure = false;
let mockWriteFault: 'truncate' | 'extra' | undefined;
let mockReadLimit = 1024 * 1024;
const mockReadRequests: number[] = [];
function mockInvalidEncoding(bytes: Uint8Array): Uint8Array {
  const b = Buffer.from(bytes);
  const position = b.indexOf(Buffer.from('\uFFFD', 'utf8'));
  if (position === -1) throw Error('missing fixture replacement character');
  return Uint8Array.from(
    Buffer.concat([
      b.subarray(0, position),
      Buffer.from([0xff]),
      b.subarray(position + 3),
    ]),
  );
}
jest.mock('expo-file-system', () => ({
  Paths: { document: 'document' },
  FileMode: { ReadOnly: 'r' },
  File: class {
    private name: string;
    constructor(_path: string, mockName: string) {
      this.name = mockName;
    }
    get exists() {
      return mockFiles.has(this.name);
    }
    get size() {
      return mockFiles.get(this.name)?.length ?? 0;
    }
    create() {
      mockFiles.set(this.name, new Uint8Array());
    }
    delete() {
      mockFiles.delete(this.name);
    }
    async write(text: string) {
      const bytes = Uint8Array.from(Buffer.from(text, 'utf8'));
      const output = mockCorruptWrite
        ? mockInvalidEncoding(bytes)
        : mockWriteFault === 'truncate'
          ? bytes.slice(0, -1)
          : mockWriteFault === 'extra'
            ? Uint8Array.from([...bytes, 0x20])
            : bytes;
      mockFiles.set(this.name, output);
      mockWriteFault = undefined;
      mockCorruptWrite = false;
    }
    async text() {
      return Buffer.from(mockFiles.get(this.name)!).toString('utf8');
    }
    open(mode: string) {
      if (mode !== 'r') throw Error('expected read-only handle');
      let offset = 0;
      const name = this.name;
      return {
        readBytes: async (count: number) => {
          mockReadRequests.push(count);
          if (mockReadFailure) throw Error('read interrupted');
          const data = mockFiles.get(name)!;
          const part = data.slice(
            offset,
            offset + Math.min(count, mockReadLimit),
          );
          offset += part.length;
          return part;
        },
        close: mockClose,
      };
    }
  },
}));
beforeEach(() => {
  mockFiles.clear();
  mockClose.mockClear();
  mockReadRequests.length = 0;
  mockCorruptWrite = mockReadFailure = false;
  mockWriteFault = undefined;
  mockReadLimit = 1024 * 1024;
});

async function backup(now: number, name: string) {
  const state = emptyWorkoutState();
  state.templates = state.templates.map((t, i) =>
    i === 0 ? { ...t, name } : t,
  );
  return createLocalBackup(
    {
      getItem: async (key) =>
        key === STATE_KEY ? JSON.stringify(state) : null,
      setItem: async () => {},
      removeItem: async () => {},
    },
    now,
  );
}

it('does not accept an invalid native byte sequence that decodes to the exact intended backup text', async () => {
  const repository = new AutomaticBackupRepository(automaticBackupFiles);
  const previous = await backup(1000, 'Previous');
  await repository.save(previous);
  const healthy = mockFiles.get('cresum-backup-a.json')!;
  const incoming = await backup(2000, 'Candidate \uFFFD');
  const text = JSON.stringify({ version: 1, sequence: 2, text: incoming });
  expect(
    Buffer.from(mockInvalidEncoding(Buffer.from(text))).toString('utf8'),
  ).toBe(text);
  mockCorruptWrite = true;
  await expect(repository.save(incoming)).rejects.toThrow('verified');
  expect(mockFiles.get('cresum-backup-a.json')).toEqual(healthy);
  expect(mockFiles.has('cresum-backup-b.json')).toBe(false);
  expect((await repository.load())?.backup.text).toBe(previous);
});

it('does not trust a corrupted existing native archive merely because text decoding masks the changed bytes', async () => {
  const repository = new AutomaticBackupRepository(automaticBackupFiles);
  const previous = await backup(1000, 'Previous');
  const latest = await backup(2000, 'Latest \uFFFD');
  await repository.save(previous);
  await repository.save(latest);
  const corrupt = mockInvalidEncoding(mockFiles.get('cresum-backup-b.json')!);
  mockFiles.set('cresum-backup-b.json', corrupt);
  expect((await repository.load())?.backup.text).toBe(previous);
  await expect(repository.save(latest)).rejects.toThrow('verified');
  expect(mockFiles.get('cresum-backup-b.json')).toEqual(corrupt);
});

it('verifies partial reads and bounded chunks through a split Unicode pair', async () => {
  const text = 'a'.repeat(65_535) + '💪Сила العربية 中文' + 'x'.repeat(140_000);
  mockReadLimit = 4096;
  await automaticBackupFiles.write('a', text);
  expect(await automaticBackupFiles.read('a')).toBe(text);
  expect(mockClose).toHaveBeenCalledTimes(2);
  expect(Math.max(...mockReadRequests)).toBeLessThanOrEqual(64 * 1024 * 3);
  expect(mockReadRequests.length).toBeGreaterThan(20);
});

it('closes a failed read handle, removes only the candidate and preserves the verified alternate', async () => {
  await automaticBackupFiles.write('a', 'Healthy \uFFFD');
  const previous = mockFiles.get('cresum-backup-a.json')!;
  mockReadFailure = true;
  await expect(automaticBackupFiles.write('b', 'Candidate')).rejects.toThrow(
    'read interrupted',
  );
  expect(mockClose).toHaveBeenCalledTimes(2);
  expect(mockFiles.has('cresum-backup-b.json')).toBe(false);
  expect(mockFiles.get('cresum-backup-a.json')).toEqual(previous);
  mockReadFailure = false;
  expect(await automaticBackupFiles.read('a')).toBe('Healthy \uFFFD');
});

it('rejects a malformed pre-existing byte sequence rather than trusting its decoded text', async () => {
  await automaticBackupFiles.write('a', 'Valid');
  mockFiles.set('cresum-backup-a.json', Buffer.from([0xef, 0xbb, 0xbf, 0xff]));
  await expect(automaticBackupFiles.read('a')).rejects.toThrow('verified');
  expect(mockFiles.has('cresum-backup-a.json')).toBe(true);
});

it.each(['truncate', 'extra'] as const)(
  'rejects a %s byte sequence during native candidate verification',
  async (fault) => {
    mockWriteFault = fault;
    await expect(automaticBackupFiles.write('b', 'Candidate')).rejects.toThrow(
      'verified',
    );
    expect(mockClose).toHaveBeenCalledTimes(1);
    expect(mockFiles.has('cresum-backup-b.json')).toBe(false);
  },
);
