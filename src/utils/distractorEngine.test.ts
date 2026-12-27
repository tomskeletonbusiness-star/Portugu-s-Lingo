import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_VOCAB_ITEMS } from '../data/categories.ts';
import { selectCognitiveDistractors } from './distractorEngine.ts';
import { createSeededRng } from './random.ts';

test('selectCognitiveDistractors chooses close sky/weather distractors for "Sol" instead of unrelated nouns', () => {
  const sol = ALL_VOCAB_ITEMS.find((item) => item.pt.toLowerCase() === 'sol');
  assert.ok(sol, 'Expected "Sol" in vocabulary');

  const distractorsEs = selectCognitiveDistractors(
    sol,
    ALL_VOCAB_ITEMS,
    'es',
    createSeededRng(101)
  );
  assert.equal(distractorsEs.length, 3);
  assert.equal(new Set(distractorsEs).size, 3);
  assert.ok(!distractorsEs.map((d) => d.toLowerCase()).includes('sol'));

  const naturalezaNamesEs = new Set(
    ALL_VOCAB_ITEMS.filter((i) => i.categoryId === 'naturaleza' || i.categoryId === 'tiempo').map(
      (i) => i.es
    )
  );
  assert.ok(
    distractorsEs.every((d) => naturalezaNamesEs.has(d)),
    `Expected nature/weather distractors for Sol, got: ${distractorsEs.join(', ')}`
  );

  // Confirm unrelated transport/number fillers are excluded
  assert.ok(!distractorsEs.includes('camión'));
  assert.ok(!distractorsEs.includes('veinte'));
});

test('selectCognitiveDistractors pairs kitchen tools with kitchen tools and phrases with phrases', () => {
  const faca = ALL_VOCAB_ITEMS.find((item) => item.pt.toLowerCase() === 'faca');
  assert.ok(faca, 'Expected "Faca" in vocabulary');

  const distractorPts = selectCognitiveDistractors(
    faca,
    ALL_VOCAB_ITEMS,
    'pt',
    createSeededRng(55)
  );
  assert.equal(distractorPts.length, 3);
  const kitchenWords = new Set(
    ALL_VOCAB_ITEMS.filter((i) => i.categoryId === 'cocina').map((i) => i.pt)
  );
  assert.ok(
    distractorPts.every((d) => kitchenWords.has(d)),
    `Expected kitchen distractors for Faca, got: ${distractorPts.join(', ')}`
  );

  const phraseItem = ALL_VOCAB_ITEMS.find((item) => item.partOfSpeech === 'expresión');
  if (phraseItem) {
    const phraseDistractors = selectCognitiveDistractors(
      phraseItem,
      ALL_VOCAB_ITEMS,
      'es',
      createSeededRng(88)
    );
    assert.equal(phraseDistractors.length, 3);
    assert.ok(
      phraseDistractors.every((d) => d.trim().split(/\s+/).length >= 2),
      `Expected multi-word phrase distractors for "${phraseItem.es}", got: ${phraseDistractors.join(' | ')}`
    );
  }
});
