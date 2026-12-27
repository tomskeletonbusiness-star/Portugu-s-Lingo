export type SyncConnectionStatus =
  | 'local_only'
  | 'connecting'
  | 'synced'
  | 'syncing'
  | 'offline_pending'
  | 'error';

export type SyncActionType =
  | 'local_save'
  | 'offline_queued'
  | 'cloud_push'
  | 'cloud_merge'
  | 'offline_flushed'
  | 'manual_sync'
  | 'backup_restore';

export type CloudSyncAuditAction =
  | 'cloud_push'
  | 'cloud_merge'
  | 'offline_flushed'
  | 'manual_sync';

export interface LocalSyncRegistryEntry {
  id: string;
  timestamp: string;
  action: SyncActionType;
  deviceLabel: string;
  appVersion: string;
  summary: string;
  wordsStudiedCount: number;
  wordsMasteredCount: number;
  evaluationsCount: number;
  syncedToCloud: boolean;
}

export interface PendingOfflineSyncItem {
  queuedAt: string;
  digest: string;
  deviceLabel: string;
  summary: string;
}

export interface CloudUserSummary {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
}
