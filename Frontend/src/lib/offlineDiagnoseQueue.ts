const DB_NAME = "harvestwise-offline-v1";
const STORE = "diagnose-queue";

export interface PendingDiagnoseItem {
  id: string;
  farmId: string;
  cropId?: string;
  notes?: string;
  fileName: string;
  mimeType: string;
  blob: Blob;
  createdAt: string;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function runTransaction<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const store = tx.objectStore(STORE);
        const req = fn(store);
        req.onsuccess = () => resolve(req.result as T);
        req.onerror = () => reject(req.error);
      })
  );
}

export async function enqueueDiagnoseItem(
  item: Omit<PendingDiagnoseItem, "id" | "createdAt"> & { id?: string }
): Promise<PendingDiagnoseItem> {
  const record: PendingDiagnoseItem = {
    id: item.id ?? crypto.randomUUID(),
    farmId: item.farmId,
    cropId: item.cropId,
    notes: item.notes,
    fileName: item.fileName,
    mimeType: item.mimeType,
    blob: item.blob,
    createdAt: new Date().toISOString()
  };

  await runTransaction("readwrite", (store) => store.put(record));
  return record;
}

export async function listPendingDiagnoseItems(): Promise<PendingDiagnoseItem[]> {
  return runTransaction("readonly", (store) => store.getAll());
}

export async function removePendingDiagnoseItem(id: string): Promise<void> {
  await runTransaction("readwrite", (store) => store.delete(id));
}

export async function pendingDiagnoseCount(): Promise<number> {
  const items = await listPendingDiagnoseItems();
  return items.length;
}

export function blobToFile(item: PendingDiagnoseItem): File {
  return new File([item.blob], item.fileName, { type: item.mimeType });
}
