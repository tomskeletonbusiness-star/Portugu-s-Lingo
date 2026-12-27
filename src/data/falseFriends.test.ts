import test from 'node:test';
import assert from 'node:assert/strict';
import type { EvaluationQuestion } from '../types/learning';
import { FALSE_FRIEND_SPOTLIGHTS, findFalseFriendForQuestion } from './falseFriends';

test('FALSE_FRIEND_SPOTLIGHTS contains unique high-value traps', () => {
  const ids = new Set(FALSE_FRIEND_SPOTLIGHTS.map((t) => t.id));
  assert.equal(ids.size, FALSE_FRIEND_SPOTLIGHTS.length);
  assert.ok(FALSE_FRIEND_SPOTLIGHTS.length >= 15);
});

test('findFalseFriendForQuestion matches single trap word and respects seenIds', () => {
  const q: EvaluationQuestion = {
    id: 'q1',
    modality: 'B_multiple_choice',
    difficulty: 'basico',
    categoryId: 'cocina',
    prompt: '¿Qué significa "um copo de água"?',
    correctAnswer: 'Un vaso de agua',
    options: ['Una copa de agua', 'Un vaso de agua', 'Un plato'],
    explanation: '"Copo" es vaso en portugués.',
  };

  const first = findFalseFriendForQuestion(q);
  assert.ok(first);
  assert.equal(first.pt, 'copo');

  const seen = new Set([first.id]);
  const second = findFalseFriendForQuestion(q, seen);
  assert.equal(second, null);
});

test('findFalseFriendForQuestion avoids partial substring false positives', () => {
  const q: EvaluationQuestion = {
    id: 'q2',
    modality: 'B_multiple_choice',
    difficulty: 'basico',
    categoryId: 'alimentos',
    prompt: 'Eu gosto muito de abacaxi fresco.',
    correctAnswer: 'Piña',
    options: ['Piña', 'Manzana', 'Naranja'],
    explanation: 'Abacaxi es piña.',
  };
  assert.equal(findFalseFriendForQuestion(q), null);
});
