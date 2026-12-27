import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const tmpOutDir = path.resolve(rootDir, '.offline-tmp');
const publicDir = path.resolve(rootDir, 'public');
const targetHtmlPath = path.resolve(publicDir, 'offline-shell.html');

async function buildOfflineShell() {
  fs.rmSync(tmpOutDir, { recursive: true, force: true });

  await build({
    root: rootDir,
    configFile: false,
    logLevel: 'warn',
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': rootDir,
        'virtual:pwa-register': path.resolve(rootDir, 'src/utils/pwaRegisterStub.ts'),
      },
    },
    define: {
      'process.env.NODE_ENV': '"production"',
    },
    build: {
      outDir: tmpOutDir,
      write: true,
      emptyOutDir: true,
      cssCodeSplit: false,
      minify: 'esbuild',
      assetsInlineLimit: 1024 * 1024,
      lib: {
        entry: path.resolve(rootDir, 'src/main.tsx'),
        name: 'PortuguesAutodidataOffline',
        formats: ['iife'],
        fileName: () => 'app.js',
      },
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
        },
      },
    },
  });

  const jsPath = path.resolve(tmpOutDir, 'app.js');
  if (!fs.existsSync(jsPath)) {
    throw new Error(`Offline build did not produce ${jsPath}`);
  }

  const cssFiles = fs
    .readdirSync(tmpOutDir)
    .filter((f) => f.endsWith('.css'))
    .sort();
  const cssContent = cssFiles
    .map((f) => fs.readFileSync(path.resolve(tmpOutDir, f), 'utf8'))
    .join('\n')
    .replace(/<\/style/gi, '<\\/style');

  const jsContent = fs
    .readFileSync(jsPath, 'utf8')
    .replace(/<\/script/gi, '<\\/script');

  const iconSvgPath = path.resolve(publicDir, 'icon.svg');
  const iconDataUri = fs.existsSync(iconSvgPath)
    ? `data:image/svg+xml;utf8,${encodeURIComponent(fs.readFileSync(iconSvgPath, 'utf8'))}`
    : '';

  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Português Autodidata — Versión Offline</title>
    <meta name="theme-color" content="#0B0C10" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Português" />${
      iconDataUri ? `\n    <link rel="icon" type="image/svg+xml" href="${iconDataUri}" />` : ''
    }
    <style data-offline-css>${cssContent}</style>
  </head>
  <body class="bg-[#0B0C10] text-[#F4F5F8] antialiased selection:bg-violet-500/30 selection:text-violet-100">
    <div id="root"></div>
    <script id="portugues-embedded-progress">window.__PORTUGUES_OFFLINE_HTML__=true;</script>
    <script data-offline-js>${jsContent}</script>
  </body>
</html>
`;

  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(targetHtmlPath, html, 'utf8');
  fs.rmSync(tmpOutDir, { recursive: true, force: true });

  const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`[offline-shell] Built ${path.relative(rootDir, targetHtmlPath)} (${sizeKb} KB)`);
}

buildOfflineShell().catch((err) => {
  fs.rmSync(tmpOutDir, { recursive: true, force: true });
  console.error(err);
  process.exit(1);
});
