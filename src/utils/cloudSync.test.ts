import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialDatabase } from '../storage/migrations.ts';
import {
  buildFirestoreProgressPayload,
  clampMapEntries,
  stripUndefinedDeep,
  summarizeDatabaseMetrics,
} from './cloudSync.ts';

test('stripUndefinedDeep removes undefined fields recursively without altering valid values', () => {
  const input = {
    a: 1,
    b: undefined,
    nested: { ok: true, missing: undefined },
    arr: [{ id: 'x', note: undefined }],
  };
  const cleaned = stripUndefinedDeep(input);
  assert.deepEqual(cleaned, {
    a: 1,
    nested: { ok: true },
    arr: [{ id: 'x' }],
  });
});

test('buildFirestoreProgressPayload enforces firestore.rules schema keys, integers, and bounds', () => {
  const db = createInitialDatabase();
  db.wordProgress['coc_1'] = {
    wordId: 'coc_1',
    categoryId: 'cocina',
    subsection: 'Utensilios',
    seen: true,
    studied: true,
    mastered: true,
    correctCount: 2,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 2,
    firstStudiedAt: undefined,
  };
  db.library.masterySettings.passThresholdPercent = 75.4;

  const payload = buildFirestoreProgressPayload('uid_123', db, 'Teléfono');
  assert.equal(payload.ownerId, 'uid_123');
  assert.equal(payload.sourceDevice, 'Teléfono');
  assert.equal(payload.library.masterySettings.passThresholdPercent, 75);
  assert.equal('firstStudiedAt' in payload.wordProgress['coc_1'], false);
});

test('clampMapEntries caps map size to configured bound', () => {
  const large: Record<string, number> = {};
  for (let i = 0; i < 20; i++) large[`k_${i}`] = i;
  const clamped = clampMapEntries(large, 10);
  assert.equal(Object.keys(clamped).length, 10);
});

test('summarizeDatabaseMetrics computes studied, mastered, and evaluation counts accurately', () => {
  const db = createInitialDatabase();
  db.wordProgress['w1'] = {
    wordId: 'w1',
    categoryId: 'cocina',
    subsection: 'A',
    seen: true,
    studied: true,
    mastered: true,
    correctCount: 2,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 2,
  };
  db.wordProgress['w2'] = {
    wordId: 'w2',
    categoryId: 'cocina',
    subsection: 'A',
    seen: true,
    studied: true,
    mastered: false,
    correctCount: 1,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 1,
  };

  const metrics = summarizeDatabaseMetrics(db);
  assert.equal(metrics.wordsStudiedCount, 2);
  assert.equal(metrics.wordsMasteredCount, 1);
  assert.equal(metrics.evaluationsCount, 0);
  assert.match(metrics.summaryText, /2 palabras estudiadas/);
});
