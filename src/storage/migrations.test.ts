import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CURRENT_SCHEMA_VERSION,
  computeDatabaseSyncDigest,
  createBackupEnvelope,
  createInitialDatabase,
  mergeOrPickLatestDatabase,
  mergeSyncedDatabases,
  migrateDatabase,
  parseAndMigrateBackup,
} from './migrations.ts';

test('migrateDatabase upgrades legacy v1 localStorage library without losing favorites or settings', () => {
  const legacyV1 = {
    words: ['coc_1', 'beb_1'],
    expressions: ['exp_1'],
    verbs: ['fazer'],
    rules: ['rule_1'],
    pendingCategories: ['cocina'],
    reducedMotion: true,
    audioSettings: { rate: 1.1, volume: 0.9, preferredVoiceURI: 'pt-BR-1' },
  };

  const upgraded = migrateDatabase(null, legacyV1);
  assert.equal(upgraded.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.deepEqual(upgraded.library.words, ['coc_1', 'beb_1']);
  assert.equal(upgraded.library.reducedMotion, true);
  assert.equal(upgraded.library.audioSettings.rate, 1.1);
  assert.equal(upgraded.wordProgress['coc_1'].seen, true);
  assert.equal(upgraded.wordProgress['coc_1'].studied, false);
});

test('createBackupEnvelope & parseAndMigrateBackup preserve evaluations, notes, and collections', () => {
  const db = createInitialDatabase();
  db.completedGrammarIds.push('gram_1');
  db.collections.push({
    id: 'col_1',
    name: 'Viaje',
    description: 'Palabras de viaje',
    createdAt: new Date().toISOString(),
    wordIds: ['coc_1'],
  });
  db.notes['coc_1'] = 'Recordar que faca es femenino';

  const envelope = createBackupEnvelope(db);
  const restored = parseAndMigrateBackup(JSON.stringify(envelope));
  assert.equal(restored.ok, true);
  if (restored.ok) {
    assert.deepEqual(restored.database.completedGrammarIds, ['gram_1']);
    assert.equal(restored.database.collections[0].name, 'Viaje');
    assert.equal(restored.database.notes['coc_1'], 'Recordar que faca es femenino');
  }
});

test('parseAndMigrateBackup rejects invalid payloads cleanly', () => {
  const res = parseAndMigrateBackup('{"hello": "world"}');
  assert.equal(res.ok, false);
});

test('mergeOrPickLatestDatabase adopts embedded progress when local DB has no progress', () => {
  const localEmpty = createInitialDatabase('2026-05-01T10:00:00.000Z');
  const embedded = createInitialDatabase('2026-04-30T10:00:00.000Z');
  embedded.completedGrammarIds.push('gram_1');
  embedded.wordProgress['beb_1'] = {
    wordId: 'beb_1',
    categoryId: 'bebidas',
    subsection: 'Basicas',
    seen: true,
    studied: true,
    mastered: true,
    correctCount: 2,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 2,
  };

  const merged = mergeOrPickLatestDatabase(localEmpty, embedded);
  assert.deepEqual(merged.completedGrammarIds, ['gram_1']);
  assert.equal(merged.wordProgress['beb_1'].mastered, true);
});

test('mergeOrPickLatestDatabase keeps strictly newer local DB edits made inside offline session', () => {
  const localNewer = createInitialDatabase('2026-05-02T12:00:00.000Z');
  localNewer.library.words = ['beb_2'];
  localNewer.notes['beb_2'] = 'Nota nueva local';

  const embeddedOlder = createInitialDatabase('2026-05-01T10:00:00.000Z');
  embeddedOlder.library.words = ['beb_1'];

  const merged = mergeOrPickLatestDatabase(localNewer, embeddedOlder);
  assert.deepEqual(merged.library.words, ['beb_2']);
  assert.equal(merged.notes['beb_2'], 'Nota nueva local');
});

test('mergeOrPickLatestDatabase merges progress unions when embedded snapshot is newer than local DB', () => {
  const localOlder = createInitialDatabase('2026-05-01T08:00:00.000Z');
  localOlder.completedGrammarIds = ['gram_1'];
  localOlder.wordProgress['coc_1'] = {
    wordId: 'coc_1',
    categoryId: 'cocina',
    subsection: 'Utensilios',
    seen: true,
    studied: true,
    mastered: false,
    correctCount: 1,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 1,
  };

  const embeddedNewer = createInitialDatabase('2026-05-01T12:00:00.000Z');
  embeddedNewer.completedGrammarIds = ['gram_2'];
  embeddedNewer.wordProgress['coc_1'] = {
    wordId: 'coc_1',
    categoryId: 'cocina',
    subsection: 'Utensilios',
    seen: true,
    studied: true,
    mastered: true,
    correctCount: 3,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 2,
  };

  const merged = mergeOrPickLatestDatabase(localOlder, embeddedNewer);
  assert.deepEqual(merged.completedGrammarIds, ['gram_1', 'gram_2']);
  assert.equal(merged.wordProgress['coc_1'].mastered, true);
  assert.equal(merged.wordProgress['coc_1'].correctCount, 3);
});

test('mergeSyncedDatabases combines offline PC progress and offline Phone progress without losing either', () => {
  const pcLocal = createInitialDatabase('2026-06-01T14:00:00.000Z');
  pcLocal.library.words = ['coc_1'];
  pcLocal.notes['coc_1'] = 'Nota PC';
  pcLocal.wordProgress['coc_1'] = {
    wordId: 'coc_1',
    categoryId: 'cocina',
    subsection: 'Utensilios',
    seen: true,
    studied: true,
    mastered: false,
    correctCount: 1,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 1,
  };

  const phoneCloud = createInitialDatabase('2026-06-01T11:00:00.000Z');
  phoneCloud.library.words = ['beb_1'];
  phoneCloud.notes['beb_1'] = 'Nota Telefono';
  phoneCloud.completedGrammarIds = ['gram_1'];
  phoneCloud.wordProgress['beb_1'] = {
    wordId: 'beb_1',
    categoryId: 'bebidas',
    subsection: 'Cafes',
    seen: true,
    studied: true,
    mastered: true,
    correctCount: 2,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 2,
  };

  const merged = mergeSyncedDatabases(pcLocal, phoneCloud);
  assert.ok(merged.wordProgress['coc_1']?.studied);
  assert.ok(merged.wordProgress['beb_1']?.mastered);
  assert.equal(merged.notes['coc_1'], 'Nota PC');
  assert.equal(merged.notes['beb_1'], 'Nota Telefono');
  assert.deepEqual(merged.completedGrammarIds, ['gram_1']);
  assert.deepEqual(merged.library.words.sort(), ['beb_1', 'coc_1']);
});

test('computeDatabaseSyncDigest ignores updatedAt differences when content is identical', () => {
  const a = createInitialDatabase('2026-06-01T10:00:00.000Z');
  a.completedGrammarIds = ['gram_1'];
  const b = createInitialDatabase('2026-06-02T15:00:00.000Z');
  b.completedGrammarIds = ['gram_1'];

  assert.equal(computeDatabaseSyncDigest(a), computeDatabaseSyncDigest(b));

  b.completedGrammarIds.push('gram_2');
  assert.notEqual(computeDatabaseSyncDigest(a), computeDatabaseSyncDigest(b));
});


