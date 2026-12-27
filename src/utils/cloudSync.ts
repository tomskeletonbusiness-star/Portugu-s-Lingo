import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db as firestoreDb,
  googleProvider,
  handleFirestoreError,
  isFirestorePermissionError,
  OperationType,
} from '../firebase.ts';
import { isNativeCapacitorApp } from './otaUpdater.ts';
import {
  CURRENT_APP_VERSION,
  CURRENT_SCHEMA_VERSION,
  mergeSyncedDatabases,
  migrateDatabase,
} from '../storage/migrations.ts';
import { AppProgressDatabase } from '../types/learning.ts';
import {
  CloudSyncAuditAction,
  CloudUserSummary,
  LocalSyncRegistryEntry,
  PendingOfflineSyncItem,
  SyncActionType,
} from '../types/sync.ts';

export const SYNC_REGISTRY_STORAGE_KEY = 'portugues_sync_registry_v1';
export const PENDING_SYNC_STORAGE_KEY = 'portugues_sync_pending_v1';
const MAX_REGISTRY_ENTRIES = 40;

export function detectDeviceLabel(): string {
  if (typeof window === 'undefined') return 'PC';
  if (window.__PORTUGUES_OFFLINE_HTML__ || window.location.protocol === 'file:') {
    return 'Archivo Offline';
  }
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isMobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const isNarrow = window.innerWidth > 0 && window.innerWidth < 768;
  return isMobileUa || isNarrow ? 'Teléfono' : 'PC';
}

export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

export function summarizeDatabaseMetrics(appDb: AppProgressDatabase): {
  wordsStudiedCount: number;
  wordsMasteredCount: number;
  evaluationsCount: number;
  summaryText: string;
} {
  const records = Object.values(appDb.wordProgress);
  const wordsStudiedCount = Math.min(
    5000,
    records.filter((r) => r.studied || r.mastered).length
  );
  const wordsMasteredCount = Math.min(5000, records.filter((r) => r.mastered).length);
  const evaluationsCount = Math.min(5000, appDb.evaluationHistory.length);
  const summaryText = `${wordsStudiedCount} palabras estudiadas · ${wordsMasteredCount} dominadas · ${evaluationsCount} evaluaciones`;
  return {
    wordsStudiedCount,
    wordsMasteredCount,
    evaluationsCount,
    summaryText: summaryText.slice(0, 300),
  };
}

export function clampMapEntries<T>(
  record: Record<string, T>,
  maxKeys: number
): Record<string, T> {
  const entries = Object.entries(record);
  if (entries.length <= maxKeys) return record;
  return Object.fromEntries(entries.slice(0, maxKeys));
}

export function buildFirestoreProgressPayload(
  userId: string,
  appDb: AppProgressDatabase,
  deviceLabel: string
) {
  const migrated = migrateDatabase(appDb);
  const clampedWords = clampMapEntries(migrated.wordProgress, 2000);
  const clampedNotes = clampMapEntries(migrated.notes, 1000);

  return stripUndefinedDeep({
    ownerId: userId,
    schemaVersion: Math.min(20, Math.max(1, Math.round(CURRENT_SCHEMA_VERSION))),
    appVersion: CURRENT_APP_VERSION.slice(0, 32),
    clientUpdatedAt: (appDb.updatedAt || new Date().toISOString()).slice(0, 64),
    sourceDevice: (deviceLabel || 'PC').slice(0, 64),
    library: {
      words: migrated.library.words.slice(0, 2000),
      expressions: migrated.library.expressions.slice(0, 1000),
      verbs: migrated.library.verbs.slice(0, 500),
      rules: migrated.library.rules.slice(0, 500),
      pendingCategories: migrated.library.pendingCategories.slice(0, 100),
      pendingWords: migrated.library.pendingWords.slice(0, 2000),
      reducedMotion: Boolean(migrated.library.reducedMotion),
      audioSettings: {
        rate: Number(migrated.library.audioSettings.rate),
        volume: Number(migrated.library.audioSettings.volume),
        preferredVoiceURI: String(migrated.library.audioSettings.preferredVoiceURI || '').slice(
          0,
          200
        ),
        autoSpeakOnAnswer: Boolean(migrated.library.audioSettings.autoSpeakOnAnswer),
        smartRepeatMode: Boolean(migrated.library.audioSettings.smartRepeatMode),
      },
      masterySettings: {
        passThresholdPercent: Math.round(migrated.library.masterySettings.passThresholdPercent),
        masteryCorrectStreak: Math.round(migrated.library.masterySettings.masteryCorrectStreak),
        accentToleranceInManual: Boolean(
          migrated.library.masterySettings.accentToleranceInManual
        ),
      },
    },
    wordProgress: clampedWords,
    completedGrammarIds: migrated.completedGrammarIds.slice(0, 500),
    completedRuleIds: migrated.completedRuleIds.slice(0, 500),
    practicedVerbIds: migrated.practicedVerbIds.slice(0, 500),
    evaluationHistory: migrated.evaluationHistory.slice(0, 350),
    failedQuestions: migrated.failedQuestions.slice(0, 350),
    collections: migrated.collections.slice(0, 200),
    notes: clampedNotes,
    studyHistory: migrated.studyHistory.slice(0, 350),
  });
}

