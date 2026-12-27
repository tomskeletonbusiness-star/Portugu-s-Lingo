import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_VOCAB_ITEMS, THEMATIC_CATEGORIES } from '../data/categories.ts';
import { EVERYDAY_EXPRESSIONS } from '../data/expressions.ts';
import { COMPARISON_RULES } from '../data/rules.ts';
import { VERBS_DATA } from '../data/verbs.ts';
import { createInitialDatabase } from '../storage/migrations.ts';
import {
  buildLibraryFlashcards,
  generateLibraryLessonQuestions,
  prioritizeLibraryVocab,
  resolveLibraryScopeItems,
} from './libraryLessonEngine.ts';
import { createSeededRng } from './random.ts';

function buildSeededLibraryDb() {
  const db = createInitialDatabase();
  const cocina = THEMATIC_CATEGORIES.find((c) => c.id === 'cocina')!;
  const animales = THEMATIC_CATEGORIES.find((c) => c.id === 'animales')!;

  const w1 = cocina.subsections[0].items[0];
  const w2 = cocina.subsections[0].items[1];
  const w3 = animales.subsections[0].items[0];
  const w4 = animales.subsections[0].items[1];
  const w5 = ALL_VOCAB_ITEMS.find(
    (w) => w.id !== w1.id && w.id !== w2.id && w.id !== w3.id && w.id !== w4.id
  )!;

  db.library.words = [w1.id, w2.id, w3.id];
  db.library.pendingWords = [w2.id, w4.id]; // w2 overlaps favorites on purpose
  db.library.pendingCategories = [cocina.id];
  db.library.verbs = [VERBS_DATA[0].id, VERBS_DATA[1].id];
  db.library.expressions = [EVERYDAY_EXPRESSIONS[0].id, EVERYDAY_EXPRESSIONS[1].id];
  db.library.rules = [COMPARISON_RULES[0].id, COMPARISON_RULES[1].id];

  db.collections = [
    {
      id: 'col_viaje',
      name: 'Frases de viaje',
      description: 'Esenciales para el viaje',
      createdAt: new Date().toISOString(),
      wordIds: [w1.id, w5.id],
    },
  ];

  const now = new Date().toISOString();
  // w1: mastered
  db.wordProgress[w1.id] = {
    wordId: w1.id,
    categoryId: w1.categoryId,
    subsection: w1.subsection,
    seen: true,
    studied: true,
    mastered: true,
    correctCount: 5,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 5,
    lastReviewedAt: now,
  };
  // w2: failed & not mastered -> highest priority
  db.wordProgress[w2.id] = {
    wordId: w2.id,
    categoryId: w2.categoryId,
    subsection: w2.subsection,
    seen: true,
    studied: true,
    mastered: false,
    correctCount: 1,
    incorrectCount: 3,
    partialCount: 0,
    correctStreak: 0,
    lastReviewedAt: now,
  };
  // w3: studied only
  db.wordProgress[w3.id] = {
    wordId: w3.id,
    categoryId: w3.categoryId,
    subsection: w3.subsection,
    seen: true,
    studied: true,
    mastered: false,
    correctCount: 1,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 1,
    lastReviewedAt: now,
  };

  db.notes[w2.id] = 'Recordar la pronunciación nasal';
  db.practicedVerbIds = [VERBS_DATA[0].id];
  db.completedRuleIds = [COMPARISON_RULES[0].id];

  return { db, w1, w2, w3, w4, w5, cocina };
}

test('empty library resolves zero items and returns no lesson questions', () => {
  const db = createInitialDatabase();
  const resolved = resolveLibraryScopeItems(db, { kind: 'all' });
  assert.equal(resolved.totalCount, 0);
  assert.equal(resolved.vocabItems.length, 0);
  assert.equal(resolved.verbs.length, 0);
  assert.equal(resolved.expressions.length, 0);
  assert.equal(resolved.rules.length, 0);

  const generated = generateLibraryLessonQuestions({
    db,
    scope: { kind: 'all' },
    questionCount: 12,
    rng: createSeededRng(42),
  });
  assert.equal(generated.totalSaved, 0);
  assert.deepEqual(generated.questions, []);
});

