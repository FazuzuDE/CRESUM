export function createWorkoutSnapshotId(): string {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- Restoring existing data must not require native crypto.
  const crypto = require('expo-crypto') as typeof import('expo-crypto');
  return crypto.randomUUID();
}

export function csvSourceWorkoutId(id: string): string | undefined {
  return /^csv1-[a-f0-9]{64}(?:-\d+)?$/.test(id) ? id.slice(0, 69) : undefined;
}