export function readSyncRegistry(): LocalSyncRegistryEntry[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(SYNC_REGISTRY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_REGISTRY_ENTRIES);
  } catch {
    return [];
  }
}

export function writeSyncRegistry(entries: LocalSyncRegistryEntry[]): LocalSyncRegistryEntry[] {
  const bounded = entries.slice(0, MAX_REGISTRY_ENTRIES);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(SYNC_REGISTRY_STORAGE_KEY, JSON.stringify(bounded));
    } catch {
      // Ignore storage quota errors
    }
  }
  return bounded;
}

export function appendLocalSyncRegistryEntry(params: {
  action: SyncActionType;
  deviceLabel: string;
  appDb: AppProgressDatabase;
  syncedToCloud: boolean;
  customSummary?: string;
}): LocalSyncRegistryEntry[] {
  const metrics = summarizeDatabaseMetrics(params.appDb);
  const current = readSyncRegistry();
  const entry: LocalSyncRegistryEntry = {
    id: `reg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    action: params.action,
    deviceLabel: params.deviceLabel,
    appVersion: CURRENT_APP_VERSION,
    summary: params.customSummary ?? metrics.summaryText,
    wordsStudiedCount: metrics.wordsStudiedCount,
    wordsMasteredCount: metrics.wordsMasteredCount,
    evaluationsCount: metrics.evaluationsCount,
    syncedToCloud: params.syncedToCloud,
  };
  return writeSyncRegistry([entry, ...current]);
}

export function mergeCloudLogsWithLocalRegistry(
  localEntries: LocalSyncRegistryEntry[],
  cloudEntries: LocalSyncRegistryEntry[]
): LocalSyncRegistryEntry[] {
  const map = new Map<string, LocalSyncRegistryEntry>();
  for (const item of [...cloudEntries, ...localEntries]) {
    const prev = map.get(item.id);
    if (!prev || (!prev.syncedToCloud && item.syncedToCloud)) {
      map.set(item.id, item);
    }
  }
  const merged = Array.from(map.values()).sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp)
  );
  return writeSyncRegistry(merged);
}

export function readPendingOfflineSync(): PendingOfflineSyncItem | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(PENDING_SYNC_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingOfflineSyncItem;
    return parsed && typeof parsed.digest === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

export function setPendingOfflineSync(item: PendingOfflineSyncItem): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(PENDING_SYNC_STORAGE_KEY, JSON.stringify(item));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearPendingOfflineSync(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(PENDING_SYNC_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

interface SocialLoginPluginLike {
  initialize: (options: {
    google: { webClientId: string; mode?: 'online' | 'offline' };
  }) => Promise<unknown>;
  login: (options: {
    provider: 'google';
    options?: { scopes?: string[] };
  }) => Promise<{
    result?: { idToken?: string | null };
    authentication?: { idToken?: string | null };
  }>;
  logout: (options: { provider: 'google' }) => Promise<unknown>;
}

let socialLoginInitialized = false;

function getSocialLoginPlugin(): SocialLoginPluginLike | null {
  if (typeof window === 'undefined') return null;
  const cap = (window as unknown as {
    Capacitor?: {
      Plugins?: Record<string, unknown>;
      registerPlugin?: (name: string) => unknown;
    };
  }).Capacitor;
  if (!cap) return null;

  const direct = cap.Plugins?.SocialLogin as Partial<SocialLoginPluginLike> | undefined;
  if (direct && typeof direct.initialize === 'function' && typeof direct.login === 'function') {
    return direct as SocialLoginPluginLike;
  }

  if (typeof cap.registerPlugin === 'function') {
    try {
      const reg = cap.registerPlugin('SocialLogin') as Partial<SocialLoginPluginLike> | undefined;
      if (reg && typeof reg.initialize === 'function' && typeof reg.login === 'function') {
        return reg as SocialLoginPluginLike;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export async function signInWithGoogleSync(): Promise<CloudUserSummary> {
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    throw new Error(
      'El inicio de sesión con Google requiere abrir la aplicación desde el enlace web o App instalada (no desde archivo local).'
    );
  }

  if (isNativeCapacitorApp()) {
    const socialLogin = getSocialLoginPlugin();
    const webClientId = firebaseConfig.oAuthClientId;
    if (!socialLogin || !webClientId) {
      throw new Error(
        'Falta el módulo nativo de Google Sign-In en este APK. Actualiza al APK más reciente compilado en GitHub Actions.'
      );
    }

    try {
      if (!socialLoginInitialized) {
        await socialLogin.initialize({
          google: { webClientId, mode: 'online' },
        });
        socialLoginInitialized = true;
      }

      const res = await socialLogin.login({
        provider: 'google',
        options: { scopes: ['email', 'profile'] },
      });
      const idToken = res?.result?.idToken || res?.authentication?.idToken;
      if (!idToken) {
        throw new Error('Google no devolvió un token de sesión válido.');
      }

      const credential = GoogleAuthProvider.credential(idToken);
      const cred = await signInWithCredential(auth, credential);
      const user = cred.user;
      return {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || user.email?.split('@')[0] || 'Estudiante',
        emailVerified: Boolean(user.emailVerified),
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/cancel|dismiss/i.test(msg)) {
        throw new Error('Inicio de sesión cancelado.');
      }
      if (/SHA|developer|10:|GetCredential|not set up|28444|reauth/i.test(msg)) {
        throw new Error(
          'Falta registrar la huella SHA-1 de este APK en Firebase Console (athletic-wind-mm2sj → Configuración → Português Autodidata → Agregar huella digital). Puedes copiarla del log de GitHub Actions (Build Android APK).'
        );
      }
      throw new Error(`No se pudo iniciar sesión con Google en el APK: ${msg.slice(0, 140)}`);
    }
  }

  try {
    const cred = await signInWithPopup(auth, googleProvider);
    const user = cred.user;
    return {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || user.email?.split('@')[0] || 'Estudiante',
      emailVerified: Boolean(user.emailVerified),
    };
  } catch (err) {
    const code = (err as { code?: string })?.code ?? '';
    const msg = err instanceof Error ? err.message : String(err);
    if (code === 'auth/unauthorized-domain' || msg.includes('auth/unauthorized-domain')) {
      throw new Error(
        'Este dominio no está autorizado en Firebase Auth (auth/unauthorized-domain). Agrégalo en Firebase Console → Authentication → Settings → Authorized domains, o usa el guardado local / copia de respaldo.'
      );
    }
    if (code === 'auth/popup-blocked' || msg.includes('popup-blocked')) {
      throw new Error(
        'Tu navegador bloqueó la ventana de Google. Permite las ventanas emergentes o abre la app desde Chrome.'
      );
    }
    if (code === 'auth/operation-not-supported-in-this-environment') {
      throw new Error(
        'Este entorno no admite ventanas emergentes de Google. Tu progreso se sigue guardando localmente.'
      );
    }
    throw err;
  }
}

export async function signOutGoogleSync(): Promise<void> {
  if (isNativeCapacitorApp()) {
    const socialLogin = getSocialLoginPlugin();
    if (socialLogin) {
      await socialLogin.logout({ provider: 'google' }).catch(() => {});
    }
  }
  await signOut(auth);
}

export async function upsertCloudUserProfile(
  user: CloudUserSummary,
  deviceLabel: string
): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(firestoreDb, 'users', user.uid);
  let exists = false;
  try {
    const snap = await getDoc(ref);
    exists = snap.exists();
  } catch (error) {
    if (isFirestorePermissionError(error)) {
      handleFirestoreError(error, OperationType.GET, path);
    }
    throw error;
  }

  const profileFields = {
    email: (user.email || 'estudiante@local.app').slice(0, 254),
    displayName: (user.displayName || user.email.split('@')[0] || 'Estudiante').slice(0, 120),
    deviceLabel: (deviceLabel || 'PC').slice(0, 64),
    appVersion: CURRENT_APP_VERSION.slice(0, 32),
    schemaVersion: Math.round(CURRENT_SCHEMA_VERSION),
    updatedAt: serverTimestamp(),
  };

  try {
    if (!exists) {
      await setDoc(ref, {
        uid: user.uid,
        ...profileFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, profileFields);
    }
  } catch (error) {
    if (isFirestorePermissionError(error)) {
      handleFirestoreError(error, exists ? OperationType.UPDATE : OperationType.CREATE, path);
    }
    throw error;
  }
}

export async function fetchCloudProgressSnapshot(
  userId: string
): Promise<AppProgressDatabase | null> {
  const path = `users/${userId}/progress/main`;
  const ref = doc(firestoreDb, 'users', userId, 'progress', 'main');
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const raw = snap.data() as Record<string, unknown>;
    const migrated = migrateDatabase({
      ...raw,
      updatedAt:
        typeof raw.clientUpdatedAt === 'string'
          ? raw.clientUpdatedAt
          : new Date().toISOString(),
    });
    if (typeof raw.clientUpdatedAt === 'string') {
      migrated.updatedAt = raw.clientUpdatedAt;
    }
    return migrated;
  } catch (error) {
    if (isFirestorePermissionError(error)) {
      handleFirestoreError(error, OperationType.GET, path);
    }
    throw error;
  }
}

export async function pushCloudProgressSnapshot(
  userId: string,
  appDb: AppProgressDatabase,
  deviceLabel: string
): Promise<void> {
  const path = `users/${userId}/progress/main`;
  const ref = doc(firestoreDb, 'users', userId, 'progress', 'main');
  let exists = false;
  try {
    const snap = await getDoc(ref);
    exists = snap.exists();
  } catch (error) {
    if (isFirestorePermissionError(error)) {
      handleFirestoreError(error, OperationType.GET, path);
    }
    throw error;
  }

  const payload = buildFirestoreProgressPayload(userId, appDb, deviceLabel);

  try {
    if (!exists) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { ownerId: _owner, ...updatePayload } = payload;
      void _owner;
      await updateDoc(ref, {
        ...updatePayload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (isFirestorePermissionError(error)) {
      handleFirestoreError(error, exists ? OperationType.UPDATE : OperationType.CREATE, path);
    }
    throw error;
  }
}

export async function writeCloudSyncAuditEntry(
  userId: string,
  action: CloudSyncAuditAction,
  appDb: AppProgressDatabase,
  deviceLabel: string
): Promise<LocalSyncRegistryEntry> {
  const logId = `sync_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `users/${userId}/syncLogs/${logId}`;
  const metrics = summarizeDatabaseMetrics(appDb);
  const clientTimestamp = new Date().toISOString();

  const docData = {
    ownerId: userId,
    action,
    deviceLabel: (deviceLabel || 'PC').slice(0, 64),
    appVersion: CURRENT_APP_VERSION.slice(0, 32),
    summary: metrics.summaryText,
    wordsStudiedCount: metrics.wordsStudiedCount,
    wordsMasteredCount: metrics.wordsMasteredCount,
    evaluationsCount: metrics.evaluationsCount,
    clientTimestamp,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(firestoreDb, 'users', userId, 'syncLogs', logId), docData);
  } catch (error) {
    if (isFirestorePermissionError(error)) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
    throw error;
  }

  return {
    id: logId,
    timestamp: clientTimestamp,
    action,
    deviceLabel: docData.deviceLabel,
    appVersion: docData.appVersion,
    summary: docData.summary,
    wordsStudiedCount: docData.wordsStudiedCount,
    wordsMasteredCount: docData.wordsMasteredCount,
    evaluationsCount: docData.evaluationsCount,
    syncedToCloud: true,
  };
}