test('resolveLibraryScopeItems isolates each scope and deduplicates overlapping IDs', () => {
  const { db, w1, w2, w3, w4, w5, cocina } = buildSeededLibraryDb();

  const favs = resolveLibraryScopeItems(db, { kind: 'favorites' });
  assert.deepEqual(
    favs.vocabItems.map((w) => w.id),
    [w1.id, w2.id, w3.id]
  );

  const pending = resolveLibraryScopeItems(db, { kind: 'pending' });
  const cocinaCount = cocina.subsections.flatMap((s) => s.items).length;
  assert.ok(pending.vocabItems.some((w) => w.id === w2.id));
  assert.ok(pending.vocabItems.some((w) => w.id === w4.id));
  assert.ok(pending.vocabItems.length >= cocinaCount + 1);
  // Deduplicated
  assert.equal(
    new Set(pending.vocabItems.map((w) => w.id)).size,
    pending.vocabItems.length
  );

  const col = resolveLibraryScopeItems(db, { kind: 'collection', collectionId: 'col_viaje' });
  assert.equal(col.title, 'Lección: Frases de viaje');
  assert.deepEqual(
    col.vocabItems.map((w) => w.id),
    [w1.id, w5.id]
  );

  const verbs = resolveLibraryScopeItems(db, { kind: 'verbs' });
  assert.equal(verbs.verbs.length, 2);
  assert.equal(verbs.vocabItems.length, 0);

  const expressions = resolveLibraryScopeItems(db, { kind: 'expressions' });
  assert.equal(expressions.expressions.length, 2);
  assert.equal(expressions.vocabItems.length, 0);

  const rules = resolveLibraryScopeItems(db, { kind: 'rules' });
  assert.equal(rules.rules.length, 2);
  assert.equal(rules.vocabItems.length, 0);

  const all = resolveLibraryScopeItems(db, { kind: 'all' });
  assert.equal(new Set(all.vocabItems.map((w) => w.id)).size, all.vocabItems.length);
  assert.equal(
    all.totalCount,
    all.vocabItems.length + all.verbs.length + all.expressions.length + all.rules.length
  );
});

test('prioritizeLibraryVocab puts unmastered failed words first and mastered words last', () => {
  const { db, w1, w2, w3, w4 } = buildSeededLibraryDb();
  const ordered = prioritizeLibraryVocab([w1, w3, w4, w2], db, createSeededRng(7));
  assert.equal(ordered[0].id, w2.id);
  assert.equal(ordered[ordered.length - 1].id, w1.id);
});

