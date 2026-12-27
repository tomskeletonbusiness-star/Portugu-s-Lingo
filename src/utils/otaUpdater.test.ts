import assert from 'node:assert/strict';
import test from 'node:test';
import {
  compareSemver,
  getCapacitorUpdaterPlugin,
  isNativeCapacitorApp,
  isNewerOtaVersion,
  parseGitHubReleaseOtaManifest,
  resolveEffectiveAppVersion,
} from './otaUpdater.ts';

const VALID_SHA = 'a'.repeat(64);

test('compareSemver and isNewerOtaVersion handle v prefixes and numeric segments', () => {
  assert.equal(compareSemver('2.1.10', '2.1.2'), 1);
  assert.equal(compareSemver('v2.1.5', '2.1.5'), 0);
  assert.equal(compareSemver('2.1.0', '2.2.0'), -1);
  assert.equal(isNewerOtaVersion('2.1.15', '2.1.14'), true);
  assert.equal(isNewerOtaVersion('2.1.14', '2.1.14'), false);
  assert.equal(isNewerOtaVersion('2.0.99', '2.1.0'), false);
});

test('resolveEffectiveAppVersion ignores builtin bundle id and falls back cleanly', () => {
  assert.equal(resolveEffectiveAppVersion('builtin', '2.1.12'), '2.1.12');
  assert.equal(resolveEffectiveAppVersion('', '2.1.8'), '2.1.8');
  assert.equal(resolveEffectiveAppVersion('v2.1.25', '2.1.12'), '2.1.25');
});

test('parseGitHubReleaseOtaManifest extracts manifest from release body JSON or fenced block', () => {
  const manifest = parseGitHubReleaseOtaManifest({
    tag_name: 'latest-ota',
    body: JSON.stringify({
      version: '2.1.42',
      url: 'https://github.com/user/repo/releases/download/latest-ota/dist.zip',
      checksum: VALID_SHA,
      publishedAt: '2026-12-27T10:00:00Z',
    }),
  });
  assert.ok(manifest);
  assert.equal(manifest.version, '2.1.42');
  assert.equal(manifest.checksum, VALID_SHA);

  const fenced = parseGitHubReleaseOtaManifest({
    body: 'Actualización automática\n```json\n{"version":"2.1.50","url":"https://github.com/user/repo/releases/download/latest-ota/dist.zip"}\n```',
  });
  assert.ok(fenced);
  assert.equal(fenced.version, '2.1.50');
  assert.equal(fenced.checksum, undefined);
});

test('parseGitHubReleaseOtaManifest falls back to GitHub release dist.zip asset and rejects insecure URLs', () => {
  const fromAsset = parseGitHubReleaseOtaManifest({
    name: 'OTA v2.1.19',
    published_at: '2026-12-27T12:00:00Z',
    assets: [
      {
        name: 'dist.zip',
        browser_download_url:
          'https://github.com/user/repo/releases/download/latest-ota/dist.zip',
        digest: `sha256:${VALID_SHA}`,
      },
    ],
  });
  assert.ok(fromAsset);
  assert.equal(fromAsset.version, '2.1.19');
  assert.equal(fromAsset.checksum, VALID_SHA);

  const insecure = parseGitHubReleaseOtaManifest({
    body: JSON.stringify({
      version: '2.1.99',
      url: 'http://insecure.example.com/dist.zip',
    }),
  });
  assert.equal(insecure, null);
});

test('isNativeCapacitorApp and getCapacitorUpdaterPlugin detect native bridge safely', () => {
  assert.equal(isNativeCapacitorApp({}), false);
  assert.equal(getCapacitorUpdaterPlugin({}), null);

  const fakePlugin = { notifyAppReady: async () => {} };
  const fakeWindow = {
    Capacitor: {
      isNativePlatform: () => true,
      Plugins: { CapacitorUpdater: fakePlugin },
    },
  };
  assert.equal(isNativeCapacitorApp(fakeWindow), true);
  assert.equal(getCapacitorUpdaterPlugin(fakeWindow), fakePlugin);
});