export async function fetchCloudSyncLogs(
  userId: string
): Promise<LocalSyncRegistryEntry[]> {
  const path = `users/${userId}/syncLogs`;
  try {
    const q = query(
      collection(firestoreDb, 'users', userId, 'syncLogs'),
      where('ownerId', '==', userId),
      limit(40)
    );
    const snap = await getDocs(q);
    const rows: LocalSyncRegistryEntry[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        timestamp:
          typeof data.clientTimestamp === 'string'
            ? data.clientTimestamp
            : new Date().toISOString(),
        action:
          typeof data.action === 'string'
            ? (data.action as SyncActionType)
            : 'cloud_push',
        deviceLabel: typeof data.deviceLabel === 'string' ? data.deviceLabel : 'PC',
        appVersion: typeof data.appVersion === 'string' ? data.appVersion : CURRENT_APP_VERSION,
        summary: typeof data.summary === 'string' ? data.summary : '',
        wordsStudiedCount:
          typeof data.wordsStudiedCount === 'number' ? data.wordsStudiedCount : 0,
        wordsMasteredCount:
          typeof data.wordsMasteredCount === 'number' ? data.wordsMasteredCount : 0,
        evaluationsCount:
          typeof data.evaluationsCount === 'number' ? data.evaluationsCount : 0,
        syncedToCloud: true,
      };
    });
    rows.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    return rows.slice(0, MAX_REGISTRY_ENTRIES);
  } catch (error) {
    if (isFirestorePermissionError(error)) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
    throw error;
  }
}

