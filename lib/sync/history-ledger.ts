import {
  identifier,
  positiveInteger,
  SyncMetadataError,
  type IntentToken,
} from './model';
import { serializeSync, writeVerified, type SyncStorage } from './storage';
export const HISTORY_LEDGER_KEY = 'cresum_history_sync_v1';
export const HISTORY_PAUSE_KEY = 'cresum_history_sync_pause_v1';
export type HistoryFact = {
  id: string;
  revision: number;
  hash: string | null;
  deleted: boolean;
  conflict: boolean;
};
export type PendingHistoryRequest = {
  id: string;
  token: IntentToken;
  hash: string;
  expectedRevision: number | null;
};
export type HistoryAccount = {
  userId: string;
  enabled: boolean;
  lastFullSyncAt?: number;
  facts: HistoryFact[];
  requests: PendingHistoryRequest[];
  resolutions?: HistoryResolutionIntent[];
};
export type HistoryResolutionIntent = {
  version: 1;
  id: string;
  workoutId: string;
  generation: string;
  choice: 'local' | 'cloud' | 'both';
  localHash: string;
  remoteHash: string | null;
  remoteRevision: number;
  copyId: string | null;
  deviceId: string;
};
export type HistoryLedgerDocument = {
  version: 1;
  claims: { id: string; userId: string }[];
  accounts: HistoryAccount[];
};
export const validHash = (v: unknown): v is string =>
  typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const object = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
function parse(raw: string): HistoryLedgerDocument {
  const v: unknown = JSON.parse(raw);
  if (
    !object(v) ||
    v.version !== 1 ||
    !Array.isArray(v.claims) ||
    !Array.isArray(v.accounts)
  )
    throw new SyncMetadataError();
  const claims = new Set<string>(),
    users = new Set<string>();
  for (const c of v.claims) {
    if (
      !object(c) ||
      typeof c.id !== 'string' ||
      !identifier(c.userId) ||
      claims.has(c.id)
    )
      throw new SyncMetadataError();
    claims.add(c.id);
  }
  for (const a of v.accounts) {
    if (
      !object(a) ||
      !identifier(a.userId) ||
      users.has(a.userId) ||
      typeof a.enabled !== 'boolean' ||
      !Array.isArray(a.facts) ||
      !Array.isArray(a.requests)
    )
      throw new SyncMetadataError();
    // Older ledgers have no timestamp. A damaged optional display value
    // must not prevent recovery of a workout or an in-flight mutation.
    if (
      !positiveInteger(a.lastFullSyncAt) ||
      a.lastFullSyncAt > 8640000000000000
    )
      delete a.lastFullSyncAt;
    users.add(a.userId);
    const facts = new Set<string>(),
      requests = new Set<string>();
    for (const f of a.facts) {
      if (
        !object(f) ||
        typeof f.id !== 'string' ||
        facts.has(f.id) ||
        !positiveInteger(f.revision) ||
        typeof f.deleted !== 'boolean' ||
        typeof f.conflict !== 'boolean' ||
        (f.deleted ? f.hash !== null : !validHash(f.hash))
      )
        throw new SyncMetadataError();
      facts.add(f.id);
    }
    for (const r of a.requests) {
      if (
        !object(r) ||
        typeof r.id !== 'string' ||
        requests.has(r.id) ||
        !validHash(r.hash) ||
        !object(r.token) ||
        !identifier(r.token.generation) ||
        r.token.entityId !== r.id ||
        !positiveInteger(r.token.sequence) ||
        (r.expectedRevision !== null && !positiveInteger(r.expectedRevision))
      )
        throw new SyncMetadataError();
      requests.add(r.id);
    }
    if (a.resolutions !== undefined) {
      if (!Array.isArray(a.resolutions)) throw new SyncMetadataError();
      const ids = new Set<string>(),
        entities = new Set<string>();
      for (const r of a.resolutions) {
        if (
          !object(r) ||
          r.version !== 1 ||
          !identifier(r.id) ||
          ids.has(r.id) ||
          typeof r.workoutId !== 'string' ||
          entities.has(r.workoutId) ||
          !identifier(r.generation) ||
          !identifier(r.deviceId) ||
          !validHash(r.localHash) ||
          (r.remoteHash !== null && !validHash(r.remoteHash)) ||
          !positiveInteger(r.remoteRevision) ||
          !['local', 'cloud', 'both'].includes(r.choice as string) ||
          (r.choice === 'both'
            ? !identifier(r.copyId) || r.copyId === r.workoutId
            : r.copyId !== null) ||
          (r.choice === 'local' && r.remoteHash === null)
        )
          throw new SyncMetadataError();
        ids.add(r.id);
        entities.add(r.workoutId);
      }
    }
  }
  return v as HistoryLedgerDocument;
}
export function historyAccount(
  doc: HistoryLedgerDocument,
  userId: string,
): HistoryAccount {
  let a = doc.accounts.find((a) => a.userId === userId);
  if (!a) {
    a = { userId, enabled: false, facts: [], requests: [] };
    doc.accounts.push(a);
  }
  return a;
}
export class HistoryLedger {
  constructor(private readonly storage: SyncStorage) {}
  private async load() {
    const raw = await this.storage.getItem(HISTORY_LEDGER_KEY);
    return raw === null
      ? { version: 1 as const, claims: [], accounts: [] }
      : parse(raw);
  }
  read(): Promise<HistoryLedgerDocument> {
    return serializeSync(this.storage, () => this.load());
  }
  change(
    work: (doc: HistoryLedgerDocument) => void,
    allowed: () => boolean = () => true,
  ): Promise<void> {
    return serializeSync(this.storage, async () => {
      if (!allowed()) throw new SyncMetadataError();
      const doc = await this.load();
      if (!allowed()) throw new SyncMetadataError();
      work(doc);
      const raw = JSON.stringify(doc);
      parse(raw);
      await writeVerified(this.storage, HISTORY_LEDGER_KEY, raw);
    });
  }
  recordCompletion(userId: string, allowed: () => boolean) {
    return serializeSync(this.storage, async () => {
      const doc = await this.load();
      const account = historyAccount(doc, userId);
      if (
        !allowed() ||
        !account.enabled ||
        account.requests.length ||
        account.resolutions?.length ||
        account.facts.some((f) => f.conflict)
      )
        return;
      const previous = JSON.stringify(doc);
      const stamp = Date.now();
      account.lastFullSyncAt = stamp;
      await writeVerified(
        this.storage,
        HISTORY_LEDGER_KEY,
        JSON.stringify(doc),
      );
      // Hold the same storage lock until we know the cycle is still valid.
      // No new account or reset write can be overwritten by this rollback.
      if (!allowed()) {
        await writeVerified(this.storage, HISTORY_LEDGER_KEY, previous);
        return;
      }
      return stamp;
    });
  }
  paused(): Promise<boolean> {
    return serializeSync(this.storage, async () => {
      const v = await this.storage.getItem(HISTORY_PAUSE_KEY);
      if (v !== null && v !== '0' && v !== '1') throw new SyncMetadataError();
      return v === '1';
    });
  }
  setPaused(paused: boolean): Promise<void> {
    return serializeSync(this.storage, () =>
      writeVerified(this.storage, HISTORY_PAUSE_KEY, paused ? '1' : '0'),
    );
  }
}
export function canonicalHistoryJson(value: unknown): string {
  return JSON.stringify(value, (_key, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  );
}
