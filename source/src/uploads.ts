// Uploaded videos live in IndexedDB (the file itself) with a small record in
// localStorage (the details), so an upload survives a reload and an offline open.
export type Visibility = 'public' | 'unlisted' | 'private';

export type UploadRecord = {
    id: string;
    title: string;
    description: string;
    category: string;
    visibility: Visibility;
    lang: string;
    duration: number;   // seconds
    size: number;       // bytes
    mime: string;
    createdAt: number;  // epoch ms
    thumb: string;      // data URL, small jpeg
    channel: string;    // channel id that owns it
};

const DB_NAME = 'dekho-media';
const STORE = 'files';
const DB_VERSION = 1;
const RECORDS_KEY = 'dekho.uploads.v1';

export const idbAvailable = (): boolean => {
    try { return typeof indexedDB !== 'undefined' && indexedDB !== null; } catch (e) { return false; }
};

function openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

export async function putFile(id: string, blob: Blob): Promise<void> {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(blob, id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
    db.close();
}

export async function getFile(id: string): Promise<Blob | null> {
    const db = await openDb();
    const blob = await new Promise<Blob | null>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readonly');
        const req = tx.objectStore(STORE).get(id);
        req.onsuccess = () => resolve((req.result as Blob) ?? null);
        req.onerror = () => reject(req.error);
    });
    db.close();
    return blob;
}

export async function removeFile(id: string): Promise<void> {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
    db.close();
}

// Wipe every stored video file. Used when the account is deleted: no orphaned
// blob may be left behind.
export async function clearAllFiles(): Promise<number> {
    const db = await openDb();
    const count = await new Promise<number>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        const store = tx.objectStore(STORE);
        const req = store.count();
        let n = 0;
        req.onsuccess = () => { n = req.result; store.clear(); };
        tx.oncomplete = () => resolve(n);
        tx.onerror = () => reject(tx.error);
    });
    db.close();
    return count;
}

export function readRecords(): UploadRecord[] {
    try {
        const raw = localStorage.getItem(RECORDS_KEY);
        const list = raw ? (JSON.parse(raw) as UploadRecord[]) : [];
        return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
}

export function writeRecords(list: UploadRecord[]): void {
    try { localStorage.setItem(RECORDS_KEY, JSON.stringify(list)); } catch (e) { /* storage full or blocked */ }
}

export function addRecord(rec: UploadRecord): UploadRecord[] {
    const list = [rec, ...readRecords().filter((r) => r.id !== rec.id)];
    writeRecords(list);
    return list;
}

export function removeRecord(id: string): UploadRecord[] {
    const list = readRecords().filter((r) => r.id !== id);
    writeRecords(list);
    return list;
}

export function newId(): string {
    return `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/* Reads the picked file in chunks so the progress bar is real work, not a timer. */
export async function readInChunks(
    file: File,
    onProgress: (loaded: number, total: number) => void,
    isCancelled: () => boolean,
): Promise<Blob | null> {
    const CHUNK = 1 << 20; // 1 MB
    const parts: BlobPart[] = [];
    let loaded = 0;
    while (loaded < file.size) {
        if (isCancelled()) return null;
        const slice = file.slice(loaded, Math.min(loaded + CHUNK, file.size));
        const buf = await slice.arrayBuffer();
        parts.push(buf);
        loaded += buf.byteLength;
        onProgress(loaded, file.size);
        // let the browser paint between chunks
        await new Promise((r) => setTimeout(r, 16));
    }
    if (isCancelled()) return null;
    return new Blob(parts, { type: file.type || 'video/mp4' });
}

/* Duration and a first-frame thumbnail, read from the file itself. */
export function probeVideo(file: File): Promise<{ duration: number; thumb: string; width: number; height: number }> {
    return new Promise((resolve) => {
        const url = URL.createObjectURL(file);
        const el = document.createElement('video');
        el.preload = 'metadata';
        el.muted = true;
        el.playsInline = true;
        el.src = url;
        const done = (out: { duration: number; thumb: string; width: number; height: number }) => {
            URL.revokeObjectURL(url);
            resolve(out);
        };
        el.onloadeddata = () => {
            try { el.currentTime = Math.min(0.2, (el.duration || 1) / 2); } catch (e) { /* ignore */ }
        };
        el.onseeked = () => {
            try {
                const w = 480;
                const h = Math.round((el.videoHeight || 270) / (el.videoWidth || 480) * w) || 270;
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                if (ctx) ctx.drawImage(el, 0, 0, w, h);
                done({ duration: el.duration || 0, thumb: canvas.toDataURL('image/jpeg', 0.72), width: el.videoWidth, height: el.videoHeight });
            } catch (e) {
                done({ duration: el.duration || 0, thumb: '', width: el.videoWidth, height: el.videoHeight });
            }
        };
        el.onerror = () => done({ duration: 0, thumb: '', width: 0, height: 0 });
        // Safety net if the browser never fires seeked.
        setTimeout(() => done({ duration: el.duration || 0, thumb: '', width: el.videoWidth, height: el.videoHeight }), 6000);
    });
}
