import { CURRENT_APP_VERSION } from '../storage/migrations.ts';

export interface OtaManifest {
  version: string;
  url: string;
  checksum?: string;
  notes?: string;
  publishedAt?: string;
}

export interface CapacitorBundleInfo {
  id: string;
  version: string;
  status?: string;
}

export interface CapacitorUpdaterLike {
  notifyAppReady: () => Promise<unknown>;
  current: () => Promise<{ bundle?: Partial<CapacitorBundleInfo>; native?: string }>;
  download: (options: {
    url: string;
    version: string;
    checksum?: string;
  }) => Promise<CapacitorBundleInfo>;
  next: (options: { id: string }) => Promise<unknown>;
  set: (options: { id: string }) => Promise<unknown>;
}

interface CapacitorBridgeWindow {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    getPlatform?: () => string;
    Plugins?: Record<string, unknown>;
    registerPlugin?: (name: string) => unknown;
  };
  __PORTUGUES_OFFLINE_HTML__?: boolean;
}

export interface OtaCheckResult {
  status: 'updated_ready' | 'up_to_date' | 'offline_or_local' | 'error';
  version: string;
  message: string;
}

const DEFAULT_GITHUB_REPO = 'tomskeletonbusiness-star/Portugu-s-Lingo';
const DEFAULT_OTA_CHANNEL = 'latest-ota';
const AUTO_CHECK_COOLDOWN_MS = 60 * 1000;

let stagedBundleId: string | null = null;
let stagedVersion: string | null = null;
let lastAutoCheckMs = 0;

export function getConfiguredGitHubRepo(): string {
  const value =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_GITHUB_REPO
      : '';
  return (typeof value === 'string' && value.trim()) || DEFAULT_GITHUB_REPO;
}

export function getConfiguredOtaChannel(): string {
  const value =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_OTA_CHANNEL
      : '';
  return (typeof value === 'string' && value.trim()) || DEFAULT_OTA_CHANNEL;
}

export function getBuiltAppVersion(): string {
  const value =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_APP_VERSION
      : '';
  return (typeof value === 'string' && value.trim()) || CURRENT_APP_VERSION;
}

export function parseSemverParts(version: string): [number, number, number] | null {
  const cleaned = version.trim().replace(/^v/i, '');
  const match = /^(\d+)(?:\.(\d+))?(?:\.(\d+))?/.exec(cleaned);
  if (!match) return null;
  return [
    Number.parseInt(match[1], 10) || 0,
    Number.parseInt(match[2] ?? '0', 10) || 0,
    Number.parseInt(match[3] ?? '0', 10) || 0,
  ];
}

export function compareSemver(a: string, b: string): number {
  const pa = parseSemverParts(a);
  const pb = parseSemverParts(b);
  if (!pa && !pb) return 0;
  if (!pa) return -1;
  if (!pb) return 1;
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) {
      return pa[i] > pb[i] ? 1 : -1;
    }
  }
  return 0;
}

export function isNewerOtaVersion(remoteVersion: string, currentVersion: string): boolean {
  return compareSemver(remoteVersion, currentVersion) > 0;
}

export function resolveEffectiveAppVersion(
  bundleVersion?: string | null,
  builtVersion?: string | null
): string {
  const candidate = (bundleVersion ?? '').trim();
  if (candidate && candidate.toLowerCase() !== 'builtin' && parseSemverParts(candidate)) {
    return candidate.replace(/^v/i, '');
  }
  const fallback = (builtVersion ?? '').trim();
  if (fallback && parseSemverParts(fallback)) {
    return fallback.replace(/^v/i, '');
  }
  return CURRENT_APP_VERSION;
}

export function parseManifestJsonCandidate(raw: unknown): OtaManifest | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const version = typeof obj.version === 'string' ? obj.version.trim() : '';
  const url = typeof obj.url === 'string' ? obj.url.trim() : '';
  if (!version || !parseSemverParts(version) || !url.startsWith('https://')) {
    return null;
  }
  const checksum =
    typeof obj.checksum === 'string' && /^[a-f0-9]{64}$/i.test(obj.checksum.trim())
      ? obj.checksum.trim().toLowerCase()
      : undefined;
  const notes = typeof obj.notes === 'string' ? obj.notes.trim() : undefined;
  const publishedAt = typeof obj.publishedAt === 'string' ? obj.publishedAt.trim() : undefined;
  return { version, url, checksum, notes, publishedAt };
}

