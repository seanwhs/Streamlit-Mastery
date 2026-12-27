/**
 * IndexedDB persistence for the content library (uploader). Blob-safe,
 * with JSON manifest export/import and safe removal. MIT licensed.
 */
import type { ValidatedFile } from "./validate";

const DB_NAME = "streamlit-mastery-library";
const STORE = "items";
const VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(STORE, mode);
        const request = run(transaction.objectStore(STORE));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
        transaction.oncomplete = () => db.close();
      }),
  );
}

export async function addItem(item: ValidatedFile): Promise<void> {
  await tx("readwrite", (store) => store.put(item) as unknown as IDBRequest<void>);
}

export async function listItems(): Promise<ValidatedFile[]> {
  const items = await tx("readonly", (store) => store.getAll() as IDBRequest<ValidatedFile[]>);
  return items.sort((a, b) => a.addedAt.localeCompare(b.addedAt));
}

export async function deleteItem(id: string): Promise<void> {
  await tx("readwrite", (store) => store.delete(id) as unknown as IDBRequest<void>);
}

export async function clearItems(): Promise<void> {
  await tx("readwrite", (store) => store.clear() as unknown as IDBRequest<void>);
}

export interface LibraryManifest {
  format: "streamlit-mastery-library-manifest";
  version: 1;
  exportedAt: string;
  items: {
    id: string;
    name: string;
    mime: string;
    size: number;
    addedAt: string;
    /** base64 payload, included with --include-blobs */
    data?: string;
  }[];
}

export async function exportManifest(includeBlobs: boolean): Promise<LibraryManifest> {
  const items = await listItems();
  const out: LibraryManifest = {
    format: "streamlit-mastery-library-manifest",
    version: 1,
    exportedAt: new Date().toISOString(),
    items: [],
  };
  for (const item of items) {
    const base: LibraryManifest["items"][number] = {
      id: item.id,
      name: item.name,
      mime: item.mime,
      size: item.size,
      addedAt: item.addedAt,
    };
    if (includeBlobs) {
      base.data =
        item.dataUrl ??
        (item.blob instanceof Blob ? await blobToBase64(item.blob) : undefined);
    }
    out.items.push(base);
  }
  return out;
}

export async function importManifest(json: string): Promise<number> {
  const parsed = JSON.parse(json) as LibraryManifest;
  if (parsed.format !== "streamlit-mastery-library-manifest" || !Array.isArray(parsed.items)) {
    throw new Error("Not a library manifest export");
  }
  let count = 0;
  for (const entry of parsed.items) {
    if (!entry.name || !entry.mime) continue;
    const blob =
      entry.data !== undefined ? base64ToBlob(entry.data, entry.mime) : new Blob([], { type: entry.mime });
    await addItem({
      id: entry.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      name: entry.name,
      mime: entry.mime,
      size: entry.size ?? blob.size,
      addedAt: entry.addedAt ?? new Date().toISOString(),
      blob,
      dataUrl: entry.data,
    });
    count += 1;
  }
  return count;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Blob read failed"));
    reader.readAsDataURL(blob);
  });
}

/** Read a fresh File/Blob into a data URL at upload time. */
export function fileToDataUrl(blob: Blob): Promise<string> {
  return blobToBase64(blob);
}

function base64ToBlob(dataUrl: string, mime: string): Blob {
  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  const bytes = atob(base64);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i += 1) arr[i] = bytes.charCodeAt(i);
  return new Blob([arr], { type: mime });
}
