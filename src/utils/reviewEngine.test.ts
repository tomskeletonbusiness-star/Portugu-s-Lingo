import assert from 'node:assert/strict';
import test from 'node:test';
import { THEMATIC_CATEGORIES } from '../data/categories.ts';
import { createInitialDatabase } from '../storage/migrations.ts';
import {
  buildSmartReviewPool,
  generateReviewEvaluationQuestions,
} from './reviewEngine.ts';

test('buildSmartReviewPool prioritizes unresolved failed questions over mastered words and supports cutoff filter', () => {
  const db = createInitialDatabase();
  const now = new Date().toISOString();

  const cocinaItem = THEMATIC_CATEGORIES.find((c) => c.id === 'cocina')!.subsections[0].items[0];
  const bebidasItem = THEMATIC_CATEGORIES.find((c) => c.id === 'bebidas')!.subsections[0].items[0];

  db.wordProgress[cocinaItem.id] = {
    wordId: cocinaItem.id,
    categoryId: 'cocina',
    subsection: cocinaItem.subsection,
    seen: true,
    studied: true,
    mastered: true,
    correctCount: 3,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 3,
    lastReviewedAt: now,
  };

  db.wordProgress[bebidasItem.id] = {
    wordId: bebidasItem.id,
    categoryId: 'bebidas',
    subsection: bebidasItem.subsection,
    seen: true,
    studied: true,
    mastered: false,
    correctCount: 0,
    incorrectCount: 2,
    partialCount: 0,
    correctStreak: 0,
    lastReviewedAt: now,
  };

  db.failedQuestions.push({
    id: 'fq_1',
    createdAt: now,
    lastFailedAt: now,
    failCount: 2,
    resolved: false,
    categoryId: 'bebidas',
    targetWordId: bebidasItem.id,
    modality: 'A_manual',
    prompt: `¿Qué significa ${bebidasItem.pt}?`,
    userAnswer: 'fuego',
    correctAnswer: bebidasItem.es,
    explanation: `${bebidasItem.pt} es ${bebidasItem.es}.`,
  });

  const pool = buildSmartReviewPool(db, {
    dateRange: 'all',
    categoryId: 'ALL',
    upToCategoryId: 'ALL',
    mastery: 'all',
    contentType: 'all',
  });

  assert.ok(pool.length >= 3);
  assert.equal(pool[0].masteryBadge, 'Fallada');
  assert.equal(pool[pool.length - 1].masteryBadge, 'Dominada');

  const cutoffPool = buildSmartReviewPool(db, {
    dateRange: 'all',
    categoryId: 'ALL',
    upToCategoryId: 'cuerpo', // Cuerpo comes before Cocina and Bebidas
    mastery: 'all',
    contentType: 'all',
  });
  assert.ok(!cutoffPool.some((p) => p.categoryId === 'bebidas'));

  const reviewQuestions = generateReviewEvaluationQuestions(pool, 'mixed', 4);
  assert.ok(reviewQuestions.length >= 3);
});
