import { CURRENT_APP_VERSION } from '../storage/migrations.ts';
import {
  applyStagedNativeOtaUpdate,
  checkAndStageNativeOtaUpdate,
  getBuiltAppVersion,
  hasStagedNativeOtaUpdate,
  isNativeCapacitorApp,
} from './otaUpdater.ts';

export type InstallMode = 'standalone' | 'native-prompt' | 'ios-guide' | 'browser-guide';

export interface InstallEnvironment {
  isStandalone: boolean;
  isIOS: boolean;
  hasNativePrompt: boolean;
}

export function detectIOSUserAgent(userAgent: string, maxTouchPoints = 0): boolean {
  if (/iPad|iPhone|iPod/.test(userAgent)) {
    return true;
  }
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1;
}

export function detectAndroidUserAgent(userAgent: string): boolean {
  return /Android/i.test(userAgent);
}

export function resolveInstallMode(env: InstallEnvironment): InstallMode {
  if (env.isStandalone) {
    return 'standalone';
  }
  if (env.hasNativePrompt) {
    return 'native-prompt';
  }
  if (env.isIOS) {
    return 'ios-guide';
  }
  return 'browser-guide';
}

export interface PwaUpdateState {
  offlineReady: boolean;
  updateAvailable: boolean;
  checking: boolean;
  lastCheckedAt: string | null;
  statusMessage: string | null;
}

let state: PwaUpdateState = {
  offlineReady: false,
  updateAvailable: false,
  checking: false,
  lastCheckedAt: null,
  statusMessage: null,
};

let swRegistration: ServiceWorkerRegistration | null = null;
let swUpdateFn: ((reloadPage?: boolean) => Promise<void>) | null = null;

const offlineListeners = new Set<(ready: boolean) => void>();
const updateListeners = new Set<(snapshot: PwaUpdateState) => void>();

function emitState(): void {
  const snapshot = { ...state };
  updateListeners.forEach((cb) => cb(snapshot));
}

export function notifyPwaOfflineReady(): void {
  state = { ...state, offlineReady: true };
  offlineListeners.forEach((cb) => cb(true));
  emitState();
}

export function notifyPwaNeedRefresh(customMessage?: string): void {
  state = {
    ...state,
    updateAvailable: true,
    checking: false,
    statusMessage:
      customMessage ?? 'Hay una actualización lista para aplicar sin perder tu progreso.',
  };
  emitState();
}

export function setPwaServiceWorkerController(
  registration: ServiceWorkerRegistration | undefined,
  updateFn: (reloadPage?: boolean) => Promise<void>
): void {
  if (registration) {
    swRegistration = registration;
  }
  swUpdateFn = updateFn;
}

export function getPwaOfflineReady(): boolean {
  return state.offlineReady;
}

export function getPwaUpdateState(): PwaUpdateState {
  return { ...state };
}

export function subscribePwaOfflineReady(cb: (ready: boolean) => void): () => void {
  offlineListeners.add(cb);
  cb(state.offlineReady);
  return () => {
    offlineListeners.delete(cb);
  };
}

export function subscribePwaUpdateState(cb: (snapshot: PwaUpdateState) => void): () => void {
  updateListeners.add(cb);
  cb({ ...state });
  return () => {
    updateListeners.delete(cb);
  };
}

