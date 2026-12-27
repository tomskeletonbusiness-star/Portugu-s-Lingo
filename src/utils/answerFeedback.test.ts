import assert from 'node:assert/strict';
import test from 'node:test';
import {
  gradePairingCounts,
  gradeSentenceOrder,
  gradeTextAnswer,
} from './answerFeedback.ts';

test('gradeTextAnswer tolerates accents when accentTolerance=true and flags partial when strict', () => {
  const tolerant = gradeTextAnswer({
    userInput: 'pao',
    correctAnswer: 'Pão',
    explanation: 'Pan en portugués es pão.',
    accentTolerance: true,
  });
  assert.equal(tolerant.verdict, 'correct');

  const strict = gradeTextAnswer({
    userInput: 'pao',
    correctAnswer: 'Pão',
    explanation: 'Pan en portugués es pão.',
    accentTolerance: false,
  });
  assert.equal(strict.verdict, 'partial');
  assert.equal(strict.allowRetry, true);
});

test('gradeTextAnswer returns partial for small typo and incorrect for unrelated answer', () => {
  const nearMiss = gradeTextAnswer({
    userInput: 'panelo',
    correctAnswer: 'Panela',
    explanation: 'Olla en portugués es panela.',
    accentTolerance: true,
  });
  assert.equal(nearMiss.verdict, 'partial');

  const wrong = gradeTextAnswer({
    userInput: 'cachorro',
    correctAnswer: 'Panela',
    explanation: 'Olla en portugués es panela.',
    accentTolerance: true,
  });
  assert.equal(wrong.verdict, 'incorrect');
});

test('gradeSentenceOrder and gradePairingCounts distinguish correct, partial, and incorrect', () => {
  const orderPartial = gradeSentenceOrder(
    ['Eu', 'cozinho', 'na', 'arroz', 'cozinha'],
    'Eu cozinho arroz na cozinha.',
    'Orden SVO.'
  );
  assert.equal(orderPartial.verdict, 'partial');

  const pairPartial = gradePairingCounts(2, 4, 'a=b', 'Completa todos.');
  assert.equal(pairPartial.verdict, 'partial');

  const pairExact = gradePairingCounts(4, 4, 'a=b', 'Perfecto.');
  assert.equal(pairExact.verdict, 'correct');
});
