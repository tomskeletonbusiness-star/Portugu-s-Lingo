import { AnswerGradeResult } from '../types/learning';

export function stripAccents(input: string): string {
  return input.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function normalizeAnswer(input: string, ignoreAccents = false): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/[¿?¡!.,;:()"'«»“”]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return ignoreAccents ? stripAccents(cleaned) : cleaned;
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function expandAcceptedVariants(rawAnswer: string, extraAccepted?: string[]): string[] {
  const pool = [rawAnswer, ...(extraAccepted ?? [])];
  const expanded = new Set<string>();

  for (const candidate of pool) {
    expanded.add(candidate);
    // Split slash alternatives like "refrigerador / nevera" or "Avô / Avó"
    if (candidate.includes('/')) {
      for (const part of candidate.split('/')) {
        const trimmed = part.trim();
        if (trimmed) expanded.add(trimmed);
      }
    }
    // Strip leading articles o / a / os / as / um / uma / el / la / un / una as fallback variants
    const withoutArticle = candidate.replace(/^(o|a|os|as|um|uma|el|la|los|las|un|una)\s+/i, '').trim();
    if (withoutArticle) expanded.add(withoutArticle);
  }
  return Array.from(expanded);
}

export interface GradeTextOptions {
  userInput: string;
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanation: string;
  accentTolerance?: boolean;
  allowArticleOmissionAsPartial?: boolean;
}

/**
 * Evaluates free-text / fill-blank / translation responses with nuanced
 * 'correct' | 'partial' | 'incorrect' feedback and clear explanations.
 */
export function gradeTextAnswer(opts: GradeTextOptions): AnswerGradeResult {
  const rawUser = opts.userInput.trim();
  const accentTolerance = opts.accentTolerance ?? true;

  if (!rawUser) {
    return {
      verdict: 'incorrect',
      explanation: `No escribiste una respuesta. ${opts.explanation}`,
      correctAnswerDisplay: opts.correctAnswer,
      allowRetry: false,
    };
  }

  const variants = expandAcceptedVariants(opts.correctAnswer, opts.acceptedAnswers);
  const normUserStrict = normalizeAnswer(rawUser, false);
  const normUserLoose = normalizeAnswer(rawUser, true);

  // 1. Exact match with accents
  if (variants.some((v) => normalizeAnswer(v, false) === normUserStrict)) {
    return {
      verdict: 'correct',
      explanation: opts.explanation,
      correctAnswerDisplay: opts.correctAnswer,
      allowRetry: false,
    };
  }

  // 2. Match ignoring accents/tildes
  const accentMatched = variants.some((v) => normalizeAnswer(v, true) === normUserLoose);
  if (accentMatched) {
    if (accentTolerance) {
      return {
        verdict: 'correct',
        explanation: `${opts.explanation} (Ortografía exacta recomendada: "${opts.correctAnswer}").`,
        correctAnswerDisplay: opts.correctAnswer,
        allowRetry: false,
      };
    }
    return {
      verdict: 'partial',
      partialHint: `La palabra base coincide, pero faltan o sobran tildes en portugués (ej. á, é, ã, õ). Revisa la acentuación de "${opts.correctAnswer}".`,
      explanation: opts.explanation,
      correctAnswerDisplay: opts.correctAnswer,
      allowRetry: true,
    };
  }

  // 3. Partial match checks:
  // 3a. Multi-word phrase / translation where >= 50% of meaningful tokens match
  const targetTokens = normalizeAnswer(opts.correctAnswer, true)
    .split(' ')
    .filter((w) => w.length > 0);
  const userTokens = normUserLoose.split(' ').filter((w) => w.length > 0);

  if (targetTokens.length >= 2) {
    const matchedTokens = targetTokens.filter((tok) =>
      userTokens.some((ut) => ut === tok || (tok.length >= 4 && levenshteinDistance(ut, tok) <= 1))
    );
    const ratio = matchedTokens.length / targetTokens.length;
    if (ratio >= 0.5 && matchedTokens.length < targetTokens.length) {
      return {
        verdict: 'partial',
        partialHint: `Acertaste ${matchedTokens.length} de ${targetTokens.length} palabras clave, pero falta completar o ajustar la estructura (artículo, preposición o verbo).`,
        explanation: opts.explanation,
        correctAnswerDisplay: opts.correctAnswer,
        allowRetry: true,
      };
    }
  }

  // 3b. Single-word close typo (Levenshtein <= 2 for words >= 4 chars, or <= 1 for 3-char words)
  for (const variant of variants) {
    const cleanVar = normalizeAnswer(variant, true);
    if (!cleanVar || cleanVar.includes(' ')) continue;
    const dist = levenshteinDistance(normUserLoose, cleanVar);
    if ((cleanVar.length >= 5 && dist <= 2) || (cleanVar.length >= 3 && dist === 1)) {
      return {
        verdict: 'partial',
        partialHint: `Muy cerca: tienes una diferencia mínima de ortografía ("${rawUser}"). Ajusta una letra y vuelve a intentarlo.`,
        explanation: opts.explanation,
        correctAnswerDisplay: opts.correctAnswer,
        allowRetry: true,
      };
    }
  }

  // 3c. User wrote a short Spanish/Portuguese word inside a longer phrase or vice versa
  if (
    opts.allowArticleOmissionAsPartial &&
    normUserLoose.length >= 3 &&
    variants.some(
      (v) =>
        normalizeAnswer(v, true).includes(normUserLoose) ||
        normUserLoose.includes(normalizeAnswer(v, true))
    )
  ) {
    return {
      verdict: 'partial',
      partialHint: 'Tu respuesta está incompleta respecto a la expresión esperada. Agrega la parte que falta.',
      explanation: opts.explanation,
      correctAnswerDisplay: opts.correctAnswer,
      allowRetry: true,
    };
  }

  return {
    verdict: 'incorrect',
    explanation: opts.explanation,
    correctAnswerDisplay: opts.correctAnswer,
    allowRetry: false,
  };
}

export function gradeSentenceOrder(
  userWords: string[],
  correctSentence: string,
  explanation: string
): AnswerGradeResult {
  const userJoined = normalizeAnswer(userWords.join(' '), true);
  const targetJoined = normalizeAnswer(correctSentence, true);

  if (userJoined === targetJoined) {
    return {
      verdict: 'correct',
      explanation,
      correctAnswerDisplay: correctSentence,
      allowRetry: false,
    };
  }

  const targetTokens = targetJoined.split(' ').filter(Boolean);
  const userTokens = userJoined.split(' ').filter(Boolean);

  let matchingPositions = 0;
  for (let i = 0; i < Math.min(targetTokens.length, userTokens.length); i++) {
    if (targetTokens[i] === userTokens[i]) {
      matchingPositions += 1;
    }
  }

  if (targetTokens.length > 0 && matchingPositions >= Math.ceil(targetTokens.length * 0.5)) {
    return {
      verdict: 'partial',
      partialHint: `Colocaste ${matchingPositions} de ${targetTokens.length} palabras en su lugar. Revisa el orden del sujeto, verbo o complemento.`,
      explanation,
      correctAnswerDisplay: correctSentence,
      allowRetry: true,
    };
  }

  return {
    verdict: 'incorrect',
    explanation,
    correctAnswerDisplay: correctSentence,
    allowRetry: false,
  };
}

export function gradePairingCounts(
  matchedCount: number,
  totalCount: number,
  correctSummary: string,
  explanation: string
): AnswerGradeResult {
  if (totalCount > 0 && matchedCount === totalCount) {
    return {
      verdict: 'correct',
      explanation,
      correctAnswerDisplay: correctSummary,
      allowRetry: false,
    };
  }
  if (matchedCount > 0) {
    return {
      verdict: 'partial',
      partialHint: `Relacionaste correctamente ${matchedCount} de ${totalCount} elementos. Corrige o completa los restantes.`,
      explanation,
      correctAnswerDisplay: correctSummary,
      allowRetry: true,
    };
  }
  return {
    verdict: 'incorrect',
    explanation,
    correctAnswerDisplay: correctSummary,
    allowRetry: false,
  };
}
