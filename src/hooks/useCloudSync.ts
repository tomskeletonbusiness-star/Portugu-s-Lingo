import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  auth,
  db as firestoreDb,
  handleFirestoreError,
  isFirestorePermissionError,
  OperationType,
} from '../firebase';
import {
  computeDatabaseSyncDigest,
  mergeSyncedDatabases,
  migrateDatabase,
} from '../storage/migrations';
import { AppProgressDatabase } from '../types/learning';
import {
  CloudUserSummary,
  LocalSyncRegistryEntry,
  PendingOfflineSyncItem,
  SyncActionType,
  SyncConnectionStatus,
} from '../types/sync';
import {
  appendLocalSyncRegistryEntry,
  clearPendingOfflineSync,
  detectDeviceLabel,
  fetchCloudSyncLogs,
  mergeCloudLogsWithLocalRegistry,
  readPendingOfflineSync,
  readSyncRegistry,
  setPendingOfflineSync,
  signInWithGoogleSync,
  signOutGoogleSync,
  summarizeDatabaseMetrics,
  synchronizeLocalAndCloud,
} from '../utils/cloudSync';

interface UseCloudSyncOptions {
  db: AppProgressDatabase;
  hydrated: boolean;
  isOnline: boolean;
  onAdoptMergedDb: (nextDb: AppProgressDatabase) => void;
}

