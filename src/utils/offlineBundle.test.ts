import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialDatabase } from '../storage/migrations.ts';
import {
  buildBackupJsonFilename,
  buildStandaloneOfflineFilename,
  escapeJsonForInlineScript,
  injectProgressIntoOfflineHtml,
} from './offlineBundle.ts';

test('escapeJsonForInlineScript escapes closing script brackets safely', () => {
  const raw = JSON.stringify({ note: 'Test </script><script>alert(1)</script> $& $1' });
  const escaped = escapeJsonForInlineScript(raw);
  assert.equal(escaped.includes('</script>'), false);
  assert.equal(escaped.includes('<'), false);
  assert.equal(JSON.parse(escaped).note, 'Test </script><script>alert(1)</script> $& $1');
});

test('injectProgressIntoOfflineHtml replaces placeholder script cleanly even with $ tokens and </script> in notes', () => {
  const shell = [
    '<!doctype html>',
    '<html><head><title>Test</title></head><body>',
    '<div id="root"></div>',
    '<script id="portugues-embedded-progress">window.__PORTUGUES_OFFLINE_HTML__=true;</script>',
    '<script data-offline-js>console.log("app")</script>',
    '</body></html>',
  ].join('\n');

  const db = createInitialDatabase('2026-05-01T10:00:00.000Z');
  db.notes['beb_1'] = 'Nota con </script> y $1 $& signos';
  db.completedGrammarIds.push('gram_1');

  const output = injectProgressIntoOfflineHtml(shell, db);
  assert.match(output, /window\.__PORTUGUES_OFFLINE_HTML__=true;window\.__PORTUGUES_EMBEDDED_DB__=/);
  assert.equal(output.match(/id="portugues-embedded-progress"/g)?.length, 1);
  assert.equal(output.includes('<script data-offline-js>console.log("app")</script>'), true);
  // Extract injected payload and verify it parses faithfully as valid JS/JSON object literal
  const match = output.match(/window\.__PORTUGUES_EMBEDDED_DB__=([\s\S]*?);<\/script>/);
  assert.ok(match && match[1]);
  const parsed = JSON.parse(match[1]);
  assert.equal(parsed.notes['beb_1'], 'Nota con </script> y $1 $& signos');
  assert.deepEqual(parsed.completedGrammarIds, ['gram_1']);
});

test('injectProgressIntoOfflineHtml inserts before data-offline-js when placeholder script is absent', () => {
  const shell = '<body><div id="root"></div><script data-offline-js>init()</script></body>';
  const db = createInitialDatabase('2026-05-01T10:00:00.000Z');
  const output = injectProgressIntoOfflineHtml(shell, db);
  const embeddedPos = output.indexOf('id="portugues-embedded-progress"');
  const jsPos = output.indexOf('data-offline-js');
  assert.ok(embeddedPos !== -1 && jsPos !== -1 && embeddedPos < jsPos);
});

test('buildStandaloneOfflineFilename & buildBackupJsonFilename format date stamps cleanly', () => {
  const fixedDate = new Date('2026-05-12T15:30:00.000Z');
  assert.equal(
    buildStandaloneOfflineFilename(fixedDate),
    'Portugues-Autodidata-Offline-2026-05-12.html'
  );
  assert.equal(
    buildBackupJsonFilename(fixedDate),
    'portugues-autodidata-backup-2026-05-12.json'
  );
});
