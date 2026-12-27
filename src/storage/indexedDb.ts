import {
  AppProgressDatabase,
  CustomCollection,
  EvaluationAttempt,
  FailedQuestionEntry,
  StudyHistoryEvent,
  WordLearningRecord,
} from '../types/learning';
import {
  CURRENT_APP_VERSION,
  CURRENT_SCHEMA_VERSION,
  createInitialDatabase,
  mergeOrPickLatestDatabase,
  migrateDatabase,
} from './migrations';

declare global {
  interface Window {
    __PORTUGUES_EMBEDDED_DB__?: unknown;
    __PORTUGUES_OFFLINE_HTML__?: boolean;
  }
}

export const IDB_NAME = 'PortuguesAutodidataDB';
export const IDB_VERSION = 2;
export const LEGACY_LOCAL_STORAGE_KEY = 'portugues_autodidata_library_v1';
export const FALLBACK_DB_STORAGE_KEY = 'portugues_autodidata_db_fallback_v2';

const STORES = {
  meta: 'meta',
  profile: 'profile',
  wordProgress: 'wordProgress',
  evaluations: 'evaluations',
  failedQuestions: 'failedQuestions',
  collections: 'collections',
  notes: 'notes',
  studyHistory: 'studyHistory',
} as const;

function readEmbeddedProgressDb(): unknown {
  if (typeof window === 'undefined') return null;
  if (window.__PORTUGUES_EMBEDDED_DB__ && typeof window.__PORTUGUES_EMBEDDED_DB__ === 'object') {
    return window.__PORTUGUES_EMBEDDED_DB__;
  }
  return null;
}

function readLegacyLibrary(): unknown {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(LEGACY_LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readFallbackDb(): unknown {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(FALLBACK_DB_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeFallbackDb(db: AppProgressDatabase): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(FALLBACK_DB_STORAGE_KEY, JSON.stringify(db));
    window.localStorage.setItem(LEGACY_LOCAL_STORAGE_KEY, JSON.stringify(db.library));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      const storeNames = Object.values(STORES);
      for (const name of storeNames) {
        if (!db.objectStoreNames.contains(name)) {
          if (name === STORES.wordProgress) {
            db.createObjectStore(name, { keyPath: 'wordId' });
          } else if (
            name === STORES.evaluations ||
            name === STORES.failedQuestions ||
            name === STORES.collections ||
            name === STORES.studyHistory
          ) {
            db.createObjectStore(name, { keyPath: 'id' });
          } else {
            db.createObjectStore(name);
          }
        }
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

function getAllFromStore<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

function getKeyFromStore<T>(db: IDBDatabase, storeName: string, key: string): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

function getAllEntriesFromStore(db: IDBDatabase, storeName: string): Promise<Record<string, string>> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const result: Record<string, string> = {};
    const req = store.openCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        if (typeof cursor.key === 'string' && typeof cursor.value === 'string') {
          result[cursor.key] = cursor.value;
        }
        cursor.continue();
      } else {
        resolve(result);
      }
    };
    req.onerror = () => reject(req.error);
  });
}