export function useCloudSync({
  db,
  hydrated,
  isOnline,
  onAdoptMergedDb,
}: UseCloudSyncOptions) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<CloudUserSummary | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncConnectionStatus>(() =>
    readPendingOfflineSync() ? 'offline_pending' : 'local_only'
  );
  const [syncRegistry, setSyncRegistry] = useState<LocalSyncRegistryEntry[]>(() =>
    readSyncRegistry()
  );
  const [pendingOffline, setPendingOffline] = useState<PendingOfflineSyncItem | null>(() =>
    readPendingOfflineSync()
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [deviceLabel] = useState<string>(() => detectDeviceLabel());

  const latestDbRef = useRef(db);
  latestDbRef.current = db;
  const lastCloudDigestRef = useRef<string>('');
  const lastLocalLoggedDigestRef = useRef<string>('');
  const syncingLockRef = useRef(false);
  const initialConnectMergedRef = useRef<string | null>(null);

  const runSync = useCallback(
    async (
      action: 'cloud_push' | 'cloud_merge' | 'offline_flushed' | 'manual_sync',
      targetUser: CloudUserSummary
    ) => {
      if (syncingLockRef.current || !targetUser.emailVerified) return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        const digest = computeDatabaseSyncDigest(latestDbRef.current);
        const metrics = summarizeDatabaseMetrics(latestDbRef.current);
        const pendingItem: PendingOfflineSyncItem = {
          queuedAt: new Date().toISOString(),
          digest,
          deviceLabel,
          summary: metrics.summaryText,
        };
        setPendingOfflineSync(pendingItem);
        setPendingOffline(pendingItem);
        setSyncStatus('offline_pending');
        return;
      }

      syncingLockRef.current = true;
      setSyncStatus('syncing');
      setSyncError(null);

      try {
        const result = await synchronizeLocalAndCloud({
          user: targetUser,
          localDb: latestDbRef.current,
          action,
          deviceLabel,
        });
        const mergedDigest = computeDatabaseSyncDigest(result.mergedDb);
        lastCloudDigestRef.current = mergedDigest;
        lastLocalLoggedDigestRef.current = mergedDigest;

        if (mergedDigest !== computeDatabaseSyncDigest(latestDbRef.current)) {
          onAdoptMergedDb(result.mergedDb);
        }

        setSyncRegistry(result.logs);
        setPendingOffline(null);
        setLastSyncedAt(new Date().toISOString());
        setSyncStatus('synced');
      } catch (error) {
        if (isFirestorePermissionError(error)) {
          setSyncStatus('error');
          setSyncError(
            'Permisos insuficientes en Firestore. Revisa que tu cuenta de Google tenga correo verificado.'
          );
          throw error;
        }
        const digest = computeDatabaseSyncDigest(latestDbRef.current);
        const metrics = summarizeDatabaseMetrics(latestDbRef.current);
        const pendingItem: PendingOfflineSyncItem = {
          queuedAt: new Date().toISOString(),
          digest,
          deviceLabel,
          summary: metrics.summaryText,
        };
        setPendingOfflineSync(pendingItem);
        setPendingOffline(pendingItem);
        setSyncStatus('offline_pending');
        setSyncError('Sin conexión estable ahora. Guardado localmente en cola para sincronizar.');
      } finally {
        syncingLockRef.current = false;
      }
    },
    [deviceLabel, onAdoptMergedDb]
  );

  // Subscribe to Firebase Auth readiness
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
      setAuthReady(true);
      setUser(null);
      return;
    }

    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setAuthReady(true);
      if (fbUser) {
        setUser({
          uid: fbUser.uid,
          email: fbUser.email || '',
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Estudiante',
          emailVerified: Boolean(fbUser.emailVerified),
        });
      } else {
        setUser(null);
        initialConnectMergedRef.current = null;
        lastCloudDigestRef.current = '';
        setSyncStatus(readPendingOfflineSync() ? 'offline_pending' : 'local_only');
      }
    });
    return unsub;
  }, []);

  // Initial merge when hydrated & signed in + fetch cloud logs
  useEffect(() => {
    if (!authReady || !hydrated || !user) return;
    if (!user.emailVerified) {
      setSyncStatus('error');
      setSyncError('Tu cuenta de Google requiere correo verificado para sincronizar en la nube.');
      return;
    }
    if (initialConnectMergedRef.current === user.uid) return;
    initialConnectMergedRef.current = user.uid;

    const hadPending = Boolean(readPendingOfflineSync());
    void runSync(hadPending ? 'offline_flushed' : 'cloud_merge', user);
  }, [authReady, hydrated, user, runSync]);

  // Live cross-device listener (PC <-> Phone) strictly gated on authReady && uid
  useEffect(() => {
    const uid = user?.uid;
    if (!authReady || !hydrated || !uid || !user?.emailVerified) return;
    if (typeof window !== 'undefined' && window.location.protocol === 'file:') return;

    const snapshotPath = `users/${uid}/progress/main`;
    const ref = doc(firestoreDb, 'users', uid, 'progress', 'main');

    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) return;
        const raw = snap.data() as Record<string, unknown>;
        const cloudDb = migrateDatabase({
          ...raw,
          updatedAt:
            typeof raw.clientUpdatedAt === 'string'
              ? raw.clientUpdatedAt
              : new Date().toISOString(),
        });
        if (typeof raw.clientUpdatedAt === 'string') {
          cloudDb.updatedAt = raw.clientUpdatedAt;
        }
        const cloudDigest = computeDatabaseSyncDigest(cloudDb);
        if (cloudDigest === lastCloudDigestRef.current) return;

        const currentLocalDigest = computeDatabaseSyncDigest(latestDbRef.current);
        const merged = mergeSyncedDatabases(latestDbRef.current, cloudDb);
        const mergedDigest = computeDatabaseSyncDigest(merged);

        if (mergedDigest !== currentLocalDigest) {
          if (mergedDigest === cloudDigest) {
            lastCloudDigestRef.current = cloudDigest;
            lastLocalLoggedDigestRef.current = cloudDigest;
          }
          onAdoptMergedDb(merged);
          const updatedLogs = appendLocalSyncRegistryEntry({
            action: 'cloud_merge',
            deviceLabel:
              typeof raw.sourceDevice === 'string' ? raw.sourceDevice : 'Otro dispositivo',
            appDb: merged,
            syncedToCloud: true,
          });
          setSyncRegistry(updatedLogs);
          setLastSyncedAt(new Date().toISOString());
          setSyncStatus('synced');
        }
      },
      (error) => {
        if (isFirestorePermissionError(error)) {
          handleFirestoreError(error, OperationType.GET, snapshotPath);
        }
      }
    );

    return unsubscribe;
  }, [authReady, hydrated, user?.uid, user?.emailVerified, onAdoptMergedDb]);

  // Track every meaningful local DB change into Save/Sync Registry + queue or debounced cloud push
  useEffect(() => {
    if (!hydrated) return;
    const digest = computeDatabaseSyncDigest(db);
    if (!lastLocalLoggedDigestRef.current) {
      lastLocalLoggedDigestRef.current = digest;
      return;
    }
    if (digest === lastLocalLoggedDigestRef.current) return;
    lastLocalLoggedDigestRef.current = digest;

    const metrics = summarizeDatabaseMetrics(db);
    if (!user || !isOnline) {
      const pendingItem: PendingOfflineSyncItem = {
        queuedAt: new Date().toISOString(),
        digest,
        deviceLabel,
        summary: metrics.summaryText,
      };
      setPendingOfflineSync(pendingItem);
      setPendingOffline(pendingItem);
      setSyncStatus('offline_pending');
      const nextLogs = appendLocalSyncRegistryEntry({
        action: isOnline ? 'local_save' : 'offline_queued',
        deviceLabel,
        appDb: db,
        syncedToCloud: false,
      });
      setSyncRegistry(nextLogs);
      return;
    }

    if (digest === lastCloudDigestRef.current) return;

    const timer = window.setTimeout(() => {
      void runSync('cloud_push', user);
    }, 2000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [db, hydrated, user, isOnline, deviceLabel, runSync]);

  // Automatic flush when coming back online
  useEffect(() => {
    if (!isOnline || !authReady || !hydrated || !user || !user.emailVerified) return;
    const pending = readPendingOfflineSync();
    const currentDigest = computeDatabaseSyncDigest(latestDbRef.current);
    if (pending || (lastCloudDigestRef.current && currentDigest !== lastCloudDigestRef.current)) {
      void runSync('offline_flushed', user);
    }
  }, [isOnline, authReady, hydrated, user, runSync]);

  const handleSignIn = useCallback(async () => {
    setSyncError(null);
    setSyncStatus('connecting');
    try {
      const loggedIn = await signInWithGoogleSync();
      setUser(loggedIn);
      initialConnectMergedRef.current = null;
    } catch (error) {
      setSyncStatus(readPendingOfflineSync() ? 'offline_pending' : 'local_only');
      setSyncError(
        error instanceof Error
          ? error.message
          : 'No se pudo iniciar sesión con Google en este navegador.'
      );
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOutGoogleSync();
    setUser(null);
    clearPendingOfflineSync();
    setPendingOffline(null);
    setSyncError(null);
    setSyncStatus('local_only');
  }, []);

  const handleManualSync = useCallback(async () => {
    if (!user) {
      const nextLogs = appendLocalSyncRegistryEntry({
        action: 'local_save',
        deviceLabel,
        appDb: latestDbRef.current,
        syncedToCloud: false,
      });
      setSyncRegistry(nextLogs);
      return;
    }
    await runSync('manual_sync', user);
    try {
      const logs = await fetchCloudSyncLogs(user.uid);
      setSyncRegistry((prev) => mergeCloudLogsWithLocalRegistry(prev, logs));
    } catch {
      // Already handled cleanly inside runSync
    }
  }, [user, deviceLabel, runSync]);

  const recordLocalRegistryEvent = useCallback(
    (action: SyncActionType, customSummary?: string) => {
      const nextLogs = appendLocalSyncRegistryEntry({
        action,
        deviceLabel,
        appDb: latestDbRef.current,
        syncedToCloud: false,
        customSummary,
      });
      setSyncRegistry(nextLogs);
    },
    [deviceLabel]
  );

  return {
    authReady,
    user,
    syncStatus,
    syncRegistry,
    pendingOffline,
    lastSyncedAt,
    syncError,
    deviceLabel,
    signIn: handleSignIn,
    signOut: handleSignOut,
    manualSync: handleManualSync,
    recordLocalRegistryEvent,
  };
}
