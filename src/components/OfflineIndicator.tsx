import { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Sparkles, WifiOff, X } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  applyAvailableUpdateNow,
  PwaUpdateState,
  subscribePwaUpdateState,
} from '../utils/pwa';

export function OfflineIndicator({ hideReadyToast = false }: { hideReadyToast?: boolean } = {}) {
  const { isOnline, offlineReady } = useOnlineStatus();
  const [dismissedReady, setDismissedReady] = useState(false);
  const [pwaUpdate, setPwaUpdate] = useState<PwaUpdateState | null>(null);

  useEffect(() => {
    return subscribePwaUpdateState(setPwaUpdate);
  }, []);

  return (
    <>
      {pwaUpdate?.updateAvailable && (
        <div
          role="status"
          aria-live="polite"
          data-testid="app-update-banner"
          className="mb-4 px-4 py-3 rounded-2xl bg-sky-500/14 border border-sky-400/35 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-sky-50"
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Nueva actualización disponible:</strong> aplica las mejoras sin perder tu progreso.
            </span>
          </div>
          <button
            type="button"
            onClick={() => void applyAvailableUpdateNow()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Actualizar ahora</span>
          </button>
        </div>
      )}

      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          data-testid="offline-banner"
          className="mb-5 px-4 py-3 rounded-2xl bg-amber-500/12 border border-amber-300/30 flex items-center gap-3 text-sm text-amber-100"
        >
          <WifiOff className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
          <p className="leading-snug">
            <span className="font-semibold text-amber-50">Sin conexión a internet:</span> estás
            usando la versión guardada localmente. Todo tu progreso se guarda en este dispositivo y se
            sincronizará automáticamente cuando vuelva la red.
          </p>
        </div>
      )}

      {!hideReadyToast && isOnline && offlineReady && !dismissedReady && (
        <div
          role="status"
          aria-live="polite"
          data-testid="offline-ready-banner"
          className="mb-5 px-4 py-2.5 rounded-2xl bg-[#14171E] border border-white/10 flex items-center justify-between gap-3 text-xs sm:text-sm text-slate-200"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
            <span>
              Aplicación lista para usar sin internet. Tus lecciones y biblioteca quedan guardadas en
              este dispositivo.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDismissedReady(true)}
            aria-label="Ocultar aviso de modo sin conexión"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-300 shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
