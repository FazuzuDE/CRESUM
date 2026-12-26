import { Blob as NodeBlob } from 'node:buffer';
import { shareBackupFile } from '../backup-files.web';

const mockClick = jest.fn();
const mockCreateObjectURL = jest.fn((_blob: Blob) => 'blob:verified');
const mockRevokeObjectURL = jest.fn();
const descriptors = new Map<string, PropertyDescriptor | undefined>();
const urlDescriptors = new Map<string, PropertyDescriptor | undefined>();
function install(
  target: object,
  key: string,
  value: unknown,
  saved: Map<string, PropertyDescriptor | undefined>,
) {
  saved.set(key, Object.getOwnPropertyDescriptor(target, key));
  Object.defineProperty(target, key, {
    configurable: true,
    writable: true,
    value,
  });
}
function restore(
  target: object,
  saved: Map<string, PropertyDescriptor | undefined>,
) {
  for (const [key, descriptor] of saved) {
    if (descriptor) Object.defineProperty(target, key, descriptor);
    else Reflect.deleteProperty(target, key);
  }
  saved.clear();
}
beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  install(globalThis, 'Blob', NodeBlob, descriptors);
  install(
    globalThis,
    'document',
    { createElement: () => ({ click: mockClick }) },
    descriptors,
  );
  install(URL, 'createObjectURL', mockCreateObjectURL, urlDescriptors);
  install(URL, 'revokeObjectURL', mockRevokeObjectURL, urlDescriptors);
});
afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
  jest.restoreAllMocks();
  restore(URL, urlDescriptors);
  restore(globalThis, descriptors);
});
it('reopens the generated web Blob byte-for-byte before initiating a download, retaining the CSV BOM', async () => {
  const read = jest.spyOn(NodeBlob.prototype, 'arrayBuffer');
  const csv = '\uFEFFworkout_id,note\r\n"workout-1","Сила 💪"\r\n';
  await shareBackupFile(csv, 'Export', 'csv');
  expect(read).toHaveBeenCalledTimes(1);
  expect(read.mock.invocationCallOrder[0]).toBeLessThan(
    mockCreateObjectURL.mock.invocationCallOrder[0],
  );
  const blob = mockCreateObjectURL.mock.calls[0][0];
  expect(
    Buffer.from(await blob.arrayBuffer()).equals(Buffer.from(csv, 'utf8')),
  ).toBe(true);
  expect(mockClick).toHaveBeenCalledTimes(1);
});
it('refuses to create a download URL if the generated archive has different bytes', async () => {
  const wrong = new TextEncoder().encode('{"backup":null}');
  jest
    .spyOn(NodeBlob.prototype, 'arrayBuffer')
    .mockResolvedValueOnce(wrong.buffer);
  await expect(shareBackupFile('{"backup":true}')).rejects.toThrow('verified');
  expect(mockCreateObjectURL).not.toHaveBeenCalled();
  expect(mockClick).not.toHaveBeenCalled();
});
it('refuses to start a download when reading the generated Blob fails', async () => {
  jest
    .spyOn(NodeBlob.prototype, 'arrayBuffer')
    .mockRejectedValueOnce(Error('read interrupted'));
  await expect(shareBackupFile('{"backup":true}')).rejects.toThrow(
    'read interrupted',
  );
  expect(mockCreateObjectURL).not.toHaveBeenCalled();
  expect(mockClick).not.toHaveBeenCalled();
});