export function parseGitHubReleaseOtaManifest(releasePayload: unknown): OtaManifest | null {
  if (!releasePayload || typeof releasePayload !== 'object') return null;
  const rel = releasePayload as Record<string, unknown>;
  const body = typeof rel.body === 'string' ? rel.body.trim() : '';

  // Prefer structured JSON embedded in the release body (direct JSON or fenced block)
  if (body) {
    const fenced = /```json\s*([\s\S]*?)```/i.exec(body);
    const jsonText = fenced ? fenced[1].trim() : body;
    if (jsonText.startsWith('{')) {
      try {
        const parsed = parseManifestJsonCandidate(JSON.parse(jsonText));
        if (parsed) return parsed;
      } catch {
        // Fall through to release assets parsing
      }
    }
  }

  // Fallback: inspect GitHub release assets for dist.zip
  const assets = Array.isArray(rel.assets) ? rel.assets : [];
  const zipAsset = assets.find((item) => {
    if (!item || typeof item !== 'object') return false;
    const name = String((item as Record<string, unknown>).name ?? '').toLowerCase();
    return name === 'dist.zip' || name.endsWith('.zip');
  }) as Record<string, unknown> | undefined;

  if (!zipAsset) return null;
  const url = typeof zipAsset.browser_download_url === 'string' ? zipAsset.browser_download_url : '';
  const nameRaw = typeof rel.name === 'string' ? rel.name : '';
  const tagRaw = typeof rel.tag_name === 'string' ? rel.tag_name : '';
  const versionMatch = /(\d+\.\d+\.\d+)/.exec(nameRaw) || /(\d+\.\d+\.\d+)/.exec(tagRaw);
  const version = versionMatch ? versionMatch[1] : '';

  let checksum: string | undefined;
  if (typeof zipAsset.digest === 'string') {
    const stripped = zipAsset.digest.replace(/^sha256:/i, '').trim();
    if (/^[a-f0-9]{64}$/i.test(stripped)) {
      checksum = stripped.toLowerCase();
    }
  }

  return parseManifestJsonCandidate({
    version,
    url,
    checksum,
    publishedAt: typeof rel.published_at === 'string' ? rel.published_at : undefined,
  });
}

export function isNativeCapacitorApp(win?: CapacitorBridgeWindow | null): boolean {
  const target =
    win ?? (typeof window !== 'undefined' ? (window as unknown as CapacitorBridgeWindow) : null);
  if (!target?.Capacitor) return false;
  try {
    return Boolean(target.Capacitor.isNativePlatform?.());
  } catch {
    return false;
  }
}

export function getCapacitorUpdaterPlugin(
  win?: CapacitorBridgeWindow | null
): CapacitorUpdaterLike | null {
  const target =
    win ?? (typeof window !== 'undefined' ? (window as unknown as CapacitorBridgeWindow) : null);
  const cap = target?.Capacitor;
  if (!cap) return null;

  const fromPlugins = cap.Plugins?.CapacitorUpdater as Partial<CapacitorUpdaterLike> | undefined;
  if (fromPlugins && typeof fromPlugins.notifyAppReady === 'function') {
    return fromPlugins as CapacitorUpdaterLike;
  }

  if (typeof cap.registerPlugin === 'function') {
    try {
      const registered = cap.registerPlugin('CapacitorUpdater') as
        | Partial<CapacitorUpdaterLike>
        | undefined;
      if (registered && typeof registered.notifyAppReady === 'function') {
        return registered as CapacitorUpdaterLike;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function hasStagedNativeOtaUpdate(): boolean {
  return Boolean(stagedBundleId);
}

export function getStagedNativeOtaVersion(): string | null {
  return stagedVersion;
}

/**
 * Inside Capacitor Android, assets are already served from local disk.
 * Removing any Workbox Service Worker prevents stale cached bundles from
 * masking newly downloaded OTA updates on the shared https://localhost origin.
 */
export async function unregisterServiceWorkersForNativeCapacitor(): Promise<void> {
  if (!isNativeCapacitorApp()) return;
  try {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister().catch(() => false)));
    }
    if (typeof caches !== 'undefined') {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k).catch(() => false)));
    }
  } catch {
    // Best-effort cleanup only
  }
}

export async function notifyNativeAppReady(): Promise<void> {
  if (!isNativeCapacitorApp()) return;
  const plugin = getCapacitorUpdaterPlugin();
  if (!plugin) return;
  try {
    await plugin.notifyAppReady();
  } catch {
    // Never interrupt app startup if updater plugin is unavailable
  }
}

export async function getCurrentNativeOtaVersion(): Promise<string> {
  const builtVersion = getBuiltAppVersion();
  if (!isNativeCapacitorApp()) return builtVersion;
  const plugin = getCapacitorUpdaterPlugin();
  if (!plugin || typeof plugin.current !== 'function') return builtVersion;
  try {
    const info = await plugin.current();
    return resolveEffectiveAppVersion(info?.bundle?.version, builtVersion);
  } catch {
    return builtVersion;
  }
}

