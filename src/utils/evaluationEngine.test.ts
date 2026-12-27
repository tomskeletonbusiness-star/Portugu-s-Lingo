import assert from 'node:assert/strict';
import test from 'node:test';
import { getCategoryById } from '../data/categories.ts';
import { createInitialDatabase } from '../storage/migrations.ts';
import {
  EVALUATION_MODALITIES,
  applyEvaluationAttemptToDatabase,
  generateEvaluationQuestions,
} from './evaluationEngine.ts';
import { computeCategoryProgress } from './progress.ts';

test('generateEvaluationQuestions supports all modalities A-K and subcategory scopes', () => {
  assert.equal(EVALUATION_MODALITIES.length, 11);

  for (const mod of EVALUATION_MODALITIES) {
    const res = generateEvaluationQuestions({
      scopeType: 'category',
      scopeId: 'cocina',
      modality: mod.id,
      questionCount: 4,
      seed: 42,
    });
    assert.ok(res.questions.length >= 4, `Expected >=4 questions for ${mod.id}`);
  }

  const subRes = generateEvaluationQuestions({
    scopeType: 'subcategory',
    scopeId: 'cocina::A',
    modality: 'F_visual',
    questionCount: 4,
    seed: 10,
  });
  assert.ok(subRes.title.includes('Utensilios'));
  assert.ok(subRes.questions.every((q) => Boolean(q.visualKey)));
});

test('J_comprehensive covers up to 14 items in a category without skipping visual slot', () => {
  const casa = getCategoryById('casa')!;
  const casaTotal = casa.subsections.reduce((sum, s) => sum + s.items.length, 0);
  const expectedCount = Math.max(8, Math.min(casaTotal, 14));
  const { questions } = generateEvaluationQuestions({
    scopeType: 'category',
    scopeId: 'casa',
    modality: 'J_comprehensive',
    questionCount: 8,
    seed: 7,
  });
  assert.equal(questions.length, expectedCount);
  const uniqueTargetWordIds = new Set(
    questions.map((q) => q.targetWordId).filter((id): id is string => Boolean(id))
  );
  assert.equal(uniqueTargetWordIds.size, expectedCount);
  assert.ok(questions.some((q) => q.modality === 'F_visual' && Boolean(q.visualKey)));
});

test('D_drag_drop / E_matching credits all matched pair target words on correct verdict', () => {
  const db = createInitialDatabase();
  const { questions, title } = generateEvaluationQuestions({
    scopeType: 'category',
    scopeId: 'bebidas',
    modality: 'E_matching',
    questionCount: 1,
    seed: 12,
  });

  const q = questions[0];
  assert.ok(q.pairs && q.pairs.length >= 4);
  const res = applyEvaluationAttemptToDatabase(db, {
    scopeType: 'category',
    scopeId: 'bebidas',
    scopeTitle: title,
    modality: 'E_matching',
    difficulty: 'mixto',
    durationSeconds: 15,
    outcomes: [{ question: q, verdict: 'correct', userAnswer: q.correctAnswer }],
  });

  for (const pair of q.pairs) {
    assert.equal(
      res.updatedDb.wordProgress[pair.id]?.correctStreak,
      1,
      `Expected pair word ${pair.id} to receive streak 1`
    );
  }
});

test('applyEvaluationAttemptToDatabase updates word mastery streaks and failedQuestions', () => {
  let db = createInitialDatabase();
  const { questions, title } = generateEvaluationQuestions({
    scopeType: 'category',
    scopeId: 'cocina',
    modality: 'B_multiple_choice',
    questionCount: 2,
    seed: 99,
  });

  const first = applyEvaluationAttemptToDatabase(db, {
    scopeType: 'category',
    scopeId: 'cocina',
    scopeTitle: title,
    modality: 'B_multiple_choice',
    difficulty: 'mixto',
    durationSeconds: 30,
    outcomes: [
      { question: questions[0], verdict: 'correct', userAnswer: questions[0].correctAnswer },
      { question: questions[1], verdict: 'incorrect', userAnswer: 'respuesta mala' },
    ],
  });

  db = first.updatedDb;
  assert.equal(first.attempt.scorePercent, 50);
  assert.equal(first.attempt.passed, false);
  assert.equal(db.failedQuestions.length, 1);
  assert.equal(db.wordProgress[questions[0].targetWordId!].correctStreak, 1);
  assert.equal(db.wordProgress[questions[0].targetWordId!].mastered, false);

  // Second consecutive correct answer achieves mastery (default streak=2)
  const second = applyEvaluationAttemptToDatabase(db, {
    scopeType: 'category',
    scopeId: 'cocina',
    scopeTitle: title,
    modality: 'B_multiple_choice',
    difficulty: 'mixto',
    durationSeconds: 20,
    outcomes: [
      { question: questions[0], verdict: 'correct', userAnswer: questions[0].correctAnswer },
      { question: questions[1], verdict: 'correct', userAnswer: questions[1].correctAnswer },
    ],
  });

  assert.equal(second.attempt.scorePercent, 100);
  assert.equal(second.attempt.passed, true);
  assert.equal(second.updatedDb.wordProgress[questions[0].targetWordId!].mastered, true);
  assert.equal(second.updatedDb.failedQuestions[0].resolved, true);
});

