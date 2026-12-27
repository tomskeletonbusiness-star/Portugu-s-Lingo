import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSmartRepeatPlan,
  getHistoricalFailureCount,
  resolveQuestionPortugueseAudio,
} from './smartAudio';
import { EvaluationQuestion, FailedQuestionEntry, WordLearningRecord } from '../types/learning';

test('computeSmartRepeatPlan repeats 1x on normal correct or first miss when enabled', () => {
  const okPlan = computeSmartRepeatPlan({
    verdict: 'correct',
    autoSpeakEnabled: true,
    smartModeEnabled: true,
    priorHistoricalFailures: 0,
    priorSessionFailures: 0,
  });
  assert.equal(okPlan.shouldSpeak, true);
  assert.equal(okPlan.repeatCount, 1);

  const firstMiss = computeSmartRepeatPlan({
    verdict: 'incorrect',
    autoSpeakEnabled: true,
    smartModeEnabled: true,
    priorHistoricalFailures: 0,
    priorSessionFailures: 0,
  });
  assert.equal(firstMiss.shouldSpeak, true);
  assert.equal(firstMiss.repeatCount, 1);
  assert.equal(firstMiss.totalFailures, 1);
});

test('computeSmartRepeatPlan repeats 3x when failing 2 or more times in intelligent mode', () => {
  const secondFailInSession = computeSmartRepeatPlan({
    verdict: 'incorrect',
    autoSpeakEnabled: true,
    smartModeEnabled: true,
    priorHistoricalFailures: 0,
    priorSessionFailures: 1,
  });
  assert.equal(secondFailInSession.shouldSpeak, true);
  assert.equal(secondFailInSession.repeatCount, 3);
  assert.equal(secondFailInSession.totalFailures, 2);
  assert.equal(secondFailInSession.reason, 'smart_repeated_failure');

  const partialAfterHistoryFail = computeSmartRepeatPlan({
    verdict: 'partial',
    autoSpeakEnabled: true,
    smartModeEnabled: true,
    priorHistoricalFailures: 1,
    priorSessionFailures: 0,
  });
  assert.equal(partialAfterHistoryFail.repeatCount, 3);
  assert.equal(partialAfterHistoryFail.totalFailures, 2);
});

test('computeSmartRepeatPlan respects toggles when autoSpeak or smartMode are disabled', () => {
  const disabled = computeSmartRepeatPlan({
    verdict: 'incorrect',
    autoSpeakEnabled: false,
    smartModeEnabled: true,
    priorHistoricalFailures: 4,
    priorSessionFailures: 2,
  });
  assert.equal(disabled.shouldSpeak, false);
  assert.equal(disabled.repeatCount, 0);

  const standardOnly = computeSmartRepeatPlan({
    verdict: 'incorrect',
    autoSpeakEnabled: true,
    smartModeEnabled: false,
    priorHistoricalFailures: 3,
    priorSessionFailures: 2,
  });
  assert.equal(standardOnly.shouldSpeak, true);
  assert.equal(standardOnly.repeatCount, 1);
  assert.equal(standardOnly.reason, 'standard');
});

test('getHistoricalFailureCount reads wordProgress and unresolved failedQuestions', () => {
  const wordProgress: Record<string, WordLearningRecord> = {
    roupa: {
      wordId: 'roupa',
      categoryId: 'ropa',
      subsection: 'A',
      seen: true,
      studied: true,
      mastered: false,
      correctCount: 1,
      incorrectCount: 2,
      partialCount: 1,
      correctStreak: 0,
    },
  };
  const failedQuestions: FailedQuestionEntry[] = [
    {
      id: 'fq_1',
      createdAt: '2026-01-01T00:00:00.000Z',
      lastFailedAt: '2026-01-01T00:00:00.000Z',
      failCount: 2,
      resolved: false,
      categoryId: 'ropa',
      targetWordId: 'roupa',
      modality: 'A_manual',
      prompt: 'Escribe en portugués: "ropa"',
      userAnswer: 'ropa',
      correctAnswer: 'roupa',
      explanation: '...',
    },
  ];
  assert.equal(
    getHistoricalFailureCount({ wordId: 'roupa', wordProgress, failedQuestions }),
    3
  );
});

test('resolveQuestionPortugueseAudio extracts Portuguese speech across modalities', () => {
  const qPtToEs: EvaluationQuestion = {
    id: 'q1',
    modality: 'I_translation',
    difficulty: 'basico',
    prompt: 'Traduce al español: "A roupa está no armário."',
    categoryId: 'ropa',
    correctAnswer: 'La ropa está en el armario.',
    explanation: '',
  };
  assert.equal(resolveQuestionPortugueseAudio(qPtToEs), 'A roupa está no armário.');

  const qCloze: EvaluationQuestion = {
    id: 'q2',
    modality: 'C_fill_blank',
    difficulty: 'intermedio',
    prompt: 'Completa el espacio vacío con la palabra correcta en portugués:',
    blankSentencePt: 'Eu visto uma ______ nova.',
    categoryId: 'ropa',
    correctAnswer: 'roupa',
    explanation: '',
  };
  assert.equal(resolveQuestionPortugueseAudio(qCloze), 'Eu visto uma roupa nova.');

  const qMatch: EvaluationQuestion = {
    id: 'q3',
    modality: 'E_matching',
    difficulty: 'basico',
    prompt: 'Empareja',
    categoryId: 'ropa',
    pairs: [
      { id: '1', pt: 'roupa', es: 'ropa' },
      { id: '2', pt: 'sapato', es: 'zapato' },
    ],
    correctAnswer: 'roupa = ropa · sapato = zapato',
    explanation: '',
  };
  assert.equal(
    resolveQuestionPortugueseAudio(qMatch, { ropa: 'sapato', zapato: 'sapato' }),
    'roupa'
  );
});
