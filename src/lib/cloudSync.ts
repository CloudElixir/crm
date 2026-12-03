import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  writeBatch,
  Firestore,
  Unsubscribe,
} from 'firebase/firestore';
import type { CrmSyncState, CrmSyncStatus } from '@/types/quotation';
import { getCrmWorkspaceId, getFirestoreDb, isFirebaseConfigured } from './firebaseClient';

export type SyncCollectionKey =
  | 'leads'
  | 'quotations'
  | 'masterDestinations'
  | 'masterCities'
  | 'masterHotels'
  | 'masterSightseeing'
  | 'masterAirlines'
  | 'pdfCoverPhotos'
  | 'bookings'
  | 'customers'
  | 'vendors'
  | 'masterCruises'
  | 'masterVehicles'
  | 'masterAddonServices'
  | 'masterVisaTypes'
  | 'masterTestimonials'
  | 'guestReviews'
  | 'quotationTemplates'
  | 'leadReminders'
  | 'bookingReminders'
  | 'notifications'
  | 'conversations'
  | 'clients'
  | 'leadLogs'
  | 'staffUsers'
  | 'permissionTemplates'
  | 'companyProfile';

export interface SyncableRecord {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
  imageUrl?: string;
  imageDataUrl?: string;
  imagePath?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  clientPhoto?: string;
  avatarUrl?: string;
}

export interface MergeCollectionOptions<T extends SyncableRecord> {
  localItems: T[];
  remoteItems: T[];
  localTombstones?: Record<string, string>;
  remoteTombstones?: Record<string, string>;
  getSemanticKey?: (item: T) => string;
}

export interface MergeCollectionResult<T extends SyncableRecord> {
  items: T[];
  tombstones: Record<string, string>;
  changedLocal: boolean;
}

export const TOMBSTONES_STORAGE_KEY = 'skyra_sync_tombstones_v1';
export const SYNC_BROADCAST_CHANNEL = 'skyra_crm_realtime_sync_v1';
export const MAX_INLINE_COLLECTION_BYTES = 350_000;
export const MAX_CHUNK_BYTES = 550_000;

