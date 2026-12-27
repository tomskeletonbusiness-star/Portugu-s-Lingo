import { createBackupEnvelope } from '../storage/migrations.ts';
import { AppProgressDatabase } from '../types/learning.ts';

export function buildStandaloneOfflineFilename(date = new Date()): string {
  const stamp = date.toISOString().slice(0, 10);
  return `Portugues-Autodidata-Offline-${stamp}.html`;
}

export function buildBackupJsonFilename(date = new Date()): string {
  const stamp = date.toISOString().slice(0, 10);
  return `portugues-autodidata-backup-${stamp}.json`;
}

export function escapeJsonForInlineScript(json: string): string {
  return json
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function injectProgressIntoOfflineHtml(
  shellHtml: string,
  db: AppProgressDatabase
): string {
  const snapshot: AppProgressDatabase = {
    ...db,
    updatedAt: db.updatedAt || new Date().toISOString(),
  };
  const payload = escapeJsonForInlineScript(JSON.stringify(snapshot));
  const scriptBlock = `<script id="portugues-embedded-progress">window.__PORTUGUES_OFFLINE_HTML__=true;window.__PORTUGUES_EMBEDDED_DB__=${payload};</script>`;

  const existingRe = /<script\s+id=["']portugues-embedded-progress["'][^>]*>[\s\S]*?<\/script>/i;
  if (existingRe.test(shellHtml)) {
    return shellHtml.replace(existingRe, () => scriptBlock);
  }

  const jsTagRe = /<script\s+data-offline-js\b/i;
  if (jsTagRe.test(shellHtml)) {
    return shellHtml.replace(jsTagRe, () => `${scriptBlock}\n    <script data-offline-js`);
  }

  if (shellHtml.includes('</body>')) {
    return shellHtml.replace('</body>', () => `    ${scriptBlock}\n  </body>`);
  }

  return `${shellHtml}\n${scriptBlock}`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Defer revocation so Android Chrome, Safari iOS, and slower download managers finish reading the Blob
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 15000);
}

export async function exportOfflineHtmlString(db: AppProgressDatabase): Promise<string> {
  if (
    typeof window !== 'undefined' &&
    window.__PORTUGUES_OFFLINE_HTML__ &&
    typeof document !== 'undefined'
  ) {
    const clone = document.documentElement.cloneNode(true) as HTMLElement;
    const rootEl = clone.querySelector('#root');
    if (rootEl) {
      rootEl.innerHTML = '';
    }
    const serialized = `<!doctype html>\n${clone.outerHTML}`;
    return injectProgressIntoOfflineHtml(serialized, db);
  }

  const candidates = ['./offline-shell.html', '/offline-shell.html'];
  for (const url of candidates) {
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) continue;
      const text = await res.text();
      if (text.includes('data-offline-js') && text.includes('id="root"')) {
        return injectProgressIntoOfflineHtml(text, db);
      }
    } catch {
      // Try next URL candidate (or fallback SW cache)
    }
  }

  throw new Error(
    'No se encontró el paquete offline precompilado. Si estás sin conexión, recarga una vez con internet o actualiza la caché desde Configuración.'
  );
}

export async function downloadOfflineAppWithProgress(
  db: AppProgressDatabase
): Promise<{ ok: true; filename: string } | { ok: false; error: string }> {
  try {
    const html = await exportOfflineHtmlString(db);
    const filename = buildStandaloneOfflineFilename();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    triggerBlobDownload(blob, filename);
    return { ok: true, filename };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'No se pudo generar el archivo offline en este dispositivo.',
    };
  }
}

export function downloadJsonBackup(db: AppProgressDatabase): string {
  const envelope = createBackupEnvelope(db);
  const json = JSON.stringify(envelope, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const filename = buildBackupJsonFilename();
  triggerBlobDownload(blob, filename);
  return filename;
}