test('two clean error-free evaluations bring any thematic category to 100% and clear pendingCategories', () => {
  const cocina = getCategoryById('cocina')!;
  let db = createInitialDatabase();
  db = {
    ...db,
    library: {
      ...db.library,
      pendingCategories: ['cocina'],
    },
  };

  // First clean pass
  const pass1Gen = generateEvaluationQuestions({
    scopeType: 'category',
    scopeId: 'cocina',
    modality: 'B_multiple_choice',
    questionCount: 8,
    seed: 101,
    wordProgress: db.wordProgress,
  });
  db = applyEvaluationAttemptToDatabase(db, {
    scopeType: 'category',
    scopeId: 'cocina',
    scopeTitle: pass1Gen.title,
    modality: 'B_multiple_choice',
    difficulty: 'mixto',
    durationSeconds: 25,
    outcomes: pass1Gen.questions.map((q) => ({
      question: q,
      verdict: 'correct' as const,
      userAnswer: q.correctAnswer,
    })),
  }).updatedDb;

  assert.ok(computeCategoryProgress(cocina, db).percent < 100);
  assert.ok(db.library.pendingCategories.includes('cocina'));

  // An attempt with a partial answer does NOT count as a clean pass
  db = applyEvaluationAttemptToDatabase(db, {
    scopeType: 'category',
    scopeId: 'cocina',
    scopeTitle: pass1Gen.title,
    modality: 'A_manual',
    difficulty: 'mixto',
    durationSeconds: 30,
    outcomes: pass1Gen.questions.map((q, idx) => ({
      question: q,
      verdict: idx === 0 ? ('partial' as const) : ('correct' as const),
      userAnswer: q.correctAnswer,
    })),
  }).updatedDb;
  assert.ok(computeCategoryProgress(cocina, db).percent < 100);

  // Second clean pass without errors or partial answers -> 100%
  const pass2Gen = generateEvaluationQuestions({
    scopeType: 'category',
    scopeId: 'cocina',
    modality: 'B_multiple_choice',
    questionCount: 8,
    seed: 202,
    wordProgress: db.wordProgress,
  });
  db = applyEvaluationAttemptToDatabase(db, {
    scopeType: 'category',
    scopeId: 'cocina',
    scopeTitle: pass2Gen.title,
    modality: 'B_multiple_choice',
    difficulty: 'mixto',
    durationSeconds: 25,
    outcomes: pass2Gen.questions.map((q) => ({
      question: q,
      verdict: 'correct' as const,
      userAnswer: q.correctAnswer,
    })),
  }).updatedDb;

  const summary = computeCategoryProgress(cocina, db);
  assert.equal(summary.percent, 100);
  assert.equal(summary.masteredCount, summary.totalItems);
  assert.equal(summary.masteryLabel, 'Dominada');
  assert.equal(db.library.pendingCategories.includes('cocina'), false);
});

test('all evaluation modalities A-I and section evaluations attach visualKeys cleanly without spoiling audio/PT->ES prompts', () => {
  for (const mod of EVALUATION_MODALITIES) {
    if (mod.id === 'J_comprehensive') continue;
    const { questions } = generateEvaluationQuestions({
      scopeType: 'category',
      scopeId: 'cocina',
      modality: mod.id,
      questionCount: 4,
      seed: 77,
    });
    assert.ok(questions.length >= 4);

    if (mod.id === 'D_drag_drop' || mod.id === 'E_matching') {
      for (const q of questions) {
        assert.ok(q.pairs && q.pairs.length >= 4);
        assert.ok(
          q.pairs.every((p) => Boolean(p.visualKey)),
          `Expected every pair in ${mod.id} to carry visualKey`
        );
      }
    } else if (mod.id === 'G_audio') {
      for (const q of questions) {
        assert.ok(Boolean(q.visualKey));
        assert.equal(q.visualRevealAfterAnswer, true);
      }
    } else if (mod.id === 'F_visual') {
      for (const q of questions) {
        assert.ok(Boolean(q.visualKey));
        assert.equal(q.visualRevealAfterAnswer, undefined);
      }
    } else {
      for (const q of questions) {
        assert.ok(Boolean(q.visualKey), `Expected visualKey on ${mod.id}`);
      }
    }
  }

  for (const sec of ['gramatica', 'reglas', 'verbos'] as const) {
    const { questions } = generateEvaluationQuestions({
      scopeType: 'section',
      scopeId: sec,
      modality: 'J_comprehensive',
      questionCount: 6,
      seed: 19,
    });
    assert.ok(questions.length >= 6);
    assert.ok(
      questions.every((q) => Boolean(q.visualKey) && q.visualRevealAfterAnswer === false),
      `Expected visualKey on section evaluation ${sec}`
    );
  }
});

test('verb multiple-choice evaluations never emit duplicate conjugation options (e.g. põe / põem)', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const { questions } = generateEvaluationQuestions({
      scopeType: 'section',
      scopeId: 'verbos',
      modality: 'B_multiple_choice',
      questionCount: 44,
      seed,
    });
    for (const q of questions) {
      assert.ok(Array.isArray(q.options) && q.options.length >= 2);
      const uniqueOpts = new Set(q.options);
      assert.equal(
        uniqueOpts.size,
        q.options.length,
        `Duplicate options found in ${q.id} (seed ${seed}): ${JSON.stringify(q.options)}`
      );
      assert.ok(q.options.includes(q.correctAnswer));
    }
  }
});


