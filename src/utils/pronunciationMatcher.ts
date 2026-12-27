export type SpokenWordStatus = 'match' | 'close' | 'missing' | 'pending';

export interface SpokenWordAlignment {
  targetWord: string;
  normalizedTarget: string;
  status: SpokenWordStatus;
  matchedSpoken?: string;
  similarity: number;
  tip?: string;
}

export interface PronunciationEvaluationResult {
  bestTranscript: string;
  scorePercent: number;
  passed: boolean;
  verdict: 'correct' | 'partial' | 'incorrect';
  wordAlignments: SpokenWordAlignment[];
  coachingTip: string;
}

const CONTRACTION_GROUPS: string[][] = [
  ['voce', 'ce'],
  ['esta', 'ta'],
  ['estou', 'to'],
  ['estao', 'tao'],
  ['nao', 'num'],
  ['para', 'pra', 'pa'],
  ['para o', 'pro'],
  ['para a', 'pra'],
  ['a gente', 'agente'],
  ['de o', 'do'],
  ['de a', 'da'],
  ['em o', 'no'],
  ['em a', 'na'],
];

/**
 * Strips punctuation and diacritics while preserving lowercase word boundaries.
 */
export function normalizePortugueseToken(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Tokenizes a Portuguese sentence into display words + normalized lookup forms.
 */
export function tokenizePortugueseSentence(sentence: string): string[] {
  return sentence
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/^[^A-Za-zÀ-ÿ0-9]+|[^A-Za-zÀ-ÿ0-9]+$/g, ''))
    .filter(Boolean);
}

/**
 * Converts a normalized Portuguese word into a coarse Brazilian Portuguese (Sudeste)
 * phonetic key so minor speech-recognizer spelling quirks (e.g. "braziu" vs "brasil",
 * "ch" vs "x", "lh" vs "li", nasal endings, weak final "-e/-o") are scored fairly
 * while genuinely wrong words are still rejected.
 */
