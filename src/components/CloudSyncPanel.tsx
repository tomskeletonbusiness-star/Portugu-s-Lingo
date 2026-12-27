import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  History,
  Laptop,
  LogIn,
  LogOut,
  RefreshCw,
  Smartphone,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { LocalSyncRegistryEntry, SyncActionType, SyncConnectionStatus, CloudUserSummary } from '../types/sync';
import { getBuiltAppVersion, getCurrentNativeOtaVersion } from '../utils/otaUpdater';
import {
  applyAvailableUpdateNow,
  checkForAppUpdateNow,
  PwaUpdateState,
  subscribePwaUpdateState,
} from '../utils/pwa';
import { GlassCard } from './GlassCard';

export interface CloudSyncControllerProps {
  user: CloudUserSummary | null;
  authReady: boolean;
  syncStatus: SyncConnectionStatus;
  syncRegistry: LocalSyncRegistryEntry[];
  hasPendingOffline: boolean;
  lastSyncedAt: string | null;
  syncError: string | null;
  deviceLabel: string;
  isOnline: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onManualSync: () => Promise<void>;
  compact?: boolean;
}

const ACTION_LABELS: Record<SyncActionType, string> = {
  local_save: 'Guardado local',
  offline_queued: 'Guardado offline (en cola)',
  cloud_push: 'Sincronizado a la nube',
  cloud_merge: 'Combinado PC ↔ Teléfono',
  offline_flushed: 'Cola offline sincronizada',
  manual_sync: 'Sincronización manual',
  backup_restore: 'Copia restaurada',
};

function formatShortTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleString('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function CloudSyncPanel({
  user,
  syncStatus,
  syncRegistry,
  hasPendingOffline,
  lastSyncedAt,
  syncError,
  deviceLabel,
  isOnline,
  onSignIn,
  onSignOut,
  onManualSync,
  compact = false,
}: CloudSyncControllerProps) {
  const [pwaState, setPwaState] = useState<PwaUpdateState>(() => ({
    offlineReady: false,
    updateAvailable: false,
    checking: false,
    lastCheckedAt: null,
    statusMessage: null,
  }));
  const [manualSyncing, setManualSyncing] = useState(false);
  const [activeVersion, setActiveVersion] = useState<string>(() => getBuiltAppVersion());

  useEffect(() => {
    let active = true;
    void getCurrentNativeOtaVersion().then((v) => {
      if (active) setActiveVersion(v);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return subscribePwaUpdateState(setPwaState);
  }, []);

  const handleSyncClick = async () => {
    setManualSyncing(true);
    try {
      await onManualSync();
    } finally {
      setManualSyncing(false);
    }
  };

  const handleCheckUpdate = async () => {
    await checkForAppUpdateNow();
  };

  const isMobileDevice = deviceLabel === 'Teléfono';
  const statusInfo = (() => {
    if (!isOnline || syncStatus === 'offline_pending') {
      return {
        label: user ? 'Offline · Cambios en cola local' : 'Sin conexión · Guardado local',
        tone: 'border-amber-300/35 bg-amber-500/12 text-amber-100',
        dot: 'bg-amber-400',
      };
    }
    if (syncStatus === 'syncing' || manualSyncing) {
      return {
        label: 'Sincronizando progreso...',
        tone: 'border-purple-300/35 bg-purple-500/18 text-purple-50',
        dot: 'bg-purple-400 animate-pulse',
      };
    }
    if (syncStatus === 'error') {
      return {
        label: 'Atención en sincronización',
        tone: 'border-red-400/40 bg-red-500/15 text-red-100',
        dot: 'bg-red-400',
      };
    }
    if (user && syncStatus === 'synced') {
      return {
        label: 'Conectado y sincronizado (PC ↔ Teléfono)',
        tone: 'border-emerald-400/35 bg-emerald-500/14 text-emerald-100',
        dot: 'bg-emerald-400',
      };
    }
    return {
      label: 'Solo en este dispositivo (sin cuenta conectada)',
      tone: 'border-purple-300/20 bg-white/6 text-purple-100',
      dot: 'bg-purple-300',
    };
  })();

  const Wrapper = compact ? 'div' : GlassCard;
  const wrapperClass = compact ? 'space-y-4' : 'p-6 space-y-5';

  return (
    <Wrapper className={wrapperClass} data-testid="cloud-sync-panel">
      {/* Header & Connection Status */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          {user ? (
            <Cloud className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <CloudOff className="w-5 h-5 text-purple-300 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-purple-50">
              Sincronización PC ↔ Teléfono (Online y Offline)
            </h2>
            <p className="text-xs text-purple-300/90 mt-0.5">
              Estudia sin internet en tu teléfono o PC: todo queda guardado localmente y se fusiona sin pérdidas al conectarse.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/6 border border-purple-300/18 text-xs text-purple-200 shrink-0">
          {isMobileDevice ? (
            <Smartphone className="w-3.5 h-3.5 text-purple-300" aria-hidden="true" />
          ) : (
            <Laptop className="w-3.5 h-3.5 text-purple-300" aria-hidden="true" />
          )}
          <span>Este equipo: {deviceLabel}</span>
        </div>
      </div>

      {/* Live Status Strip */}
      <div className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${statusInfo.tone}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${statusInfo.dot}`} aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold">{statusInfo.label}</p>
            {user ? (
              <p className="text-[11px] opacity-85 truncate">
                Cuenta: {user.email || user.displayName}
                {lastSyncedAt ? ` · Última sync: ${formatShortTimestamp(lastSyncedAt)}` : ''}
              </p>
            ) : (
              <p className="text-[11px] opacity-85">
                Conecta tu cuenta de Google en tu PC y teléfono para compartir progreso y registro en la nube.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!user ? (
            <button
              type="button"
              onClick={() => void onSignIn()}
              data-testid="cloud-signin-button"
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Conectar con Google</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={manualSyncing || syncStatus === 'syncing'}
                onClick={() => void handleSyncClick()}
                data-testid="manual-sync-now-button"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-white/14 hover:bg-white/22 disabled:opacity-60 border border-white/20 text-xs font-semibold transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 shrink-0 ${
                    manualSyncing || syncStatus === 'syncing' ? 'animate-spin' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>Sincronizar ahora</span>
              </button>
              <button
                type="button"
                onClick={() => void onSignOut()}
                data-testid="cloud-signout-button"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl bg-black/25 hover:bg-black/40 border border-white/15 text-xs font-medium opacity-90 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Desconectar</span>
              </button>
            </>
          )}
        </div>
      </div>

      {!user && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/4 border border-purple-300/14 text-xs text-purple-200/90">
          <span>
            {hasPendingOffline
              ? 'Hay progreso reciente registrado localmente listo para guardarse o sincronizarse.'
              : 'Tu progreso se guarda de forma continua en este dispositivo.'}
          </span>
          <button
            type="button"
            onClick={() => void handleSyncClick()}
            data-testid="record-local-save-button"
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 border border-purple-300/20 text-purple-50 font-medium cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-purple-300" aria-hidden="true" />
            <span>Registrar guardado local</span>
          </button>
        </div>
      )}

      {syncError && (
        <div className="p-3 rounded-xl bg-amber-500/12 border border-amber-300/30 text-xs text-amber-100 flex items-start gap-2">
          <WifiOff className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" aria-hidden="true" />
          <span>{syncError}</span>
        </div>
      )}

      {/* Save & Sync Audit Registry */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-purple-300" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-purple-50">
              Registro de guardado y sincronización
            </h3>
          </div>
          <span className="text-[11px] font-mono-tabular text-purple-300">
            {syncRegistry.length} evento{syncRegistry.length === 1 ? '' : 's'}
          </span>
        </div>

        {syncRegistry.length === 0 ? (
          <div className="p-3.5 rounded-xl bg-white/4 border border-purple-300/12 text-xs text-purple-300/85">
            Aún no hay eventos en el registro. Al estudiar una palabra, completar una evaluación o sincronizar, aparecerá aquí con fecha, dispositivo y estado.
          </div>
        ) : (
          <div
            data-testid="sync-registry-list"
            className="max-h-56 overflow-y-auto space-y-2 pr-1"
          >
            {syncRegistry.slice(0, 15).map((entry) => (
              <div
                key={entry.id}
                className="p-3 rounded-xl bg-white/4 border border-purple-300/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-purple-50">
                      {ACTION_LABELS[entry.action]}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-white/8 border border-purple-300/16 text-[10px] font-medium text-purple-200">
                      {entry.deviceLabel}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                        entry.syncedToCloud
                          ? 'bg-emerald-500/18 text-emerald-200 border border-emerald-400/30'
                          : 'bg-amber-500/15 text-amber-200 border border-amber-300/25'
                      }`}
                    >
                      {entry.syncedToCloud ? 'Nube + Local' : 'Local'}
                    </span>
                  </div>
                  <p className="text-[11px] text-purple-300/90 mt-1 truncate">{entry.summary}</p>
                </div>

                <span className="text-[11px] font-mono-tabular text-purple-300/80 shrink-0">
                  {formatShortTimestamp(entry.timestamp)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Automatic & Manual App Updates */}
      <div className="pt-4 border-t border-purple-300/14 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Sparkles className="w-4 h-4 text-purple-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-purple-50">
                Actualizaciones de contenido y versión (v{activeVersion})
              </h3>
              <p className="text-xs text-purple-300/85 mt-0.5">
                Se actualiza automáticamente cuando haya novedades y conexión, sin reinstalar ni afectar tu progreso guardado.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pwaState.updateAvailable && (
              <button
                type="button"
                onClick={() => void applyAvailableUpdateNow()}
                data-testid="apply-app-update-button"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Aplicar actualización ahora</span>
              </button>
            )}

            <button
              type="button"
              disabled={pwaState.checking}
              onClick={() => void handleCheckUpdate()}
              data-testid="check-app-update-button"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/16 disabled:opacity-60 border border-purple-300/25 text-purple-50 text-xs font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 shrink-0 ${pwaState.checking ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{pwaState.checking ? 'Comprobando...' : 'Buscar actualización'}</span>
            </button>
          </div>
        </div>

        {pwaState.statusMessage && (
          <div
            data-testid="app-update-status-message"
            className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
              pwaState.updateAvailable
                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-100'
                : 'bg-blue-500/12 border-blue-400/30 text-blue-100'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{pwaState.statusMessage}</span>
          </div>
        )}
      </div>
    </Wrapper>
  );
}
