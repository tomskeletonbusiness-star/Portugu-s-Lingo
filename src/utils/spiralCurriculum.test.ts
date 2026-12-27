import test from 'node:test';
import assert from 'node:assert/strict';
import { THEMATIC_CATEGORIES } from '../data/categories';
import { getSpiralContextsForWord } from '../data/spiralContexts';
import { createInitialDatabase } from '../storage/migrations';
import {
  buildSpiralUnitLesson,
  generateSpiralReviewLesson,
  getCategoryCefrLevel,
  selectSpiralWordsForUnit,
} from './spiralCurriculum';

test('getSpiralContextsForWord provides multi-stage progression for abacaxi (A1 → B2)', () => {
  const alimentos = THEMATIC_CATEGORIES.find((c) => c.id === 'alimentos')!;
  const abacaxi = alimentos.subsections
    .flatMap((s) => s.items)
    .find((w) => w.pt.toLowerCase() === 'abacaxi')!;
  assert.ok(abacaxi, 'Expected abacaxi in alimentos');

  const tiers = getSpiralContextsForWord(abacaxi);
  assert.ok(tiers.length >= 4);
  assert.equal(tiers[0].cefrLevel, 'A1');
  assert.ok(tiers[1].pt.toLowerCase().includes('suco de abacaxi'));
  assert.ok(tiers[2].pt.toLowerCase().includes('saudável'));
  assert.equal(tiers[3].cefrLevel, 'B2');
});

test('selectSpiralWordsForUnit recycles words from +1..+3 and +6..+10 units back', () => {
  const db = createInitialDatabase();
  const plan = selectSpiralWordsForUnit({
    categoryId: 'transporte',
    db,
    nearbyCount: 2,
    recallCount: 2,
    seed: 12,
  });

  assert.equal(plan.nearbyContextWords.length, 2);
  assert.equal(plan.distantRecallWords.length, 2);

  const ordered = THEMATIC_CATEGORIES.map((c) => c.id);
  const targetIdx = ordered.indexOf('transporte');
  for (const w of plan.nearbyContextWords) {
    const gap = targetIdx - ordered.indexOf(w.categoryId);
    assert.ok(gap >= 1 && gap <= 3, `Expected nearby gap 1..3, got ${gap} for ${w.categoryId}`);
  }
  for (const w of plan.distantRecallWords) {
    const gap = targetIdx - ordered.indexOf(w.categoryId);
    assert.ok(gap >= 6 && gap <= 10, `Expected distant recall gap 6..10, got ${gap} for ${w.categoryId}`);
  }
});

test('buildSpiralUnitLesson creates a substantial 10–12 item lesson mixing new, context, and spiral recall', () => {
  const db = createInitialDatabase();
  const transporte = THEMATIC_CATEGORIES.find((c) => c.id === 'transporte')!;
  const coreItems = transporte.subsections.flatMap((s) => s.items).slice(0, 6);
  const coreQuestions = coreItems.map((w, i) => ({
    id: `core_${i}`,
    modality: 'B_multiple_choice' as const,
    difficulty: 'basico' as const,
    prompt: `¿Qué significa "${w.pt}"?`,
    options: [w.es, 'casa', 'mesa', 'agua'],
    correctAnswer: w.es,
    explanation: w.examplePt,
    categoryId: transporte.id,
    targetWordId: w.id,
  }));

  const lesson = buildSpiralUnitLesson({
    category: transporte,
    coreWordIds: coreItems.map((w) => w.id),
    coreQuestions,
    db,
    seed: 9,
    targetLength: 10,
  });

  assert.ok(lesson.length >= 10 && lesson.length <= 12);
  const tags = new Set(lesson.map((q) => q.spiralTag));
  assert.ok(tags.has('nueva'), 'Expected new unit words');
  assert.ok(tags.has('contexto'), 'Expected progressive context recycling');
  assert.ok(tags.has('espiral'), 'Expected long-gap spiral recall');
});

test('generateSpiralReviewLesson produces contextual multi-level recall questions', () => {
  const db = createInitialDatabase();
  const res = generateSpiralReviewLesson({ db, seed: 5, questionCount: 10 });
  assert.equal(res.questions.length, 10);
  assert.ok(res.questions.some((q) => q.spiralTag === 'espiral'));
  for (const q of res.questions) {
    if (q.options) {
      assert.equal(new Set(q.options).size, q.options.length);
    }
  }
});

test('getCategoryCefrLevel maps units across A1, A2, B1, B2, and C1', () => {
  assert.equal(getCategoryCefrLevel('cocina'), 'A1');
  assert.equal(getCategoryCefrLevel('ropa'), 'A2');
  assert.equal(getCategoryCefrLevel('transporte'), 'B1');
  assert.equal(getCategoryCefrLevel('trabajo'), 'B2');
  assert.equal(getCategoryCefrLevel('c1-subjuntivo'), 'C1');
});