export function toPtBrPhoneticKey(word: string): string {
  let s = normalizePortugueseToken(word);
  if (!s) return '';

  // Common PT-BR consonant & palatalization equivalences (Sudeste: "leite" ≈ "leitchi", "dia" ≈ "djia")
  s = s
    .replace(/qu([ei])/g, 'k$1')
    .replace(/gu([ei])/g, 'g$1')
    .replace(/tch/g, 'ch')
    .replace(/dj/g, 'j')
    .replace(/ti/g, 'chi')
    .replace(/te$/g, 'chi')
    .replace(/di/g, 'ji')
    .replace(/de$/g, 'ji')
    .replace(/ch/g, 'sh')
    .replace(/x/g, 'sh')
    .replace(/lh/g, 'ly')
    .replace(/nh/g, 'ny')
    .replace(/sc([ei])/g, 's$1')
    .replace(/xc([ei])/g, 's$1')
    .replace(/c([ei])/g, 's$1')
    .replace(/c/g, 'k')
    .replace(/g([ei])/g, 'j$1')
    .replace(/z$/g, 's')
    .replace(/z/g, 's')
    .replace(/ss/g, 's')
    .replace(/rr/g, 'r')
    .replace(/h/g, '');

  // Nasal endings typical of Sudeste Brazilian Portuguese
  s = s
    .replace(/ao$/g, 'au')
    .replace(/oes$/g, 'oi')
    .replace(/aes$/g, 'ai')
    .replace(/am$/g, 'au')
    .replace(/em$/g, 'ei')
    .replace(/im$/g, 'i')
    .replace(/om$/g, 'o')
    .replace(/um$/g, 'u')
    .replace(/([aeiou])n([^aeiou]|$)/g, '$1$2')
    .replace(/([aeiou])m([^aeiou]|$)/g, '$1$2');

  // Vocalized syllable-final L ("Brasil" ≈ "Braziu", "sal" ≈ "sau")
  s = s.replace(/l([^aeiou]|$)/g, 'u$1');

  // Weak unstressed final vowels ("copo" ≈ "kopu", "faca" stays "faka")
  s = s.replace(/o$/g, 'u').replace(/e$/g, 'i');

  // Collapse repeated adjacent letters
  s = s.replace(/(.)\1+/g, '$1');

  return s;
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) prev[j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

function normalizedSimilarity(a: string, b: string): number {
  if (!a && !b) return 1;
  if (!a || !b) return 0;
  if (a === b) return 1;
  const dist = levenshteinDistance(a, b);
  return 1 - dist / Math.max(a.length, b.length);
}

function areEquivalentContractions(targetNorm: string, spokenNorm: string): boolean {
  for (const group of CONTRACTION_GROUPS) {
    if (group.includes(targetNorm) && group.includes(spokenNorm)) {
      return true;
    }
  }
  return false;
}

function getWordPhoneticTip(rawWord: string): string | undefined {
  const lower = rawWord.toLowerCase();
  if (lower.includes('ão') || lower.includes('õe') || lower.includes('ãe')) {
    return `Nasaliza "${lower}" cerrando levemente el paso del aire por la nariz.`;
  }
  if (lower.includes('lh')) {
    return `"lh" suena parecido a una "li" suave deslizada.`;
  }
  if (lower.includes('nh')) {
    return `"nh" suena como la "ñ" española.`;
  }
  if (lower.endsWith('l')) {
    return `En Brasil, la "l" final suena como "u" (ej. Brasil → "Braziu").`;
  }
  if (lower.includes('ti') || lower.endsWith('te')) {
    return `En el Sudeste brasileño, "ti/te" final se suaviza hacia "chi".`;
  }
  if (lower.includes('di') || lower.endsWith('de')) {
    return `En el Sudeste brasileño, "di/de" final suena como "dji".`;
  }
  return undefined;
}

/**
 * Scores a single spoken hypothesis strictly against the expected Portuguese sentence
 * using word-order alignment + raw & PT-BR phonetic similarity.
 */
function alignSingleTranscript(
  targetSentence: string,
  transcript: string,
  isFinal: boolean
): PronunciationEvaluationResult {
  const targetTokens = tokenizePortugueseSentence(targetSentence);
  const spokenTokens = tokenizePortugueseSentence(transcript);
  const spokenNorms = spokenTokens.map(normalizePortugueseToken);
  const spokenPhonetics = spokenTokens.map(toPtBrPhoneticKey);
  const usedSpokenIndices = new Set<number>();

  // Expand joined spoken equivalents like "pro" -> "para o" / "pra" -> "para a"
  const transcriptNormFull = spokenNorms.join(' ');

  let lastMatchedIdx = -1;
  const wordAlignments: SpokenWordAlignment[] = targetTokens.map((targetWord, tIdx) => {
    const targetNorm = normalizePortugueseToken(targetWord);
    const targetPhon = toPtBrPhoneticKey(targetWord);

    // Check multi-word contraction equivalents (e.g. target "para o", spoken "pro")
    const nextTarget = targetTokens[tIdx + 1]
      ? `${targetNorm} ${normalizePortugueseToken(targetTokens[tIdx + 1])}`
      : '';
    const prevTarget =
      tIdx > 0 ? `${normalizePortugueseToken(targetTokens[tIdx - 1])} ${targetNorm}` : '';

    if (
      (nextTarget === 'para o' && /\bpro\b/.test(transcriptNormFull)) ||
      (prevTarget === 'para o' && /\bpro\b/.test(transcriptNormFull)) ||
      (nextTarget === 'para a' && /\bpra\b/.test(transcriptNormFull)) ||
      (prevTarget === 'para a' && /\bpra\b/.test(transcriptNormFull)) ||
      (nextTarget === 'a gente' && /\bagente\b/.test(transcriptNormFull)) ||
      (prevTarget === 'a gente' && /\bagente\b/.test(transcriptNormFull))
    ) {
      return {
        targetWord,
        normalizedTarget: targetNorm,
        status: 'match',
        matchedSpoken: targetWord,
        similarity: 0.96,
      };
    }

    let bestIdx = -1;
    let bestSim = 0;

    // Look near the expected order window first so repeated words align naturally
    const minIdx = Math.max(0, lastMatchedIdx);
    const maxIdx = Math.min(spokenTokens.length - 1, Math.max(minIdx + 3, tIdx + 3));

    for (let sIdx = 0; sIdx < spokenTokens.length; sIdx += 1) {
      if (usedSpokenIndices.has(sIdx)) continue;
      const sNorm = spokenNorms[sIdx];
      const sPhon = spokenPhonetics[sIdx];

      let sim = Math.max(
        normalizedSimilarity(targetNorm, sNorm),
        normalizedSimilarity(targetPhon, sPhon)
      );

      if (areEquivalentContractions(targetNorm, sNorm)) {
        sim = Math.max(sim, 0.95);
      }

      // Slight proximity bonus for words spoken in the right sequence
      if (sIdx >= minIdx && sIdx <= maxIdx) {
        sim = Math.min(1, sim + 0.04);
      }

      if (sim > bestSim) {
        bestSim = sim;
        bestIdx = sIdx;
      }
    }

    const matchThreshold = targetNorm.length <= 2 ? 0.95 : 0.78;
    const closeThreshold = targetNorm.length <= 2 ? 0.6 : 0.56;

    if (bestIdx >= 0 && bestSim >= matchThreshold) {
      usedSpokenIndices.add(bestIdx);
      lastMatchedIdx = Math.max(lastMatchedIdx, bestIdx);
      return {
        targetWord,
        normalizedTarget: targetNorm,
        status: 'match',
        matchedSpoken: spokenTokens[bestIdx],
        similarity: Number(bestSim.toFixed(2)),
      };
    }

    if (bestIdx >= 0 && bestSim >= closeThreshold) {
      usedSpokenIndices.add(bestIdx);
      lastMatchedIdx = Math.max(lastMatchedIdx, bestIdx);
      return {
        targetWord,
        normalizedTarget: targetNorm,
        status: 'close',
        matchedSpoken: spokenTokens[bestIdx],
        similarity: Number(bestSim.toFixed(2)),
        tip: getWordPhoneticTip(targetWord),
      };
    }

    return {
      targetWord,
      normalizedTarget: targetNorm,
      status: isFinal ? 'missing' : 'pending',
      similarity: 0,
      tip: getWordPhoneticTip(targetWord),
    };
  });

  if (wordAlignments.length === 0) {
    return {
      bestTranscript: transcript,
      scorePercent: 0,
      passed: false,
      verdict: 'incorrect',
      wordAlignments: [],
      coachingTip: 'No hay frase objetivo configurada.',
    };
  }

  const totalScore = wordAlignments.reduce((sum, item) => {
    if (item.status === 'match') return sum + 1;
    if (item.status === 'close') return sum + 0.62;
    return sum;
  }, 0);

  const scorePercent = Math.round((totalScore / wordAlignments.length) * 100);
  const missingWords = wordAlignments.filter((w) => w.status === 'missing');
  const closeWords = wordAlignments.filter((w) => w.status === 'close');

  const passed =
    scorePercent >= 78 || (missingWords.length === 0 && closeWords.length <= 1);
  const verdict: PronunciationEvaluationResult['verdict'] =
    scorePercent >= 82 || (missingWords.length === 0 && closeWords.length === 0)
      ? 'correct'
      : scorePercent >= 50
        ? 'partial'
        : 'incorrect';

  let coachingTip = 'Pronunciación clara y natural en portugués brasileño.';
  if (!passed) {
    const focusWord = missingWords[0] ?? closeWords[0];
    const phoneticTip = focusWord?.tip;
    if (missingWords.length > 0) {
      coachingTip = `Faltó pronunciar con claridad "${focusWord.targetWord}".${
        phoneticTip ? ` ${phoneticTip}` : ' Escúchala lento e inténtalo de nuevo.'
      }`;
    } else if (closeWords.length > 0) {
      coachingTip = `Muy cerca: afina "${focusWord.targetWord}".${
        phoneticTip ? ` ${phoneticTip}` : ''
      }`;
    }
  } else if (closeWords.length > 0 && closeWords[0].tip) {
    coachingTip = `¡Bien! Para sonar aún más nativo en "${closeWords[0].targetWord}": ${closeWords[0].tip}`;
  }

  return {
    bestTranscript: transcript.trim(),
    scorePercent,
    passed,
    verdict,
    wordAlignments,
    coachingTip,
  };
}

/**
 * Evaluates ALL speech-recognition alternatives (e.g. maxAlternatives = 5)
 * strictly against the expected Portuguese phrase and returns the highest-matching
 * alignment. This prevents random mic hallucinations from penalizing correct speech.
 */
export function evaluateSpokenPronunciation(params: {
  targetSentence: string;
  alternatives: string[];
  isFinal?: boolean;
}): PronunciationEvaluationResult {
  const { targetSentence, alternatives, isFinal = true } = params;
  const cleanedAlts = alternatives.map((a) => a.trim()).filter(Boolean);
  if (cleanedAlts.length === 0) {
    return alignSingleTranscript(targetSentence, '', isFinal);
  }

  let best = alignSingleTranscript(targetSentence, cleanedAlts[0], isFinal);
  for (let i = 1; i < cleanedAlts.length; i += 1) {
    const candidate = alignSingleTranscript(targetSentence, cleanedAlts[i], isFinal);
    if (candidate.scorePercent > best.scorePercent) {
      best = candidate;
    }
  }
  return best;
}