export async function checkForAppUpdateNow(options?: {
  force?: boolean;
}): Promise<{
  status: 'updated_ready' | 'up_to_date' | 'offline_or_local';
  message: string;
}> {
  if (isNativeCapacitorApp()) {
    state = {
      ...state,
      checking: true,
      statusMessage: 'Buscando novedades para la app...',
    };
    emitState();

    const result = await checkAndStageNativeOtaUpdate({ force: options?.force ?? true });
    const mappedStatus =
      result.status === 'updated_ready'
        ? 'updated_ready'
        : result.status === 'offline_or_local'
          ? 'offline_or_local'
          : 'up_to_date';
    state = {
      ...state,
      checking: false,
      updateAvailable: result.status === 'updated_ready',
      lastCheckedAt: new Date().toISOString(),
      statusMessage: result.message,
    };
    emitState();
    return { status: mappedStatus, message: result.message };
  }

  if (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'file:' || Boolean(window.__PORTUGUES_OFFLINE_HTML__))
  ) {
    const msg =
      'Estás en el archivo HTML offline portátil. Cuando abras el enlace web con internet, descarga la nueva copia o instala la App para recibir novedades.';
    state = {
      ...state,
      checking: false,
      lastCheckedAt: new Date().toISOString(),
      statusMessage: msg,
    };
    emitState();
    return { status: 'offline_or_local', message: msg };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const msg =
      'Sin conexión a internet en este momento. La aplicación buscará novedades automáticamente apenas te reconectes.';
    state = {
      ...state,
      checking: false,
      lastCheckedAt: new Date().toISOString(),
      statusMessage: msg,
    };
    emitState();
    return { status: 'offline_or_local', message: msg };
  }

  state = {
    ...state,
    checking: true,
    statusMessage: 'Buscando novedades y mejoras...',
  };
  emitState();

  const effectiveVersion = getBuiltAppVersion();

  try {
    if (!swRegistration && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      swRegistration = (await navigator.serviceWorker.getRegistration()) ?? null;
    }

    if (swRegistration) {
      await swRegistration.update();
      if (swRegistration.waiting || state.updateAvailable) {
        const msg =
          '¡Nueva actualización lista! Toca "Aplicar actualización ahora" para recargar sin perder tu progreso.';
        state = {
          ...state,
          checking: false,
          updateAvailable: true,
          lastCheckedAt: new Date().toISOString(),
          statusMessage: msg,
        };
        emitState();
        return { status: 'updated_ready', message: msg };
      }
    }

    const msg = `Aplicación al día (v${effectiveVersion}). Las novedades se aplican automáticamente cuando haya cambios.`;
    state = {
      ...state,
      checking: false,
      lastCheckedAt: new Date().toISOString(),
      statusMessage: msg,
    };
    emitState();
    return { status: 'up_to_date', message: msg };
  } catch {
    const msg = `Comprobación completada (v${effectiveVersion}). Tu progreso permanece intacto.`;
    state = {
      ...state,
      checking: false,
      lastCheckedAt: new Date().toISOString(),
      statusMessage: msg,
    };
    emitState();
    return { status: 'up_to_date', message: msg };
  }
}

export async function applyAvailableUpdateNow(): Promise<void> {
  if (isNativeCapacitorApp() && hasStagedNativeOtaUpdate()) {
    const applied = await applyStagedNativeOtaUpdate();
    if (applied) return;
  }
  if (swUpdateFn) {
    await swUpdateFn(true);
    return;
  }
  if (swRegistration?.waiting) {
    swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
  }
  if (typeof window !== 'undefined') {
    window.location.reload();
  }
}

export function buildTwaManifestJson(originUrl: string): string {
  const safeOrigin = originUrl.startsWith('http')
    ? originUrl.replace(/\/$/, '')
    : 'https://ais-pre-izvuuc5ggnslbvjiwdcred-544142561256.us-west2.run.app';
  const host = safeOrigin.replace(/^https?:\/\//, '');

  const manifest = {
    packageId: 'app.portugues.autodidata',
    host,
    name: 'Português Autodidata',
    launcherName: 'Português',
    display: 'standalone',
    themeColor: '#0B0714',
    backgroundColor: '#0B0714',
    startUrl: '/',
    iconUrl: `${safeOrigin}/pwa-512x512.png`,
    maskableIconUrl: `${safeOrigin}/pwa-maskable-512x512.png`,
    webManifestUrl: `${safeOrigin}/manifest.webmanifest`,
    appVersionName: CURRENT_APP_VERSION,
    appVersionCode: 210,
    enableNotifications: false,
    fallbackType: 'customtabs',
    signingKey: {
      path: './android.keystore',
      alias: 'portugues-autodidata',
    },
  };

  return JSON.stringify(manifest, null, 2);
}
