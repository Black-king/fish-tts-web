import type { SpecimenRecording } from '../types';

const DB_NAME = 'fish_aquarium_audio_vault_v1';
const DB_VERSION = 1;
const STORE_NAME = 'recordings';
export const MAX_VAULT_RECORDINGS = 30;

export interface StoredRecordingRecord
  extends Omit<SpecimenRecording, 'blobUrl'> {
  blob: Blob;
}

function isIndexedDbSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openVaultDb(): Promise<IDBDatabase | null> {
  if (!isIndexedDbSupported()) return Promise.resolve(null);

  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadRecordingsFromVault(): Promise<SpecimenRecording[]> {
  const db = await openVaultDb();
  if (!db) return [];

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const raw = (req.result as StoredRecordingRecord[] | undefined) ?? [];
        raw.sort((a, b) => b.createdAt - a.createdAt);
        const hydrated: SpecimenRecording[] = raw.map(({ blob, ...meta }) => ({
          ...meta,
          blobUrl: URL.createObjectURL(blob),
        }));
        db.close();
        resolve(hydrated);
      };
      req.onerror = () => {
        db.close();
        resolve([]);
      };
    } catch {
      db.close();
      resolve([]);
    }
  });
}

export async function saveRecordingToVault(
  recording: SpecimenRecording,
  blob: Blob,
): Promise<string[]> {
  const db = await openVaultDb();
  if (!db) return [];

  const { blobUrl: _unused, ...meta } = recording;
  void _unused;
  const record: StoredRecordingRecord = { ...meta, blob };

  return new Promise((resolve) => {
    const prunedIds: string[] = [];
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(record);

      const allReq = store.getAll();
      allReq.onsuccess = () => {
        const all = (allReq.result as StoredRecordingRecord[] | undefined) ?? [];
        if (all.length > MAX_VAULT_RECORDINGS) {
          all.sort((a, b) => b.createdAt - a.createdAt);
          const overflow = all.slice(MAX_VAULT_RECORDINGS);
          for (const oldItem of overflow) {
            store.delete(oldItem.id);
            prunedIds.push(oldItem.id);
          }
        }
      };

      tx.oncomplete = () => {
        db.close();
        resolve(prunedIds);
      };
      tx.onerror = () => {
        db.close();
        resolve([]);
      };
    } catch {
      db.close();
      resolve([]);
    }
  });
}

export async function renameRecordingInVault(
  id: string,
  nextLabel: string,
): Promise<void> {
  const db = await openVaultDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const existing = getReq.result as StoredRecordingRecord | undefined;
        if (existing) {
          store.put({ ...existing, label: nextLabel });
        }
      };
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function deleteRecordingFromVault(id: string): Promise<void> {
  const db = await openVaultDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function clearRecordingVault(): Promise<void> {
  const db = await openVaultDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
