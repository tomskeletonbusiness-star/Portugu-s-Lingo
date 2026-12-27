import assert from 'node:assert/strict';
import test from 'node:test';
import { getCategoryById } from '../data/categories.ts';
import { createInitialDatabase } from '../storage/migrations.ts';
import { createSeededRng } from './random.ts';
import { buildWorkedSentenceDrills, collectWorkedWordIds } from './workedSentences.ts';

test('buildWorkedSentenceDrills falls back cleanly to starter drills when 0 words are worked', () => {
  const db = createInitialDatabase();
  const res = buildWorkedSentenceDrills(db, createSeededRng(7));
  assert.equal(res.workedCount, 0);
  assert.ok(res.drills.length >= 4);
  assert.ok(res.drills.every((d) => !d.isFromWorkedWord && d.priorityBucket === 'starter'));
});

test('buildWorkedSentenceDrills detects worked words and prioritizes reinforce before studied/mastered', () => {
  const cocina = getCategoryById('cocina')!;
  const cocinaItems = cocina.subsections.flatMap((s) => s.items);
  const wordReinforce = cocinaItems[0];
  const wordStudied = cocinaItems[1];
  const wordMastered = cocinaItems[2];

  const db = createInitialDatabase();
  db.wordProgress[wordMastered.id] = {
    wordId: wordMastered.id,
    categoryId: wordMastered.categoryId,
    subsection: wordMastered.subsection,
    seen: true,
    studied: true,
    mastered: true,
    correctCount: 2,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 2,
    lastReviewedAt: new Date().toISOString(),
  };
  db.wordProgress[wordStudied.id] = {
    wordId: wordStudied.id,
    categoryId: wordStudied.categoryId,
    subsection: wordStudied.subsection,
    seen: true,
    studied: true,
    mastered: false,
    correctCount: 0,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 0,
    lastReviewedAt: new Date().toISOString(),
  };
  db.wordProgress[wordReinforce.id] = {
    wordId: wordReinforce.id,
    categoryId: wordReinforce.categoryId,
    subsection: wordReinforce.subsection,
    seen: true,
    studied: false,
    mastered: false,
    correctCount: 0,
    incorrectCount: 2,
    partialCount: 0,
    correctStreak: 0,
    lastReviewedAt: new Date().toISOString(),
  };

  const workedIds = collectWorkedWordIds(db);
  assert.equal(workedIds.size, 3);

  const res = buildWorkedSentenceDrills(db, createSeededRng(15));
  assert.equal(res.workedCount, 3);
  assert.equal(res.drills.length, 3);
  assert.equal(res.drills[0].priorityBucket, 'reinforce');
  assert.equal(res.drills[0].id, `worked_${wordReinforce.id}`);
  assert.equal(res.drills[1].priorityBucket, 'studied');
  assert.equal(res.drills[2].priorityBucket, 'mastered');
  assert.ok(res.drills.every((d) => d.isFromWorkedWord && Boolean(d.sourceWordLabel)));
});
