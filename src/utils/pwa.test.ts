import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTwaManifestJson,
  detectAndroidUserAgent,
  detectIOSUserAgent,
  resolveInstallMode,
} from './pwa.ts';

test('detectIOSUserAgent identifies iPhone, iPad, and touch iPadOS Safari', () => {
  assert.equal(
    detectIOSUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'),
    true
  );
  assert.equal(
    detectIOSUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5),
    true
  );
  assert.equal(
    detectIOSUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0),
    false
  );
  assert.equal(
    detectIOSUserAgent('Mozilla/5.0 (X11; Linux x86_64) Chrome/120.0.0.0', 0),
    false
  );
});

test('detectAndroidUserAgent matches Android user agents', () => {
  assert.equal(
    detectAndroidUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36'),
    true
  );
  assert.equal(detectAndroidUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), false);
});

test('buildTwaManifestJson generates valid TWA APK manifest pointing to app origin', () => {
  const json = buildTwaManifestJson('https://mi-app.ejemplo.app/');
  const parsed = JSON.parse(json) as Record<string, unknown>;
  assert.equal(parsed.host, 'mi-app.ejemplo.app');
  assert.equal(parsed.packageId, 'app.portugues.autodidata');
  assert.equal(parsed.display, 'standalone');
  assert.equal(parsed.webManifestUrl, 'https://mi-app.ejemplo.app/manifest.webmanifest');
});

test('resolveInstallMode selects standalone, native prompt, iOS guide, or browser guide', () => {
  assert.equal(
    resolveInstallMode({ isStandalone: true, isIOS: false, hasNativePrompt: true }),
    'standalone'
  );
  assert.equal(
    resolveInstallMode({ isStandalone: false, isIOS: false, hasNativePrompt: true }),
    'native-prompt'
  );
  assert.equal(
    resolveInstallMode({ isStandalone: false, isIOS: true, hasNativePrompt: false }),
    'ios-guide'
  );
  assert.equal(
    resolveInstallMode({ isStandalone: false, isIOS: false, hasNativePrompt: false }),
    'browser-guide'
  );
});