export async function loadProgressDatabase(): Promise<{
  database: AppProgressDatabase;
  backend: 'indexeddb' | 'local-fallback';
  migratedFromVersion: number | null;
}> {
  const legacyLib = readLegacyLibrary();
  const fallbackRaw = readFallbackDb();
  const embeddedRaw = readEmbeddedProgressDb();
  const embeddedDb = embeddedRaw ? migrateDatabase(embeddedRaw) : null;

  try {
    const idb = await openDatabase();
    const [
      metaVersion,
      metaAppVersion,
      metaCreatedAt,
      metaUpdatedAt,
      library,
      completedGrammarIds,
      completedRuleIds,
      practicedVerbIds,
      wordRecords,
      evaluations,
      failedQuestions,
      collections,
      notes,
      studyHistory,
    ] = await Promise.all([
      getKeyFromStore<number>(idb, STORES.meta, 'schemaVersion'),
      getKeyFromStore<string>(idb, STORES.meta, 'appVersion'),
      getKeyFromStore<string>(idb, STORES.meta, 'createdAt'),
      getKeyFromStore<string>(idb, STORES.meta, 'updatedAt'),
      getKeyFromStore<AppProgressDatabase['library']>(idb, STORES.profile, 'library'),
      getKeyFromStore<string[]>(idb, STORES.profile, 'completedGrammarIds'),
      getKeyFromStore<string[]>(idb, STORES.profile, 'completedRuleIds'),
      getKeyFromStore<string[]>(idb, STORES.profile, 'practicedVerbIds'),
      getAllFromStore<WordLearningRecord>(idb, STORES.wordProgress),
      getAllFromStore<EvaluationAttempt>(idb, STORES.evaluations),
      getAllFromStore<FailedQuestionEntry>(idb, STORES.failedQuestions),
      getAllFromStore<CustomCollection>(idb, STORES.collections),
      getAllEntriesFromStore(idb, STORES.notes),
      getAllFromStore<StudyHistoryEvent>(idb, STORES.studyHistory),
    ]);

    idb.close();

    const hasIdbData =
      metaVersion !== undefined ||
      library !== undefined ||
      wordRecords.length > 0 ||
      evaluations.length > 0;

    if (!hasIdbData) {
      const hasLocalFallback = Boolean(fallbackRaw || legacyLib);
      const localMigrated = hasLocalFallback ? migrateDatabase(fallbackRaw, legacyLib) : createInitialDatabase();
      const hydrated = embeddedDb
        ? hasLocalFallback
          ? mergeOrPickLatestDatabase(localMigrated, embeddedDb)
          : embeddedDb
        : localMigrated;
      await saveProgressDatabase(hydrated);
      return {
        database: hydrated,
        backend: 'indexeddb',
        migratedFromVersion: legacyLib ? 1 : null,
      };
    }

    const wordProgress: Record<string, WordLearningRecord> = {};
    for (const rec of wordRecords) {
      wordProgress[rec.wordId] = rec;
    }

    // Sort descending by date for UI convenience
    evaluations.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    studyHistory.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    failedQuestions.sort((a, b) => b.lastFailedAt.localeCompare(a.lastFailedAt));

    const assembled: AppProgressDatabase = {
      schemaVersion: metaVersion ?? 1,
      appVersion: metaAppVersion ?? CURRENT_APP_VERSION,
      createdAt: metaCreatedAt ?? new Date().toISOString(),
      updatedAt: metaUpdatedAt ?? new Date().toISOString(),
      library: library ?? createInitialDatabase().library,
      wordProgress,
      completedGrammarIds: completedGrammarIds ?? [],
      completedRuleIds: completedRuleIds ?? [],
      practicedVerbIds: practicedVerbIds ?? [],
      evaluationHistory: evaluations,
      failedQuestions,
      collections,
      notes,
      studyHistory,
    };

    const migrated = migrateDatabase(assembled, legacyLib);
    // Keep original updatedAt when comparing against embedded snapshot
    migrated.updatedAt = metaUpdatedAt ?? migrated.updatedAt;
    const merged = embeddedDb ? mergeOrPickLatestDatabase(migrated, embeddedDb) : migrated;
    const needsIdbSave =
      (metaVersion ?? 1) < CURRENT_SCHEMA_VERSION ||
      (embeddedDb !== null && merged !== migrated);

    if (needsIdbSave) {
      await saveProgressDatabase(merged);
      return {
        database: merged,
        backend: 'indexeddb',
        migratedFromVersion: (metaVersion ?? 1) < CURRENT_SCHEMA_VERSION ? (metaVersion ?? 1) : null,
      };
    }

    writeFallbackDb(merged);
    return {
      database: merged,
      backend: 'indexeddb',
      migratedFromVersion: null,
    };
  } catch {
    const hasLocalFallback = Boolean(fallbackRaw || legacyLib);
    const localMigrated = hasLocalFallback ? migrateDatabase(fallbackRaw, legacyLib) : createInitialDatabase();
    const merged = embeddedDb
      ? hasLocalFallback
        ? mergeOrPickLatestDatabase(localMigrated, embeddedDb)
        : embeddedDb
      : localMigrated;
    writeFallbackDb(merged);
    return {
      database: merged,
      backend: 'local-fallback',
      migratedFromVersion: legacyLib ? 1 : null,
    };
  }
}

export async function saveProgressDatabase(dbState: AppProgressDatabase): Promise<void> {
  const stamped: AppProgressDatabase = {
    ...dbState,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    appVersion: CURRENT_APP_VERSION,
    updatedAt: new Date().toISOString(),
  };

  writeFallbackDb(stamped);

  try {
    const idb = await openDatabase();
    const storeNames = Object.values(STORES);
    const tx = idb.transaction(storeNames, 'readwrite');

    const meta = tx.objectStore(STORES.meta);
    meta.put(stamped.schemaVersion, 'schemaVersion');
    meta.put(stamped.appVersion, 'appVersion');
    meta.put(stamped.createdAt, 'createdAt');
    meta.put(stamped.updatedAt, 'updatedAt');

    const profile = tx.objectStore(STORES.profile);
    profile.put(stamped.library, 'library');
    profile.put(stamped.completedGrammarIds, 'completedGrammarIds');
    profile.put(stamped.completedRuleIds, 'completedRuleIds');
    profile.put(stamped.practicedVerbIds, 'practicedVerbIds');

    const wpStore = tx.objectStore(STORES.wordProgress);
    wpStore.clear();
    for (const rec of Object.values(stamped.wordProgress)) {
      wpStore.put(rec);
    }

    const evalStore = tx.objectStore(STORES.evaluations);
    evalStore.clear();
    for (const ev of stamped.evaluationHistory) {
      evalStore.put(ev);
    }

    const failStore = tx.objectStore(STORES.failedQuestions);
    failStore.clear();
    for (const fq of stamped.failedQuestions) {
      failStore.put(fq);
    }

    const colStore = tx.objectStore(STORES.collections);
    colStore.clear();
    for (const col of stamped.collections) {
      colStore.put(col);
    }

    const notesStore = tx.objectStore(STORES.notes);
    notesStore.clear();
    for (const [k, v] of Object.entries(stamped.notes)) {
      notesStore.put(v, k);
    }

    const histStore = tx.objectStore(STORES.studyHistory);
    histStore.clear();
    for (const ev of stamped.studyHistory.slice(0, 300)) {
      histStore.put(ev);
    }

    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    idb.close();
  } catch {
    // Fallback storage already persisted
  }
}

export async function repairOfflineAppCache(): Promise<{
  ok: boolean;
  message: string;
}> {
  try {
    if (typeof window !== 'undefined' && 'caches' in window) {
      const cacheNames = await window.caches.keys();
      await Promise.all(cacheNames.map((name) => window.caches.delete(name)));
    }
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update()));
    }
    return {
      ok: true,
      message:
        'Caché local de la aplicación reparada sin tocar tu progreso ni tus copias guardadas. Recarga cuando tengas conexión para actualizar los archivos del programa.',
    };
  } catch {
    return {
      ok: false,
      message:
        'No se pudo limpiar la caché del navegador automáticamente, pero tus datos en IndexedDB permanecen intactos.',
    };
  }
}