export async function synchronizeLocalAndCloud(params: {
  user: CloudUserSummary;
  localDb: AppProgressDatabase;
  action: CloudSyncAuditAction;
  deviceLabel: string;
}): Promise<{
  mergedDb: AppProgressDatabase;
  logs: LocalSyncRegistryEntry[];
}> {
  await upsertCloudUserProfile(params.user, params.deviceLabel);
  const cloudDb = await fetchCloudProgressSnapshot(params.user.uid);
  const mergedDb = cloudDb
    ? mergeSyncedDatabases(params.localDb, cloudDb)
    : migrateDatabase(params.localDb);

  await pushCloudProgressSnapshot(params.user.uid, mergedDb, params.deviceLabel);
  const auditEntry = await writeCloudSyncAuditEntry(
    params.user.uid,
    cloudDb && params.action === 'cloud_push' ? 'cloud_merge' : params.action,
    mergedDb,
    params.deviceLabel
  );
  const cloudLogs = await fetchCloudSyncLogs(params.user.uid);
  const localLogs = readSyncRegistry();
  const mergedLogs = mergeCloudLogsWithLocalRegistry([auditEntry, ...localLogs], cloudLogs);
  clearPendingOfflineSync();

  return {
    mergedDb,
    logs: mergedLogs,
  };
}