export const CLIENT_TAB_ID = `tab-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;

export function utf8ByteLength(text: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).length;
  }
  return Buffer.byteLength(text, 'utf8');
}

export function stableHashString(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16);
}

export function parseRecordTimestampMs(
  record?: { updatedAt?: string; createdAt?: string } | null
): number {
  if (!record) return 0;
  const candidates = [record.updatedAt, record.createdAt];
  for (const raw of candidates) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const parsed = Date.parse(trimmed);
    if (!Number.isNaN(parsed) && Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return 0;
}

export function hasExplicitUpdatedAt(
  record?: { updatedAt?: string } | null
): boolean {
  if (!record || typeof record.updatedAt !== 'string') return false;
  const parsed = Date.parse(record.updatedAt.trim());
  return !Number.isNaN(parsed) && Number.isFinite(parsed) && parsed > 0;
}

export function hasCustomUploadedMedia(record?: SyncableRecord | null): boolean {
  if (!record) return false;
  const fields = [
    record.imageUrl,
    record.imageDataUrl,
    record.imagePath,
    record.logoUrl,
    record.coverImageUrl,
    record.clientPhoto,
    record.avatarUrl,
  ];
  return fields.some((val) => {
    if (typeof val !== 'string') return false;
    const trimmed = val.trim().toLowerCase();
    return trimmed.startsWith('data:image/') || trimmed.startsWith('blob:');
  });
}

export function stampRecordForSync<T extends { updatedAt?: string }>(
  item: T,
  isoNow?: string
): T & { updatedAt: string } {
  return {
    ...item,
    updatedAt: isoNow || new Date().toISOString(),
  };
}

function resolveWinnerRecord<T extends SyncableRecord>(localItem: T, remoteItem: T): T {
  const localTs = parseRecordTimestampMs(localItem);
  const remoteTs = parseRecordTimestampMs(remoteItem);
  const localExplicit = hasExplicitUpdatedAt(localItem);
  const remoteExplicit = hasExplicitUpdatedAt(remoteItem);
  const localUploaded = hasCustomUploadedMedia(localItem);
  const remoteUploaded = hasCustomUploadedMedia(remoteItem);

  if (remoteExplicit && !localExplicit) {
    if (localUploaded && !remoteUploaded && localTs >= remoteTs) {
      return localItem;
    }
    return remoteItem;
  }
  if (localExplicit && !remoteExplicit) {
    return localItem;
  }

  if (remoteTs > localTs) {
    return remoteItem;
  }
  if (localTs > remoteTs) {
    return localItem;
  }

  // Equal timestamps: preserve user-uploaded custom images and richer records
  if (localUploaded && !remoteUploaded) return localItem;
  if (remoteUploaded && !localUploaded) return remoteItem;

  return localItem;
}

export function mergeTombstoneMaps(
  localTombstones: Record<string, string> = {},
  remoteTombstones: Record<string, string> = {}
): Record<string, string> {
  const merged: Record<string, string> = {};
  const allKeys = new Set([
    ...Object.keys(localTombstones),
    ...Object.keys(remoteTombstones),
  ]);
  for (const key of allKeys) {
    const lVal = localTombstones[key];
    const rVal = remoteTombstones[key];
    const lMs = lVal ? Date.parse(lVal) || 0 : 0;
    const rMs = rVal ? Date.parse(rVal) || 0 : 0;
    if (rMs > lMs && rVal) {
      merged[key] = rVal;
    } else if (lVal) {
      merged[key] = lVal;
    } else if (rVal) {
      merged[key] = rVal;
    }
  }
  return merged;
}

/**
 * Deterministic, non-destructive merge of two CRM arrays (`localItems` & `remoteItems`).
 * - Matches by record `id` (and optional normalized semantic key).
 * - Always keeps newer `updatedAt` / `createdAt` edits on either side.
 * - Never wipes local client additions when remote is empty or missing those items.
 * - Respects tombstones cleanly unless an item was edited/recreated after deletion.
 */
export function nonDestructiveMergeCollection<T extends SyncableRecord>({
  localItems,
  remoteItems,
  localTombstones = {},
  remoteTombstones = {},
  getSemanticKey,
}: MergeCollectionOptions<T>): MergeCollectionResult<T> {
  const safeLocal = Array.isArray(localItems) ? localItems : [];
  const safeRemote = Array.isArray(remoteItems) ? remoteItems : [];
  const mergedTombstones = mergeTombstoneMaps(localTombstones, remoteTombstones);

  const isDeleted = (item: T): boolean => {
    const idKey = item?.id ? String(item.id) : '';
    const semanticKey = getSemanticKey ? getSemanticKey(item) : '';
    const tombstoneIso =
      (idKey && mergedTombstones[idKey]) ||
      (semanticKey && mergedTombstones[semanticKey]) ||
      '';
    if (!tombstoneIso) return false;
    const deletedMs = Date.parse(tombstoneIso) || 0;
    if (deletedMs <= 0) return false;
    const itemMs = parseRecordTimestampMs(item);
    if (itemMs > deletedMs) {
      // Item was edited or re-added AFTER the deletion timestamp -> resurrect cleanly
      if (idKey && mergedTombstones[idKey]) delete mergedTombstones[idKey];
      if (semanticKey && mergedTombstones[semanticKey]) delete mergedTombstones[semanticKey];
      return false;
    }
    return true;
  };

  const getLookupKeys = (item: T): string[] => {
    const keys: string[] = [];
    if (item?.id !== undefined && item.id !== null && String(item.id).trim()) {
      keys.push(`id:${String(item.id).trim()}`);
    }
    if (getSemanticKey) {
      const sKey = getSemanticKey(item).trim();
      if (sKey) keys.push(`sem:${sKey}`);
    }
    return keys;
  };

  const remoteByKey = new Map<string, { item: T; index: number }>();
  const matchedRemoteIndices = new Set<number>();

  safeRemote.forEach((item, index) => {
    if (!item || typeof item !== 'object') return;
    if (isDeleted(item)) return;
    for (const key of getLookupKeys(item)) {
      const existing = remoteByKey.get(key);
      if (!existing) {
        remoteByKey.set(key, { item, index });
      } else {
        remoteByKey.set(key, {
          item: resolveWinnerRecord(existing.item, item),
          index: existing.index,
        });
      }
    }
  });

  const mergedLocalInOrder: T[] = [];
  const seenOutputKeys = new Set<string>();

  for (const localItem of safeLocal) {
    if (!localItem || typeof localItem !== 'object') continue;
    if (isDeleted(localItem)) continue;

    const keys = getLookupKeys(localItem);
    let remoteMatch: { item: T; index: number } | undefined;
    for (const key of keys) {
      const hit = remoteByKey.get(key);
      if (hit) {
        remoteMatch = hit;
        break;
      }
    }

    const winner = remoteMatch
      ? resolveWinnerRecord(localItem, remoteMatch.item)
      : localItem;

    const winnerKeys = getLookupKeys(winner);
    const alreadyAdded =
      winnerKeys.some((k) => seenOutputKeys.has(k)) ||
      keys.some((k) => seenOutputKeys.has(k));

    if (!alreadyAdded) {
      mergedLocalInOrder.push(winner);
    }

    keys.forEach((k) => seenOutputKeys.add(k));
    winnerKeys.forEach((k) => seenOutputKeys.add(k));

    if (remoteMatch) {
      matchedRemoteIndices.add(remoteMatch.index);
      for (const rKey of getLookupKeys(remoteMatch.item)) {
        seenOutputKeys.add(rKey);
      }
    }
  }

  const remoteAdditionsEdited: T[] = [];
  const remoteAdditionsBase: T[] = [];

  safeRemote.forEach((remoteItem, index) => {
    if (!remoteItem || typeof remoteItem !== 'object') return;
    if (matchedRemoteIndices.has(index)) return;
    if (isDeleted(remoteItem)) return;

    const keys = getLookupKeys(remoteItem);
    if (keys.some((k) => seenOutputKeys.has(k))) return;
    keys.forEach((k) => seenOutputKeys.add(k));

    if (hasExplicitUpdatedAt(remoteItem)) {
      remoteAdditionsEdited.push(remoteItem);
    } else {
      remoteAdditionsBase.push(remoteItem);
    }
  });

  const finalItems = [
    ...remoteAdditionsEdited,
    ...mergedLocalInOrder,
    ...remoteAdditionsBase,
  ];

  const changedLocal =
    stableHashString(JSON.stringify(finalItems)) !==
    stableHashString(JSON.stringify(safeLocal));

  return {
    items: finalItems,
    tombstones: mergedTombstones,
    changedLocal,
  };
}

export function nonDestructiveMergeSingleton<T extends SyncableRecord>(
  localObj: T,
  remoteObj?: T | null
): { value: T; changedLocal: boolean } {
  if (!remoteObj || typeof remoteObj !== 'object') {
    return { value: localObj, changedLocal: false };
  }
  const winner = resolveWinnerRecord(localObj, remoteObj);
  const changedLocal =
    stableHashString(JSON.stringify(winner)) !==
    stableHashString(JSON.stringify(localObj));
  return { value: winner, changedLocal };
}

export interface ChunkedPayload {
  inlinePayloadJson: string | null;
  chunks: string[];
}

export function chunkItemsForFirestore(
  items: unknown,
  maxInlineBytes = MAX_INLINE_COLLECTION_BYTES,
  maxChunkBytes = MAX_CHUNK_BYTES
): ChunkedPayload {
  const fullJson = JSON.stringify(items);
  if (utf8ByteLength(fullJson) <= maxInlineBytes) {
    return { inlinePayloadJson: fullJson, chunks: [] };
  }

  if (!Array.isArray(items)) {
    // Non-array fallback chunking if ever large
    return { inlinePayloadJson: null, chunks: [fullJson] };
  }

  const chunks: string[] = [];
  let currentBatch: unknown[] = [];
  let currentBytes = 2; // "[]"

  for (const item of items) {
    const itemJson = JSON.stringify(item);
    const itemBytes = utf8ByteLength(itemJson) + 1; // comma overhead
    if (currentBatch.length > 0 && currentBytes + itemBytes > maxChunkBytes) {
      chunks.push(JSON.stringify(currentBatch));
      currentBatch = [item];
      currentBytes = 2 + itemBytes;
    } else {
      currentBatch.push(item);
      currentBytes += itemBytes;
    }
  }

  if (currentBatch.length > 0 || chunks.length === 0) {
    chunks.push(JSON.stringify(currentBatch));
  }

  return { inlinePayloadJson: null, chunks };
}

export function reassembleChunksFromFirestore(
  inlinePayloadJson: string | null | undefined,
  chunkPayloads: string[]
): unknown {
  if (typeof inlinePayloadJson === 'string' && inlinePayloadJson.length > 0) {
    return JSON.parse(inlinePayloadJson);
  }
  const combined: unknown[] = [];
  for (const raw of chunkPayloads) {
    if (!raw) continue;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      combined.push(...parsed);
    } else {
      return parsed;
    }
  }
  return combined;
}

export type TombstoneStore = Partial<Record<SyncCollectionKey, Record<string, string>>>;

export function loadLocalTombstones(): TombstoneStore {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(TOMBSTONES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveLocalTombstones(store: TombstoneStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TOMBSTONES_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordLocalTombstone(
  collectionKey: SyncCollectionKey,
  itemIds: string | string[]
): void {
  const ids = Array.isArray(itemIds) ? itemIds : [itemIds];
  if (ids.length === 0) return;
  const store = loadLocalTombstones();
  const bucket = { ...(store[collectionKey] || {}) };
  const nowIso = new Date().toISOString();
  for (const id of ids) {
    const clean = String(id || '').trim();
    if (clean) bucket[clean] = nowIso;
  }
  store[collectionKey] = bucket;
  saveLocalTombstones(store);
}

interface FirestoreManifestDoc {
  collection: string;
  revision: number;
  updatedAt: string;
  clientId: string;
  chunkCount: number;
  totalItems: number;
  payloadHash: string;
  inlinePayloadJson?: string | null;
  tombstonesJson?: string;
}

export type RemoteCollectionListener = (payload: {
  collection: SyncCollectionKey;
  items: unknown;
  tombstones: Record<string, string>;
  source: 'firestore' | 'broadcast';
}) => void;

type SyncStatusListener = (state: CrmSyncState) => void;

class CrmCloudSyncCoordinator {
  private syncState: CrmSyncState = {
    status: isFirebaseConfigured() ? 'syncing' : 'local-only',
    isCloudConfigured: isFirebaseConfigured(),
    workspaceId: getCrmWorkspaceId(),
    lastSyncedAt: null,
    lastError: null,
    activeListeners: 0,
    pendingWrites: 0,
  };

  private statusListeners = new Set<SyncStatusListener>();
  private firestoreUnsubs = new Map<SyncCollectionKey, Unsubscribe>();
  private pushTimers = new Map<SyncCollectionKey, ReturnType<typeof setTimeout>>();
  private pendingPayloads = new Map<
    SyncCollectionKey,
    { data: unknown; storageKey?: string }
  >();
  private lastPushedHashes = new Map<SyncCollectionKey, string>();
  private lastKnownRemoteChunkCounts = new Map<SyncCollectionKey, number>();
  private remoteHandlers = new Map<SyncCollectionKey, RemoteCollectionListener>();
  private initialDataProviders = new Map<SyncCollectionKey, () => unknown>();
  private storageKeyMap: Partial<Record<SyncCollectionKey, string>> = {};
  private broadcastChannel: BroadcastChannel | null = null;
  private storageListenerAttached = false;
  private started = false;

  getState(): CrmSyncState {
    return { ...this.syncState };
  }

  subscribeState(listener: SyncStatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.getState());
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  private updateState(partial: Partial<CrmSyncState>): void {
    this.syncState = { ...this.syncState, ...partial };
    const snapshot = this.getState();
    this.statusListeners.forEach((cb) => cb(snapshot));
  }

  private getManifestDocRef(db: Firestore, collectionKey: SyncCollectionKey) {
    return doc(
      db,
      'crm_workspaces',
      this.syncState.workspaceId,
      'sync_collections',
      collectionKey
    );
  }

  private getChunksCollectionRef(db: Firestore, collectionKey: SyncCollectionKey) {
    return collection(
      db,
      'crm_workspaces',
      this.syncState.workspaceId,
      'sync_collections',
      collectionKey,
      'chunks'
    );
  }

  registerCollectionHandler(
    collectionKey: SyncCollectionKey,
    handler: RemoteCollectionListener,
    initialDataProvider?: () => unknown
  ): () => void {
    this.remoteHandlers.set(collectionKey, handler);
    if (initialDataProvider) {
      this.initialDataProviders.set(collectionKey, initialDataProvider);
    }
    if (this.started && isFirebaseConfigured() && !this.firestoreUnsubs.has(collectionKey)) {
      this.attachFirestoreListener(collectionKey);
    }
    return () => {
      this.remoteHandlers.delete(collectionKey);
      this.initialDataProviders.delete(collectionKey);
      const unsub = this.firestoreUnsubs.get(collectionKey);
      if (unsub) {
        unsub();
        this.firestoreUnsubs.delete(collectionKey);
        this.updateState({ activeListeners: this.firestoreUnsubs.size });
      }
    };
  }

  start(storageKeyMap: Partial<Record<SyncCollectionKey, string>>): void {
    this.storageKeyMap = storageKeyMap;
    if (this.started) return;
    this.started = true;

    // 1. Same-browser / multi-tab real-time sync via BroadcastChannel & storage event
    if (typeof window !== 'undefined') {
      if (typeof BroadcastChannel !== 'undefined' && !this.broadcastChannel) {
        try {
          this.broadcastChannel = new BroadcastChannel(SYNC_BROADCAST_CHANNEL);
          this.broadcastChannel.onmessage = (event) => {
            const msg = event?.data as
              | {
                  senderTabId?: string;
                  collection?: SyncCollectionKey;
                  storageKey?: string;
                }
              | undefined;
            if (!msg || msg.senderTabId === CLIENT_TAB_ID || !msg.collection) return;
            this.handleLocalTabUpdate(msg.collection, msg.storageKey);
          };
        } catch {
          // Ignore BroadcastChannel unavailability
        }
      }

      if (!this.storageListenerAttached) {
        this.storageListenerAttached = true;
        window.addEventListener('storage', (ev) => {
          if (!ev.key || !ev.newValue) return;
          for (const [colKey, sKey] of Object.entries(storageKeyMap) as Array<
            [SyncCollectionKey, string]
          >) {
            if (sKey === ev.key) {
              this.handleLocalTabUpdate(colKey, sKey);
              break;
            }
          }
        });
      }
    }

    // 2. Cloud Firestore live listeners (when Firebase env config is active)
    const db = getFirestoreDb();
    if (!db) {
      this.updateState({
        status: 'local-only',
        isCloudConfigured: false,
        activeListeners: 0,
      });
      return;
    }

    for (const colKey of this.remoteHandlers.keys()) {
      this.attachFirestoreListener(colKey);
    }
  }

  private handleLocalTabUpdate(collectionKey: SyncCollectionKey, storageKey?: string): void {
    if (typeof window === 'undefined' || !storageKey) return;
    const handler = this.remoteHandlers.get(collectionKey);
    if (!handler) return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const tombstones = loadLocalTombstones()[collectionKey] || {};
      handler({
        collection: collectionKey,
        items: parsed,
        tombstones,
        source: 'broadcast',
      });
      this.updateState({
        lastSyncedAt: new Date().toISOString(),
        status: isFirebaseConfigured() ? this.syncState.status : 'local-only',
      });
    } catch {
      // Ignore malformed cross-tab storage update
    }
  }

  private async readRemoteManifestPayload(
    db: Firestore,
    collectionKey: SyncCollectionKey,
    data: FirestoreManifestDoc
  ): Promise<{ payload: unknown; remoteTombstones: Record<string, string> }> {
    let payload: unknown = null;
    if (Number(data.chunkCount || 0) > 0) {
      const chunksSnap = await getDocs(this.getChunksCollectionRef(db, collectionKey));
      const sortedDocs = chunksSnap.docs
        .map((d) => ({
          index: Number(d.data()?.index ?? 0),
          payloadJson: String(d.data()?.payloadJson ?? '[]'),
        }))
        .sort((a, b) => a.index - b.index)
        .map((d) => d.payloadJson);
      payload = reassembleChunksFromFirestore(null, sortedDocs);
    } else if (data.inlinePayloadJson) {
      payload = reassembleChunksFromFirestore(data.inlinePayloadJson, []);
    }

    let remoteTombstones: Record<string, string> = {};
    if (data.tombstonesJson) {
      try {
        const parsedTomb = JSON.parse(data.tombstonesJson);
        if (parsedTomb && typeof parsedTomb === 'object') {
          remoteTombstones = parsedTomb;
        }
      } catch {
        remoteTombstones = {};
      }
    }

    return { payload, remoteTombstones };
  }

  private attachFirestoreListener(collectionKey: SyncCollectionKey): void {
    const db = getFirestoreDb();
    if (!db) return;
    if (this.firestoreUnsubs.has(collectionKey)) return;

    const manifestRef = this.getManifestDocRef(db, collectionKey);
    const unsub = onSnapshot(
      manifestRef,
      async (snap) => {
        if (!snap.exists()) {
          // Remote document does not exist yet: seed non-destructively from local if non-empty
          const provider = this.initialDataProviders.get(collectionKey);
          const localInitial = provider ? provider() : undefined;
          const hasData = Array.isArray(localInitial)
            ? localInitial.length > 0
            : Boolean(localInitial && typeof localInitial === 'object');
          if (hasData) {
            this.scheduleCollectionSync(
              collectionKey,
              localInitial,
              this.storageKeyMap[collectionKey]
            );
          } else {
            this.updateState({
              status: 'synced',
              isCloudConfigured: true,
              lastError: null,
            });
          }
          return;
        }

        const data = snap.data() as FirestoreManifestDoc | undefined;
        if (!data) return;

        // Track remote chunk count so subsequent writes clean up leftover chunks
        this.lastKnownRemoteChunkCounts.set(collectionKey, Number(data.chunkCount || 0));

        // Ignore our own echo writes
        if (
          data.clientId === CLIENT_TAB_ID &&
          this.lastPushedHashes.get(collectionKey) === data.payloadHash
        ) {
          this.updateState({
            status: 'synced',
            lastSyncedAt: data.updatedAt || new Date().toISOString(),
            lastError: null,
          });
          return;
        }

        try {
          const { payload, remoteTombstones } = await this.readRemoteManifestPayload(
            db,
            collectionKey,
            data
          );

          if (data.payloadHash) {
            this.lastPushedHashes.set(collectionKey, data.payloadHash);
          }

          const handler = this.remoteHandlers.get(collectionKey);
          if (handler && payload !== null) {
            handler({
              collection: collectionKey,
              items: payload,
              tombstones: remoteTombstones,
              source: 'firestore',
            });
          }

          this.updateState({
            status: 'synced',
            isCloudConfigured: true,
            lastSyncedAt: data.updatedAt || new Date().toISOString(),
            lastError: null,
          });
        } catch (err) {
          console.error(`[Skyra Sync] Failed to reassemble collection ${collectionKey}:`, err);
          this.updateState({
            status: 'error',
            lastError: err instanceof Error ? err.message : 'Failed to read remote snapshot',
          });
        }
      },
      (error) => {
        console.error(`[Skyra Sync] Firestore listener error on ${collectionKey}:`, error);
        this.updateState({
          status: 'error',
          lastError: error.message || 'Firestore listener permission or network error',
        });
      }
    );

    this.firestoreUnsubs.set(collectionKey, unsub);
    this.updateState({ activeListeners: this.firestoreUnsubs.size });
  }

  scheduleCollectionSync(
    collectionKey: SyncCollectionKey,
    data: unknown,
    storageKey?: string,
    options?: { skipRemotePush?: boolean }
  ): void {
    // Broadcast immediately to peer tabs on the same origin
    if (this.broadcastChannel && storageKey) {
      try {
        this.broadcastChannel.postMessage({
          senderTabId: CLIENT_TAB_ID,
          collection: collectionKey,
          storageKey,
          timestamp: Date.now(),
        });
      } catch {
        // Ignore broadcast failure
      }
    }

    if (options?.skipRemotePush) return;

    const tombstones = loadLocalTombstones()[collectionKey] || {};
    const payloadHash = stableHashString(JSON.stringify({ data, tombstones }));
    if (this.lastPushedHashes.get(collectionKey) === payloadHash) {
      return;
    }

    const db = getFirestoreDb();
    if (!db) {
      this.updateState({
        status: 'local-only',
        isCloudConfigured: false,
        lastSyncedAt: new Date().toISOString(),
      });
      return;
    }

    this.pendingPayloads.set(collectionKey, { data, storageKey });
    const prevTimer = this.pushTimers.get(collectionKey);
    if (prevTimer) clearTimeout(prevTimer);

    this.updateState({
      status: 'syncing' as CrmSyncStatus,
      pendingWrites: this.pendingPayloads.size,
    });

    const timer = setTimeout(() => {
      this.pushTimers.delete(collectionKey);
      void this.pushCollectionNow(collectionKey);
    }, 550);
    this.pushTimers.set(collectionKey, timer);
  }

  async pushCollectionNow(collectionKey: SyncCollectionKey): Promise<void> {
    const entry = this.pendingPayloads.get(collectionKey);
    const db = getFirestoreDb();
    if (!entry || !db) return;
    this.pendingPayloads.delete(collectionKey);

    try {
      const localTombstones = loadLocalTombstones()[collectionKey] || {};
      const manifestRef = this.getManifestDocRef(db, collectionKey);

      // Non-destructive pre-push merge against existing remote snapshot if any
      let dataToWrite = entry.data;
      let mergedTombstones = localTombstones;

      try {
        const remoteSnap = await getDoc(manifestRef);
        if (remoteSnap.exists()) {
          const remoteMeta = remoteSnap.data() as FirestoreManifestDoc | undefined;
          if (remoteMeta) {
            this.lastKnownRemoteChunkCounts.set(
              collectionKey,
              Number(remoteMeta.chunkCount || 0)
            );
            const { payload: remotePayload, remoteTombstones } =
              await this.readRemoteManifestPayload(db, collectionKey, remoteMeta);

            if (Array.isArray(entry.data) && Array.isArray(remotePayload)) {
              const merged = nonDestructiveMergeCollection({
                localItems: entry.data as SyncableRecord[],
                remoteItems: remotePayload as SyncableRecord[],
                localTombstones,
                remoteTombstones,
              });
              dataToWrite = merged.items;
              mergedTombstones = merged.tombstones;
            } else if (
              entry.data &&
              typeof entry.data === 'object' &&
              !Array.isArray(entry.data) &&
              remotePayload &&
              typeof remotePayload === 'object'
            ) {
              dataToWrite = nonDestructiveMergeSingleton(
                entry.data as SyncableRecord,
                remotePayload as SyncableRecord
              ).value;
            }
          }
        }
      } catch {
        // Proceed with local data if pre-read fails transiently
      }

      const payloadHash = stableHashString(
        JSON.stringify({ data: dataToWrite, tombstones: mergedTombstones })
      );
      const { inlinePayloadJson, chunks } = chunkItemsForFirestore(dataToWrite);
      const nowIso = new Date().toISOString();

      const batch = writeBatch(db);
      const chunksColRef = this.getChunksCollectionRef(db, collectionKey);
      const prevChunks = this.lastKnownRemoteChunkCounts.get(collectionKey) || 0;

      chunks.forEach((chunkJson, index) => {
        const chunkRef = doc(chunksColRef, `chunk_${index}`);
        batch.set(chunkRef, {
          index,
          payloadJson: chunkJson,
          updatedAt: nowIso,
        });
      });

      for (let staleIdx = chunks.length; staleIdx < prevChunks; staleIdx += 1) {
        const staleRef = doc(chunksColRef, `chunk_${staleIdx}`);
        batch.delete(staleRef);
      }

      const manifest: FirestoreManifestDoc = {
        collection: collectionKey,
        revision: Date.now(),
        updatedAt: nowIso,
        clientId: CLIENT_TAB_ID,
        chunkCount: chunks.length,
        totalItems: Array.isArray(dataToWrite) ? dataToWrite.length : 1,
        payloadHash,
        inlinePayloadJson: inlinePayloadJson ?? null,
        tombstonesJson: JSON.stringify(mergedTombstones),
      };

      batch.set(manifestRef, manifest, { merge: true });
      await batch.commit();

      this.lastPushedHashes.set(collectionKey, payloadHash);
      this.lastKnownRemoteChunkCounts.set(collectionKey, chunks.length);
      this.updateState({
        status: this.pendingPayloads.size > 0 ? 'syncing' : 'synced',
        lastSyncedAt: nowIso,
        lastError: null,
        pendingWrites: this.pendingPayloads.size,
      });
    } catch (err) {
      console.error(`[Skyra Sync] Failed to push ${collectionKey} to Firestore:`, err);
      this.updateState({
        status: 'error',
        lastError: err instanceof Error ? err.message : 'Failed to save cloud sync update',
        pendingWrites: this.pendingPayloads.size,
      });
    }
  }

  async flushAll(): Promise<void> {
    for (const [colKey, timer] of this.pushTimers.entries()) {
      clearTimeout(timer);
      this.pushTimers.delete(colKey);
    }
    const keys = Array.from(this.pendingPayloads.keys());
    for (const key of keys) {
      await this.pushCollectionNow(key);
    }
    if (!isFirebaseConfigured()) {
      this.updateState({
        status: 'local-only',
        lastSyncedAt: new Date().toISOString(),
        pendingWrites: 0,
      });
    }
  }
  async triggerManualSync(): Promise<void> {
    this.updateState({
      status: isFirebaseConfigured() ? 'syncing' : 'local-only',
      lastError: null,
    });
    await this.flushAll();

    const db = getFirestoreDb();
    if (!db) {
      for (const [colKey, sKey] of Object.entries(this.storageKeyMap) as Array<
        [SyncCollectionKey, string]
      >) {
        this.handleLocalTabUpdate(colKey, sKey);
      }
      this.updateState({
        status: 'local-only',
        lastSyncedAt: new Date().toISOString(),
        pendingWrites: 0,
      });
      return;
    }

    // Re-read manifests cleanly to pull any missed updates on manual sync
    for (const colKey of this.remoteHandlers.keys()) {
      try {
        const snap = await getDoc(this.getManifestDocRef(db, colKey));
        if (!snap.exists()) {
          const provider = this.initialDataProviders.get(colKey);
          const localVal = provider ? provider() : undefined;
          const hasData = Array.isArray(localVal)
            ? localVal.length > 0
            : Boolean(localVal && typeof localVal === 'object');
          if (hasData) {
            this.pendingPayloads.set(colKey, {
              data: localVal,
              storageKey: this.storageKeyMap[colKey],
            });
            await this.pushCollectionNow(colKey);
          }
          continue;
        }
        const data = snap.data() as FirestoreManifestDoc | undefined;
        if (!data) continue;
        const { payload, remoteTombstones } = await this.readRemoteManifestPayload(
          db,
          colKey,
          data
        );
        const handler = this.remoteHandlers.get(colKey);
        if (handler && payload !== null) {
          handler({
            collection: colKey,
            items: payload,
            tombstones: remoteTombstones,
            source: 'firestore',
          });
        }
      } catch (err) {
        console.error(`[Skyra Sync] Manual sync error on ${colKey}:`, err);
      }
    }

    this.updateState({
      status: 'synced',
      isCloudConfigured: true,
      lastSyncedAt: new Date().toISOString(),
      pendingWrites: 0,
    });
  }
}

export const crmCloudSync = new CrmCloudSyncCoordinator();
