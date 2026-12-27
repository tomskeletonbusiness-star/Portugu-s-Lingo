import assert from 'node:assert/strict';
import test from 'node:test';
import { THEMATIC_CATEGORIES } from '../data/categories';
import { createInitialDatabase } from '../storage/migrations';
import {
  buildCategorySentencePool,
  buildCategorySentenceSession,
  generateAnimalesComboDrills,
} from './categorySentenceEngine';
import { createSeededRng } from './random';
import { getPortugueseWordGloss } from './wordGloss';

function tokenizeSentence(sentence: string): string[] {
  return sentence
    .replace(/[¿?¡!.,;:()"""''—–]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

test('every single one of the 28 thematic categories provides >= 20 unique valid sentences', () => {
  const db = createInitialDatabase();
  assert.equal(THEMATIC_CATEGORIES.length, 28);

  for (const cat of THEMATIC_CATEGORIES) {
    const pool = buildCategorySentencePool(cat.id, db, createSeededRng(42));
    assert.ok(
      pool.length >= 20,
      `Expected category "${cat.id}" to have >= 20 sentences, got ${pool.length}`
    );

    const seen = new Set<string>();
    for (const drill of pool) {
      const tokens = tokenizeSentence(drill.ptTarget);
      assert.ok(
        tokens.length >= 3 && tokens.length <= 10,
        `Invalid token count (${tokens.length}) for "${drill.ptTarget}" in ${cat.id}`
      );
      const norm = tokens.join(' ').toLowerCase();
      assert.ok(!seen.has(norm), `Duplicate sentence "${drill.ptTarget}" in ${cat.id}`);
      seen.add(norm);
      assert.ok(drill.esPrompt.trim().length > 0, `Missing Spanish prompt for ${drill.id}`);
      assert.ok(drill.grammarTip.trim().length > 0, `Missing grammar tip for ${drill.id}`);
    }
  }
});

test('animales includes user example sentences and generates rich randomized combos', () => {
  const db = createInitialDatabase();
  const pool = buildCategorySentencePool('animales', db, createSeededRng(101));
  const targets = pool.map((d) => d.ptTarget);

  assert.ok(
    targets.includes('Meu amigo tem um cachorro laranja.'),
    'Missing example sentence "Meu amigo tem um cachorro laranja."'
  );
  assert.ok(
    targets.includes('Os macacos do zoológico são muito brincalhões.'),
    'Missing example sentence "Os macacos do zoológico são muito brincalhões."'
  );
  assert.ok(pool.length >= 35, `Expected animales pool >= 35, got ${pool.length}`);

  const combosA = generateAnimalesComboDrills(createSeededRng(1)).map((c) => c.ptTarget);
  const combosB = generateAnimalesComboDrills(createSeededRng(999)).map((c) => c.ptTarget);
  assert.notDeepEqual(combosA, combosB, 'Expected randomized animales combos across seeds');
});

test('category session honors requested count (20), level preference, and random shuffling', () => {
  const db = createInitialDatabase();

  const basicSession = buildCategorySentenceSession({
    db,
    categoryId: 'animales',
    level: 'basico',
    count: 20,
    rng: createSeededRng(7),
  });
  assert.equal(basicSession.drills.length, 20);
  const basicCount = basicSession.drills.filter((d) => d.level === 'basico').length;
  assert.ok(basicCount >= 15, `Expected predominantly basic sentences, got ${basicCount}/20`);

  const interSession = buildCategorySentenceSession({
    db,
    categoryId: 'animales',
    level: 'intermedio',
    count: 20,
    rng: createSeededRng(7),
  });
  assert.equal(interSession.drills.length, 20);
  const interCount = interSession.drills.filter((d) => d.level === 'intermedio').length;
  assert.ok(interCount >= 15, `Expected predominantly intermediate sentences, got ${interCount}/20`);

  const s1 = buildCategorySentenceSession({
    db,
    categoryId: 'animales',
    level: 'mixto',
    count: 20,
    rng: createSeededRng(11),
  }).drills.map((d) => d.ptTarget);
  const s2 = buildCategorySentenceSession({
    db,
    categoryId: 'animales',
    level: 'mixto',
    count: 20,
    rng: createSeededRng(2025),
  }).drills.map((d) => d.ptTarget);
  assert.notDeepEqual(s1, s2, 'Expected different random session order across seeds');
});

test('100% of tokens in all 28 category sentence pools (and multiple animales combo seeds) have Spanish glosses', () => {
  const db = createInitialDatabase();
  const missing = new Set<string>();

  for (const cat of THEMATIC_CATEGORIES) {
    const seeds = cat.id === 'animales' ? [1, 2, 3, 42, 999] : [42];
    for (const seed of seeds) {
      const pool = buildCategorySentencePool(cat.id, db, createSeededRng(seed));
      for (const d of pool) {
        for (const w of tokenizeSentence(d.ptTarget)) {
          if (!getPortugueseWordGloss(w)) {
            missing.add(`${cat.id}:${w}`);
          }
        }
      }
    }
  }

  assert.equal(
    missing.size,
    0,
    `Missing Spanish glosses for tokens: ${Array.from(missing).sort().join(', ')}`
  );
});

test('newWordLabels highlights unworked words and clears them once learned', () => {
  const db = createInitialDatabase();
  const before = buildCategorySentencePool('animales', db, createSeededRng(42));
  const friendDog = before.find((d) => d.ptTarget === 'Meu amigo tem um cachorro laranja.');
  assert.ok(friendDog, 'Expected friend dog sentence');
  assert.ok(
    friendDog.newWordLabels.includes('laranja'),
    `Expected "laranja" to be flagged as new word, got ${friendDog.newWordLabels.join(', ')}`
  );

  // Mark the vocab item for "laranja" as studied
  const laranjaItem = THEMATIC_CATEGORIES.flatMap((c) => c.subsections.flatMap((s) => s.items)).find(
    (item) => item.pt.toLowerCase() === 'laranja'
  );
  assert.ok(laranjaItem, 'Expected laranja vocab item');
  const updatedDb = {
    ...db,
    wordProgress: {
      ...db.wordProgress,
      [laranjaItem.id]: {
        wordId: laranjaItem.id,
        categoryId: laranjaItem.categoryId,
        subsection: laranjaItem.subsection,
        seen: true,
        studied: true,
        mastered: false,
        correctCount: 1,
        incorrectCount: 0,
        partialCount: 0,
        correctStreak: 1,
      },
    },
  };

  const after = buildCategorySentencePool('animales', updatedDb, createSeededRng(42));
  const friendDogAfter = after.find((d) => d.ptTarget === 'Meu amigo tem um cachorro laranja.');
  assert.ok(friendDogAfter);
  assert.ok(
    !friendDogAfter.newWordLabels.includes('laranja'),
    'Expected "laranja" to no longer be flagged as new after working it'
  );
});
