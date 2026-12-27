import { positiveInteger, SyncMetadataError } from './model';
import { writeVerified, type SyncStorage } from './storage';

// Separate per-account display metadata. Neither these keys nor their
// contents participate in claims, request recovery, cursors or workout writes.
export const historyCompletionKeys = (userId: string) => {
  const key = 'cresum_history_completion_v1:' + encodeURIComponent(userId);
  return { receipt: key, journal: key + ':journal' };
};

const timestamp = (value: unknown): value is number =>
  positiveInteger(value) && value <= 8640000000000000;

type Journal = { previous: number | null };

// A verified journal is a fence: even if the receipt write reached storage
// but its readback failed (or the process stopped), the candidate is hidden.
function parseJournal(raw: string | null): Journal | null {
  if (raw === null || raw === 'idle') return null;
  if (raw.length > 128) throw new SyncMetadataError();
  const value: unknown = JSON.parse(raw);
  if (
    !value ||
    typeof value !== 'object' ||
    !('previous' in value) ||
    !(value.previous === null || timestamp(value.previous))
  )
    throw new SyncMetadataError();
  return { previous: value.previous };
}

function parseReceipt(raw: string | null): number | undefined {
  if (raw === null || raw === 'null' || raw.length > 32) return undefined;
  const value: unknown = JSON.parse(raw);
  return timestamp(value) ? value : undefined;
}

// Optional malformed or inaccessible metadata is unknown, not a core error.
export async function readHistoryCompletion(
  storage: SyncStorage,
  userId: string,
): Promise<number | undefined> {
  try {
    const keys = historyCompletionKeys(userId);
    const raw = await storage.getItem(keys.journal);
    // A missing commit marker is not a committed receipt.
    if (raw === null) return undefined;
    const journal = parseJournal(raw);
    if (journal) return journal.previous ?? undefined;
    return parseReceipt(await storage.getItem(keys.receipt));
  } catch {
    return undefined;
  }
}

export async function saveHistoryCompletion(
  storage: SyncStorage,
  userId: string,
  allowed: () => boolean,
): Promise<{ complete: boolean; stamp?: number }> {
  const keys = historyCompletionKeys(userId);
  const previous = await readHistoryCompletion(storage, userId);
  if (!allowed()) return { complete: false };
  const stamp = Date.now();
  if (!timestamp(stamp)) return { complete: true };
  const journal = JSON.stringify({ previous: previous ?? null });
  try {
    // Before changing the receipt, durably fence it with the previous time.
    await writeVerified(storage, keys.journal, journal);
    if (!allowed()) return { complete: false };
    await writeVerified(storage, keys.receipt, JSON.stringify(stamp));
    if (!allowed()) return { complete: false };
    // Linearization point: candidate and fence were verified, and this
    // exchange is still current. Only now may restart show the new time.
    await writeVerified(storage, keys.journal, 'idle');
    if (allowed()) return { complete: true, stamp };
  } catch {
    // A rejected readback may follow a successful write. Keep the candidate
    // hidden instead of assuming that an exception means nothing was saved.
  }
  // Recover the prior fence even if clearing it threw after persisting.
  // If the optional store is unavailable, the core ledger remains untouched.
  try {
    await writeVerified(storage, keys.journal, journal);
  } catch {
    // If the marker itself cannot be repaired, try restoring the previous
    // receipt independently. The core ledger is never touched by either.
    try {
      await writeVerified(
        storage,
        keys.receipt,
        JSON.stringify(previous ?? null),
      );
    } catch {
      // A fully unavailable optional store cannot provide a new verified
      // receipt. An intact pending marker still hides the candidate.
    }
  }
  return { complete: allowed() };
}