export async function checkAndStageNativeOtaUpdate(options?: {
  force?: boolean;
}): Promise<OtaCheckResult> {
  const currentVersion = await getCurrentNativeOtaVersion();

  if (!isNativeCapacitorApp()) {
    return {
      status: 'offline_or_local',
      version: currentVersion,
      message: `Aplicación web al día (v${currentVersion}).`,
    };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      status: 'offline_or_local',
      version: currentVersion,
      message:
        'Sin conexión a internet. Seguirás estudiando normalmente y la app buscará novedades al reconectarse.',
    };
  }

  const repo = getConfiguredGitHubRepo();
  if (!repo) {
    return {
      status: 'up_to_date',
      version: currentVersion,
      message: `Versión instalada v${currentVersion}. Configura VITE_GITHUB_REPO al compilar para recibir actualizaciones automáticas.`,
    };
  }

  const now = Date.now();
  if (!options?.force && now - lastAutoCheckMs < AUTO_CHECK_COOLDOWN_MS) {
    if (stagedBundleId && stagedVersion) {
      return {
        status: 'updated_ready',
        version: stagedVersion,
        message: `Nueva versión v${stagedVersion} lista. Toca "Actualizar ahora" o reinicia la app para aplicarla sin perder tu progreso.`,
      };
    }
    return {
      status: 'up_to_date',
      version: currentVersion,
      message: `Aplicación al día (v${currentVersion}).`,
    };
  }
  lastAutoCheckMs = now;

  const plugin = getCapacitorUpdaterPlugin();
  if (!plugin) {
    return {
      status: 'error',
      version: currentVersion,
      message: `Versión instalada v${currentVersion}. El módulo de actualización OTA no está disponible en este APK.`,
    };
  }

  try {
    const channel = getConfiguredOtaChannel();
    const apiUrl = `https://api.github.com/repos/${repo}/releases/tags/${encodeURIComponent(channel)}`;
    const response = await fetch(apiUrl, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });

    if (!response.ok) {
      return {
        status: 'up_to_date',
        version: currentVersion,
        message: `Versión instalada v${currentVersion}. Aún no hay un paquete nuevo publicado (código ${response.status}).`,
      };
    }

    const payload = await response.json();
    const manifest = parseGitHubReleaseOtaManifest(payload);
    if (!manifest) {
      return {
        status: 'up_to_date',
        version: currentVersion,
        message: `Aplicación al día (v${currentVersion}).`,
      };
    }

    if (!isNewerOtaVersion(manifest.version, currentVersion)) {
      return {
        status: 'up_to_date',
        version: currentVersion,
        message: `Aplicación al día (v${currentVersion}). No necesitas reinstalar nada.`,
      };
    }

    if (stagedBundleId && stagedVersion && !isNewerOtaVersion(manifest.version, stagedVersion)) {
      return {
        status: 'updated_ready',
        version: stagedVersion,
        message: `Nueva versión v${stagedVersion} descargada y lista. Toca "Actualizar ahora" para aplicarla sin perder tu progreso.`,
      };
    }

    const bundle = await plugin.download({
      url: manifest.url,
      version: manifest.version,
      ...(manifest.checksum ? { checksum: manifest.checksum } : {}),
    });

    if (!bundle?.id) {
      return {
        status: 'error',
        version: currentVersion,
        message: `No se pudo preparar la versión v${manifest.version}. Intenta nuevamente más tarde.`,
      };
    }

    // Schedule for next app open automatically even if the user ignores the banner
    if (typeof plugin.next === 'function') {
      await plugin.next({ id: bundle.id });
    }

    stagedBundleId = bundle.id;
    stagedVersion = manifest.version;

    return {
      status: 'updated_ready',
      version: manifest.version,
      message: `¡Nueva versión v${manifest.version} lista! Toca "Actualizar ahora" para aplicarla sin reinstalar ni perder tu progreso.`,
    };
  } catch (err) {
    const detail =
      err instanceof Error ? err.message : typeof err === 'string' ? err : 'error desconocido';
    const shortDetail = detail.trim().slice(0, 120);
    return {
      status: 'error',
      version: currentVersion,
      message: `No se pudo actualizar ahora (v${currentVersion}): ${shortDetail}. Tu progreso sigue seguro.`,
    };
  }
}

export async function applyStagedNativeOtaUpdate(): Promise<boolean> {
  if (!stagedBundleId) return false;
  const plugin = getCapacitorUpdaterPlugin();
  if (!plugin || typeof plugin.set !== 'function') return false;
  const idToApply = stagedBundleId;
  await plugin.set({ id: idToApply });
  return true;
}