test('generateLibraryLessonQuestions strictly targets saved items without pre-answer PT spoilers', () => {
  const { db, w1, w2, w3 } = buildSeededLibraryDb();
  const allowedWordIds = new Set([w1.id, w2.id, w3.id]);

  // Test favorites-only lesson (strictly w1, w2, w3)
  const favLesson = generateLibraryLessonQuestions({
    db,
    scope: { kind: 'favorites' },
    questionCount: 8,
    rng: createSeededRng(101),
  });
  assert.ok(favLesson.questions.length >= 6);
  for (const q of favLesson.questions) {
    assert.ok(q.targetWordId && allowedWordIds.has(q.targetWordId));
    assert.ok(q.correctAnswer.trim().length > 0);
    if (q.modality === 'B_multiple_choice' || q.modality === 'F_visual' || q.modality === 'G_audio') {
      assert.ok(Array.isArray(q.options) && q.options.length >= 2);
      assert.ok(q.options.includes(q.correctAnswer));
    }
    if (q.modality === 'H_sentence_order' || q.modality === 'I_translation') {
      assert.ok(Array.isArray(q.scrambledWords) && q.scrambledWords.length >= 3);
      if (q.modality === 'I_translation') {
        // Must not reveal the Portuguese target word or full sentence in subPrompt
        assert.ok(!/incluye vocabulario visto/i.test(q.subPrompt ?? ''));
        assert.ok(!(q.subPrompt ?? '').toLowerCase().includes(q.correctAnswer.toLowerCase()));
      }
    }
    if (q.modality === 'A_manual' && q.prompt.startsWith('Escribe en portugués')) {
      assert.ok(!(q.subPrompt ?? '').toLowerCase().includes(q.correctAnswer.toLowerCase()));
    }
  }

  // Test mixed library lesson covering vocab + verbs + expressions + rules
  const allLesson = generateLibraryLessonQuestions({
    db,
    scope: { kind: 'all' },
    questionCount: 20,
    rng: createSeededRng(202),
  });
  assert.equal(allLesson.questions.length, 20);
  const categoriesCovered = new Set(allLesson.questions.map((q) => q.categoryId));
  assert.ok(categoriesCovered.has('verbos'));
  assert.ok(categoriesCovered.has('expresiones'));
  assert.ok(categoriesCovered.has('reglas'));

  // Test dedicated scope lessons respect requested counts up to 2x totalSaved
  const verbsLesson = generateLibraryLessonQuestions({
    db,
    scope: { kind: 'verbs' },
    questionCount: 12,
    rng: createSeededRng(303),
  });
  assert.equal(verbsLesson.questions.length, 6); // 2 saved verbs -> capped at 3*2
  assert.ok(verbsLesson.questions.every((q) => q.categoryId === 'verbos'));
});

test('buildLibraryFlashcards includes personal notes and accurate mastery labels', () => {
  const { db, w1, w2, w3, w4 } = buildSeededLibraryDb();
  db.library.words.push(w4.id);
  db.wordProgress[w4.id] = {
    wordId: w4.id,
    categoryId: w4.categoryId,
    subsection: w4.subsection,
    seen: true,
    studied: false,
    mastered: false,
    correctCount: 0,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 0,
    lastReviewedAt: new Date().toISOString(),
  };
  const favCards = buildLibraryFlashcards(db, { kind: 'favorites' }, createSeededRng(11));
  assert.equal(favCards.length, 4);

  const cardW2 = favCards.find((c) => c.vocabItem?.id === w2.id)!;
  const cardW3 = favCards.find((c) => c.vocabItem?.id === w3.id)!;
  const cardW1 = favCards.find((c) => c.vocabItem?.id === w1.id)!;
  const cardW4 = favCards.find((c) => c.vocabItem?.id === w4.id)!;

  assert.equal(cardW2.masteryLabel, 'Por reforzar');
  assert.equal(cardW2.personalNote, 'Recordar la pronunciación nasal');
  assert.equal(cardW3.masteryLabel, 'Estudiada');
  assert.equal(cardW4.masteryLabel, 'Nueva');
  assert.equal(cardW1.masteryLabel, 'Dominada');

  const allCards = buildLibraryFlashcards(db, { kind: 'all' }, createSeededRng(12));
  const verbCard = allCards.find((c) => c.kind === 'verb' && c.id.includes(VERBS_DATA[0].id));
  const ruleCard = allCards.find((c) => c.kind === 'rule' && c.id.includes(COMPARISON_RULES[0].id));
  const expCard = allCards.find((c) => c.kind === 'expression');
  assert.equal(verbCard?.masteryLabel, 'Estudiada');
  assert.equal(ruleCard?.masteryLabel, 'Estudiada');
  assert.ok(ruleCard?.structurePattern && ruleCard.structurePattern.length > 0);
  assert.ok(Array.isArray(ruleCard?.examplesList) && ruleCard!.examplesList!.length > 0);
  assert.ok(Array.isArray(ruleCard?.exceptions));
  assert.ok(verbCard?.structurePattern?.includes('Gerundio:'));
  assert.ok(Array.isArray(verbCard?.examplesList) && verbCard!.examplesList!.length > 0);
  assert.ok(expCard);
});

