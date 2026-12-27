import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  Download,
  FileCode2,
  FileDown,
  MonitorSmartphone,
  RefreshCw,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AppProgressDatabase } from '../types/learning';
import {
  downloadOfflineAppWithProgress,
  triggerBlobDownload,
} from '../utils/offlineBundle';
import {
  applyAvailableUpdateNow,
  buildTwaManifestJson,
  checkForAppUpdateNow,
  PwaUpdateState,
  subscribePwaUpdateState,
} from '../utils/pwa';
import { BrandIcon } from './BrandIcon';

interface PWAInstallButtonProps {
  db: AppProgressDatabase;
  variant?: 'header' | 'sidebar';
  compact?: boolean;
  onOpenSyncModal?: () => void;
}

export function PWAInstallButton({
  db,
  variant = 'header',
  compact = false,
  onOpenSyncModal,
}: PWAInstallButtonProps) {
  const { isStandalone, isIOS, hasNativePrompt, promptInstall } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showApkGuide, setShowApkGuide] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [pwaState, setPwaState] = useState<PwaUpdateState>({
    offlineReady: false,
    updateAvailable: false,
    checking: false,
    lastCheckedAt: null,
    statusMessage: null,
  });
  const [downloadStatus, setDownloadStatus] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);

  const isOfflineFileMode =
    typeof window !== 'undefined' && Boolean(window.__PORTUGUES_OFFLINE_HTML__);

  useEffect(() => {
    return subscribePwaUpdateState(setPwaState);
  }, []);

  useEffect(() => {
    if (!showGuideModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowGuideModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGuideModal]);

  const handleOpenModal = () => {
    setDownloadStatus(null);
    setShowGuideModal(true);
  };

  const handleDownloadOfflineHtml = async () => {
    setDownloading(true);
    setDownloadStatus(null);
    const res = await downloadOfflineAppWithProgress(db);
    setDownloading(false);
    if (res.ok) {
      setDownloadStatus({
        type: 'ok',
        text: `Descargado "${res.filename}" con todo tu progreso incluido. Ábrelo en tu PC o teléfono incluso sin internet.`,
      });
    } else {
      setDownloadStatus({
        type: 'error',
        text: res.error,
      });
    }
  };

  const handleInstallNative = async () => {
    if (hasNativePrompt) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') {
        setShowGuideModal(false);
      }
    }
  };

  const handleDownloadTwaManifest = () => {
    const origin =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? window.location.origin
        : 'https://ais-pre-izvuuc5ggnslbvjiwdcred-544142561256.us-west2.run.app';
    const json = buildTwaManifestJson(origin);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    triggerBlobDownload(blob, 'twa-manifest.json');
  };

  const buttonText =
    isStandalone || isOfflineFileMode ? 'App / Offline' : 'App móvil / Offline';
  const sidebarText =
    isStandalone || isOfflineFileMode ? 'Copia offline' : 'App móvil / Offline';

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={handleOpenModal}
          aria-label="Instalar en Android, descargar offline o actualizar app"
          data-testid="pwa-install-button"
          className={`inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-xs sm:text-sm font-medium text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'px-2.5' : 'px-2.5 sm:px-3.5'
          }`}
        >
          <BrandIcon className="w-5 h-5 rounded-md shrink-0" />
          <span className={compact ? 'hidden' : 'hidden sm:inline'}>{buttonText}</span>
          <Download
            className={`w-4 h-4 text-slate-300 ${compact ? '' : 'sm:hidden'}`}
            aria-hidden="true"
          />
        </button>
      ) : (
        <button
          type="button"
          onClick={handleOpenModal}
          data-testid="pwa-install-sidebar-button"
          className="w-full flex items-center justify-between gap-3 min-h-[44px] px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <BrandIcon className="w-5 h-5 rounded-md shrink-0" />
            <span className="whitespace-nowrap">{sidebarText}</span>
          </span>
          <Download className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
        </button>
      )}

      {showGuideModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-modal-title"
            onClick={() => setShowGuideModal(false)}
          >
            <div
              className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#160D2B]/96 backdrop-blur-2xl border border-purple-300/30 p-5 sm:p-6 space-y-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <BrandIcon className="w-12 h-12 rounded-xl border border-purple-300/30 shrink-0" />
                  <div>
                    <h2
                      id="pwa-install-modal-title"
                      className="font-display text-lg font-semibold text-purple-50"
                    >
                      App Android, PC y Versión Offline
                    </h2>
                    <p className="text-xs text-purple-300">
                      Instalación directa, actualizaciones automáticas y respaldo portable
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  aria-label="Cerrar ventana"
                  className="h-11 w-11 inline-flex items-center justify-center rounded-xl bg-white/6 border border-purple-300/18 text-purple-200 hover:bg-white/12 shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* 1. Android & PC App Install (WebAPK + Automatic Updates) */}
              {!isOfflineFileMode && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/28 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <Smartphone className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-emerald-50">
                        Instalar como App en Android y PC (WebAPK)
                      </p>
                      <p className="text-xs text-emerald-100/85 mt-0.5 leading-relaxed">
                        En Android Chrome se instala en tu cajón de aplicaciones con su icono, pantalla completa sin navegador, uso offline y{' '}
                        <strong className="text-white">actualizaciones automáticas</strong> cada vez que haya novedades.
                      </p>
                    </div>
                  </div>

                  {hasNativePrompt && (
                    <button
                      type="button"
                      onClick={handleInstallNative}
                      data-testid="native-pwa-install-button"
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Instalar App ahora en este dispositivo</span>
                    </button>
                  )}

                  {!isStandalone && (
                    <>
                      {isIOS ? (
                        <div className="p-3 rounded-xl bg-white/5 border border-purple-300/15 text-xs text-purple-100 flex items-start gap-2">
                          <Share className="w-4 h-4 text-purple-300 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            En Safari (iPhone/iPad), toca <strong>Compartir</strong> y elige{' '}
                            <strong>Agregar a pantalla de inicio</strong>.
                          </span>
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl bg-black/25 border border-emerald-300/20 text-xs text-emerald-100/90 flex items-start gap-2.5 leading-relaxed">
                          <MonitorSmartphone
                            className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>
                            Si no aparece el aviso automático, abre el menú{' '}
                            <strong className="text-white">⋮</strong> de Chrome en Android (o el icono de instalar en la barra de Chrome/Edge en PC) y selecciona{' '}
                            <strong className="text-white">Instalar aplicación</strong>.
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* 2. Manual & Auto App Update Checker */}
              <div className="p-4 rounded-xl bg-white/5 border border-purple-300/20 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-purple-50">
                      Actualizaciones de la app
                    </p>
                    <p className="text-xs text-purple-300/85">
                      Automática al reconectar, o compruébala manualmente cuando quieras.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {pwaState.updateAvailable && (
                      <button
                        type="button"
                        onClick={() => void applyAvailableUpdateNow()}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Aplicar</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={pwaState.checking}
                      onClick={() => void checkForAppUpdateNow()}
                      data-testid="modal-check-update-button"
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-purple-500/25 hover:bg-purple-500/35 border border-purple-300/30 text-purple-50 text-xs font-semibold cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${pwaState.checking ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{pwaState.checking ? 'Buscando...' : 'Buscar novedad'}</span>
                    </button>
                  </div>
                </div>
                {pwaState.statusMessage && (
                  <p className="text-xs text-blue-100 bg-blue-500/12 border border-blue-400/28 rounded-lg px-3 py-2">
                    {pwaState.statusMessage}
                  </p>
                )}
              </div>

              {/* 3. Portable 1-click offline download with embedded progress */}
              <div className="p-4 rounded-xl bg-purple-500/14 border border-purple-300/30 space-y-3">
                <div className="flex items-start gap-2.5">
                  <FileDown className="w-4 h-4 text-purple-200 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-purple-50">
                      Descargar paquete autónomo (.html) con progreso
                    </p>
                    <p className="text-xs text-purple-200/90 mt-0.5 leading-relaxed">
                      Guarda un único archivo listo para abrir en cualquier PC o teléfono aunque no tengas señal.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={downloading}
                  onClick={handleDownloadOfflineHtml}
                  data-testid="download-offline-html-button"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {downloading
                      ? 'Preparando archivo offline...'
                      : 'Descargar copia portable (.html)'}
                  </span>
                </button>

                {downloadStatus && (
                  <div
                    data-testid="offline-download-status"
                    className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                      downloadStatus.type === 'ok'
                        ? 'bg-blue-500/18 border-blue-400/45 text-blue-50'
                        : 'bg-red-500/18 border-red-400/45 text-red-50'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{downloadStatus.text}</span>
                  </div>
                )}
              </div>

              {/* 4. Honest Android .apk packaging info + Bubblewrap TWA manifest */}
              <div className="p-3.5 rounded-xl bg-white/4 border border-purple-300/16 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setShowApkGuide((v) => !v)}
                  data-testid="toggle-apk-guide-button"
                  className="w-full flex items-center justify-between gap-2 text-left text-xs font-semibold text-purple-100 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-purple-300 shrink-0" aria-hidden="true" />
                    <span>¿Necesitas un archivo .apk instalable manualmente?</span>
                  </span>
                  <span className="text-purple-300">{showApkGuide ? 'Ocultar' : 'Ver guía'}</span>
                </button>

                {showApkGuide && (
                  <div className="pt-2 border-t border-purple-300/12 space-y-2.5 text-xs text-purple-200/90 leading-relaxed">
                    <p>
                      Este entorno web no puede compilar binarios Android nativos directamente porque requiere Android SDK y Java JDK. En Android Chrome la opción{' '}
                      <strong className="text-purple-50">Instalar aplicación</strong> ya genera automáticamente una WebAPK oficial con acceso directo y actualizaciones automáticas.
                    </p>
                    <p>
                      Si deseas compilar tu propio archivo <code className="text-purple-100">.apk</code> firmado en tu PC con Android TWA / Bubblewrap, descarga la configuración lista y ejecuta{' '}
                      <code className="text-purple-100">npx @bubblewrap/cli build</code>:
                    </p>
                    <button
                      type="button"
                      onClick={handleDownloadTwaManifest}
                      data-testid="download-twa-manifest-button"
                      className="inline-flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/16 border border-purple-300/25 text-purple-50 font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Descargar twa-manifest.json para APK</span>
                    </button>
                  </div>
                )}
              </div>

              {onOpenSyncModal && (
                <button
                  type="button"
                  onClick={() => {
                    setShowGuideModal(false);
                    onOpenSyncModal();
                  }}
                  className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-white/8 hover:bg-white/14 border border-purple-300/20 text-xs font-semibold text-purple-100 cursor-pointer"
                >
                  Abrir registro de guardado y sincronización PC ↔ Teléfono
                </button>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
