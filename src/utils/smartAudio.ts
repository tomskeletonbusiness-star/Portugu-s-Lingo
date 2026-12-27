import {
  AnswerVerdict,
  EvaluationQuestion,
  FailedQuestionEntry,
  WordLearningRecord,
} from '../types/learning';

export interface SmartRepeatPlan {
  shouldSpeak: boolean;
  repeatCount: number;
  totalFailures: number;
  reason:
    | 'disabled'
    | 'standard'
    | 'standard_correct'
    | 'first_miss'
    | 'smart_reinforce_history'
    | 'smart_repeated_failure';
  badgeLabel: string;
}

export function getHistoricalFailureCount(params: {
  wordId?: string;
  prompt?: string;
  wordProgress: Record<string, WordLearningRecord>;
  failedQuestions: FailedQuestionEntry[];
}): number {
  let count = 0;
  if (params.wordId) {
    const rec = params.wordProgress[params.wordId];
    if (rec) {
      count += (rec.incorrectCount ?? 0) + (rec.partialCount ?? 0);
    }
    const matchingFails = params.failedQuestions.filter(
      (f) => f.targetWordId === params.wordId && !f.resolved
    );
    const loggedFailSum = matchingFails.reduce((acc, f) => acc + Math.max(1, f.failCount), 0);
    count = Math.max(count, loggedFailSum);
  } else if (params.prompt) {
    const matchingFails = params.failedQuestions.filter(
      (f) => f.prompt === params.prompt && !f.resolved
    );
    count = matchingFails.reduce((acc, f) => acc + Math.max(1, f.failCount), 0);
  }
  return count;
}

export function computeSmartRepeatPlan(params: {
  verdict: AnswerVerdict;
  autoSpeakEnabled: boolean;
  smartModeEnabled: boolean;
  priorHistoricalFailures: number;
  priorSessionFailures: number;
}): SmartRepeatPlan {
  const currentFailIncrement = params.verdict === 'correct' ? 0 : 1;
  const totalFailures =
    Math.max(0, params.priorHistoricalFailures) +
    Math.max(0, params.priorSessionFailures) +
    currentFailIncrement;

  if (!params.autoSpeakEnabled) {
    return {
      shouldSpeak: false,
      repeatCount: 0,
      totalFailures,
      reason: 'disabled',
      badgeLabel: 'Audio automático desactivado',
    };
  }

  if (!params.smartModeEnabled) {
    return {
      shouldSpeak: true,
      repeatCount: 1,
      totalFailures,
      reason: 'standard',
      badgeLabel: '1× al responder',
    };
  }

  if (params.verdict !== 'correct' && totalFailures >= 2) {
    return {
      shouldSpeak: true,
      repeatCount: 3,
      totalFailures,
      reason: 'smart_repeated_failure',
      badgeLabel: `3× refuerzo inteligente (${totalFailures} fallos)`,
    };
  }

  if (params.verdict === 'correct' && totalFailures >= 2) {
    return {
      shouldSpeak: true,
      repeatCount: 2,
      totalFailures,
      reason: 'smart_reinforce_history',
      badgeLabel: `2× consolidación (${totalFailures} fallos previos)`,
    };
  }

  if (params.verdict !== 'correct') {
    return {
      shouldSpeak: true,
      repeatCount: 1,
      totalFailures,
      reason: 'first_miss',
      badgeLabel: '1× repaso al fallar',
    };
  }

  return {
    shouldSpeak: true,
    repeatCount: 1,
    totalFailures,
    reason: 'standard_correct',
    badgeLabel: '1× refuerzo auditivo',
  };
}

export function resolveQuestionPortugueseAudio(
  question: EvaluationQuestion,
  pairAssignments?: Record<string, string>
): string | null {
  if (question.audioText && question.audioText.trim()) {
    return question.audioText.trim();
  }

  if (question.modality === 'C_fill_blank' && question.blankSentencePt) {
    return question.blankSentencePt.replace(/_+/g, question.correctAnswer).trim();
  }

  if (
    (question.modality === 'D_drag_drop' || question.modality === 'E_matching') &&
    question.pairs &&
    question.pairs.length > 0
  ) {
    const failedPairs = pairAssignments
      ? question.pairs.filter((p) => pairAssignments[p.es] !== p.pt)
      : [];
    const targetPairs = failedPairs.length > 0 ? failedPairs : question.pairs;
    return targetPairs
      .slice(0, 3)
      .map((p) => p.pt)
      .join(', ');
  }

  if (question.modality === 'H_sentence_order' || question.modality === 'F_visual') {
    return question.correctAnswer.trim();
  }

  if (question.modality === 'I_translation') {
    if (question.prompt.toLowerCase().includes('portugués')) {
      return question.correctAnswer.trim();
    }
    const quoted = question.prompt.match(/"([^"]+)"/);
    if (quoted?.[1]) return quoted[1].trim();
  }

  if (question.modality === 'A_manual') {
    if (question.prompt.toLowerCase().includes('significa')) {
      const quoted = question.prompt.match(/"([^"]+)"/);
      if (quoted?.[1]) return quoted[1].trim();
    }
    return question.correctAnswer.trim();
  }

  if (question.modality === 'B_multiple_choice') {
    if (question.prompt.toLowerCase().includes('significado correcto')) {
      const quoted = question.prompt.match(/"([^"]+)"/);
      if (quoted?.[1]) return quoted[1].trim();
    }
    if (question.categoryId !== 'gramatica' && question.categoryId !== 'reglas') {
      return question.correctAnswer.trim();
    }
  }

  return null;
}
