import assert from 'node:assert/strict';
import test from 'node:test';
import { THEMATIC_CATEGORIES } from '../data/categories.ts';
import { createInitialDatabase } from '../storage/migrations.ts';
import {
  applyWordStudyStatus,
  computeCategoryProgress,
  computeGlobalProgress,
} from './progress.ts';

test('passive seen status does not inflate category percentage while studied & mastered do', () => {
  let db = createInitialDatabase();
  const cocina = THEMATIC_CATEGORIES.find((c) => c.id === 'cocina')!;
  const firstWord = cocina.subsections[0].items[0];

  // Marking merely "seen" keeps progress at 0%
  db = applyWordStudyStatus(db, {
    wordId: firstWord.id,
    categoryId: cocina.id,
    subsection: firstWord.subsection,
    wordPt: firstWord.pt,
    mode: 'seen',
  });
  const afterSeen = computeCategoryProgress(cocina, db);
  assert.equal(afterSeen.seenCount, 1);
  assert.equal(afterSeen.studiedCount, 0);
  assert.equal(afterSeen.percent, 0);

  // Marking explicitly as "studied" increases studiedCount and percentage
  db = applyWordStudyStatus(db, {
    wordId: firstWord.id,
    categoryId: cocina.id,
    subsection: firstWord.subsection,
    wordPt: firstWord.pt,
    mode: 'toggle_studied',
  });
  const afterStudied = computeCategoryProgress(cocina, db);
  assert.equal(afterStudied.studiedCount, 1);
  assert.ok(afterStudied.percent > 0);
});

test('computeGlobalProgress aggregates all 28 categories and section counts', () => {
  const db = createInitialDatabase();
  db.completedGrammarIds.push('pronombres_personales');
  const global = computeGlobalProgress(db);
  assert.equal(THEMATIC_CATEGORIES.length, 28);
  assert.ok(global.totalWords > 100);
  assert.ok(global.grammarPercent > 0);
});