test('isolated 6-rule lesson targets strictly the 6 saved rules with varied randomized angles and full feedback', () => {
  const db = createInitialDatabase();
  const sixRules = COMPARISON_RULES.slice(0, 6);
  const allowedIds = new Set(sixRules.map((r) => r.id));
  const forbiddenIds = COMPARISON_RULES.slice(6).map((r) => r.id);
  db.library.rules = sixRules.map((r) => r.id);

  // Run 1: 18 questions (3x over 6 saved rules)
  const run1 = generateLibraryLessonQuestions({
    db,
    scope: { kind: 'rules' },
    questionCount: 18,
    rng: createSeededRng(701),
  });
  assert.equal(run1.totalSaved, 6);
  assert.equal(run1.questions.length, 18);

  const run2 = generateLibraryLessonQuestions({
    db,
    scope: { kind: 'rules' },
    questionCount: 18,
    rng: createSeededRng(909),
  });

  // Strict isolation: every question ID belongs to one of the 6 saved rules, never the other 14
  const seenRuleIds = new Set<string>();
  const seenAnglePrefixes = new Set<string>();
  for (const q of run1.questions) {
    assert.equal(q.categoryId, 'reglas');
    assert.ok(!q.subsection?.includes('::'), `subsection leaked internal ID: ${q.subsection}`);
    const matchedAllowed = [...allowedIds].find((rid) => q.id.includes(`_${rid}_`));
    assert.ok(matchedAllowed, `question ${q.id} did not target one of the 6 saved rules`);
    seenRuleIds.add(matchedAllowed);
    for (const badId of forbiddenIds) {
      assert.ok(!q.id.includes(`_${badId}_`), `question ${q.id} leaked unsaved rule ${badId}`);
    }
    const prefix = q.id.split('_').slice(0, 3).join('_');
    seenAnglePrefixes.add(prefix);

    // Feedback explanation reinforces rule structure + explanation
    assert.ok(
      q.explanation.includes('Estructura ('),
      `explanation missing rule structure reinforcement: ${q.explanation}`
    );
  }

  // All 6 saved rules covered
  assert.equal(seenRuleIds.size, 6);
  // Multiple distinct question angles generated across the lesson
  assert.ok(
    seenAnglePrefixes.size >= 4,
    `expected at least 4 distinct rule question angles, got: ${[...seenAnglePrefixes].join(', ')}`
  );
  // Different seeds produce different sequences (true randomization)
  const order1 = run1.questions.map((q) => q.id.replace(/_\d+$/, '')).join('|');
  const order2 = run2.questions.map((q) => q.id.replace(/_\d+$/, '')).join('|');
  assert.notEqual(order1, order2);
});

test('isolated saved-verb lesson covers multiple tenses, nonfinite forms, and examples', () => {
  const db = createInitialDatabase();
  const savedVerbs = VERBS_DATA.slice(0, 4);
  db.library.verbs = savedVerbs.map((v) => v.id);

  const lesson = generateLibraryLessonQuestions({
    db,
    scope: { kind: 'verbs' },
    questionCount: 12,
    rng: createSeededRng(412),
  });
  assert.equal(lesson.questions.length, 12);
  const modalities = new Set(lesson.questions.map((q) => q.modality));
  const promptText = lesson.questions.map((q) => q.prompt).join(' ');
  assert.ok(lesson.questions.every((q) => q.categoryId === 'verbos'));
  assert.ok(modalities.size >= 2, `expected varied verb modalities, got ${[...modalities]}`);
  assert.ok(
    /Presente|Pretérito perfeito|Pretérito imperfeito|Futuro|Imperativo|gerundio|participio|Ordena/i.test(
      promptText
    )
  );
});

